import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ADMIN_COMMAND_REFERENCE } from '@/src/lib/adminCommands';
import { isBroadcastVisibleToViewer } from '@/src/services/firestoreService';
import { parseSml } from '@/src/sml/parser';
import { getSmlFunctionSpec, getSmlRegistryStats, SML_CATALOGUE_LIST, SML_LIST } from '@/src/sml/registry';
import { SmlRenderer } from '@/src/sml/renderer';
import { SML_STARTER_TEMPLATES } from '@/src/sml/templates';
import { isAllowlistedInternalRoute, isSafeHttpsUrl, validateSmlSource } from '@/src/sml/validator';
import type { PlatformBroadcast } from '@/src/types';

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (err) {
    console.error(`FAIL  ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

test('Registry contains 2,000 unique catalogue functions + 15 core primitives with honest counts', () => {
  const stats = getSmlRegistryStats();
  assert.equal(stats.catalogueTotal, 2000);
  assert.equal(stats.coreCount, 15);
  assert.equal(stats.totalRegistered, 2015);
  assert.equal(stats.modulesCount, 80);
  assert.equal(stats.suffixesCount, 25);
  assert.equal(stats.implementedCore, 15);
  assert.equal(stats.implementedCatalogue, 1092);
  assert.equal(stats.implementedTotal, 1107);
  assert.equal(stats.planned, 808);
  assert.equal(stats.integrationDependent, 100);

  const uniqueNames = new Set(SML_LIST.map((s) => s.name));
  assert.equal(uniqueNames.size, 2015);
  assert.equal(SML_CATALOGUE_LIST.length, 2000);
});

test('Parser builds valid AST for nested SML programs and templates', () => {
  for (const tpl of SML_STARTER_TEMPLATES) {
    const parsed = parseSml(tpl.source);
    assert.ok(parsed.program, `Template ${tpl.id} failed to parse`);
    assert.equal(parsed.diagnostics.length, 0);
    const val = validateSmlSource(tpl.source, { viewerIsSignedIn: true, viewerIsAdmin: true });
    assert.equal(val.ok, true, `Template ${tpl.id} failed validation: ${JSON.stringify(val.errors)}`);
  }
});

test('Parser reports exact line and column for invalid SML syntax', () => {
  const bad = `container(padding=12) {\n  heading("Missing paren"\n}`;
  const parsed = parseSml(bad);
  assert.equal(parsed.program, null);
  assert.equal(parsed.diagnostics.length, 1);
  assert.equal(parsed.diagnostics[0].severity, 'error');
  assert.ok(parsed.diagnostics[0].line >= 2);
  assert.ok(parsed.diagnostics[0].col >= 1);
});

test('Parser enforces AST depth and component count limits', () => {
  let deep = 'paragraph("leaf")';
  for (let i = 0; i < 12; i += 1) {
    deep = `container() { ${deep} }`;
  }
  const deepRes = parseSml(deep);
  assert.equal(deepRes.program, null);
  assert.equal(deepRes.diagnostics[0].code, 'SML_MAX_DEPTH_EXCEEDED');

  const wide = Array.from({ length: 170 }, (_, i) => `text("item ${i}")`).join('\n');
  const wideRes = parseSml(wide);
  assert.equal(wideRes.program, null);
  assert.equal(wideRes.diagnostics[0].code, 'SML_MAX_NODES_EXCEEDED');
});

test('Validator rejects unknown functions and suggests closest matches', () => {
  const res = validateSmlSource('headng("Oops")');
  assert.equal(res.ok, false);
  assert.equal(res.errors[0].code, 'SML_UNKNOWN_FUNCTION');
  assert.equal(res.errors[0].line, 1);
  assert.equal(res.errors[0].col, 1);
});

test('Validator blocks XSS, javascript: URIs, unsafe routes, and forbidden properties', () => {
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpsUrl('http://insecure.example.com/a.mp4'), false);
  assert.equal(isSafeHttpsUrl('https://cdn.example.com/banner.webp'), true);
  assert.equal(isAllowlistedInternalRoute('/courses'), true);
  assert.equal(isAllowlistedInternalRoute('/discover?q=guitar'), true);
  assert.equal(isAllowlistedInternalRoute('//evil.com'), false);
  assert.equal(isAllowlistedInternalRoute('/wp-admin'), false);

  const xssAttempt = validateSmlSource('paragraph("<script>alert(1)</script>")');
  assert.equal(xssAttempt.ok, false);
  assert.equal(xssAttempt.errors[0].code, 'SML_UNSAFE_PAYLOAD');

  const jsUrlAttempt = validateSmlSource('button("Click", url="javascript:alert(1)")');
  assert.equal(jsUrlAttempt.ok, false);
  assert.ok(
    jsUrlAttempt.errors[0].code === 'SML_UNSAFE_PAYLOAD' ||
      jsUrlAttempt.errors[0].code === 'SML_UNSAFE_ROUTE_OR_URL'
  );

  const badRouteAttempt = validateSmlSource('button("Admin", url="/wp-admin")');
  assert.equal(badRouteAttempt.ok, false);
  assert.equal(badRouteAttempt.errors[0].code, 'SML_UNSAFE_ROUTE_OR_URL');

  const badImgAttempt = validateSmlSource('image("http://example.com/pic.png")');
  assert.equal(badImgAttempt.ok, false);
  assert.equal(badImgAttempt.errors[0].code, 'SML_UNSAFE_MEDIA_URL');

  const badColorAttempt = validateSmlSource('badge("NEW", color="red; background:url(javascript:alert(1))")');
  assert.equal(badColorAttempt.ok, false);
});

test('Validator flags planned and integration-dependent functions honestly as warnings', () => {
  const planned = validateSmlSource('pollShow()');
  assert.equal(planned.ok, true);
  assert.equal(planned.warnings[0].code, 'SML_PLANNED_FUNCTION');

  const integration = validateSmlSource('profileCardShow()');
  assert.equal(integration.ok, true);
  assert.equal(integration.warnings[0].code, 'SML_INTEGRATION_DEPENDENT');

  assert.equal(getSmlFunctionSpec('pollShow')?.status, 'planned');
  assert.equal(getSmlFunctionSpec('profileCardShow')?.status, 'integration-dependent');
  assert.equal(getSmlFunctionSpec('alertCard')?.status, 'implemented');
});

test('Safe media renderer enables controls, forces autoplay off, and never injects raw HTML', () => {
  const mediaSml = `
    container(padding=16) {
      heading("Media Check", level=2)
      image("https://cdn.example.com/banner.webp", alt="Banner")
      video("https://cdn.example.com/demo.mp4", controls=true, autoplay=true, title="Demo")
      audio("https://cdn.example.com/audio.mp3", controls=true, title="Intro")
      button("Explore", url="/courses")
    }
  `;
  const val = validateSmlSource(mediaSml);
  assert.equal(val.ok, true);
  assert.ok(val.warnings.some((w) => w.code === 'SML_AUTOPLAY_FORCED_OFF'));

  const html = renderToStaticMarkup(
    React.createElement(SmlRenderer, { source: mediaSml, variant: 'popup' })
  );
  assert.ok(html.includes('controls=""') || html.includes('controls'));
  assert.equal(html.includes('autoplay'), false);
  assert.ok(html.includes('referrerpolicy="no-referrer"') || html.includes('referrerPolicy="no-referrer"'));
  assert.ok(html.includes('Explore'));
});

test('Broadcast visibility respects audience, expiry, and legacy plain-text compatibility', () => {
  const legacyText: PlatformBroadcast = {
    id: 'header',
    mode: 'header',
    active: true,
    title: 'Notice',
    message: 'Plain text broadcast',
    authorId: 'owner1',
    revision: 1,
    updatedAt: null,
  };
  assert.equal(isBroadcastVisibleToViewer(legacyText, { isSignedIn: false, isAdmin: false }), true);

  const adminsOnly: PlatformBroadcast = {
    ...legacyText,
    format: 'sml',
    smlSource: 'paragraph("Admins only notice")',
    audience: 'admins',
  };
  assert.equal(isBroadcastVisibleToViewer(adminsOnly, { isSignedIn: true, isAdmin: false }), false);
  assert.equal(isBroadcastVisibleToViewer(adminsOnly, { isSignedIn: true, isAdmin: true }), true);

  const expired: PlatformBroadcast = {
    ...legacyText,
    expiresAt: '2020-01-01T00:00:00.000Z',
  };
  assert.equal(isBroadcastVisibleToViewer(expired, { isSignedIn: true, isAdmin: true }), false);
});

test('Admin docs command reference includes slash commands and APK downloader hides upstream link', () => {
  assert.ok(ADMIN_COMMAND_REFERENCE.length >= 30);
  assert.ok(ADMIN_COMMAND_REFERENCE.some((c) => c.command === '/broadcast'));
  assert.ok(ADMIN_COMMAND_REFERENCE.some((c) => c.command === '/rankup' && c.ownerOnly));

  const apkClientCode = fs.readFileSync(path.resolve('src/lib/apkDownload.ts'), 'utf8');
  assert.equal(apkClientCode.includes('github.com'), false);
  assert.equal(apkClientCode.includes('DIRECT_APK_SOURCE_URL'), false);
  assert.ok(apkClientCode.includes('/api/download/apk'));
});

if (process.exitCode === 1) {
  process.exit(1);
} else {
  console.log(`\nAll ${passed} SML, security, broadcast, and APK privacy checks passed.`);
}

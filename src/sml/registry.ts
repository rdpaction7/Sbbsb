import type { SmlFunctionSpec, SmlImplementationStatus } from '@/src/sml/ast';
import {
  CORE_SML_PRIMITIVES,
  resolveCatalogueFunctionStatus,
  SML_MODULES,
  SML_SUFFIXES,
} from '@/src/sml/catalogueData';

const registryMap = new Map<string, SmlFunctionSpec>();
const allSpecs: SmlFunctionSpec[] = [];
const catalogueSpecs: SmlFunctionSpec[] = [];

for (const core of CORE_SML_PRIMITIVES) {
  if (registryMap.has(core.name)) {
    throw new Error(`Duplicate core SML primitive detected: ${core.name}`);
  }
  const spec: SmlFunctionSpec = {
    id: `core_${core.name}`,
    name: core.name,
    module: core.module,
    category: core.category,
    suffix: 'Primitive',
    purpose: core.purpose,
    usage: core.usage,
    status: 'implemented',
    supportsChildren: core.supportsChildren,
    params: core.params,
  };
  registryMap.set(spec.name, spec);
  allSpecs.push(spec);
}

let indexCounter = 1;
for (const mod of SML_MODULES) {
  for (const suf of SML_SUFFIXES) {
    const fnName = `${mod.camel}${suf.suffix}`;
    if (registryMap.has(fnName)) {
      throw new Error(`Duplicate SML catalogue function detected: ${fnName}`);
    }
    const status: SmlImplementationStatus = resolveCatalogueFunctionStatus(
      mod.kind,
      suf.interactiveOrComplex
    );
    const idStr = String(indexCounter).padStart(4, '0');
    indexCounter += 1;

    const spec: SmlFunctionSpec = {
      id: idStr,
      name: fnName,
      module: mod.name,
      category: mod.category,
      suffix: suf.suffix,
      purpose: suf.purposeTemplate(mod.topic),
      usage: suf.usageExample(mod.camel),
      status,
      supportsChildren: suf.supportsChildren,
      requiresSignedIn: mod.name === 'ProfileCard' ? false : undefined,
      params: suf.params,
    };
    registryMap.set(spec.name, spec);
    allSpecs.push(spec);
    catalogueSpecs.push(spec);
  }
}

export const SML_REGISTRY: ReadonlyMap<string, SmlFunctionSpec> = registryMap;
export const SML_LIST: readonly SmlFunctionSpec[] = allSpecs;
export const SML_CATALOGUE_LIST: readonly SmlFunctionSpec[] = catalogueSpecs;

export interface SmlRegistryStats {
  totalRegistered: number;
  coreCount: number;
  catalogueTotal: number;
  modulesCount: number;
  suffixesCount: number;
  implementedTotal: number;
  implementedCore: number;
  implementedCatalogue: number;
  planned: number;
  integrationDependent: number;
  categories: string[];
}

export function getSmlRegistryStats(): SmlRegistryStats {
  let implementedCore = 0;
  let implementedCatalogue = 0;
  let planned = 0;
  let integrationDependent = 0;

  for (const spec of allSpecs) {
    const isCore = spec.category === 'Core';
    if (spec.status === 'implemented') {
      if (isCore) implementedCore += 1;
      else implementedCatalogue += 1;
    } else if (spec.status === 'planned') {
      planned += 1;
    } else {
      integrationDependent += 1;
    }
  }

  return {
    totalRegistered: allSpecs.length,
    coreCount: CORE_SML_PRIMITIVES.length,
    catalogueTotal: catalogueSpecs.length,
    modulesCount: SML_MODULES.length,
    suffixesCount: SML_SUFFIXES.length,
    implementedTotal: implementedCore + implementedCatalogue,
    implementedCore,
    implementedCatalogue,
    planned,
    integrationDependent,
    categories: ['Core', ...Array.from(new Set(SML_MODULES.map((m) => m.category)))],
  };
}

export function getSmlFunctionSpec(name: string): SmlFunctionSpec | undefined {
  return SML_REGISTRY.get(name);
}

export function findClosestSmlNames(name: string, maxResults = 3): string[] {
  const target = name.toLowerCase();
  const scored: Array<{ fnName: string; score: number }> = [];

  for (const spec of allSpecs) {
    const cand = spec.name.toLowerCase();
    let score = 0;
    if (cand === target) score += 1000;
    if (cand.startsWith(target) || target.startsWith(cand)) score += 60;
    if (cand.includes(target) || target.includes(cand)) score += 35;
    if (spec.module.toLowerCase() === target || spec.module.toLowerCase().includes(target)) score += 25;
    if (score > 0) {
      scored.push({ fnName: spec.name, score: score - Math.abs(cand.length - target.length) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxResults).map((s) => s.fnName);
}

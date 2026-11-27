# SkillSwap Markup Language (SML) — Security Model

SML is strictly sandboxed from parsing through Firestore storage and React rendering.

## 1. Parsing & Resource Caps (`src/sml/ast.ts`)
- Maximum source length: **16,000 characters**
- Maximum AST depth: **10 levels**
- Maximum AST component nodes: **160 nodes**
- Maximum arguments per call: **20**
- Maximum list items: **50**
- Maximum single string length: **2,000 characters**

## 2. Execution & Injection Prevention
- **Zero `eval()` / `new Function()`**: SML is parsed into typed TypeScript AST nodes and rendered purely with React components.
- **Zero raw HTML**: `dangerouslySetInnerHTML` is never used. Any `<script>`, `javascript:`, `vbscript:`, `data:text/html`, inline `on*=` handler, or CSS `expression()` pattern in arguments or properties is rejected by the validator.
- **Forbidden Property Keys**: Arguments named `dangerouslySetInnerHTML`, `innerHTML`, `onclick`, `onload`, `onerror`, `eval`, or `script` are blocked.

## 3. Navigation & Media Safety
- **Allowlisted Internal Routes**: `/`, `/discover`, `/courses`, `/swaps`, `/messages`, `/wallet`, `/profile`, `/admin`, `/approvals`. Protocol-relative (`//evil.com`) and arbitrary routes are blocked.
- **External Links**: Must be verified `https://` URLs with no embedded credentials; rendered with `target="_blank" rel="noopener noreferrer"`.
- **Media Safety**: `image()`, `video()`, and `audio()` accept only direct `https://` URLs or approved local `/assets/...` assets. `autoplay` is forced to `false`, `controls` default on, `<img>` uses `referrerPolicy="no-referrer"`, and media load/CORS failures degrade cleanly into styled fallback cards.

## 4. Authorization & Data Integrity
- SML announcements **cannot** mutate SkillCoins, user roles, courses, or Firestore documents.
- Only verified Administrators and the Owner may publish broadcasts (`broadcasts/{id}`) or read/write drafts (`announcementDrafts/{draftId}`), enforced by hardened Firestore Security Rules (`firestore.rules`).

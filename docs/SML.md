# SkillSwap Markup Language (SML) Overview

**SkillSwap Markup Language (SML)** is a declarative, AST-validated UI language built for SkillSwap site announcements (`header` banners and `popup` modals) and approved platform presentation components.

## Core Design Goals
1. **Declarative & Readable**: Compose structured banners, cards, typography, buttons, and media safely without writing raw HTML or JavaScript.
2. **AST Parsed & Validated First**: Every SML announcement is lexed (`src/sml/lexer.ts`), parsed into a bounded Abstract Syntax Tree (`src/sml/parser.ts`), and validated (`src/sml/validator.ts`) before saving to Firestore or rendering.
3. **Zero-Execution Sandbox**: Never calls `eval()`, `new Function()`, or `dangerouslySetInnerHTML`. React renders validated AST nodes directly.
4. **Backward Compatible**: Legacy plain-text `/broadcast header <msg>` and `/broadcast popup <msg>` commands continue working unchanged alongside Rich SML.

## Language Syntax

```sml
container(padding=16, radius=12) {
  badge("NEW", color="#4E5D42")
  heading("SkillSwap 2.0", level=1)
  paragraph("Discover curated courses and peer skill swaps.")
  image("https://cdn.example.com/banner.webp", width="100%", alt="Banner")
  video("https://cdn.example.com/demo.mp4", controls=true, autoplay=false)
  audio("https://cdn.example.com/audio.mp3", controls=true)
  row(gap=10) {
    button("Explore Courses", url="/courses", variant="primary")
    button("Discover Skills", url="/discover", variant="secondary")
  }
}
```

## Argument Conventions
- **Strings**: `"double quoted"` or `'single quoted'` with standard escapes (`\"`, `\\`, `\n`).
- **Numbers & Booleans**: native literals (`1`, `16`, `true`, `false`, `null`).
- **Lists & Objects**: `["Item A", "Item B"]` and `{ title: "A" }`.
- **Named Arguments**: `name=value` (e.g., `level=2`, `autoplay=false`, `url="/courses"`).
- **Empty Arguments**: empty parentheses (`divider()`).
- **Comments**: `// line comments` and `/* block comments */`.

## Core Implementation Files
- `src/sml/ast.ts` — AST structures, safety caps, and allowlisted routes.
- `src/sml/lexer.ts` — Line/column tokenizer.
- `src/sml/parser.ts` — Recursive-descent AST parser.
- `src/sml/catalogueData.ts` — 15 core primitives, 80 modules, 25 suffixes.
- `src/sml/registry.ts` — Canonical 2,015-entry registry and stats helpers.
- `src/sml/validator.ts` — AST security, URL, range, and status validator.
- `src/sml/renderer.tsx` — Safe React AST renderer with resilient media fallbacks.

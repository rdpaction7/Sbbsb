# SkillSwap Markup Language (SML) — Function Registry Reference

The SkillSwap SML Registry exports **2,015 unique canonical functions**:
- **15 Core Declarative Syntax Primitives** (`implemented`): `heading`, `colour`, `color`, `paragraph`, `text`, `image`, `video`, `audio`, `button`, `badge`, `container`, `row`, `column`, `divider`, `spacer`.
- **2,000 Module-Scoped Catalogue Functions** (`80 modules × 25 suffixes`):
  - **1,092 `implemented`**: All 21 declarative presentation suffixes (`Show`, `Hide`, `Title`, `Description`, `Label`, `Summary`, `Details`, `Badge`, `Card`, `List`, `Grid`, `Header`, `Footer`, `Empty`, `Loading`, `Error`, `Preview`, `Link`, `Count`, `Status`, `Stats`) across the 52 presentation, safe-media, and static-data modules.
  - **808 `planned`**: All 4 interactive action/filter/sort/search suffixes (`Action`, `Filter`, `Sort`, `Search`) on presentation modules (`208`) plus all 25 suffixes across the 24 `Motion`, `Interaction`, `Chart`, `DataTree`, `DataFilter`, `DataSort`, and `Calculator` modules (`600`). Render cleanly as safe preview cards with non-blocking validator warnings.
  - **100 `integration-dependent`**: All 25 suffixes across `ProfileCard`, `MediaEmbed`, `AudioVisualization`, and `DataExport`.

> Total `implemented`: **1,107** (`15 core + 1,092 catalogue`). Total registered: **2,015**.

## All 80 Catalogue Modules by Category

| Category | Count | Modules | Status Profile |
| --- | --- | --- | --- |
| **Text** | 4 | `Typography`, `TextDecoration`, `TextFlow`, `TextAccessibility` | 21 implemented / 4 planned per module |
| **Layout** | 6 | `Layout`, `FlexLayout`, `GridLayout`, `Positioning`, `ResponsiveLayout`, `Spacing` | 21 implemented / 4 planned per module |
| **Style** | 10 | `Color`, `Gradient`, `Background`, `Border`, `Shadow`, `Filter`, `Transform`, `Glass`, `Theme`, `StateStyle` | 21 implemented / 4 planned per module |
| **Components** | 17 | `Button`, `Link`, `Card`, `Badge`, `Alert`, `Tooltip`, `Modal`, `Navigation`, `Menu`, `Tabs`, `Accordion`, `List`, `Table`, `Timeline`, `Progress`, `Skeleton`, `Avatar` | 21 implemented / 4 planned per module |
| **SkillSwap** | 1 | `ProfileCard` | 25 integration-dependent |
| **Media** | 14 | `Image`, `ImageGallery`, `ImageTransform`, `ImageMetadata`, `Video`, `VideoCaption`, `VideoPlaylist`, `Audio`, `AudioPlaylist`, `MediaFallback`, `FileDisplay`, `FileAttachment` (21 impl / 4 planned) · `MediaEmbed`, `AudioVisualization` (25 integration-dep.) | Mixed (252 impl / 48 planned / 50 integration) |
| **Motion** | 5 | `Animation`, `Transition`, `MotionScroll`, `MotionPointer`, `MotionAccessibility` | 25 planned per module |
| **Interaction** | 14 | `Form`, `Input`, `Select`, `Checkbox`, `Radio`, `Switch`, `Slider`, `DatePicker`, `Validation`, `Search`, `Poll`, `Quiz`, `Survey`, `Feedback` | 25 planned per module |
| **Data** | 8 | `Metric`, `DataTable`, `DataList` (21 impl / 4 planned) · `Chart`, `DataTree`, `DataFilter`, `DataSort` (25 planned) · `DataExport` (25 integration-dep.) | Mixed (63 impl / 112 planned / 25 integration) |
| **Utilities** | 1 | `Calculator` | 25 planned |

## The 25 Canonical Suffixes
`<moduleCamelCase><Suffix>()` where `<Suffix>` is one of:
`Show`, `Hide`, `Title`, `Description`, `Label`, `Summary`, `Details`, `Badge`, `Card`, `List`, `Grid`, `Header`, `Footer`, `Empty`, `Loading`, `Error`, `Preview`, `Link`, `Action`, `Count`, `Status`, `Filter`, `Sort`, `Search`, `Stats`.

Use the in-app **SML Function Browser** (inside **Admin Console → Site Broadcast** and **Settings → Admin & SML Documentation**) to search, filter by status/module/category, copy, or insert any of the 2,015 functions.

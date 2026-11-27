import type { SmlCategory, SmlImplementationStatus, SmlParamSpec } from '@/src/sml/ast';

export interface SmlCorePrimitiveDef {
  name: string;
  module: string;
  category: SmlCategory;
  purpose: string;
  usage: string;
  supportsChildren: boolean;
  params: SmlParamSpec[];
}

export const CORE_SML_PRIMITIVES: SmlCorePrimitiveDef[] = [
  {
    name: 'heading',
    module: 'Core',
    category: 'Core',
    purpose: 'Render a semantic announcement heading (levels 1–4).',
    usage: 'heading("SkillSwap Update", level=1)',
    supportsChildren: false,
    params: [
      { name: 'text', positionalIndex: 0, kind: 'string', required: true, description: 'Heading text' },
      { name: 'level', kind: 'number', description: 'Heading level 1–4' },
      { name: 'color', kind: 'color', description: 'Optional validated CSS hex color' },
      { name: 'align', kind: 'string', description: 'left | center | right' },
    ],
  },
  {
    name: 'colour',
    module: 'Core',
    category: 'Core',
    purpose: 'Set accent tint color context or render a color swatch callout.',
    usage: 'colour("#4E5D42")',
    supportsChildren: true,
    params: [
      { name: 'value', positionalIndex: 0, kind: 'color', required: true, description: 'Validated hex/rgb accent color' },
      { name: 'label', kind: 'string', description: 'Optional swatch label' },
    ],
  },
  {
    name: 'color',
    module: 'Core',
    category: 'Core',
    purpose: 'Alias for colour(); set accent tint color context or render a color swatch.',
    usage: 'color("#8C6239")',
    supportsChildren: true,
    params: [
      { name: 'value', positionalIndex: 0, kind: 'color', required: true, description: 'Validated hex/rgb accent color' },
      { name: 'label', kind: 'string', description: 'Optional swatch label' },
    ],
  },
  {
    name: 'paragraph',
    module: 'Core',
    category: 'Core',
    purpose: 'Render clean body prose inside an announcement.',
    usage: 'paragraph("A new update is live.")',
    supportsChildren: false,
    params: [
      { name: 'text', positionalIndex: 0, kind: 'string', required: true, description: 'Paragraph text' },
      { name: 'color', kind: 'color', description: 'Optional validated text color' },
      { name: 'align', kind: 'string', description: 'left | center | right' },
    ],
  },
  {
    name: 'text',
    module: 'Core',
    category: 'Core',
    purpose: 'Render inline or muted text spans.',
    usage: 'text("Updated today", tone="muted")',
    supportsChildren: false,
    params: [
      { name: 'text', positionalIndex: 0, kind: 'string', required: true, description: 'Text string' },
      { name: 'tone', kind: 'string', description: 'default | muted | accent' },
      { name: 'color', kind: 'color', description: 'Optional validated color' },
      { name: 'bold', kind: 'boolean', description: 'Emphasize text weight' },
    ],
  },
  {
    name: 'image',
    module: 'Media',
    category: 'Core',
    purpose: 'Render a safe HTTPS image with no-referrer policy and fallback card.',
    usage: 'image("https://cdn.example.com/banner.webp", width="100%", alt="Update banner")',
    supportsChildren: false,
    params: [
      { name: 'url', positionalIndex: 0, kind: 'url', required: true, description: 'Direct HTTPS image URL' },
      { name: 'alt', kind: 'string', description: 'Accessible alt description' },
      { name: 'width', kind: 'string', description: 'Optional width percentage or px' },
      { name: 'caption', kind: 'string', description: 'Optional caption under image' },
    ],
  },
  {
    name: 'video',
    module: 'Media',
    category: 'Core',
    purpose: 'Render a safe HTTPS video player with user controls and autoplay disabled by default.',
    usage: 'video("https://cdn.example.com/demo.mp4", controls=true, autoplay=false)',
    supportsChildren: false,
    params: [
      { name: 'url', positionalIndex: 0, kind: 'url', required: true, description: 'Direct HTTPS video URL' },
      { name: 'controls', kind: 'boolean', description: 'Show playback controls (default true)' },
      { name: 'autoplay', kind: 'boolean', description: 'Disabled in announcements for visitor safety' },
      { name: 'poster', kind: 'url', description: 'Optional HTTPS poster image' },
      { name: 'title', kind: 'string', description: 'Video label or caption' },
    ],
  },
  {
    name: 'audio',
    module: 'Media',
    category: 'Core',
    purpose: 'Render a safe HTTPS audio player with controls and autoplay disabled.',
    usage: 'audio("https://cdn.example.com/audio.mp3", controls=true)',
    supportsChildren: false,
    params: [
      { name: 'url', positionalIndex: 0, kind: 'url', required: true, description: 'Direct HTTPS audio URL' },
      { name: 'controls', kind: 'boolean', description: 'Show audio controls (default true)' },
      { name: 'title', kind: 'string', description: 'Audio track title' },
    ],
  },
  {
    name: 'button',
    module: 'Components',
    category: 'Core',
    purpose: 'Render an action button pointing to an allowlisted internal route or verified HTTPS URL.',
    usage: 'button("Explore courses", url="/courses")',
    supportsChildren: false,
    params: [
      { name: 'label', positionalIndex: 0, kind: 'string', required: true, description: 'Button label' },
      { name: 'url', kind: 'url', description: 'Allowlisted route (/courses, /discover, etc.) or HTTPS URL' },
      { name: 'variant', kind: 'string', description: 'primary | secondary | accent' },
    ],
  },
  {
    name: 'badge',
    module: 'Components',
    category: 'Core',
    purpose: 'Render a compact inline status label with optional validated accent color.',
    usage: 'badge("NEW", color="#4E5D42")',
    supportsChildren: false,
    params: [
      { name: 'label', positionalIndex: 0, kind: 'string', required: true, description: 'Badge text' },
      { name: 'color', kind: 'color', description: 'Optional validated color' },
    ],
  },
  {
    name: 'container',
    module: 'Layout',
    category: 'Core',
    purpose: 'Group nested SML components with controlled padding, border, and surface tint.',
    usage: 'container(padding=16) { heading("Notice") paragraph("Details...") }',
    supportsChildren: true,
    params: [
      { name: 'padding', kind: 'number', description: 'Inner padding in px (0–40)' },
      { name: 'background', kind: 'color', description: 'Optional validated surface background' },
      { name: 'border', kind: 'color', description: 'Optional validated hairline border color' },
      { name: 'radius', kind: 'number', description: 'Corner radius in px (0–24)' },
    ],
  },
  {
    name: 'row',
    module: 'Layout',
    category: 'Core',
    purpose: 'Arrange nested SML components horizontally with automatic responsive wrapping.',
    usage: 'row(gap=12) { badge("LIVE") button("Open Courses", url="/courses") }',
    supportsChildren: true,
    params: [
      { name: 'gap', kind: 'number', description: 'Gap between items in px (0–32)' },
      { name: 'align', kind: 'string', description: 'start | center | end' },
    ],
  },
  {
    name: 'column',
    module: 'Layout',
    category: 'Core',
    purpose: 'Stack nested SML components vertically with consistent rhythm.',
    usage: 'column(gap=8) { heading("Summary") paragraph("Details") }',
    supportsChildren: true,
    params: [
      { name: 'gap', kind: 'number', description: 'Vertical gap in px (0–32)' },
    ],
  },
  {
    name: 'divider',
    module: 'Layout',
    category: 'Core',
    purpose: 'Insert a subtle hairline horizontal rule between announcement sections.',
    usage: 'divider()',
    supportsChildren: false,
    params: [
      { name: 'color', kind: 'color', description: 'Optional validated rule color' },
    ],
  },
  {
    name: 'spacer',
    module: 'Layout',
    category: 'Core',
    purpose: 'Insert bounded vertical breathing space (4–48px).',
    usage: 'spacer(size=12)',
    supportsChildren: false,
    params: [
      { name: 'size', positionalIndex: 0, kind: 'number', description: 'Height in px (4–48)' },
    ],
  },
];

export interface SmlSuffixDef {
  suffix: string;
  purposeTemplate: (topic: string) => string;
  usageExample: (camelPrefix: string) => string;
  interactiveOrComplex: boolean;
  supportsChildren: boolean;
  params: SmlParamSpec[];
}

export const SML_SUFFIXES: SmlSuffixDef[] = [
  { suffix: 'Show', purposeTemplate: (t) => `${t}: render or show the module's primary item.`, usageExample: (p) => `${p}Show()`, interactiveOrComplex: false, supportsChildren: true, params: [{ name: 'title', positionalIndex: 0, kind: 'string', description: 'Optional display title' }] },
  { suffix: 'Hide', purposeTemplate: (t) => `${t}: hide the module's primary item.`, usageExample: (p) => `${p}Hide()`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'reason', positionalIndex: 0, kind: 'string', description: 'Optional hidden note' }] },
  { suffix: 'Title', purposeTemplate: (t) => `${t}: render the module's title field.`, usageExample: (p) => `${p}Title("Example text")`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'text', positionalIndex: 0, kind: 'string', required: true, description: 'Title text' }, { name: 'color', kind: 'color', description: 'Optional color' }] },
  { suffix: 'Description', purposeTemplate: (t) => `${t}: render the module's description field.`, usageExample: (p) => `${p}Description("Example text")`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'text', positionalIndex: 0, kind: 'string', required: true, description: 'Description text' }] },
  { suffix: 'Label', purposeTemplate: (t) => `${t}: render a concise label for the module's item.`, usageExample: (p) => `${p}Label("Example text")`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'text', positionalIndex: 0, kind: 'string', required: true, description: 'Label text' }] },
  { suffix: 'Summary', purposeTemplate: (t) => `${t}: render a compact summary of the module's item.`, usageExample: (p) => `${p}Summary("Example text")`, interactiveOrComplex: false, supportsChildren: true, params: [{ name: 'text', positionalIndex: 0, kind: 'string', description: 'Summary text' }] },
  { suffix: 'Details', purposeTemplate: (t) => `${t}: render expanded details for the module's item.`, usageExample: (p) => `${p}Details("Example text")`, interactiveOrComplex: false, supportsChildren: true, params: [{ name: 'text', positionalIndex: 0, kind: 'string', description: 'Detailed copy' }, { name: 'title', kind: 'string', description: 'Section heading' }] },
  { suffix: 'Badge', purposeTemplate: (t) => `${t}: render a status badge for the module's item.`, usageExample: (p) => `${p}Badge("active", color="#22c55e")`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'text', positionalIndex: 0, kind: 'string', required: true, description: 'Badge text' }, { name: 'color', kind: 'color', description: 'Badge color' }] },
  { suffix: 'Card', purposeTemplate: (t) => `${t}: render the module's item as a card.`, usageExample: (p) => `${p}Card(title="Example", description="Details")`, interactiveOrComplex: false, supportsChildren: true, params: [{ name: 'title', kind: 'string', description: 'Card title' }, { name: 'description', kind: 'string', description: 'Card body' }, { name: 'color', kind: 'color', description: 'Optional accent' }] },
  { suffix: 'List', purposeTemplate: (t) => `${t}: render a list of module items.`, usageExample: (p) => `${p}List(["Item A", "Item B"])`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'items', positionalIndex: 0, kind: 'list', required: true, description: 'List of strings' }] },
  { suffix: 'Grid', purposeTemplate: (t) => `${t}: render module items in a responsive grid.`, usageExample: (p) => `${p}Grid(["Item A", "Item B"])`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'items', positionalIndex: 0, kind: 'list', required: true, description: 'Grid items' }, { name: 'columns', kind: 'number', description: '1–4 columns' }] },
  { suffix: 'Header', purposeTemplate: (t) => `${t}: render the module's header region.`, usageExample: (p) => `${p}Header()`, interactiveOrComplex: false, supportsChildren: true, params: [{ name: 'title', positionalIndex: 0, kind: 'string', description: 'Header text' }] },
  { suffix: 'Footer', purposeTemplate: (t) => `${t}: render the module's footer region.`, usageExample: (p) => `${p}Footer()`, interactiveOrComplex: false, supportsChildren: true, params: [{ name: 'text', positionalIndex: 0, kind: 'string', description: 'Footer text' }] },
  { suffix: 'Empty', purposeTemplate: (t) => `${t}: render the module's empty state.`, usageExample: (p) => `${p}Empty()`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'message', positionalIndex: 0, kind: 'string', description: 'Empty state caption' }] },
  { suffix: 'Loading', purposeTemplate: (t) => `${t}: render the module's loading state.`, usageExample: (p) => `${p}Loading()`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'label', positionalIndex: 0, kind: 'string', description: 'Loading label' }] },
  { suffix: 'Error', purposeTemplate: (t) => `${t}: render a safe module-specific error state.`, usageExample: (p) => `${p}Error()`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'message', positionalIndex: 0, kind: 'string', description: 'Error notice' }] },
  { suffix: 'Preview', purposeTemplate: (t) => `${t}: render a preview of the module's item.`, usageExample: (p) => `${p}Preview()`, interactiveOrComplex: false, supportsChildren: true, params: [{ name: 'title', positionalIndex: 0, kind: 'string', description: 'Preview title' }, { name: 'url', kind: 'url', description: 'Optional HTTPS preview media URL' }] },
  { suffix: 'Link', purposeTemplate: (t) => `${t}: render a safe link associated with the module's item.`, usageExample: (p) => `${p}Link("Open", url="/courses")`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'label', positionalIndex: 0, kind: 'string', required: true, description: 'Link text' }, { name: 'url', kind: 'url', required: true, description: 'Allowlisted route or HTTPS URL' }] },
  { suffix: 'Action', purposeTemplate: (t) => `${t}: render an approved action control for the module's item.`, usageExample: (p) => `${p}Action("Open", action="approvedActionId")`, interactiveOrComplex: true, supportsChildren: false, params: [{ name: 'label', positionalIndex: 0, kind: 'string', required: true, description: 'Action label' }, { name: 'action', kind: 'string', description: 'Approved action ID' }] },
  { suffix: 'Count', purposeTemplate: (t) => `${t}: display the module's item count from supplied authorized data.`, usageExample: (p) => `${p}Count(value=12)`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'value', kind: 'number', description: 'Numeric count' }, { name: 'label', kind: 'string', description: 'Count label' }] },
  { suffix: 'Status', purposeTemplate: (t) => `${t}: display the module's current status.`, usageExample: (p) => `${p}Status("active", color="#22c55e")`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'text', positionalIndex: 0, kind: 'string', description: 'Status string' }, { name: 'color', kind: 'color', description: 'Status indicator color' }] },
  { suffix: 'Filter', purposeTemplate: (t) => `${t}: configure safe presentation filtering for the module.`, usageExample: (p) => `${p}Filter(by="status")`, interactiveOrComplex: true, supportsChildren: false, params: [{ name: 'by', kind: 'string', description: 'Filter field' }] },
  { suffix: 'Sort', purposeTemplate: (t) => `${t}: configure safe ordering for module items.`, usageExample: (p) => `${p}Sort(by="newest")`, interactiveOrComplex: true, supportsChildren: false, params: [{ name: 'by', kind: 'string', description: 'Sort order' }] },
  { suffix: 'Search', purposeTemplate: (t) => `${t}: search module items using approved parameters.`, usageExample: (p) => `${p}Search(placeholder="Search...")`, interactiveOrComplex: true, supportsChildren: false, params: [{ name: 'placeholder', kind: 'string', description: 'Input hint' }] },
  { suffix: 'Stats', purposeTemplate: (t) => `${t}: render aggregate statistics from supplied authorized module data.`, usageExample: (p) => `${p}Stats(total=42, active=18)`, interactiveOrComplex: false, supportsChildren: false, params: [{ name: 'total', kind: 'number', description: 'Total value' }, { name: 'active', kind: 'number', description: 'Active value' }, { name: 'label', kind: 'string', description: 'Stat caption' }] },
];

export type ModuleKind = 'presentation' | 'planned' | 'integration';

export interface SmlModuleTuple {
  name: string;
  camel: string;
  category: Exclude<SmlCategory, 'Core'>;
  topic: string;
  kind: ModuleKind;
}

export const SML_MODULES: SmlModuleTuple[] = [
  // Text (4)
  { name: 'Typography', camel: 'typography', category: 'Text', topic: 'Typography and text presentation', kind: 'presentation' },
  { name: 'TextDecoration', camel: 'textDecoration', category: 'Text', topic: 'Text decoration and emphasis', kind: 'presentation' },
  { name: 'TextFlow', camel: 'textFlow', category: 'Text', topic: 'Text wrapping and flow', kind: 'presentation' },
  { name: 'TextAccessibility', camel: 'textAccessibility', category: 'Text', topic: 'Accessible text alternatives', kind: 'presentation' },

  // Layout (6)
  { name: 'Layout', camel: 'layout', category: 'Layout', topic: 'Containers and layout composition', kind: 'presentation' },
  { name: 'FlexLayout', camel: 'flexLayout', category: 'Layout', topic: 'Flexbox layout controls', kind: 'presentation' },
  { name: 'GridLayout', camel: 'gridLayout', category: 'Layout', topic: 'Grid layout controls', kind: 'presentation' },
  { name: 'Positioning', camel: 'positioning', category: 'Layout', topic: 'Element positioning', kind: 'presentation' },
  { name: 'ResponsiveLayout', camel: 'responsiveLayout', category: 'Layout', topic: 'Responsive layout behavior', kind: 'presentation' },
  { name: 'Spacing', camel: 'spacing', category: 'Layout', topic: 'Spacing and sizing', kind: 'presentation' },

  // Style (10)
  { name: 'Color', camel: 'color', category: 'Style', topic: 'Color assignment and palettes', kind: 'presentation' },
  { name: 'Gradient', camel: 'gradient', category: 'Style', topic: 'Gradient generation and configuration', kind: 'presentation' },
  { name: 'Background', camel: 'background', category: 'Style', topic: 'Background styling', kind: 'presentation' },
  { name: 'Border', camel: 'border', category: 'Style', topic: 'Border styling', kind: 'presentation' },
  { name: 'Shadow', camel: 'shadow', category: 'Style', topic: 'Shadow and depth effects', kind: 'presentation' },
  { name: 'Filter', camel: 'filter', category: 'Style', topic: 'Visual filters', kind: 'presentation' },
  { name: 'Transform', camel: 'transform', category: 'Style', topic: 'Geometric transforms', kind: 'presentation' },
  { name: 'Glass', camel: 'glass', category: 'Style', topic: 'Glass and translucency effects', kind: 'presentation' },
  { name: 'Theme', camel: 'theme', category: 'Style', topic: 'Theme and design tokens', kind: 'presentation' },
  { name: 'StateStyle', camel: 'stateStyle', category: 'Style', topic: 'State-dependent styling', kind: 'presentation' },

  // Components (17)
  { name: 'Button', camel: 'button', category: 'Components', topic: 'Button components', kind: 'presentation' },
  { name: 'Link', camel: 'link', category: 'Components', topic: 'Link components and navigation', kind: 'presentation' },
  { name: 'Card', camel: 'card', category: 'Components', topic: 'Card components', kind: 'presentation' },
  { name: 'Badge', camel: 'badge', category: 'Components', topic: 'Badges and chips', kind: 'presentation' },
  { name: 'Alert', camel: 'alert', category: 'Components', topic: 'Alerts and notices', kind: 'presentation' },
  { name: 'Tooltip', camel: 'tooltip', category: 'Components', topic: 'Tooltips and popovers', kind: 'presentation' },
  { name: 'Modal', camel: 'modal', category: 'Components', topic: 'Modal and dialog components', kind: 'presentation' },
  { name: 'Navigation', camel: 'navigation', category: 'Components', topic: 'Navigation components', kind: 'presentation' },
  { name: 'Menu', camel: 'menu', category: 'Components', topic: 'Menus and command menus', kind: 'presentation' },
  { name: 'Tabs', camel: 'tabs', category: 'Components', topic: 'Tabs and tab panels', kind: 'presentation' },
  { name: 'Accordion', camel: 'accordion', category: 'Components', topic: 'Accordion components', kind: 'presentation' },
  { name: 'List', camel: 'list', category: 'Components', topic: 'Lists and list items', kind: 'presentation' },
  { name: 'Table', camel: 'table', category: 'Components', topic: 'Tables and table cells', kind: 'presentation' },
  { name: 'Timeline', camel: 'timeline', category: 'Components', topic: 'Timelines and milestones', kind: 'presentation' },
  { name: 'Progress', camel: 'progress', category: 'Components', topic: 'Progress indicators', kind: 'presentation' },
  { name: 'Skeleton', camel: 'skeleton', category: 'Components', topic: 'Loading skeletons', kind: 'presentation' },
  { name: 'Avatar', camel: 'avatar', category: 'Components', topic: 'Avatar presentation', kind: 'presentation' },

  // SkillSwap (1)
  { name: 'ProfileCard', camel: 'profileCard', category: 'SkillSwap', topic: 'Public profile cards', kind: 'integration' },

  // Media (14)
  { name: 'Image', camel: 'image', category: 'Media', topic: 'Image rendering and presentation', kind: 'presentation' },
  { name: 'ImageGallery', camel: 'imageGallery', category: 'Media', topic: 'Image galleries', kind: 'presentation' },
  { name: 'ImageTransform', camel: 'imageTransform', category: 'Media', topic: 'Image presentation transforms', kind: 'presentation' },
  { name: 'ImageMetadata', camel: 'imageMetadata', category: 'Media', topic: 'Image metadata and attribution', kind: 'presentation' },
  { name: 'Video', camel: 'video', category: 'Media', topic: 'Video playback and streaming', kind: 'presentation' },
  { name: 'VideoCaption', camel: 'videoCaption', category: 'Media', topic: 'Video captions and subtitles', kind: 'presentation' },
  { name: 'VideoPlaylist', camel: 'videoPlaylist', category: 'Media', topic: 'Video playlists and chapters', kind: 'presentation' },
  { name: 'Audio', camel: 'audio', category: 'Media', topic: 'Audio playback and streaming', kind: 'presentation' },
  { name: 'AudioPlaylist', camel: 'audioPlaylist', category: 'Media', topic: 'Audio playlists and tracks', kind: 'presentation' },
  { name: 'AudioVisualization', camel: 'audioVisualization', category: 'Media', topic: 'Audio visualization', kind: 'integration' },
  { name: 'MediaEmbed', camel: 'mediaEmbed', category: 'Media', topic: 'Approved media embeds', kind: 'integration' },
  { name: 'MediaFallback', camel: 'mediaFallback', category: 'Media', topic: 'Media fallback and error states', kind: 'presentation' },
  { name: 'FileDisplay', camel: 'fileDisplay', category: 'Media', topic: 'File presentation', kind: 'presentation' },
  { name: 'FileAttachment', camel: 'fileAttachment', category: 'Media', topic: 'File attachments', kind: 'presentation' },

  // Motion (5)
  { name: 'Animation', camel: 'animation', category: 'Motion', topic: 'Animation primitives', kind: 'planned' },
  { name: 'Transition', camel: 'transition', category: 'Motion', topic: 'Transition configuration', kind: 'planned' },
  { name: 'MotionScroll', camel: 'motionScroll', category: 'Motion', topic: 'Scroll-triggered motion', kind: 'planned' },
  { name: 'MotionPointer', camel: 'motionPointer', category: 'Motion', topic: 'Pointer and hover motion', kind: 'planned' },
  { name: 'MotionAccessibility', camel: 'motionAccessibility', category: 'Motion', topic: 'Reduced-motion controls', kind: 'planned' },

  // Interaction (14)
  { name: 'Form', camel: 'form', category: 'Interaction', topic: 'Form composition', kind: 'planned' },
  { name: 'Input', camel: 'input', category: 'Interaction', topic: 'Text and typed inputs', kind: 'planned' },
  { name: 'Select', camel: 'select', category: 'Interaction', topic: 'Selection controls', kind: 'planned' },
  { name: 'Checkbox', camel: 'checkbox', category: 'Interaction', topic: 'Checkbox controls', kind: 'planned' },
  { name: 'Radio', camel: 'radio', category: 'Interaction', topic: 'Radio controls', kind: 'planned' },
  { name: 'Switch', camel: 'switch', category: 'Interaction', topic: 'Switch controls', kind: 'planned' },
  { name: 'Slider', camel: 'slider', category: 'Interaction', topic: 'Slider controls', kind: 'planned' },
  { name: 'DatePicker', camel: 'datePicker', category: 'Interaction', topic: 'Date and time controls', kind: 'planned' },
  { name: 'Validation', camel: 'validation', category: 'Interaction', topic: 'Input validation presentation', kind: 'planned' },
  { name: 'Search', camel: 'search', category: 'Interaction', topic: 'Search UI and suggestions', kind: 'planned' },
  { name: 'Poll', camel: 'poll', category: 'Interaction', topic: 'Poll presentation and voting UI', kind: 'planned' },
  { name: 'Quiz', camel: 'quiz', category: 'Interaction', topic: 'Quiz presentation', kind: 'planned' },
  { name: 'Survey', camel: 'survey', category: 'Interaction', topic: 'Survey presentation', kind: 'planned' },
  { name: 'Feedback', camel: 'feedback', category: 'Interaction', topic: 'Feedback components', kind: 'planned' },

  // Data (8)
  { name: 'Chart', camel: 'chart', category: 'Data', topic: 'Charts and data visualization', kind: 'planned' },
  { name: 'Metric', camel: 'metric', category: 'Data', topic: 'Metric and KPI presentation', kind: 'presentation' },
  { name: 'DataTable', camel: 'dataTable', category: 'Data', topic: 'Structured data tables', kind: 'presentation' },
  { name: 'DataList', camel: 'dataList', category: 'Data', topic: 'Structured data lists', kind: 'presentation' },
  { name: 'DataTree', camel: 'dataTree', category: 'Data', topic: 'Hierarchical data display', kind: 'planned' },
  { name: 'DataFilter', camel: 'dataFilter', category: 'Data', topic: 'Data filtering presentation', kind: 'planned' },
  { name: 'DataSort', camel: 'dataSort', category: 'Data', topic: 'Data sorting presentation', kind: 'planned' },
  { name: 'DataExport', camel: 'dataExport', category: 'Data', topic: 'Data export presentation', kind: 'integration' },

  // Utilities (1)
  { name: 'Calculator', camel: 'calculator', category: 'Utilities', topic: 'Safe calculations', kind: 'planned' },
];

export function resolveCatalogueFunctionStatus(
  moduleKind: ModuleKind,
  interactiveSuffix: boolean
): SmlImplementationStatus {
  if (moduleKind === 'integration') return 'integration-dependent';
  if (moduleKind === 'planned') return 'planned';
  return interactiveSuffix ? 'planned' : 'implemented';
}

import type { Course, CourseLesson, CourseLevel } from '@/src/types';

export const EMBEDDED_COURSE_ID_PREFIX = 'kb-course-';

export function isEmbeddedCourseId(courseId: string): boolean {
  return courseId.startsWith(EMBEDDED_COURSE_ID_PREFIX);
}

interface EmbeddedCourseSeed {
  id: string;
  slug: string;
  creatorId: string;
  creatorName: string;
  title: string;
  category: string;
  level: CourseLevel;
  views: number;
  enrollments: number;
  summary: string;
  steps: [string, string, string];
  plateTitle: string;
  plateMetrics: [string, string, string, string];
  hasAudio: boolean;
  audioTitle?: string;
  exercisePrompt: string;
}

const EMBEDDED_COURSE_SEEDS: EmbeddedCourseSeed[] = [
  // --- Design & Typography (5) ---
  {
    id: 'kb-course-01-swiss-grids',
    slug: 'swiss-grids',
    creatorId: 'kb-instructor-elena',
    creatorName: 'Elena Vance',
    title: 'Swiss Editorial Grid Systems & Measure',
    category: 'Design & Typography',
    level: 'Intermediate',
    views: 318,
    enrollments: 84,
    summary:
      'Build calm multi-column print and web layouts using modular intervals, optical measure, and typographic hierarchy.',
    steps: [
      'Set body measure between 55 and 72 characters for relaxed horizontal eye travel.',
      'Anchor column gutters on an 8px baseline rhythm to unify margins and captions.',
      'Use asymmetric 12-column spans to separate quiet navigation from primary prose.',
    ],
    plateTitle: 'Modular 12-Column Baseline & Margin Ratios',
    plateMetrics: ['Measure: 62 ch', 'Baseline: 8 px', 'Ratio: 1.414', 'Gutter: 24 px'],
    hasAudio: false,
    exercisePrompt:
      'Draft a two-page editorial spread using a 12-column grid where column 1–3 hold quiet marginalia and columns 4–11 carry 62-character prose.',
  },
  {
    id: 'kb-course-02-type-pairing',
    slug: 'type-pairing',
    creatorId: 'kb-instructor-clara',
    creatorName: 'Clara Lindqvist',
    title: 'Serif & Sans-Serif Pairing Foundations',
    category: 'Design & Typography',
    level: 'Beginner',
    views: 274,
    enrollments: 71,
    summary:
      'Contrast x-height, stroke modulation, and humanist terminals to pair display serifs with clean UI sans typefaces.',
    steps: [
      'Match x-height proportions so inline headings and captions share visual weight.',
      'Pair expressive editorial serifs with neutral geometric or humanist sans bodies.',
      'Reserve tabular monospace numerals for balances, timestamps, and metrics.',
    ],
    plateTitle: 'x-Height Alignment & Contrast Matrix',
    plateMetrics: ['Display: Serif', 'Body: Humanist', 'Metrics: Mono', 'Line: 1.5x'],
    hasAudio: false,
    exercisePrompt:
      'Compare two specimen cards side by side at 16px body size: test one tight serif heading pair and verify tabular numeral alignment in pricing tables.',
  },
  {
    id: 'kb-course-03-color-palettes',
    slug: 'color-palettes',
    creatorId: 'kb-instructor-mateo',
    creatorName: 'Mateo Alvarez',
    title: 'Warm Editorial Color Systems & Contrast',
    category: 'Design & Typography',
    level: 'Beginner',
    views: 245,
    enrollments: 63,
    summary:
      'Craft parchment surfaces, deep espresso inks, and accessible WCAG AA accents without harsh neon saturation.',
    steps: [
      'Start with warm paper neutrals (#FAF7F2) instead of pure digital white (#FFFFFF).',
      'Maintain at least 4.5:1 luminance contrast on body copy and interactive labels.',
      'Limit brand accents to one primary warm tone and one semantic sage/rust pair.',
    ],
    plateTitle: 'Luminance Ramp & WCAG AA Surface Contrast',
    plateMetrics: ['Paper: #FAF7F2', 'Ink: #231B15', 'Bronze: #8C6239', 'Ratio: 13.8:1'],
    hasAudio: false,
    exercisePrompt:
      'Build a 5-swatch surface ramp (canvas, elevated card, hairline border, primary ink, muted caption) and verify every text pair exceeds 4.5:1 contrast.',
  },
  {
    id: 'kb-course-04-bookbinding',
    slug: 'bookbinding',
    creatorId: 'kb-instructor-henri',
    creatorName: 'Henri Moreau',
    title: 'Saddle-Stitch Zines & Print Production',
    category: 'Design & Typography',
    level: 'Intermediate',
    views: 189,
    enrollments: 49,
    summary:
      'Prepare multi-signature spreads, full-bleed trim allowances, paper grain direction, and linen thread binding.',
    steps: [
      'Align paper grain parallel to the spine fold to prevent rippled pages.',
      'Add 3mm outer bleed and inner creep compensation on thick booklets.',
      'Score heavy 250gsm cover stock before folding and sewing three-hole pamphlet stitches.',
    ],
    plateTitle: 'Imposition Folding & 3-Hole Pamphlet Stitch',
    plateMetrics: ['Bleed: 3.0 mm', 'Grain: Short', 'Cover: 250 gsm', 'Thread: Waxed'],
    hasAudio: false,
    exercisePrompt:
      'Fold a 16-page dummy signature from four sheets, test paper grain bend resistance, and bind the spine with a figure-eight waxed linen knot.',
  },
  {
    id: 'kb-course-05-ui-typography',
    slug: 'ui-typography',
    creatorId: 'kb-instructor-priya',
    creatorName: 'Priya Nair',
    title: 'Responsive Mobile & Desktop UI Hierarchy',
    category: 'Design & Typography',
    level: 'Intermediate',
    views: 292,
    enrollments: 79,
    summary:
      'Scale fluid headlines, touch-safe button labels, and quiet metadata strips seamlessly across phones and wide monitors.',
    steps: [
      'Separate metadata with quiet middots instead of decorative pill clutter.',
      'Keep interactive tap targets at least 44px high with clear active contrast.',
      'Clamp fluid H1/H2 type scales cleanly between 360px mobile and 1440px desktop.',
    ],
    plateTitle: 'Breakpoint Type Scale & Touch Ergonomics',
    plateMetrics: ['Min Tap: 44 px', 'Body: 15-16 px', 'H1: 36-48 px', 'Max Chars: 68'],
    hasAudio: false,
    exercisePrompt:
      'Audit a mobile screen at 375px width: replace any stacked badge clutter with middot metadata and confirm primary actions reach 44px height.',
  },

  // --- Software Architecture (5) ---
  {
    id: 'kb-course-06-ts-domain',
    slug: 'ts-domain',
    creatorId: 'kb-instructor-marcus',
    creatorName: 'Marcus Chen',
    title: 'TypeScript Domain Modeling & Invariants',
    category: 'Software Architecture',
    level: 'Advanced',
    views: 340,
    enrollments: 92,
    summary:
      'Encode business rules directly into discriminated unions, pure transition functions, and atomic transaction ledgers.',
    steps: [
      'Model illegal states as unrepresentable with strict discriminated union types.',
      'Keep domain state transitions pure and deterministic before persistence.',
      'Pair every balance mutation with an immutable append-only ledger entry.',
    ],
    plateTitle: 'Discriminated State Transitions & Invariant Guards',
    plateMetrics: ['Strict: TS 7', 'State: Union', 'Ledger: Append', 'Tx: Atomic'],
    hasAudio: false,
    exercisePrompt:
      'Refactor a boolean-flag status object into a three-state discriminated union and write an exhaustive switch guard with `never` checking.',
  },
  {
    id: 'kb-course-07-event-apis',
    slug: 'event-apis',
    creatorId: 'kb-instructor-devon',
    creatorName: 'Devon Brooks',
    title: 'Event-Driven APIs & Idempotent Queues',
    category: 'Software Architecture',
    level: 'Advanced',
    views: 261,
    enrollments: 68,
    summary:
      'Design retry-safe webhooks, deterministic idempotency keys, and dead-letter recovery pipelines for resilient services.',
    steps: [
      'Derive deterministic composite IDs (entity_actor) to stop duplicate writes.',
      'Separate fast request acknowledgment from asynchronous worker processing.',
      'Apply exponential backoff with jitter and bounded dead-letter inspection.',
    ],
    plateTitle: 'Idempotency Key Flow & Outbox Pattern',
    plateMetrics: ['Retries: Exp+J', 'Key: Composite', 'Outbox: Atomic', 'SLA: 99.95%'],
    hasAudio: false,
    exercisePrompt:
      'Design a duplicate-safe enrollment handler using a deterministic document ID and sketch its retry backoff curve across 5 attempts.',
  },
  {
    id: 'kb-course-08-zero-trust',
    slug: 'zero-trust',
    creatorId: 'kb-instructor-nadia',
    creatorName: 'Nadia Kouri',
    title: 'Zero-Trust Auth & Security Rules Design',
    category: 'Software Architecture',
    level: 'Intermediate',
    views: 309,
    enrollments: 88,
    summary:
      'Enforce field-level whitelists, token verification, and cross-document invariants across client-server boundaries.',
    steps: [
      'Default-deny every collection and authorize reads/writes by verified UID claims.',
      'Restrict client updates with affectedKeys whitelists and immutable owner fields.',
      'Recompute prices, balances, and permissions server-side—never trust client payloads.',
    ],
    plateTitle: 'Default-Deny Rule Matrix & Field Whitelists',
    plateMetrics: ['Posture: Deny', 'Auth: Verified', 'Fields: Strict', 'Audit: On'],
    hasAudio: false,
    exercisePrompt:
      'Write a field-level update rule that allows an author to revise `title` and `description` while locking `creatorId`, `status`, and `price` immutable.',
  },
  {
    id: 'kb-course-09-local-first',
    slug: 'local-first',
    creatorId: 'kb-instructor-kenji',
    creatorName: 'Kenji Sato',
    title: 'Local-First Sync & Optimistic State',
    category: 'Software Architecture',
    level: 'Intermediate',
    views: 218,
    enrollments: 54,
    summary:
      'Keep interfaces snappy offline with optimistic queues, deterministic conflict resolution, and clean cache revalidation.',
    steps: [
      'Render optimistic local updates immediately while queuing durable background writes.',
      'Track monotonic timestamps or Lamport counters for predictable conflict merges.',
      'Surface clear rollback recovery when a server constraint rejects a mutation.',
    ],
    plateTitle: 'Optimistic Mutation Lifecycle & Rollback Queue',
    plateMetrics: ['Latency: <16ms', 'Sync: Delta', 'Cache: Indexed', 'Merge: LWW'],
    hasAudio: false,
    exercisePrompt:
      'Trace an offline bookmark toggle that writes locally first, syncs when connectivity returns, and cleanly rolls back on server rejection.',
  },
  {
    id: 'kb-course-10-realtime-apis',
    slug: 'realtime-apis',
    creatorId: 'kb-instructor-hannah',
    creatorName: 'Hannah Weber',
    title: 'Clean REST Endpoints & Streaming Proxies',
    category: 'Software Architecture',
    level: 'Beginner',
    views: 254,
    enrollments: 67,
    summary:
      'Build clean HTTP range-streaming routes, explicit JSON error contracts, and cache-safe header policies in Express.',
    steps: [
      'Validate URL parameters, MIME types, and byte-range headers cleanly at the edge.',
      'Return consistent structured JSON errors with accurate HTTP status codes.',
      'Stream large binary payloads rather than buffering full files into memory.',
    ],
    plateTitle: 'HTTP Range Streaming & Safe Proxy Boundaries',
    plateMetrics: ['Status: 206', 'Buffer: Stream', 'Errors: JSON', 'Cache: Explicit'],
    hasAudio: false,
    exercisePrompt:
      'Implement a safe HTTP `206 Partial Content` range parser that clamps end bytes and rejects malformed header ranges with `416`.',
  },

  // --- Ceramics & Studio Craft (4) ---
  {
    id: 'kb-course-11-wheel-centering',
    slug: 'wheel-centering',
    creatorId: 'kb-instructor-sora',
    creatorName: 'Sora Takahashi',
    title: 'Centering Clay & Cylinder Throwing Basics',
    category: 'Ceramics & Studio Craft',
    level: 'Beginner',
    views: 388,
    enrollments: 112,
    summary:
      'Master spiral wedging, body-anchored centering, even wall pulls, and crisp rim compression on the pottery wheel.',
    steps: [
      'Spiral wedge 850g stoneware 25 times to remove air pockets and align platelets.',
      'Brace elbows firmly into your ribs so clay submits to posture, not wrist strain.',
      'Pull walls smoothly in three passes and compress the lip with damp chamois.',
    ],
    plateTitle: 'Cylinder Cross-Section & Wall Thickness Guide',
    plateMetrics: ['Clay: 850 g', 'Base: 8 mm', 'Wall: 5 mm', 'Speed: Med-Low'],
    hasAudio: false,
    exercisePrompt:
      'Throw three 850g stoneware cylinders in one session, wire each vertically in half, and inspect base-to-rim wall taper uniformity.',
  },
  {
    id: 'kb-course-12-ash-glazes',
    slug: 'ash-glazes',
    creatorId: 'kb-instructor-sora',
    creatorName: 'Sora Takahashi',
    title: 'Natural Wood-Ash Glazes & Firing Curves',
    category: 'Ceramics & Studio Craft',
    level: 'Intermediate',
    views: 267,
    enrollments: 74,
    summary:
      'Wash hardwood ash, blend triaxial feldspar-clay recipes, and read Cone 10 reduction firing atmospheres.',
    steps: [
      'Wash raw hardwood ash three times in clean water to leach caustic alkalis.',
      'Test 40% ash, 40% potash feldspar, and 20% ball clay on upright test tiles.',
      'Hold reduction cleanly between Cone 08 and Cone 10 for warm celadon pooling.',
    ],
    plateTitle: 'Triaxial Wood-Ash Blend & Cone 10 Firing Curve',
    plateMetrics: ['Ash: 40%', 'Feldspar: 40%', 'Ball Clay: 20%', 'Peak: 1300 C'],
    hasAudio: false,
    exercisePrompt:
      'Mix a 100g 40/40/20 test batch over grogged stoneware tiles with horizontal flutes to measure glaze melt fluidity and breaking edges.',
  },
  {
    id: 'kb-course-13-slab-vessels',
    slug: 'slab-vessels',
    creatorId: 'kb-instructor-maeve',
    creatorName: "Maeve O'Connor",
    title: 'Architectural Slab Vessels & Joinery',
    category: 'Ceramics & Studio Craft',
    level: 'Beginner',
    views: 212,
    enrollments: 58,
    summary:
      'Roll uniform leather-hard slabs, bevel mitered seams, and build crisp geometric mugs, platters, and planters.',
    steps: [
      'Roll slabs in alternating directions between 6mm wooden thickness slats.',
      'Let slabs firm to leather-hard before cutting 45-degree beveled miter joints.',
      'Score deeply, apply thick vinegar slip, and reinforce interior seams with thin coils.',
    ],
    plateTitle: '45-Degree Miter Joinery & Leather-Hard Timing',
    plateMetrics: ['Slab: 6 mm', 'Bevel: 45 deg', 'Dry: Slow', 'Seams: Coiled'],
    hasAudio: false,
    exercisePrompt:
      'Construct an octagonal slab planter using 45-degree mitered corners, compressed interior coils, and slow tented plastic drying.',
  },
  {
    id: 'kb-course-14-kiln-cones',
    slug: 'kiln-cones',
    creatorId: 'kb-instructor-tomas',
    creatorName: 'Tomas Novak',
    title: 'Kiln Loading, Heatwork & Cones Guide',
    category: 'Ceramics & Studio Craft',
    level: 'Intermediate',
    views: 195,
    enrollments: 51,
    summary:
      'Understand heatwork vs temperature, pack witness cone packs accurately, and protect shelves with reliable kiln wash.',
    steps: [
      'Place three-cone witness packs (guide, firing, guard) on top, middle, and bottom shelves.',
      'Leave at least 25mm clearance around heating elements and thermocouple probes.',
      'Candling at 90 C drives residual moisture out safely before the 573 C quartz inversion.',
    ],
    plateTitle: 'Quartz Inversion Safety & Witness Cone Angles',
    plateMetrics: ['Candle: 90 C', 'Quartz: 573 C', 'Cone: 6 / 10', 'Wash: 50/50'],
    hasAudio: false,
    exercisePrompt:
      'Log a complete firing schedule with hold times, top-to-bottom witness cone bend clock angles, and shelf thermocouple variance.',
  },

  // --- Audio & Music Production (4) ---
  {
    id: 'kb-course-15-subtractive-synth',
    slug: 'subtractive-synth',
    creatorId: 'kb-instructor-julian',
    creatorName: 'Julian Mercer',
    title: 'Subtractive Synthesis & Filter Envelopes',
    category: 'Audio & Music Production',
    level: 'Beginner',
    views: 314,
    enrollments: 89,
    summary:
      'Shape warm analog leads and pads using detuned oscillators, 24dB ladder filters, and expressive ADSR modulation.',
    steps: [
      'Detune twin sawtooth oscillators +6 and -6 cents for lush natural chorus width.',
      'Sculpt transient bite with a snappy filter decay envelope over a soft sustain bed.',
      'Add subtle triangle LFO vibrato delayed by 300ms for organic phrasing.',
    ],
    plateTitle: 'Oscillator Detune & 24dB Low-Pass Envelope',
    plateMetrics: ['Osc: 2x Saw', 'Detune: +-6c', 'Filter: 24dB', 'Attack: 18 ms'],
    hasAudio: true,
    audioTitle: 'Sawtooth Harmonic Sweep & Pad Interval Demo',
    exercisePrompt:
      'Patch an expressive brass-pad morph by raising filter cutoff attack to 180ms and comparing +4c vs +10c detune beating speeds.',
  },
  {
    id: 'kb-course-16-acoustic-miking',
    slug: 'acoustic-miking',
    creatorId: 'kb-instructor-julian',
    creatorName: 'Julian Mercer',
    title: 'Acoustic Guitar Miking & Stereo Width',
    category: 'Audio & Music Production',
    level: 'Intermediate',
    views: 229,
    enrollments: 61,
    summary:
      'Capture balanced fingerstyle tone using 12th-fret condenser placement, phase-checked XY pairs, and room reflections.',
    steps: [
      'Aim a small-diaphragm cardioid mic 22cm from the 12th fret to avoid soundhole boom.',
      'Follow the 3:1 distance rule whenever blending a second body or room microphone.',
      'Flip polarity briefly while monitoring mono to confirm full, non-hollow low mids.',
    ],
    plateTitle: '12th-Fret Placement & 3:1 Phase Rule',
    plateMetrics: ['Dist: 22 cm', 'Target: 12th', 'Ratio: 3:1', 'HPF: 75 Hz'],
    hasAudio: true,
    audioTitle: 'Warm Acoustic Chord Voicing & Stereo Decay Study',
    exercisePrompt:
      'Record three 15-second fingerstyle takes at 15cm, 22cm, and 35cm from the 12th fret, level-match them, and compare midrange focus in mono.',
  },
  {
    id: 'kb-course-17-eq-headroom',
    slug: 'eq-headroom',
    creatorId: 'kb-instructor-camille',
    creatorName: 'Camille Laurent',
    title: 'EQ Carving, Bus Headroom & Clean Mixes',
    category: 'Audio & Music Production',
    level: 'Intermediate',
    views: 284,
    enrollments: 76,
    summary:
      'Clear mud around 250Hz, preserve -6dBFS master headroom, and lock bass and kick pockets cleanly without brickwalling.',
    steps: [
      'Gain-stage stems to -18dBFS RMS so bus compressors react smoothly.',
      'Use gentle subtractive EQ notches before boosting presence above 4kHz.',
      'High-pass non-bass tracks conservatively so low-end energy stays focused.',
    ],
    plateTitle: 'Frequency Pocket Allocation & Gain Staging',
    plateMetrics: ['RMS: -18 dBFS', 'Peak: -6 dBFS', 'Mud Cut: 260Hz', 'Glue: 2:1'],
    hasAudio: true,
    audioTitle: 'Clean Headroom & Harmonic Balance Reference Tone',
    exercisePrompt:
      'Balance kick, bass, chords, and vocal stem on a raw mix while keeping the stereo master peak strictly below -6.0 dBFS before any limiter.',
  },
  {
    id: 'kb-course-18-tape-loops',
    slug: 'tape-loops',
    creatorId: 'kb-instructor-lukas',
    creatorName: 'Lukas Lindholm',
    title: 'Ambient Tape Loops & Gentle Saturation',
    category: 'Audio & Music Production',
    level: 'Advanced',
    views: 203,
    enrollments: 48,
    summary:
      'Compose evolving polyrhythmic soundscapes using asynchronous loop lengths, soft even-order saturation, and filtering.',
    steps: [
      'Layer three non-integer loop lengths (5s, 7s, 11s) so phrasing continually shifts.',
      'Round brittle digital transients with warm tape saturation and gentle 8kHz roll-off.',
      'Automate reverb pre-delay and pan drift slowly over eight-bar intervals.',
    ],
    plateTitle: 'Asynchronous Loop Polyrhythm & Tape Curve',
    plateMetrics: ['Loops: 5/7/11s', 'Roll-off: 8kHz', 'Saturation: +3dB', 'Mod: Slow'],
    hasAudio: true,
    audioTitle: 'Asynchronous Ambient Drone & Chime Loop Study',
    exercisePrompt:
      'Bounce three 5s, 7s, and 11s tonal phrases from one scale, route them through soft low-pass saturation, and let them evolve for two minutes.',
  },

  // --- Languages & Writing (4) ---
  {
    id: 'kb-course-19-japanese-phrases',
    slug: 'japanese-phrases',
    creatorId: 'kb-instructor-aoi',
    creatorName: 'Aoi Nakamura',
    title: 'Conversational Japanese for Everyday Craft',
    category: 'Languages & Writing',
    level: 'Beginner',
    views: 356,
    enrollments: 97,
    summary:
      'Build natural greeting cadence, polite -masu stems, and studio conversation flow with clear mora rhythm drills.',
    steps: [
      'Give every mora equal rhythmic timing (ko-n-ni-chi-wa = 5 even beats).',
      'Master essential studio phrases for asking, thanking, and clarifying politely.',
      'Anchor new verbs in short real-life dialogue pairs rather than isolated lists.',
    ],
    plateTitle: 'Even Mora Timing & Polite -Masu Framework',
    plateMetrics: ['Timing: 1:1', 'Register: -masu', 'Beats: 5 Mora', 'Pitch: Clear'],
    hasAudio: true,
    audioTitle: 'Mora Cadence & 5-Beat Rhythm Listening Drill',
    exercisePrompt:
      'Speak five studio greeting pairs aloud using a steady 1:1 metronome pulse for each mora syllable, then record and verify even spacing.',
  },
  {
    id: 'kb-course-20-essay-craft',
    slug: 'essay-craft',
    creatorId: 'kb-instructor-arthur',
    creatorName: 'Arthur Bennett',
    title: 'Personal Essay Structure & Narrative Arc',
    category: 'Languages & Writing',
    level: 'Intermediate',
    views: 248,
    enrollments: 66,
    summary:
      'Transform loose journal fragments into vivid essays anchored in sensory detail, earned reflection, and crisp pacing.',
    steps: [
      'Open inside a concrete scene with tactile verbs rather than abstract summary.',
      'Alternate close narrative moments with reflective zoom-outs every two pages.',
      'Read your penultimate draft aloud to prune filler adverbs and flat transitions.',
    ],
    plateTitle: 'Scene-to-Reflection Narrative Architecture',
    plateMetrics: ['Hook: Concrete', 'Voice: Active', 'Beats: 4 Acts', 'Read: Aloud'],
    hasAudio: true,
    audioTitle: 'Sentence Cadence & Pacing Metronome Study',
    exercisePrompt:
      'Rewrite a 150-word abstract opening paragraph into a grounded sensory scene with zero adjectives ending in -ly.',
  },
  {
    id: 'kb-course-21-spanish-rhythm',
    slug: 'spanish-rhythm',
    creatorId: 'kb-instructor-sofia',
    creatorName: 'Sofia Morales',
    title: 'Conversational Spanish: Flow & Connectors',
    category: 'Languages & Writing',
    level: 'Beginner',
    views: 281,
    enrollments: 78,
    summary:
      'Connect thoughts smoothly with natural transition phrases, crisp five-vowel clarity, and everyday conversational hooks.',
    steps: [
      'Keep all five vowels (a, e, i, o, u) crisp and unreduced at any speaking speed.',
      'Bridge clauses effortlessly using connectors like entonces, sin embargo, and además.',
      'Practice 60-second spoken storytelling loops focused on flow over perfection.',
    ],
    plateTitle: 'Pure 5-Vowel Triangle & Transition Bridges',
    plateMetrics: ['Vowels: 5 Pure', 'Stress: Penult', 'Bridges: 12', 'Drill: 60s'],
    hasAudio: true,
    audioTitle: 'Spanish Syllabic Flow & Vowel Interval Audio',
    exercisePrompt:
      'Narrate your morning studio routine for 60 seconds in Spanish while intentionally weaving at least four connector bridges.',
  },
  {
    id: 'kb-course-22-tech-writing',
    slug: 'tech-writing',
    creatorId: 'kb-instructor-rachel',
    creatorName: 'Rachel Kim',
    title: 'Technical Docs & Clear Explainer Guides',
    category: 'Languages & Writing',
    level: 'Intermediate',
    views: 236,
    enrollments: 62,
    summary:
      'Write scannable engineering READMEs, API guides, and decision records that help teammates ship confidently.',
    steps: [
      'Lead every document with the primary action and expected outcome in two lines.',
      'Separate conceptual overviews, step-by-step how-tos, and reference tables.',
      'Replace vague pronouns ("it", "this") with explicit nouns and concrete examples.',
    ],
    plateTitle: 'Diataxis Documentation Map & Scannability',
    plateMetrics: ['Lead: 2 Lines', 'Tables: Exact', 'Examples: Live', 'Tone: Direct'],
    hasAudio: true,
    audioTitle: 'Structured Reading Tempo & Section Pause Cues',
    exercisePrompt:
      'Condense a rambling setup paragraph into a two-line outcome summary, numbered command steps, and a verification check.',
  },
];

export const EMBEDDED_COURSES: Course[] = EMBEDDED_COURSE_SEEDS.map((seed) => ({
  id: seed.id,
  creatorId: seed.creatorId,
  creatorName: seed.creatorName,
  title: seed.title,
  description: seed.summary,
  category: seed.category,
  level: seed.level,
  price: 0,
  thumbnailUrl: `/assets/courses/covers/${seed.slug}.jpg`,
  previewVideoUrl: `/assets/courses/videos/${seed.slug}.mp4`,
  assetUrl: `/assets/courses/plates/${seed.slug}.png`,
  assetFilename: `${seed.slug}-reference-plate.png`,
  syllabusSummary: [
    `Lesson 1: Studio Video Walkthrough`,
    `Lesson 2: ${seed.hasAudio ? seed.audioTitle || 'Audio Listening Study' : seed.plateTitle}`,
    `Lesson 3: Core Practice Principles`,
    `Lesson 4: Hands-On Studio Exercise`,
  ].join(' · '),
  status: 'approved',
  uniqueViewsCount: seed.views,
  enrollmentsCount: seed.enrollments,
  rewardedMilestones: Math.floor(seed.views / 50),
  createdAt: null,
  updatedAt: null,
}));

export const EMBEDDED_COURSE_LESSONS: Record<string, CourseLesson[]> = Object.fromEntries(
  EMBEDDED_COURSE_SEEDS.map((seed) => {
    const videoUrl = `/assets/courses/videos/${seed.slug}.mp4`;
    const plateUrl = `/assets/courses/plates/${seed.slug}.png`;
    const audioUrl = `/assets/courses/audio/${seed.slug}.mp3`;

    const lessons: CourseLesson[] = [
      {
        id: `${seed.id}_lesson_1`,
        courseId: seed.id,
        creatorId: seed.creatorId,
        order: 1,
        title: 'Studio Video Walkthrough & Blueprint',
        contentType: 'video',
        mediaUrl: videoUrl,
        altMediaUrl: '',
        filename: `${seed.slug}.mp4`,
        durationLabel: '00:16 HD',
        notes: `${seed.summary}\n\nWatch the four-chapter visual briefing above inside the protected KnackBit player, then inspect the reference diagram in Lesson 2.\n\nKey Parameters:\n• ${seed.plateMetrics.join('\n• ')}`,
        isFreePreview: true,
        assets: [
          {
            id: `${seed.id}_asset_plate`,
            name: `${seed.plateTitle}.png`,
            url: plateUrl,
            type: 'image',
          },
        ],
        createdAt: null,
        updatedAt: null,
      },
      seed.hasAudio
        ? {
            id: `${seed.id}_lesson_2`,
            courseId: seed.id,
            creatorId: seed.creatorId,
            order: 2,
            title: seed.audioTitle || 'Guided Audio Listening Study',
            contentType: 'audio',
            mediaUrl: audioUrl,
            altMediaUrl: '',
            filename: `${seed.slug}.mp3`,
            durationLabel: '00:10 audio',
            notes: `Listen closely with headphones or studio monitors using the 0.75x–2.0x speed controls above.\n\nFocus Areas:\n1. ${seed.steps[0]}\n2. ${seed.steps[1]}\n\nOpen the attached Study Plate below to inspect the visual reference alongside the audio study.`,
            isFreePreview: true,
            assets: [
              {
                id: `${seed.id}_audio_plate`,
                name: `${seed.plateTitle}.png`,
                url: plateUrl,
                type: 'image',
              },
            ],
            createdAt: null,
            updatedAt: null,
          }
        : {
            id: `${seed.id}_lesson_2`,
            courseId: seed.id,
            creatorId: seed.creatorId,
            order: 2,
            title: seed.plateTitle,
            contentType: 'image',
            mediaUrl: plateUrl,
            altMediaUrl: '',
            filename: `${seed.slug}-reference-plate.png`,
            durationLabel: '5 min plate study',
            notes: `Reference Diagram Breakdown:\n\n• ${seed.steps[0]}\n• ${seed.steps[1]}\n• ${seed.steps[2]}\n\nStudio Targets: ${seed.plateMetrics.join(' · ')}`,
            isFreePreview: true,
            assets: [],
            createdAt: null,
            updatedAt: null,
          },
      {
        id: `${seed.id}_lesson_3`,
        courseId: seed.id,
        creatorId: seed.creatorId,
        order: 3,
        title: 'Core Studio Practice Principles',
        contentType: 'article',
        mediaUrl: '',
        altMediaUrl: '',
        filename: '',
        durationLabel: '7 min read',
        notes: `1. Foundation Principle\n${seed.steps[0]}\n\n2. Workflow Discipline\n${seed.steps[1]}\n\n3. Craft Polish\n${seed.steps[2]}\n\nReference Benchmarks:\n${seed.plateMetrics.map((m) => `• ${m}`).join('\n')}`,
        isFreePreview: true,
        assets: [],
        createdAt: null,
        updatedAt: null,
      },
      {
        id: `${seed.id}_lesson_4`,
        courseId: seed.id,
        creatorId: seed.creatorId,
        order: 4,
        title: 'Applied Studio Exercise & Self-Critique',
        contentType: 'article',
        mediaUrl: '',
        altMediaUrl: '',
        filename: '',
        durationLabel: '10 min practice',
        notes: `Hands-On Studio Assignment:\n${seed.exercisePrompt}\n\nSelf-Critique Checklist:\n[ ] Did you apply "${seed.steps[0]}"?\n[ ] Does your work satisfy the studio benchmarks (${seed.plateMetrics.slice(0, 2).join(', ')})?\n[ ] Have you reviewed clarity, spacing, or balance before sharing with a peer on KnackBit Discover?`,
        isFreePreview: true,
        assets: [],
        createdAt: null,
        updatedAt: null,
      },
    ];

    return [seed.id, lessons];
  })
);

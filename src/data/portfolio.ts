/**
 * Verified portfolio data curated directly from Sesha Sai Pardhiv's local repositories,
 * benchmarks, research manuscript, and git history. No invented metrics or credentials.
 */

export interface ProjectVisual {
  id: string;
  label: string;
  src?: string;
  alt: string;
  caption: string;
  customDiagram?: 'parkwise';
}

export interface ProjectMetric {
  label: string;
  value: string;
  note?: string;
}

export interface WorkProject {
  index: string;
  id: string;
  title: string;
  tagline: string;
  category: 'ai-physics' | 'research' | 'fullstack-3d';
  categoryLabel: string;
  year: string;
  role: string;
  accent: string;
  repoUrl?: string;
  repoLabel?: string;
  summary: string;
  story: string;
  highlights: string[];
  honestLimit: string;
  stack: string[];
  metrics: ProjectMetric[];
  visuals: ProjectVisual[];
}

export interface PrincipleFolder {
  id: string;
  label: string;
  subtitle: string;
  tint: string;
  notes: Array<{
    id: string;
    title: string;
    meta: string;
    accent: string;
    detail: string;
  }>;
}

export const PROFILE = {
  monogram: 'PARDHIV',
  fullName: 'Pardhiv Sesha Sai',
  firstName: 'Pardhiv',
  lastName: 'Sesha Sai',
  name: 'Pardhiv Sesha Sai',
  shortName: 'Pardhiv',
  role: 'AI / ML Systems Engineer & Computational Researcher',
  eyebrow: 'AI / ML SYSTEMS · SCIENTIFIC COMPUTING · FULL-STACK',
  heroTagline: 'Building systems that survive reality.',
  heroLead:
    'Evidence-scoped wildfire digital twins, SE(3) structural biology benchmarks, multi-agent AI simulators, and production software — pairing learned models with audited physics and honest verification.',
  email: 'seshasaipardhiv@gmail.com',
  githubMain: 'https://github.com/seshasaipardhiv-cloud',
  socials: [
    { label: 'GitHub (@seshasaipardhiv-cloud)', href: 'https://github.com/seshasaipardhiv-cloud' },
    { label: 'KAIROS Repository', href: 'https://github.com/seshasaipardhiv-cloud/KAIROS' },
    { label: 'ParkWise Repository', href: 'https://github.com/seshasaipardhiv51-creator/parkwise' },
    { label: 'WorkPilot Repository', href: 'https://github.com/Matsols-ks/WorkPilot' },
  ],
  aboutLead:
    'Most ML portfolios stop at accuracy screenshots. I care about what happens when the cloud cover hides the fire, when the baseline beats the neural network, or when a serverless session vanishes mid-flight.',
  aboutParagraphs: [
    'My work lives at the intersection of scientific machine learning, deterministic systems engineering, and tactile product interfaces. Whether writing a dual Python/Rust Rothermel wildfire engine with 1,024 golden vectors, training an SE(3)-equivariant transformer on experimental protein–DNA crystal structures, or designing a 3D multi-agent workplace simulator, I enforce one rule: evidence first, hype never.',
    'Every model I ship is bounded by explicit data contracts, provenance tags, honest ablation logs, and reproducible tests — keeping negative results right beside the breakthroughs so the system stays trustworthy under real constraints.',
  ],
  aboutFacts: [
    { label: 'Focus', value: 'Scientific ML · Systems · Full-Stack' },
    { label: 'Core Languages', value: 'Python · Rust · TypeScript · Java' },
    { label: 'Philosophy', value: 'Audited physics & honest benchmarks' },
    { label: 'Direct Email', value: 'seshasaipardhiv@gmail.com' },
  ],
};

export const HERO_PROOF = [
  { value: '04', target: 4, decimals: 0, prefix: '0', suffix: '', label: 'Flagship Systems & Benchmarks' },
  { value: '1,024/1,024', target: 1024, decimals: 0, prefix: '', suffix: '/1,024', label: 'KAIROS Physics Golden Vectors' },
  { value: '0.9196', target: 0.9196, decimals: 4, prefix: '', suffix: '', label: 'AUROC · Protein–DNA Contact Loss' },
  { value: '33.6K+', target: 33.6, decimals: 1, prefix: '', suffix: 'K+', label: 'Real Wildfire Records Evaluated' },
];

export const WORKS_CATEGORIES = [
  { id: 'all', label: 'All Works' },
  { id: 'ai-physics', label: 'AI & Physics' },
  { id: 'research', label: 'Research' },
  { id: 'fullstack-3d', label: 'Full-Stack & 3D' },
] as const;

export const PROJECTS: WorkProject[] = [
  {
    index: '01',
    id: 'kairos',
    title: 'KAIROS',
    tagline: 'An evidence-scoped wildfire digital twin with audited Python + Rust physics.',
    category: 'ai-physics',
    categoryLabel: 'AI & Physics Systems',
    year: '2026',
    role: 'Principal Builder & Architect',
    accent: '#e5c98b',
    repoUrl: 'https://github.com/seshasaipardhiv-cloud/KAIROS',
    repoLabel: 'seshasaipardhiv-cloud/KAIROS',
    summary:
      'An offline-capable, contract-governed 7-layer wildfire research digital twin unifying satellite/SAR provenance, hidden fire-state posterior inference, audited Rothermel propagation, min-cut CVaR planning, VOI dispatch, and witness accountability.',
    story:
      'Satellite detections and forecasts are delayed, cloud-masked, and noisy. KAIROS freezes CONTRACT_v0.1 so every pixel carries provenance (observed, derived, forecast, simulated), cloud-masked cells are NEVER labeled no-fire, and learned models can propose or screen — never bypass audited physics invariants.',
    highlights: [
      '7-layer architecture spanning L1 provenance through L7 witness validation, CRN harnesses, and an offline Canvas 2D / 3D DEM terrain app.',
      'Dual pure-stdlib Python & Rust S5 physics engine matching 1,024/1,024 deterministic golden vectors (SplitMix64 RNG).',
      'Evaluated across real public datasets: EO4Wildfires (327 events), Sen2Fire (127 patches), FPA-FOD v2 (33,600 records), Open-Meteo/ISD weather (41,515 pairs), and NOAA GEFS v12 (361 cases).',
      'Cross-attention multimodal fusion hit PR-AUC 0.7443 on EO4Wildfires; SegFormerMiT 13-ch reached 4.08× prior Sen2Fire PR-AUC; T4 Hybrid won 8/8 multi-event CRN comparisons.',
    ],
    honestLimit:
      'Claim boundary preserved verbatim: on NW Europe real progression, persistence (B0 = 0.500) beat all learned models; EikonalOperatorV2 stays screening-only (3.66 m > 2.5 m gate); no operational 100 m / 10 min field validation yet.',
    stack: ['Python', 'Rust', 'PyTorch', 'SegFormerMiT', 'Rothermel Physics', 'SMC', 'Canvas 2D', 'DEM 3D'],
    metrics: [
      { label: 'EO4Wildfires PR-AUC', value: '0.7443', note: '+0.028 vs optical-only' },
      { label: 'Sen2Fire Gain', value: '4.08×', note: 'SegFormerMiT 13ch' },
      { label: 'Golden Vectors', value: '1,024/1,024', note: 'Python ↔ Rust parity' },
      { label: 'Real Weather Pairs', value: '41,515', note: '24 stations, LOSO' },
    ],
    visuals: [
      {
        id: 'arch',
        label: '7-Layer Architecture',
        src: '/assets/kairos-architecture.png',
        alt: 'KAIROS 7-layer evidence-scoped wildfire digital twin architecture diagram',
        caption: 'Frozen CONTRACT_v0.1 separating provenance, extraction, posterior inference, audited physics, planning, dispatch, and accountability.',
      },
      {
        id: 'eo4w',
        label: 'EO4Wildfires Robustness',
        src: '/assets/kairos-eo4w.png',
        alt: 'EO4Wildfires test PR-AUC and missing-modality robustness benchmark plot',
        caption: 'Missing-modality robustness across optical-dropped and SAR-dropped evaluations (3 seeds, 327 real events).',
      },
      {
        id: 'flow',
        label: 'Inference Flow',
        src: '/assets/kairos-flow.png',
        alt: 'KAIROS data and uncertainty inference flow diagram',
        caption: 'End-to-end uncertainty preservation from masked satellite detections to ArrivalFields (p20/p50/p80_min).',
      },
    ],
  },
  {
    index: '02',
    id: 'protein-dna',
    title: 'Protein–DNA 3D Benchmark',
    tagline: 'Predicting mutation-induced 3D coordinate displacements beyond scalar ΔΔG.',
    category: 'research',
    categoryLabel: 'Computational Biophysics',
    year: '2026',
    role: 'Research Lead & ML Engineer',
    accent: '#6ee7d8',
    summary:
      'A supervised multi-target machine-learning benchmark trained on N = 303 arithmetically repaired experimental crystal structure pairs (55 wild-type complexes) to predict continuous 3D conformational remodeling upon point mutation.',
    story:
      'Scalar thermodynamic free-energy (ΔΔG) collapses complex 3D structural rearrangements into a single number — and MSA-based foundation models miss single-residue mutation shifts. This benchmark evaluates nine geometric and topological endpoints under strict <30% sequence-identity cross-validation and compares against 14 published methods.',
    highlights: [
      'Champion SE(3)-equivariant geometric transformer (Geometry-ViT G4) reaches Interface Contact Loss AUROC = 0.9196, AUPRC = 0.6960 (vs. 0.23 prevalence).',
      'Adaptive regime router (R3) predicts local 8 Å internal deformation at Pearson r = 0.7442, Spearman ρ = 0.6640 (MAE = 0.6737 Å).',
      'Optimized gradient-boosted regressor achieves global backbone displacement Pearson r = 0.7996 (MAE = 0.3465 Å); Interface RMSD reaches r = 0.5851.',
      'Exact arithmetic conservation enforced across every prediction (ΔContacts = Gain − Loss; ΔHBonds = Gain − Loss) with conformalized uncertainty calibration.',
    ],
    honestLimit:
      'Point-mutation structural perturbations decay sharply within 6–8 Å of the substitution site; cross-target generalization remains anchored by experimental crystal resolution and dataset size (N = 303 pairs).',
    stack: ['Python', 'PyTorch', 'SE(3) Geometry-ViT', 'GBDT', 'Conformal Calibration', 'Structural Biology'],
    metrics: [
      { label: 'Contact Loss AUROC', value: '0.9196', note: 'AUPRC 0.6960' },
      { label: 'Global Backbone r', value: '0.7996', note: 'MAE 0.3465 Å' },
      { label: 'Local 8 Å Deform r', value: '0.7442', note: 'ρ = 0.6640' },
      { label: 'Structure Pairs', value: 'N = 303', note: '<30% seq-id CV' },
    ],
    visuals: [
      {
        id: 'parity',
        label: 'Parity Plots (6 Targets)',
        src: '/assets/proteindna-parity.png',
        alt: 'Six parity regression plots for mutation-induced 3D structural perturbations',
        caption: 'Observed vs. predicted continuous 3D perturbations across 8 Å deformation, global backbone RMSD, Cα displacement, interface RMSD, ΔContacts, and ΔSASA.',
      },
      {
        id: 'roc',
        label: 'ROC & Precision-Recall',
        src: '/assets/proteindna-roc.png',
        alt: 'Precision-recall and ROC curves for interface contact loss classification',
        caption: 'Interface contact remodeling classification benchmark curves evaluated under strict sequence-partitioned cross-validation.',
      },
    ],
  },
  {
    index: '03',
    id: 'workpilot',
    title: 'WorkPilot V3',
    tagline: 'AI-native workplace incident simulator with a 3D virtual office & evidence evaluator.',
    category: 'fullstack-3d',
    categoryLabel: 'AI Product & 3D Web',
    year: '2026',
    role: 'Full-Stack & 3D UI Engineer',
    accent: '#93c5fd',
    repoUrl: 'https://github.com/Matsols-ks/WorkPilot',
    repoLabel: 'Matsols-ks/WorkPilot',
    summary:
      'An interactive workplace simulation platform where early-career professionals manage changing operational incidents with five AI stakeholders, submit a recovery plan, and receive strictly evidence-quoted skill feedback.',
    story:
      'Each AI scenario runs on a structured incident clock (start, SLA breach, recovery target) validated by a Director before stakeholders and the Evaluator receive the same timeline. An independent evaluator scores 5 dimensions using only verbatim quotes from the user’s own responses — never fabricating evidence.',
    highlights: [
      'Interactive Three.js 3D Simulation Lounge allowing users to orbit the virtual office and inspect AI colleagues.',
      'Dual runtime architecture: zero-key deterministic Demo walkthrough plus configurable server-side LLM Fast/Full simulations.',
      'Signed stateless X-WorkPilot-State recovery for reliable Vercel serverless execution across cold instances.',
      'Luxor SDK sandbox REST integration with clean isolated-subprocess local fallback, 29 pytest suites, and 14-check Playwright E2E journey.',
    ],
    honestLimit:
      'UI carries explicit disclaimer that exercise scores reflect only the simulated session and do not predict hiring success; Luxor fallback is explicitly labeled unverified against live remote credentials.',
    stack: ['React 19', 'TypeScript', 'Three.js', 'FastAPI', 'SQLite', 'esbuild', 'Playwright'],
    metrics: [
      { label: 'Backend Tests', value: '29 passing', note: 'pytest offline suite' },
      { label: 'Browser E2E', value: '14 checks', note: 'Playwright headless' },
      { label: 'Evaluation Rubric', value: '5 dims', note: 'Verbatim quotes only' },
      { label: '3D Stage', value: 'Three.js', note: 'Orbit office lounge' },
    ],
    visuals: [
      {
        id: 'hero',
        label: 'Landing Experience',
        src: '/assets/workpilot-hero.png',
        alt: 'WorkPilot V3 landing page featuring editorial hero illustration and guided workflow',
        caption: 'V3 editorial landing experience separating guided zero-key Demo Mode from full live AI simulations.',
      },
      {
        id: 'office',
        label: '3D Simulation Lounge',
        src: '/assets/workpilot-office.png',
        alt: 'WorkPilot interactive Three.js 3D virtual office simulation lounge',
        caption: 'Real Three.js interactive virtual office where users drag to orbit and inspect five AI colleagues.',
      },
    ],
  },
  {
    index: '04',
    id: 'parkwise',
    title: 'ParkWise Smart',
    tagline: 'Dockerized Spring Boot smart parking platform with IoT logs & Razorpay payments.',
    category: 'fullstack-3d',
    categoryLabel: 'Backend & IoT Platform',
    year: '2026',
    role: 'Backend & Cloud Engineer',
    accent: '#c4b5fd',
    repoUrl: 'https://github.com/seshasaipardhiv51-creator/parkwise',
    repoLabel: 'seshasaipardhiv51-creator/parkwise',
    summary:
      'End-to-end Java Spring Boot 3.2.5 platform unifying OAuth2/Spring Security authentication, parking location requests, hardware IoT telemetry logging, Razorpay payment processing, and transactional email notifications.',
    story:
      'Built to bridge physical parking hardware signals with a clean relational booking and payment backend. Containerized with Eclipse Temurin JDK 17 and Maven Wrapper for reproducible deployment.',
    highlights: [
      'REST architecture across Auth, User, Location, LocationRequest, Hardware, and Payment controllers.',
      'Spring Security + OAuth2 client authentication paired with JPA/Hibernate persistence over MySQL.',
      'Integrated Razorpay Java SDK (v1.4.3) checkout service and Spring Mail notifications.',
      'Dedicated HardwareController + HardwareLog entity ingesting live slot/device state updates inside a Dockerized image.',
    ],
    honestLimit:
      'Built with production service boundaries; external payment/OAuth/SMTP credentials are supplied via runtime environment variables outside version control.',
    stack: ['Java 17', 'Spring Boot 3.2.5', 'MySQL', 'JPA / Hibernate', 'OAuth2', 'Razorpay SDK', 'Docker'],
    metrics: [
      { label: 'Backend Stack', value: 'Spring 3.2.5', note: 'JDK 17 container' },
      { label: 'Payments', value: 'Razorpay', note: 'Java SDK v1.4.3' },
      { label: 'Auth Layer', value: 'OAuth2', note: 'Spring Security' },
      { label: 'Telemetry', value: 'IoT Logs', note: 'HardwareController' },
    ],
    visuals: [
      {
        id: 'blueprint',
        label: 'System Blueprint',
        alt: 'ParkWise Smart Spring Boot, MySQL, OAuth2, Razorpay, and IoT Hardware architecture blueprint',
        caption: 'Service blueprint linking OAuth2 authentication, MySQL/JPA persistence, IoT hardware ingestion, Razorpay payments, and mail dispatch.',
        customDiagram: 'parkwise',
      },
    ],
  },
];

export const CAPABILITIES = [
  {
    id: 'cap-sciml',
    kicker: '01 · SCIENTIFIC ML & PHYSICS',
    title: 'Hybrid models bounded by invariants',
    description:
      'Combining neural surrogates, cross-attention fusion, and SMC particle filtering with audited deterministic physics engines — never letting black boxes override conservation laws or safety gates.',
    span: 'wide' as const,
    accent: '#e5c98b',
    tags: ['PyTorch', 'Rothermel Physics', 'DiffEikonal', 'SMC', 'Conformal Uncertainty'],
  },
  {
    id: 'cap-struct',
    kicker: '02 · GEOMETRIC AI',
    title: '3D structure & remote sensing',
    description:
      'SE(3)-equivariant transformers on crystal complexes and multispectral satellite segmentation (EO4Wildfires, Sen2Fire).',
    span: 'normal' as const,
    accent: '#6ee7d8',
    tags: ['Geometry-ViT', 'SegFormerMiT', 'FireMAE v2'],
  },
  {
    id: 'cap-systems',
    kicker: '03 · FULL-STACK & 3D',
    title: 'Production apps with tactile UI',
    description:
      'FastAPI, Spring Boot, React 19, TypeScript, Three.js, WebGL/GLSL, Docker, and stateless cloud recovery.',
    span: 'normal' as const,
    accent: '#93c5fd',
    tags: ['FastAPI', 'Spring Boot', 'React / Three.js'],
  },
  {
    id: 'cap-rigor',
    kicker: '04 · VERIFICATION & ACCOUNTABILITY',
    title: 'Reproducible tests & preserved negative results',
    description:
      'Golden-vector cross-language parity, <30% sequence-identity splits, CRN evaluation harnesses, witness validators, pytest, and headless Playwright E2E journeys.',
    span: 'wide' as const,
    accent: '#c4b5fd',
    tags: ['Golden Vectors', 'Witness Validate', 'Playwright E2E', 'pytest', 'Docker'],
  },
];

export const PRINCIPLE_FOLDERS: PrincipleFolder[] = [
  {
    id: 'kairos-decisions',
    label: 'KAIROS Decisions',
    subtitle: '3 design principles',
    tint: 'rgba(229, 201, 139, 0.16)',
    notes: [
      {
        id: 'kd1',
        title: 'Provenance First',
        meta: 'CONTRACT_v0.1',
        accent: '#e5c98b',
        detail:
          'Every tensor carries an explicit source label: observed, derived, forecast, or simulated. Cloud-masked or unobserved pixels (mask == 0) are never coerced into false "no-fire" negatives.',
      },
      {
        id: 'kd2',
        title: 'Keep Negative Results',
        meta: 'Scientific Integrity',
        accent: '#6ee7d8',
        detail:
          'KAIROS explicitly preserves DROPPED, KILL, and PARTIAL findings alongside wins — including FireMAE v1, MAPPO, and NW Europe persistence beating learned spread models.',
      },
      {
        id: 'kd3',
        title: 'Python ↔ Rust Parity',
        meta: '1,024 Vectors',
        accent: '#93c5fd',
        detail:
          'Authoritative pure-stdlib physics and SplitMix64 RNG specifications are verified vector-for-vector against the compiled Rust S5 engine before any speedup is trusted.',
      },
    ],
  },
  {
    id: 'structural-notes',
    label: 'Structural AI Notes',
    subtitle: '3 research insights',
    tint: 'rgba(110, 231, 216, 0.16)',
    notes: [
      {
        id: 'sn1',
        title: 'Beyond Scalar ΔΔG',
        meta: 'Problem Framing',
        accent: '#6ee7d8',
        detail:
          'Single free-energy scalars erase partner realignment and interface remodeling. Predicting 9 continuous 3D geometric/topological targets exposes real physical mechanisms.',
      },
      {
        id: 'sn2',
        title: '6–8 Å Decay Radius',
        meta: 'Biophysical Finding',
        accent: '#e5c98b',
        detail:
          'Point-mutation coordinate displacements decay sharply beyond 6–8 Å, validating local adaptive regime routing and aligning with experimental crystallographic behavior.',
      },
      {
        id: 'sn3',
        title: 'Exact Conservation',
        meta: 'Arithmetic Gate',
        accent: '#c4b5fd',
        detail:
          'Every output enforces exact contact and hydrogen-bond balance (ΔContacts = Gain − Loss; ΔHBonds = Gain − Loss) paired with conformalized uncertainty intervals.',
      },
    ],
  },
  {
    id: 'systems-craft',
    label: 'Systems & Shipping',
    subtitle: '3 engineering habits',
    tint: 'rgba(147, 197, 253, 0.16)',
    notes: [
      {
        id: 'sc1',
        title: 'Evidence-Only AI',
        meta: 'WorkPilot V3',
        accent: '#93c5fd',
        detail:
          'The WorkPilot evaluator consumes only the transcript and plan, quoting verbatim user text for every dimension score so feedback can never hallucinate merit.',
      },
      {
        id: 'sc2',
        title: 'Graceful Serverless State',
        meta: 'Resilience',
        accent: '#6ee7d8',
        detail:
          'Signed X-WorkPilot-State recovery keeps multi-turn simulations alive across stateless serverless cold instances without leaking secret keys to the client.',
      },
      {
        id: 'sc3',
        title: 'Hardware-to-Cloud IoT',
        meta: 'ParkWise Smart',
        accent: '#c4b5fd',
        detail:
          'Spring Boot services isolate auth, payments (Razorpay), mail dispatch, and hardware telemetry logs cleanly inside a reproducible JDK 17 Docker build.',
      },
    ],
  },
];

export const STACK_GROUPS = [
  {
    group: 'Languages',
    items: ['Python', 'Rust', 'TypeScript', 'Java 17', 'GLSL', 'SQL'],
  },
  {
    group: 'AI, Physics & Data',
    items: [
      'PyTorch',
      'SE(3) Transformers',
      'SegFormerMiT',
      'XGBoost / LightGBM',
      'SMC / Particle Filters',
      'Conformal Calibration',
      'Rothermel / Eikonal',
    ],
  },
  {
    group: 'Web, 3D & Backend',
    items: [
      'React 19',
      'Three.js',
      'WebGL / Canvas 2D',
      'FastAPI',
      'Spring Boot 3.2.5',
      'MySQL / SQLite',
      'Vite / esbuild',
    ],
  },
  {
    group: 'Verification & Infra',
    items: [
      'Docker',
      'Playwright E2E',
      'pytest',
      'Witness Validation',
      'CRN Evaluation',
      'GitHub Actions',
      'OAuth2 / Razorpay SDK',
    ],
  },
];

export const MARQUEE_TEXT =
  'PARDHIV SESHA SAI  ·  KAIROS DIGITAL TWIN  ·  PROTEIN–DNA 3D AI  ·  WORKPILOT V3  ·  PARKWISE SMART  ·  PYTHON & RUST';

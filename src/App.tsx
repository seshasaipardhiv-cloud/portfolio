import { useMemo, useState } from 'react';
import {
  CAPABILITIES,
  HERO_PROOF,
  MARQUEE_TEXT,
  PRINCIPLE_FOLDERS,
  PROFILE,
  PROJECTS,
  STACK_GROUPS,
  WORKS_CATEGORIES,
  type WorkProject,
} from './data/portfolio';
import { ShaderSurface } from './motion/shaders/ShaderSurface';
import { shaderPresets } from './motion/shaders/shaderPresets';
import { NoiseBlobsCanvas } from './motion/backgrounds/NoiseBlobsCanvas';
import { AmbientAuroraMesh } from './motion/backgrounds/AmbientAuroraMesh';
import { OrbitRingCarousel } from './motion/scenes-3d/OrbitRingCarousel';
import { ParticleSphereGlobe } from './motion/scenes-3d/ParticleSphereGlobe';
import { FilmStripLoop } from './motion/scenes-3d/FilmStripLoop';
import { LiquidWaveTank } from './motion/components/LiquidWaveTank';
import { MosaicGridTrail } from './motion/components/MosaicGridTrail';
import { GlassPillTabs } from './motion/navigation/GlassPillTabs';
import { ScrollChapterRail } from './motion/navigation/ScrollChapterRail';
import { SpotlightBentoCard } from './motion/cards/SpotlightBentoCard';
import { FrostedFolderDeck } from './motion/cards/FrostedFolderDeck';
import { TiltGlareCard } from './motion/cards/TiltGlareCard';
import { MagneticButton } from './motion/buttons/MagneticButton';
import { ShimmerBorderButton } from './motion/buttons/ShimmerBorderButton';
import { LiquidMetalButton } from './motion/buttons/LiquidMetalButton';
import { MaskedLineReveal, ScrambleDecode } from './motion/typography/KineticText';
import { ScrollVelocityMarquee } from './motion/typography/ScrollVelocityMarquee';
import {
  ClipIrisReveal,
  ParallaxStage,
  ScrollProgressBar,
  StackedDepthCard,
} from './motion/scroll/ScrollEffects';
import { CaseStudyDialog, type DialogPayload } from './components/CaseStudyDialog';
import { ContactForm } from './components/ContactForm';
import { ParkWiseDiagram } from './components/ParkWiseDiagram';
import { IntroCurtain } from './components/IntroCurtain';
import { CursorAura } from './components/CursorAura';
import { AnimatedCounter } from './components/AnimatedCounter';
import { WorksCinemaDeck } from './components/WorksCinemaDeck';

const NAV_TABS = [
  { id: 'showcase', label: 'Showcase' },
  { id: 'about', label: 'About' },
  { id: 'works', label: 'Works' },
  { id: 'lab', label: 'Lab' },
  { id: 'contact', label: 'Contact' },
];

const CHAPTERS = [
  { id: 'top', label: 'Intro' },
  { id: 'showcase', label: 'Slides' },
  { id: 'about', label: 'About' },
  { id: 'works', label: 'Works' },
  { id: 'lab', label: 'Lab' },
  { id: 'archive', label: 'Principles' },
  { id: 'contact', label: 'Contact' },
];

function ProjectSpread({
  project,
  flip,
  onInspect,
}: {
  project: WorkProject;
  flip: boolean;
  onInspect: (project: WorkProject) => void;
}) {
  const [visualIdx, setVisualIdx] = useState(0);
  const activeVisual = project.visuals[visualIdx] ?? project.visuals[0];
  const isLightPlot =
    activeVisual.src?.includes('kairos-') || activeVisual.src?.includes('proteindna-');

  return (
    <StackedDepthCard
      topOffset={90}
      className="pf-spread-sticky"
      style={{ padding: 0, background: 'transparent', border: 'none' }}
    >
      <TiltGlareCard
        maxTilt={2.6}
        glareOpacity={0.075}
        style={{ borderRadius: 28, background: 'transparent', border: 'none' }}
      >
        <article className={`pf-spread${flip ? ' pf-spread--flip' : ''}`}>
          <div className="pf-spread-media">
            {project.visuals.length > 1 && (
              <div className="pf-media-tabs" role="group" aria-label={`${project.title} views`}>
                {project.visuals.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    className="pf-media-chip cml-focusable"
                    aria-pressed={i === visualIdx}
                    onClick={() => setVisualIdx(i)}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}

            <ClipIrisReveal>
              {activeVisual.customDiagram === 'parkwise' ? (
                <ParkWiseDiagram />
              ) : (
                <figure style={{ margin: 0 }}>
                  <div className="pf-media-frame">
                    <img
                      src={activeVisual.src}
                      alt={activeVisual.alt}
                      loading="lazy"
                      className={`pf-media-img${isLightPlot ? ' pf-media-img--contain' : ''}`}
                    />
                  </div>
                  <figcaption className="pf-fig-caption">{activeVisual.caption}</figcaption>
                </figure>
              )}
            </ClipIrisReveal>
          </div>

          <div>
            <div className="pf-spread-index">
              <span className="pf-spread-num" style={{ color: project.accent }}>
                {project.index} / 04
              </span>
              <span>·</span>
              <span>{project.categoryLabel}</span>
              <span>·</span>
              <span>{project.year}</span>
            </div>

            <h3 className="pf-spread-title">{project.title}</h3>
            <p className="pf-spread-tagline">{project.tagline}</p>
            <p className="pf-spread-summary">{project.summary}</p>

            <div className="pf-metric-grid">
              {project.metrics.map((m) => (
                <div key={m.label} className="pf-metric-box">
                  <div className="pf-metric-val" style={{ color: project.accent }}>
                    {m.value}
                  </div>
                  <div className="pf-metric-lbl">{m.label}</div>
                  {m.note && <div className="pf-metric-note">{m.note}</div>}
                </div>
              ))}
            </div>

            <div className="pf-limit-note">
              <strong>Verified boundary:</strong> {project.honestLimit}
            </div>

            <div className="pf-tag-row">
              {project.stack.slice(0, 6).map((tech) => (
                <span key={tech} className="pf-tag">
                  {tech}
                </span>
              ))}
            </div>

            <div className="pf-spread-actions">
              <MagneticButton onClick={() => onInspect(project)}>
                Read full case study →
              </MagneticButton>
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="pf-repo-btn cml-focusable"
                >
                  GitHub ↗
                </a>
              )}
            </div>
          </div>
        </article>
      </TiltGlareCard>
    </StackedDepthCard>
  );
}

export function App() {
  const [activeNav, setActiveNav] = useState('showcase');
  const [filter, setFilter] = useState('all');
  const [waveLevel, setWaveLevel] = useState(0.42);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [selectedDialog, setSelectedDialog] = useState<DialogPayload | null>(null);

  const visibleProjects = useMemo(
    () => (filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter)),
    [filter],
  );

  const jumpTo = (id: string) => {
    setActiveNav(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openProject = (p: WorkProject) => {
    setSelectedDialog({
      kicker: `${p.index} · ${p.categoryLabel} · ${p.year} · ${p.role}`,
      title: p.title,
      subtitle: p.tagline,
      summary: p.summary,
      story: p.story,
      accent: p.accent,
      bullets: p.highlights,
      honestLimit: p.honestLimit,
      tags: p.stack,
      metrics: p.metrics,
      visuals: p.visuals,
      repoUrl: p.repoUrl,
      repoLabel: p.repoLabel,
    });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const folderItems = useMemo(
    () =>
      PRINCIPLE_FOLDERS.map((folder) => ({
        id: folder.id,
        label: folder.label,
        subtitle: folder.subtitle,
        tint: folder.tint,
        documents: folder.notes.map((n) => ({
          id: n.id,
          title: n.title,
          meta: n.meta,
          accent: n.accent,
          onSelect: () =>
            setSelectedDialog({
              kicker: `${folder.label} · ${n.meta}`,
              title: n.title,
              summary: n.detail,
              accent: n.accent,
            }),
        })),
      })),
    [],
  );

  const orbitSlides = useMemo(
    () =>
      PROJECTS.map((project) => {
        const preview = project.visuals[0];
        return {
          id: project.id,
          title: project.title,
          subtitle: project.categoryLabel,
          accent: project.accent,
          content: (
            <button
              type="button"
              className="pf-orbit-card-btn cml-focusable"
              onClick={() => openProject(project)}
              aria-label={`Open ${project.title} case study`}
            >
              {preview?.src ? (
                <img
                  src={preview.src}
                  alt=""
                  className="pf-orbit-thumb"
                  style={
                    preview.src.includes('kairos-') || preview.src.includes('proteindna-')
                      ? { background: '#f8fafc', objectFit: 'contain', padding: 3 }
                      : undefined
                  }
                />
              ) : (
                <div
                  className="pf-orbit-thumb"
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    background: 'linear-gradient(135deg, rgba(196,181,253,0.18), rgba(11,15,22,0.95))',
                    fontFamily: 'var(--pf-font-mono)',
                    fontSize: 11,
                    color: project.accent,
                  }}
                >
                  SPRING BOOT · IOT
                </div>
              )}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14.5, fontWeight: 700, letterSpacing: '-0.02em' }}>
                    {project.title}
                  </span>
                  <span style={{ fontFamily: 'var(--pf-font-mono)', fontSize: 10.5, color: project.accent }}>
                    {project.index}
                  </span>
                </div>
                <div style={{ fontSize: 11.5, color: '#cbd3e0', marginTop: 2 }}>
                  {project.categoryLabel}
                </div>
              </div>
            </button>
          ),
        };
      }),
    [],
  );

  return (
    <>
      <IntroCurtain />
      <CursorAura />
      <a href="#main" className="pf-skip-link">
        Skip to content
      </a>
      <ScrollProgressBar color="var(--pf-champagne)" />

      {/* Desktop Right-Edge Chapter Rail */}
      <div className="pf-floating-rail">
        <ScrollChapterRail chapters={CHAPTERS} />
      </div>

      {/* Floating Glass Navbar */}
      <header className="pf-header">
        <div className="pf-header-inner">
          <a href="#top" className="pf-brand cml-focusable">
            {PROFILE.monogram}
            <span className="pf-brand-dot">.</span>
          </a>

          <div className="pf-header-nav">
            <GlassPillTabs
              ariaLabel="Primary navigation"
              tabs={NAV_TABS}
              activeId={activeNav}
              onChange={jumpTo}
              theme="dark"
            />
          </div>

          <ShimmerBorderButton className="pf-header-cta" onClick={() => jumpTo('contact')}>
            Let&apos;s connect
          </ShimmerBorderButton>
        </div>
      </header>

      <main id="main">
        {/* HERO — Monumental Name Showcase + Fluted Glass (Single Active WebGL Context) */}
        <section id="top" aria-label="Introduction">
          <ShaderSurface
            fragmentShader={shaderPresets.flutedGlass}
            colorA={[0.92, 0.78, 0.50]}
            colorB={[0.08, 0.14, 0.25]}
            colorC={[0.28, 0.68, 0.64]}
            maxDpr={1.25}
            speed={0.82}
          >
            <div className="pf-hero-scrim">
              <div className="pf-container">
                <div className="pf-hero-eyebrow">
                  <span className="pf-hero-dot" aria-hidden="true" />
                  <ScrambleDecode text={PROFILE.eyebrow} />
                </div>

                <h1 className="pf-hero-name">
                  <MaskedLineReveal lines={[PROFILE.firstName]} staggerMs={90} />
                  <span className="pf-hero-name-italic">
                    <MaskedLineReveal lines={[PROFILE.lastName]} staggerMs={150} />
                  </span>
                </h1>

                <p className="pf-hero-subhead">{PROFILE.heroTagline}</p>
                <p className="pf-hero-lead">{PROFILE.heroLead}</p>

                <div className="pf-hero-actions">
                  <LiquidMetalButton
                    label="Explore my works"
                    activeLabel="Opening…"
                    holdInteractive={false}
                    showBars={false}
                    palette={['#f8e8c0', '#d9b25f', '#8c6620']}
                    onClick={() => jumpTo('showcase')}
                  />
                  <ShimmerBorderButton onClick={() => jumpTo('about')}>
                    About Pardhiv
                  </ShimmerBorderButton>
                </div>

                <div className="pf-proof-strip" role="list" aria-label="Key verified highlights">
                  {HERO_PROOF.map((item) => (
                    <div key={item.label} role="listitem">
                      <div className="pf-proof-val">
                        <AnimatedCounter
                          finalText={item.value}
                          target={item.target}
                          decimals={item.decimals}
                          prefix={item.prefix}
                          suffix={item.suffix}
                        />
                      </div>
                      <div className="pf-proof-lbl">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ShaderSurface>
        </section>

        {/* Scroll-Velocity Skew Marquee */}
        <div className="pf-marquee-band">
          <div className="pf-container">
            <ScrollVelocityMarquee text={MARQUEE_TEXT} baseSpeedPxPerSec={30} />
          </div>
        </div>

        {/* 01 · CINEMA SHOWCASE SLIDESHOW */}
        <section id="showcase" className="pf-section">
          <div className="pf-container">
            <div className="pf-section-head">
              <div>
                <span className="pf-kicker">01 · Featured Showreel</span>
                <h2 className="pf-h2">
                  Signature <span className="pf-serif-accent">slides.</span>
                </h2>
              </div>
              <p className="pf-section-desc">
                Auto-advancing editorial showcase of four flagship systems — pause, use arrow keys, or jump directly to any chapter.
              </p>
            </div>

            <WorksCinemaDeck projects={PROJECTS} onInspect={openProject} />
          </div>
        </section>

        <hr className="pf-divider" />

        {/* 02 · ABOUT PARDHIV SESHA SAI (With Giant Parallax Watermark + Particle Globe) */}
        <section id="about" className="pf-section pf-about-section">
          <div aria-hidden="true" className="pf-watermark">
            <ParallaxStage fromY={36} toY={-36}>
              Pardhiv Sesha Sai
            </ParallaxStage>
          </div>

          <div className="pf-container">
            <div className="pf-about-grid">
              <div className="pf-about-aside">
                <span className="pf-kicker">02 · About {PROFILE.fullName}</span>
                <h2 className="pf-h2">
                  Research rigor,{' '}
                  <span className="pf-serif-accent">production craft.</span>
                </h2>
                <div style={{ marginTop: 28 }}>
                  <ParticleSphereGlobe
                    pointCount={420}
                    color="#e5c98b"
                    highlightColor="#f5f2eb"
                    speed={0.32}
                    height={270}
                    ariaLabel="Interactive rotating particle sphere representing Pardhiv Sesha Sai's systems and research"
                  />
                </div>
              </div>

              <div>
                <p className="pf-about-lead">{PROFILE.aboutLead}</p>
                {PROFILE.aboutParagraphs.map((para) => (
                  <p key={para.slice(0, 24)} className="pf-about-copy">
                    {para}
                  </p>
                ))}

                <div className="pf-fact-grid">
                  {PROFILE.aboutFacts.map((fact) => (
                    <div key={fact.label}>
                      <div className="pf-fact-lbl">{fact.label}</div>
                      <div className="pf-fact-val">{fact.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <ParallaxStage fromY={22} toY={-18}>
              <div className="pf-bento-grid">
                {CAPABILITIES.map((cap) => (
                  <SpotlightBentoCard
                    key={cap.id}
                    className={`pf-bento-card${cap.span === 'wide' ? ' pf-bento-wide' : ''}`}
                    spotlightColor={`${cap.accent}22`}
                    radius={320}
                  >
                    <div>
                      <span className="pf-kicker" style={{ color: cap.accent, marginBottom: 4 }}>
                        {cap.kicker}
                      </span>
                      <h3 className="pf-bento-title">{cap.title}</h3>
                      <p className="pf-spread-summary" style={{ maxWidth: '58ch' }}>
                        {cap.description}
                      </p>
                    </div>
                    <div className="pf-tag-row">
                      {cap.tags.map((tag) => (
                        <span key={tag} className="pf-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </SpotlightBentoCard>
                ))}
              </div>
            </ParallaxStage>
          </div>
        </section>

        <hr className="pf-divider" />

        {/* 03 · DEEP-DIVE SELECTED WORKS (3D Orbit Ring + Stacked Iris Spreads) */}
        <section id="works" className="pf-section">
          <div className="pf-container">
            <div className="pf-section-head">
              <div>
                <span className="pf-kicker">03 · Deep-Dive Works</span>
                <h2 className="pf-h2">
                  Systems, papers &amp; <span className="pf-serif-accent">products.</span>
                </h2>
              </div>
              <p className="pf-section-desc">
                Spin the 3D orbit ring or scroll through full stacked case-study spreads with interactive figure switchers and verified claim boundaries.
              </p>
            </div>

            <NoiseBlobsCanvas
              className="pf-orbit-stage"
              background="#070a10"
              colors={['#9c7d3c', '#1f6f68', '#2a4d7d', '#503d75']}
              blobCount={4}
              speed={0.45}
            >
              <div className="pf-orbit-stage-inner">
                <div className="pf-orbit-hint">
                  Drag to orbit · Arrow keys to step · Click a card to open the monograph
                </div>
                <OrbitRingCarousel
                  slides={orbitSlides}
                  radius={245}
                  cardWidth={236}
                  cardHeight={172}
                  autoRotateSpeed={7}
                  tiltX={-6}
                  ariaLabel="Featured works 3D carousel"
                />
              </div>
            </NoiseBlobsCanvas>

            <div className="pf-filter-row">
              <GlassPillTabs
                ariaLabel="Filter works by domain"
                tabs={WORKS_CATEGORIES.map((c) => ({
                  id: c.id,
                  label: c.label,
                  badge:
                    c.id === 'all'
                      ? PROJECTS.length
                      : PROJECTS.filter((p) => p.category === c.id).length,
                }))}
                activeId={filter}
                onChange={setFilter}
              />
            </div>

            <div className="pf-spreads">
              {visibleProjects.map((project, idx) => (
                <ProjectSpread
                  key={project.id}
                  project={project}
                  flip={idx % 2 === 1}
                  onInspect={openProject}
                />
              ))}
            </div>
          </div>
        </section>

        <hr className="pf-divider" />

        {/* 04 · INTERACTIVE MOTION & PHYSICS LAB (Mosaic Trail + Ebb + Spool) */}
        <section id="lab" className="pf-section">
          <div className="pf-container">
            <MosaicGridTrail
              className="pf-lab-wrap"
              background="#07090e"
              dormantColor="#1f2532"
              palette={['#e5c98b', '#6ee7d8', '#93c5fd', '#c4b5fd', '#d6b267']}
              cellSize={36}
              radius={150}
              decay={0.935}
            >
              <div className="pf-lab-inner">
                <div className="pf-section-head" style={{ marginBottom: 12 }}>
                  <div>
                    <span className="pf-kicker">04 · Interactive Motion Lab</span>
                    <h2 className="pf-h2">
                      Tactile physics &amp; <span className="pf-serif-accent">craft.</span>
                    </h2>
                  </div>
                  <p className="pf-section-desc">
                    Move your cursor across the tile mosaic, drag inside the fluid surface to trigger real wave propagation, or watch the project reel spin behind Pardhiv&apos;s mark.
                  </p>
                </div>

                <div className="pf-lab-grid">
                  <LiquidWaveTank
                    level={waveLevel}
                    onLevelChange={setWaveLevel}
                    height={272}
                    colors={['rgba(229, 201, 139, 0.72)', 'rgba(18, 52, 68, 0.94)']}
                    crestColor="rgba(255, 245, 220, 0.92)"
                    ariaLabel="Interactive wave physics tank"
                  >
                    <div
                      style={{
                        padding: '22px 116px 20px 22px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        height: '100%',
                      }}
                    >
                      <div>
                        <span className="pf-kicker" style={{ marginBottom: 4 }}>
                          Interactive Surface · Ebb
                        </span>
                        <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.25, color: '#f5f2eb' }}>
                          Spring-coupled fluid tank ({Math.round(waveLevel * 100)}%)
                        </div>
                      </div>
                      <div style={{ fontFamily: 'var(--pf-font-mono)', fontSize: 11.5, color: '#efe7d6', marginRight: -94 }}>
                        Move pointer to ripple · Drag vertically to slosh level
                      </div>
                    </div>
                  </LiquidWaveTank>

                  <FilmStripLoop
                    wordmark="PARDHIV"
                    frames={['01 / KAIROS', '02 / DNA-3D', '03 / WORKPILOT', '04 / PARKWISE', '05 / RUST', '06 / GLSL']}
                    accent="#e5c98b"
                    durationSec={20}
                    style={{ minHeight: 250, background: 'rgba(8, 10, 16, 0.92)' }}
                  />
                </div>
              </div>
            </MosaicGridTrail>
          </div>
        </section>

        <hr className="pf-divider" />

        {/* 05 · PRINCIPLES & FIELD NOTES (Vellum) */}
        <section id="archive" className="pf-section">
          <div className="pf-container">
            <div className="pf-section-head">
              <div>
                <span className="pf-kicker">05 · How I Think</span>
                <h2 className="pf-h2">
                  Principles &amp; <span className="pf-serif-accent">field notes.</span>
                </h2>
              </div>
              <p className="pf-section-desc">
                Hover each frosted glass folder to tilt; click or press Enter to fan out real design decisions across KAIROS, Protein–DNA, WorkPilot, and ParkWise.
              </p>
            </div>

            <div className="pf-archive-wrap">
              <FrostedFolderDeck
                className="pf-archive-deck"
                variant="obsidian"
                folders={folderItems}
              />
            </div>
          </div>
        </section>

        <hr className="pf-divider" />

        {/* 06 · STACK MATRIX */}
        <section id="stack" className="pf-section">
          <div className="pf-container">
            <div className="pf-section-head">
              <div>
                <span className="pf-kicker">06 · Technical Stack</span>
                <h2 className="pf-h2">
                  Tools built to <span className="pf-serif-accent">ship.</span>
                </h2>
              </div>
            </div>

            <div className="pf-stack-list">
              {STACK_GROUPS.map((row) => (
                <div key={row.group} className="pf-stack-row">
                  <div className="pf-stack-label">{row.group}</div>
                  <div className="pf-stack-pills">
                    {row.items.map((tool) => (
                      <span key={tool} className="pf-stack-pill">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 07 · CONTACT */}
        <section id="contact" className="pf-section" style={{ paddingTop: 24 }}>
          <div className="pf-container">
            <AmbientAuroraMesh
              className="pf-contact-band"
              background="#090c13"
              colors={[
                'rgba(229, 201, 139, 0.2)',
                'rgba(110, 231, 216, 0.16)',
                'rgba(147, 197, 253, 0.16)',
              ]}
            >
              <div className="pf-contact-grid">
                <div>
                  <span className="pf-kicker">07 · Contact {PROFILE.fullName}</span>
                  <h2 className="pf-h2">
                    Let&apos;s build what{' '}
                    <span className="pf-serif-accent">doesn&apos;t break in the wild.</span>
                  </h2>
                  <p className="pf-section-desc" style={{ marginTop: 18 }}>
                    Open to research collaborations, AI/ML engineering roles, and ambitious product builds. Reach out directly via email or explore the repositories below.
                  </p>

                  <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    <MagneticButton onClick={() => void copyEmail()}>
                      {copiedEmail ? 'Email copied ✓' : `Copy ${PROFILE.email}`}
                    </MagneticButton>
                  </div>

                  <div className="pf-social-list">
                    {PROFILE.socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noreferrer"
                        className="pf-social-link cml-focusable"
                      >
                        {s.label} ↗
                      </a>
                    ))}
                  </div>
                </div>

                <ContactForm />
              </div>
            </AmbientAuroraMesh>
          </div>
        </section>
      </main>

      {/* Monumental Closing Name Signature Footer */}
      <footer className="pf-signature-footer">
        <div className="pf-container">
          <div className="pf-signature-word" aria-label={PROFILE.fullName}>
            Pardhiv Sesha Sai
          </div>
          <div className="pf-signature-bar">
            <span>
              © {new Date().getFullYear()} {PROFILE.fullName} · AI/ML Systems Engineer &amp; Researcher.
            </span>
            <a
              href="#top"
              className="cml-focusable"
              style={{ color: 'var(--pf-champagne)', textDecoration: 'none', fontWeight: 600 }}
            >
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>

      <CaseStudyDialog item={selectedDialog} onClose={() => setSelectedDialog(null)} />
    </>
  );
}

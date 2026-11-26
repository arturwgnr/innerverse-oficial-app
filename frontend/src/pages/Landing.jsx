import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";
import { Oracle } from "../components/Oracle.jsx";
import { BrandMark } from "../components/BrandMark.jsx";
import { useInView } from "../hooks/useInView.js";
import { MOMENTS } from "../lib/moments.js";

// Landing page, rebuilt for EDITS.md batch 2 ("still too basic and plain,
// it needs to feel like a large, premium app, not a simple page with no
// motion"). Plain CSS (styles/pages/landing.css), no animation library: CSS
// for everything predetermined (entrances, floats, marquee), tiny bits of
// JS only where motion has to follow the visitor (pointer parallax, scroll
// progress, the typewriter, count-ups), always writing straight to a style
// property instead of React state so 60fps pointer tracking never
// re-renders the page. Everything respects prefers-reduced-motion.

const MOODS = [1, 2, 3, 4, 5, 6];
const MOMENT_CYCLE_MS = 6000;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function finePointer() {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function Reveal({ as: Tag = "div", children, className = "", delay = 0, ...rest }) {
  const { ref, inView } = useInView();
  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? "in-view" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// Animated number for the facts band and the Oracle meter: counts up once
// when scrolled into view, ease-out so it lands softly on the real value.
function useCountUp(target, active, duration = 1400) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    if (prefersReducedMotion()) {
      setValue(target);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setValue(Math.round(target * eased));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active, duration]);
  return value;
}

// Types, holds, erases, moves to the next line, the hero mock reads like the
// app is genuinely mid-use rather than a screenshot.
function Typewriter({ lines }) {
  const [lineIndex, setLineIndex] = useState(0);
  const [text, setText] = useState(prefersReducedMotion() ? lines[0] : "");

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const full = lines[lineIndex % lines.length];
    let i = 0;
    let timer;
    const type = () => {
      i++;
      setText(full.slice(0, i));
      if (i < full.length) timer = setTimeout(type, 38 + Math.random() * 40);
      else timer = setTimeout(erase, 2600);
    };
    const erase = () => {
      i--;
      setText(full.slice(0, Math.max(i, 0)));
      if (i > 0) timer = setTimeout(erase, 14);
      else timer = setTimeout(() => setLineIndex((n) => n + 1), 350);
    };
    timer = setTimeout(type, 700);
    return () => clearTimeout(timer);
  }, [lineIndex, lines]);

  return (
    <p className="lp-mock-typed">
      {text}
      <span className="lp-caret" aria-hidden="true" />
    </p>
  );
}

function HeroMock({ mock, t }) {
  return (
    <div className="lp-stage-layers" aria-hidden="true">
      <div className="lp-orbit lp-orbit-1" />
      <div className="lp-orbit lp-orbit-2" />

      <div className="lp-phone lp-layer" style={{ "--depth": 10 }}>
        <div className="lp-phone-screen nebula" data-moment="night">
          <div className="lp-phone-notch" />
          <div className="lp-mock-top">
            <span className="lp-mock-chip">
              <span className="lp-mock-chip-dot" />
              {mock.moment}
            </span>
            <span className="lp-mock-avatar">A</span>
          </div>
          <p className="lp-mock-greeting">{mock.greeting}</p>
          <p className="lp-mock-question">{mock.question}</p>
          <div className="lp-mock-input">
            <Typewriter lines={mock.typed} />
          </div>
          <p className="lp-mock-label">{mock.moodLabel}</p>
          <div className="lp-mock-moods">
            {MOODS.map((m) => (
              <span key={m} className={`lp-mock-mood mood-${m} ${m === 3 ? "picked" : ""}`} title={t.moods[m]} />
            ))}
          </div>
          <span className="lp-mock-save">{mock.save}</span>
          <div className="lp-mock-nav">
            <span />
            <span className="on" />
            <span className="plus" />
            <span />
            <span />
          </div>
        </div>
      </div>

      <div className="lp-float lp-float-streak lp-layer" style={{ "--depth": 26 }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2c1 3-2.5 4.5-2.5 7.5a2.5 2.5 0 0 0 5 0c0-1-0.5-1.8-0.5-1.8 2 1 3 3.3 3 5.3a5 5 0 0 1-10 0c0-4 3-6 3.5-9.5C10.7 3 11.3 2.5 12 2Z"
            fill="currentColor"
          />
        </svg>
        <strong>{mock.streakCount}</strong>
        <span>{mock.streakUnit}</span>
      </div>

      <div className="lp-float lp-float-chapter lp-layer" style={{ "--depth": 34 }}>
        <p className="lp-float-eyebrow">{mock.chapterEyebrow}</p>
        <p className="lp-float-title">{mock.chapterTitle}</p>
        <p className="lp-float-body">{mock.chapterBody}</p>
      </div>

      <div className="lp-float lp-float-know lp-layer" style={{ "--depth": 18 }}>
        <span className="lp-float-know-ring">
          <svg viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15" />
            <circle cx="18" cy="18" r="15" className="lp-ring-fill" />
          </svg>
        </span>
        <span>{mock.knowLabel}</span>
      </div>

      <div className="lp-hero-oracle lp-layer" style={{ "--depth": 44 }}>
        <Oracle size={150} variant="notes" />
      </div>
    </div>
  );
}

// Small SVG illustrations for the "why" bento cards, one per card, drawn
// with the app's own tokens so they read as part of the product.
function WhyArt({ index }) {
  if (index === 0) {
    return (
      <div className="lp-art lp-art-moments">
        {MOMENTS.map((m) => (
          <span key={m} data-moment={m} />
        ))}
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="lp-art lp-art-moods">
        {MOODS.map((m) => (
          <span key={m} className={`mood-${m}`} />
        ))}
      </div>
    );
  }
  if (index === 2) {
    return (
      <svg className="lp-art lp-art-line" viewBox="0 0 220 70" preserveAspectRatio="none">
        <path d="M0 52 C30 48 40 20 70 26 S110 60 140 40 S190 8 220 18" />
        <path className="lp-art-line-fill" d="M0 52 C30 48 40 20 70 26 S110 60 140 40 S190 8 220 18 L220 70 L0 70 Z" />
      </svg>
    );
  }
  return (
    <div className="lp-art lp-art-lang">
      <span>EN</span>
      <span className="lp-art-lang-swap">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M7 7h11l-3-3M17 17H6l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span>PT</span>
    </div>
  );
}

function MomentsShowcase({ t }) {
  const copy = t.landing.moments;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const { ref, inView } = useInView();

  // Auto-advances like a product tour while the section is on screen,
  // stops for good once the visitor picks a moment themselves.
  useEffect(() => {
    if (!inView || paused || prefersReducedMotion()) return undefined;
    const timer = setTimeout(() => setActive((i) => (i + 1) % MOMENTS.length), MOMENT_CYCLE_MS);
    return () => clearTimeout(timer);
  }, [active, inView, paused]);

  const moment = MOMENTS[active];

  return (
    <div ref={ref} className={`lp-moments reveal ${inView ? "in-view" : ""}`}>
      <div className="lp-moment-tabs" role="tablist">
        {MOMENTS.map((m, i) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={`lp-moment-tab ${i === active ? "active" : ""}`}
            data-moment={m}
            onClick={() => {
              setActive(i);
              setPaused(true);
            }}
          >
            <span className="lp-moment-tab-dot" />
            <span className="lp-moment-tab-text">
              <span className="lp-moment-tab-label">{t.moments[m].label}</span>
              <span className="lp-moment-tab-window">{t.moments[m].window}</span>
            </span>
            {i === active && !paused && inView && (
              <span className="lp-moment-tab-progress" style={{ animationDuration: `${MOMENT_CYCLE_MS}ms` }} />
            )}
          </button>
        ))}
      </div>

      <div className="lp-moment-panel nebula grain" data-moment={moment}>
        <div key={moment} className="lp-moment-panel-content">
          <p className="lp-moment-panel-window">{t.moments[moment].window}</p>
          <h3>{t.moments[moment].label}</h3>
          <p className="lp-moment-panel-tagline">{t.moments[moment].tagline}</p>
          <div className="lp-moment-panel-question">
            <span>{copy.sampleLabel}</span>
            <p>{copy.samples[moment]}</p>
          </div>
        </div>
        <Oracle
          size={120}
          variant={moment === "decompress" || moment === "night" ? "meditating" : "main"}
          className="lp-moment-panel-oracle"
        />
      </div>
    </div>
  );
}

function MirrorDemo({ copy }) {
  const [verdict, setVerdict] = useState(null);
  return (
    <div className="lp-mirror-card">
      <span className="lp-mirror-tryit">{copy.tryIt}</span>
      <p className="lp-mirror-card-eyebrow">{copy.cardEyebrow}</p>
      <h3>{copy.cardTitle}</h3>
      <p className="lp-mirror-card-body">{copy.cardBody}</p>
      <div className="lp-mirror-actions">
        <button
          type="button"
          className={`lp-verdict ${verdict === "wrong" ? "active" : ""}`}
          onClick={() => setVerdict((v) => (v === "wrong" ? null : "wrong"))}
        >
          {copy.wrong}
        </button>
        <button
          type="button"
          className={`lp-verdict lp-verdict-true ${verdict === "right" ? "active" : ""}`}
          onClick={() => setVerdict((v) => (v === "right" ? null : "right"))}
        >
          {copy.right}
        </button>
      </div>
      <p className={`lp-mirror-ack ${verdict ? "show" : ""}`} aria-live="polite">
        {verdict === "wrong" ? copy.wrongAck : verdict === "right" ? copy.rightAck : " "}
      </p>
    </div>
  );
}

function OracleMeter({ copy }) {
  const { ref, inView } = useInView();
  const value = useCountUp(42, inView, 1800);
  return (
    <div ref={ref} className={`lp-meter ${inView ? "in-view" : ""}`}>
      <p className="lp-meter-label">
        {copy.meterLabel} <strong>{value}%</strong> {copy.meterSuffix}
      </p>
      <div className="lp-meter-track">
        <span className="lp-meter-fill" style={{ transform: `scaleX(${value / 100})` }} />
      </div>
      <ul className="lp-understandings">
        {copy.understandings.map((u, i) => (
          <li key={u.text} className={`lp-understanding ${u.kind}`} style={{ "--i": i }}>
            <span className="lp-understanding-kind">{u.kind === "light" ? copy.light : copy.dark}</span>
            {u.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Fact({ fact, index }) {
  const { ref, inView } = useInView();
  const value = useCountUp(fact.value, inView, 1100 + index * 150);
  return (
    <div ref={ref} className={`lp-fact reveal ${inView ? "in-view" : ""}`} style={{ transitionDelay: `${index * 80}ms` }}>
      <p className="lp-fact-value">
        {value}
        <span>{fact.suffix}</span>
      </p>
      <p className="lp-fact-label">{fact.label}</p>
    </div>
  );
}

// Cursor-following highlight on a card's border and surface (bento cards,
// mirror card), fine pointers only.
function trackSpotlight(event) {
  if (!finePointer()) return;
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

const SECTION_IDS = ["why", "how-it-works", "mirror", "oracle"];

export function Landing() {
  const { t } = useLanguage();
  const copy = t.landing;
  const rootRef = useRef(null);
  const progressRef = useRef(null);
  const stageRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // .landing scrolls itself (not the window). One passive listener drives
  // the nav surface and the reading-progress hairline, the hairline is
  // written straight to style so scrolling never re-renders the page.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = el.scrollHeight - el.clientHeight;
        const p = max > 0 ? el.scrollTop / max : 0;
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
        setScrolled(el.scrollTop > 24);
      });
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
    if (!root || sections.length === 0) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (mostVisible) setActiveSection(mostVisible.target.id);
      },
      { root, threshold: [0.3, 0.6] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Hero depth: every .lp-layer drifts by its own --depth against the
  // pointer, smoothed with a lerp so it glides instead of snapping to the
  // cursor (springs over raw mouse position, emil-design-eng). Off on
  // touch and for reduced motion.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !finePointer() || prefersReducedMotion()) return undefined;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let frame = 0;
    let running = false;
    const step = () => {
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      stage.style.setProperty("--px", x.toFixed(4));
      stage.style.setProperty("--py", y.toFixed(4));
      if (Math.abs(targetX - x) > 0.001 || Math.abs(targetY - y) > 0.001) {
        frame = requestAnimationFrame(step);
      } else {
        running = false;
      }
    };
    const kick = () => {
      if (!running) {
        running = true;
        frame = requestAnimationFrame(step);
      }
    };
    const hero = stage.closest(".lp-hero");
    const onMove = (event) => {
      const rect = hero.getBoundingClientRect();
      targetX = (event.clientX - rect.left) / rect.width - 0.5;
      targetY = (event.clientY - rect.top) / rect.height - 0.5;
      hero.style.setProperty("--sx", `${event.clientX - rect.left}px`);
      hero.style.setProperty("--sy", `${event.clientY - rect.top}px`);
      kick();
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      kick();
    };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const navLinks = [
    { id: "why", label: copy.nav.linkWhy },
    { id: "how-it-works", label: copy.nav.linkHowItWorks },
    { id: "mirror", label: copy.nav.linkMirror },
    { id: "oracle", label: copy.nav.linkOracle },
  ];

  let wordIndex = 0;

  return (
    <div className="landing" ref={rootRef}>
      <a className="visually-hidden" href="#hero">
        Skip to content
      </a>

      <header className={`lp-nav ${scrolled ? "scrolled" : ""} ${menuOpen ? "menu-open" : ""}`}>
        <div className="lp-nav-inner">
          <a href="#hero" className="landing-nav-brand" onClick={closeMenu}>
            <BrandMark size={30} name={t.common.appName} />
          </a>
          <nav className="lp-nav-links" aria-label="Sections">
            {navLinks.map((link) => (
              <a key={link.id} href={`#${link.id}`} className={activeSection === link.id ? "active" : ""}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="lp-nav-actions">
            <Link className="lp-nav-signin" to="/login">
              {copy.nav.signIn}
            </Link>
            <Link className="button-primary lp-nav-cta" to="/login?mode=signup">
              {copy.nav.cta}
            </Link>
            <button
              type="button"
              className="lp-nav-burger"
              aria-label="Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <div className="lp-nav-progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>
        <div className="lp-nav-sheet" aria-hidden={!menuOpen}>
          {navLinks.map((link, i) => (
            <a key={link.id} href={`#${link.id}`} onClick={closeMenu} style={{ "--i": i }} tabIndex={menuOpen ? 0 : -1}>
              {link.label}
            </a>
          ))}
          <Link to="/login" onClick={closeMenu} style={{ "--i": navLinks.length }} tabIndex={menuOpen ? 0 : -1}>
            {copy.nav.signIn}
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section id="hero" className="lp-hero">
        <div className="lp-aurora" aria-hidden="true">
          <span className="lp-aurora-blob a" />
          <span className="lp-aurora-blob b" />
          <span className="lp-aurora-blob c" />
        </div>
        <div className="lp-stars" aria-hidden="true" />
        <div className="lp-spotlight" aria-hidden="true" />
        <div className="lp-grain" aria-hidden="true" />

        <div className="lp-hero-grid lp-container">
          <div className="lp-hero-copy">
            <p className="lp-pill lp-enter" style={{ "--d": "60ms" }}>
              <span className="lp-pill-dot" />
              {copy.hero.eyebrow}
            </p>
            <h1 className="lp-hero-title">
              {copy.hero.titleLines.map((line, li) => (
                <span key={line} className={`lp-hero-line ${li === copy.hero.titleLines.length - 1 ? "accent" : ""}`}>
                  {line.split(" ").map((word) => {
                    const i = wordIndex++;
                    return (
                      <span key={`${word}-${i}`} className="lp-word" style={{ "--w": i }}>
                        {word}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h1>
            <p className="lp-hero-body lp-enter" style={{ "--d": "520ms" }}>
              {copy.hero.body}
            </p>
            <div className="lp-hero-ctas lp-enter" style={{ "--d": "640ms" }}>
              <Link className="button-primary lp-cta" to="/login?mode=signup">
                {copy.hero.cta}
                <span className="lp-cta-arrow" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </Link>
              <a className="lp-ghost-cta" href="#how-it-works">
                {copy.hero.secondaryCta}
              </a>
            </div>
            <ul className="lp-hero-badges lp-enter" style={{ "--d": "760ms" }}>
              {copy.hero.badges.map((badge) => (
                <li key={badge}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12.5 10 17l9-10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {badge}
                </li>
              ))}
            </ul>
          </div>

          <div className="lp-hero-stage lp-enter" style={{ "--d": "300ms" }} ref={stageRef}>
            <HeroMock mock={copy.hero.mock} t={t} />
          </div>
        </div>

        <a href="#why" className="lp-scroll-cue" aria-label={copy.nav.linkWhy}>
          <span />
        </a>
      </section>

      {/* MARQUEE */}
      <div className="lp-marquee" aria-hidden="true">
        <div className="lp-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="lp-marquee-group">
              {copy.marquee.map((q) => (
                <span key={`${dup}-${q}`} className="lp-marquee-item">
                  {q}
                  <img src="/icon/fav-32.png" alt="" width="14" height="14" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* WHY JOURNALING */}
      <section id="why" className="lp-section lp-why">
        <div className="lp-container">
          <Reveal className="lp-section-head">
            <p className="eyebrow">{copy.why.eyebrow}</p>
            <h2>
              {copy.why.title} <span className="text-iridescent">{copy.why.titleAccent}</span>
            </h2>
            <p className="lp-section-lede">{copy.why.body}</p>
          </Reveal>
          <div className="lp-bento">
            {copy.why.cards.map((card, i) => (
              <Reveal
                key={card.title}
                delay={i * 80}
                className={`lp-bento-card lp-bento-${i}`}
                onPointerMove={trackSpotlight}
              >
                <WhyArt index={i} />
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS: MOMENTS */}
      <section id="how-it-works" className="lp-section lp-how">
        <div className="lp-container">
          <Reveal className="lp-section-head">
            <p className="eyebrow">{copy.moments.eyebrow}</p>
            <h2>{copy.moments.title}</h2>
          </Reveal>
          <MomentsShowcase t={t} />
          <Reveal className="lp-thermo" delay={120}>
            <p className="lp-thermo-label">{copy.moments.moodLegendLabel}</p>
            <div className="lp-thermo-bar">
              {MOODS.map((m) => (
                <span key={m} className={`lp-thermo-step mood-${m}`} style={{ "--i": m }}>
                  <span className="lp-thermo-name">{t.moods[m]}</span>
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* CLEAN MIRROR */}
      <section id="mirror" className="lp-section lp-mirror">
        <div className="lp-container lp-mirror-grid">
          <Reveal className="lp-mirror-copy">
            <p className="eyebrow">{copy.mirror.eyebrow}</p>
            <h2>{copy.mirror.title}</h2>
            <p className="lp-section-lede">{copy.mirror.body}</p>
            <ul className="lp-mirror-points">
              {copy.mirror.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={140} className="lp-mirror-demo" onPointerMove={trackSpotlight}>
            <MirrorDemo copy={copy.mirror} />
          </Reveal>
        </div>
      </section>

      {/* ORACLE */}
      <section id="oracle" className="lp-section lp-oracle nebula grain" data-moment="decompress">
        <div className="lp-container lp-oracle-grid">
          <Reveal className="lp-oracle-figure">
            <div className="lp-oracle-halo" aria-hidden="true" />
            <Oracle size={240} variant="hi" />
          </Reveal>
          <Reveal delay={120} className="lp-oracle-copy">
            <p className="eyebrow">{copy.oracle.eyebrow}</p>
            <h2>{copy.oracle.title}</h2>
            <p className="lp-section-lede">{copy.oracle.body}</p>
            <OracleMeter copy={copy.oracle} />
          </Reveal>
        </div>
      </section>

      {/* FACTS */}
      <section className="lp-facts" aria-label="Innerverse in numbers">
        <div className="lp-container lp-facts-grid">
          {copy.numbers.map((fact, i) => (
            <Fact key={fact.label} fact={fact} index={i} />
          ))}
        </div>
      </section>

      {/* CLOSING */}
      <section className="lp-section lp-closing">
        <div className="lp-closing-glow" aria-hidden="true" />
        <Reveal className="lp-container lp-closing-inner">
          <Oracle size={110} variant="meditating" className="lp-closing-oracle" />
          <h2 className="lp-closing-title">
            {copy.closing.title}
            <span className="text-iridescent">{copy.closing.titleAccent}</span>
          </h2>
          <p className="lp-section-lede">{copy.closing.body}</p>
          <div className="lp-closing-ctas">
            <Link className="button-primary lp-cta" to="/login?mode=signup">
              {copy.closing.cta}
              <span className="lp-cta-arrow" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
            <Link className="lp-ghost-cta" to="/login">
              {copy.closing.signIn}
            </Link>
          </div>
        </Reveal>
        {/* Oversized wordmark closes out this section (EDITS.md batch 3),
            outside the footer, so the footer stands alone as the very last
            element on the page. */}
        <p className="lp-footer-wordmark" aria-hidden="true">
          {t.common.appName}
        </p>
      </section>

      {/* FOOTER */}
      <footer className="lp-footer">
        <div className="lp-container lp-footer-grid">
          <div className="lp-footer-brand">
            <BrandMark size={34} name={t.common.appName} />
            <p>{copy.footer.tagline}</p>
            <p className="lp-footer-promise">{copy.footer.promise}</p>
          </div>
          <nav className="lp-footer-col">
            <p>{copy.footer.exploreHeading}</p>
            <a href="#why">{copy.footer.whyItWorks}</a>
            <a href="#how-it-works">{copy.footer.howItWorks}</a>
            <a href="#mirror">{copy.footer.mirror}</a>
            <a href="#oracle">{copy.footer.oracle}</a>
          </nav>
          <nav className="lp-footer-col">
            <p>{copy.footer.accountHeading}</p>
            <Link to="/login">{copy.footer.signIn}</Link>
            <Link to="/login?mode=signup">{copy.footer.signUp}</Link>
          </nav>
        </div>
        <div className="lp-container lp-footer-bottom">
          <p>
            &copy; {new Date().getFullYear()} {copy.footer.copyright}
          </p>
          <a href="#hero" className="lp-footer-top">
            {copy.footer.backToTop}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 19V5M5 12l7-7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </footer>
    </div>
  );
}

"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Events", href: "#events" },
  { label: "Journal", href: "#journal" },
  { label: "Partnership", href: "#partnership" },
];

const EXPERIENCES = [
  {
    src: "/images/learn2love/ambience-04.png",
    alt: "A calm studio prepared for a wellness gathering",
    label: "01 / ARRIVE",
    title: "A room that lets you exhale",
  },
  {
    src: "/images/learn2love/event-yoga.jpg",
    alt: "Women enjoying an outdoor yoga session",
    label: "02 / MOVE",
    title: "Movement without pressure",
  },
  {
    src: "/images/learn2love/ambience-01.png",
    alt: "Women gathering in an intimate venue",
    label: "03 / CONNECT",
    title: "Conversations that feel honest",
  },
  {
    src: "/images/learn2love/ambience-02.png",
    alt: "Mindful details prepared for the community",
    label: "04 / RECEIVE",
    title: "Little details, made with care",
  },
];

const JOURNAL_POSTS = [
  {
    category: "Mind & emotion",
    title: "The quiet joy of doing a little less",
    meta: "5 min read",
    image: "/images/learn2love/community-02.png",
    alt: "A playful portrait about making space for yourself",
  },
  {
    category: "Self-care",
    title: "Five journal prompts for a softer week",
    meta: "7 min read",
    image: "/images/learn2love/mission-photo.jpg",
    alt: "A person resting on a pink yoga mat outdoors",
  },
  {
    category: "Movement",
    title: "Moving your body without punishing it",
    meta: "4 min read",
    image: "/images/learn2love/community-01.png",
    alt: "A woman in a mindful seated pose",
  },
];

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 36 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function FlowerMark({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`flower-mark${dark ? " flower-mark--dark" : ""}`}
      aria-hidden="true"
    >
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

const LOGO_MASK_CLASSES =
  "inline-block shrink-0 bg-current transition-colors duration-350 ease-out " +
  "[mask-image:url('/images/learn2love/logo.svg')] [-webkit-mask-image:url('/images/learn2love/logo.svg')] " +
  "[mask-repeat:no-repeat] [-webkit-mask-repeat:no-repeat] " +
  "[mask-size:contain] [-webkit-mask-size:contain] " +
  "[mask-position:center] [-webkit-mask-position:center] [mask-mode:alpha]";

function Logo({ className = "", color }: { className?: string; color: "cream" | "dark" }) {
  return (
    <span
      aria-hidden="true"
      className={`${LOGO_MASK_CLASSES} aspect-[4.947] ${color === "dark" ? "text-[var(--dark-text)]" : "text-[var(--cream)]"} ${className}`}
    />
  );
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <span
      className={`arrow${diagonal ? " arrow--diagonal" : ""}`}
      aria-hidden="true"
    >
      →
    </span>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.2,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({
      anchors: { offset: -84 },
      smoothWheel: true,
      duration: 1.05,
    });
    const updateScroll = () => ScrollTrigger.update();
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", updateScroll);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const context = gsap.context(() => {
      gsap.utils
        .toArray<HTMLElement>("[data-parallax]")
        .forEach((element, index) => {
          gsap.to(element, {
            yPercent: index % 2 === 0 ? -10 : 8,
            ease: "none",
            scrollTrigger: {
              trigger: element,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          });
        });
      gsap.utils
        .toArray<HTMLElement>("[data-drift]")
        .forEach((element, index) => {
          gsap.to(element, {
            x: index % 2 === 0 ? 22 : -22,
            rotation: index % 2 === 0 ? 2 : -2,
            ease: "none",
            scrollTrigger: {
              trigger: element,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.5,
            },
          });
        });

      const experienceStage =
        document.querySelector<HTMLElement>(".experience-stage");
      const experienceScroller = document.querySelector<HTMLElement>(
        ".experience-scroller",
      );
      const experienceTrack =
        document.querySelector<HTMLElement>(".experience-track");
      const experienceProgress = document.querySelector<HTMLElement>(
        ".experience-progress__fill",
      );

      if (
        experienceStage &&
        experienceScroller &&
        experienceTrack &&
        experienceProgress
      ) {
        const horizontalDistance = () =>
          Math.max(
            0,
            experienceTrack.scrollWidth - experienceScroller.clientWidth,
          );
        const experienceTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: experienceStage,
            start: () => (window.innerWidth <= 900 ? "top 78px" : "top 92px"),
            end: () =>
              `+=${Math.max(horizontalDistance(), window.innerHeight * 0.8)}`,
            scrub: 0.85,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        experienceTimeline
          .to(
            experienceTrack,
            { x: () => -horizontalDistance(), ease: "none", duration: 1 },
            0,
          )
          .fromTo(
            experienceProgress,
            { scaleX: 0 },
            { scaleX: 1, ease: "none", duration: 1 },
            0,
          );
      }
    }, rootRef);

    return () => {
      context.revert();
      lenis.off("scroll", updateScroll);
      lenis.destroy();
      gsap.ticker.remove(tick);
    };
  }, [reduceMotion]);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    return () => document.body.classList.remove("menu-open");
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main ref={rootRef}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <motion.div
        className="scroll-progress"
        style={{ scaleX: progress }}
        aria-hidden="true"
      />

      <header
        className={`site-header${scrolled ? " site-header--scrolled" : ""}`}
      >
        <a
          className="wordmark flex w-fit items-center"
          href="#top"
          onClick={closeMenu}
          aria-label="Learn 2 Love home"
        >
          <Logo className="h-6" color={scrolled ? "dark" : "cream"} />
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <a href={item.href} key={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="nav-cta" href="#join">
          Join the circle <Arrow diagonal />
        </a>
        <button
          className={`menu-toggle${menuOpen ? " menu-toggle--open" : ""}`}
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
      </header>

      <motion.div
        id="mobile-navigation"
        className="mobile-menu"
        initial={false}
        animate={menuOpen ? "open" : "closed"}
        variants={{
          open: {
            opacity: 1,
            pointerEvents: "auto",
            clipPath: "circle(150% at 92% 3%)",
          },
          closed: {
            opacity: 0,
            pointerEvents: "none",
            clipPath: "circle(0% at 92% 3%)",
          },
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.55,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        <span className="mobile-menu__eyebrow">
          A softer space for stronger women.
        </span>
        <nav aria-label="Mobile navigation">
          {NAV_ITEMS.map((item, index) => (
            <a href={item.href} key={item.href} onClick={closeMenu}>
              <span>0{index + 1}</span> {item.label}
            </a>
          ))}
          <a href="#join" onClick={closeMenu}>
            <span>05</span> Join us
          </a>
        </nav>
        <div className="mobile-menu__footer">
          <a
            href="https://www.instagram.com/we.learntolove"
            target="_blank"
            rel="noreferrer"
          >
            Instagram ↗
          </a>
          <a href="mailto:learntolove.idn@gmail.com">Email us ↗</a>
        </div>
      </motion.div>

      <section id="top" className="hero" aria-labelledby="hero-title">
        <div className="hero-grain" aria-hidden="true" />
        <div id="main-content" className="hero-copy">
          <motion.p
            className="hero-kicker"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <FlowerMark /> wellness · women · community
          </motion.p>
          <h1 id="hero-title" className="hero-title">
            <motion.span
              initial={reduceMotion ? false : { y: "110%" }}
              animate={{ y: 0 }}
              transition={{
                duration: 0.95,
                delay: 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              Grow together.
            </motion.span>
            <motion.span
              className="hero-title__serif"
              initial={reduceMotion ? false : { y: "110%" }}
              animate={{ y: 0 }}
              transition={{
                duration: 0.95,
                delay: 0.22,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              Love yourself.
            </motion.span>
          </h1>
          <motion.div
            className="hero-bottom"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55 }}
          >
            <p>
              A wellness community for women who want to live healthier, feel
              better, and build connections that actually mean something.
            </p>
            <div className="hero-actions">
              <a className="button button--light" href="#events">
                Explore the experience <Arrow />
              </a>
              <a className="text-link text-link--light" href="#join">
                Join the community
              </a>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="hero-collage"
          initial={
            reduceMotion ? false : { opacity: 0, scale: 0.94, rotate: 2 }
          }
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.1, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="hero-photo hero-photo--main" data-parallax>
            <Image
              src="/images/learn2love/hero-photo.png"
              alt="Learn 2 Love wellness lifestyle moment"
              fill
              priority
              sizes="(max-width: 900px) 84vw, 38vw"
            />
          </div>
          <div className="hero-photo hero-photo--small" data-drift>
            <Image
              src="/images/learn2love/mission-photo.jpg"
              alt="A mindful pause on a pink yoga mat"
              fill
              priority
              sizes="(max-width: 900px) 35vw, 13vw"
            />
          </div>
          <motion.div
            className="hero-note"
            animate={
              reduceMotion ? undefined : { y: [0, -8, 0], rotate: [-2, 0, -2] }
            }
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <span>for the girls</span>who want peace <em>and</em> ambition.
          </motion.div>
          <div className="hero-stamp" aria-hidden="true">
            come as
            <br />
            you are
          </div>
        </motion.div>
        <div className="hero-scroll" aria-hidden="true">
          <span>Scroll to soften</span>
          <span className="hero-scroll__line" />
        </div>
      </section>

      <div className="marquee" aria-label="Learn 2 Love community values">
        <div className="marquee__track">
          {[0, 1].map((group) => (
            <div
              className="marquee__group"
              aria-hidden={group === 1}
              key={group}
            >
              <span>Move mindfully</span>
              <FlowerMark dark />
              <span>Feel better</span>
              <FlowerMark dark />
              <span>Find your people</span>
              <FlowerMark dark />
              <span>Love yourself</span>
              <FlowerMark dark />
            </div>
          ))}
        </div>
      </div>

      <section id="about" className="section about-section">
        <div className="section-shell about-grid">
          <Reveal className="about-heading">
            <p className="eyebrow">01 · About Learn 2 Love</p>
            <h2>
              Wellness feels
              <br />
              better <em>together.</em>
            </h2>
          </Reveal>
          <Reveal className="about-copy" delay={0.12}>
            <p className="lead-copy">
              Wellness does not have to feel complicated, lonely, or like
              another task on your to-do list.
            </p>
            <p>
              Learn 2 Love is a gentle place to slow down, listen inward, and
              meet women who are figuring it out too. We gather around movement,
              honest conversation, journaling, and everyday rituals that help us
              feel more at home in ourselves.
            </p>
            <a className="text-link" href="#community">
              Discover our way of growing <Arrow />
            </a>
          </Reveal>
          <Reveal className="about-visual" delay={0.08}>
            <div className="browser-card" data-parallax>
              <div className="browser-card__bar">
                <span />
                <span />
                <span />
                <small>learntolove.space / inside-out</small>
              </div>
              <div className="browser-card__image">
                <Image
                  src="/images/learn2love/community-03.png"
                  alt="A wellness moodboard and community portrait"
                  fill
                  sizes="(max-width: 900px) 88vw, 42vw"
                />
              </div>
            </div>
            <div className="about-note" data-drift>
              <span>Our promise</span>Come as you are.
              <br />
              Grow at your own pace.
            </div>
          </Reveal>
          <div className="about-stats" aria-label="Community highlights">
            <Reveal className="stat-block">
              <strong>20–35</strong>
              <span>our core community age</span>
            </Reveal>
            <Reveal className="stat-block" delay={0.08}>
              <strong>25</strong>
              <span>intimate seats per gathering</span>
            </Reveal>
            <Reveal className="stat-block" delay={0.16}>
              <strong>1</strong>
              <span>shared intention: feel better</span>
            </Reveal>
          </div>
        </div>
      </section>

      <section
        id="events"
        className="section event-section"
        aria-labelledby="event-title"
      >
        <div className="section-shell">
          <Reveal className="event-intro">
            <div>
              <p className="eyebrow eyebrow--light">02 · Signature gathering</p>
              <h2 id="event-title">
                Your next gentle
                <br />
                pause starts here.
              </h2>
            </div>
            <p>
              An intimate morning to slow down, reconnect with yourself, and
              leave with a few new names in your phone—and a little more room in
              your chest.
            </p>
          </Reveal>

          <Reveal className="event-card" delay={0.1}>
            <div className="event-card__visual">
              <Image
                src="/images/learn2love/event-yoga.jpg"
                alt="A Space to Breathe outdoor wellness gathering"
                fill
                sizes="(max-width: 900px) 92vw, 52vw"
              />
              <div className="event-card__badge">25 seats only</div>
              <div className="event-card__scribble" aria-hidden="true">
                breathe
                <br />
                in · out
              </div>
            </div>
            <div className="event-card__content">
              <div className="event-card__topline">
                <span>Recurring community experience</span>
                <span>Jakarta Selatan</span>
              </div>
              <div>
                <p className="event-kicker">A Space to Breathe</p>
                <h3>
                  Three hours.
                  <br />
                  No performing.
                </h3>
                <p className="event-description">
                  Mindful movement, guided journaling, a warm drink, and
                  conversations that go a little deeper than “how have you
                  been?”
                </p>
              </div>
              <dl className="event-facts">
                <div>
                  <dt>Next date</dt>
                  <dd>Announcing soon</dd>
                </div>
                <div>
                  <dt>Time</dt>
                  <dd>10.00–13.00</dd>
                </div>
                <div>
                  <dt>Format</dt>
                  <dd>Intimate & beginner-friendly</dd>
                </div>
              </dl>
              <a
                className="button button--dark button--wide"
                href="https://forms.gle/wZepDr3GdgXgziLo9"
                target="_blank"
                rel="noreferrer"
              >
                Join the next-date waitlist <Arrow />
              </a>
            </div>
          </Reveal>

          <Reveal className="event-agenda" delay={0.1}>
            <p className="agenda-label">A gentle flow, not a rigid schedule</p>
            <ol>
              <li>
                <time>10.00</time>
                <span>Arrive, paint & welcome drink</span>
              </li>
              <li>
                <time>10.30</time>
                <span>Mindful movement</span>
              </li>
              <li>
                <time>11.30</time>
                <span>Mini journaling</span>
              </li>
              <li>
                <time>12.30</time>
                <span>Sharing circle</span>
              </li>
              <li>
                <time>13.00</time>
                <span>Leave a little lighter</span>
              </li>
            </ol>
          </Reveal>
        </div>
      </section>

      <section id="community" className="section what-section">
        <div className="section-shell">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">03 · What we make together</p>
              <h2>
                More than an event.
                <br />
                <em>A way back to yourself.</em>
              </h2>
            </div>
            <p>
              Curated experiences and useful little things for your real
              life—designed with warmth, never wellness perfectionism.
            </p>
          </Reveal>

          <div className="offer-grid">
            <Reveal className="offer-card offer-card--pink">
              <span className="offer-number">01</span>
              <div className="offer-icon" aria-hidden="true">
                ↝
              </div>
              <h3>
                Wellness
                <br />
                events
              </h3>
              <p>
                Movement, journaling, sharing, and small moments worth
                remembering.
              </p>
              <span className="offer-tag">IRL · INTIMATE</span>
            </Reveal>
            <Reveal className="offer-card offer-card--wine" delay={0.08}>
              <span className="offer-number">02</span>
              <div className="offer-icon" aria-hidden="true">
                ✦
              </div>
              <h3>
                Wellness
                <br />
                media
              </h3>
              <p>
                Grounded ideas for your mind, body, relationships, and everyday
                rituals.
              </p>
              <span className="offer-tag">READ · WATCH</span>
            </Reveal>
            <Reveal className="offer-card offer-card--yellow" delay={0.16}>
              <span className="offer-number">03</span>
              <div className="offer-icon" aria-hidden="true">
                ⌣
              </div>
              <h3>
                A real
                <br />
                community
              </h3>
              <p>
                A welcoming circle where honest conversation matters more than
                small talk.
              </p>
              <span className="offer-tag">SAFE · SOCIAL</span>
            </Reveal>
            <Reveal className="offer-card offer-card--cream" delay={0.24}>
              <span className="offer-number">04</span>
              <div className="offer-icon" aria-hidden="true">
                ◌
              </div>
              <h3>
                Mindful
                <br />
                objects
              </h3>
              <p>
                Journals, kits, and useful keepsakes that bring the feeling
                home.
              </p>
              <span className="offer-tag">COMING LOVELY</span>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section why-section" aria-labelledby="why-title">
        <div className="section-shell why-grid">
          <Reveal className="why-title-wrap">
            <p className="eyebrow">04 · Why join</p>
            <h2 id="why-title">
              Come for the wellness.
              <br />
              <em>Stay for the connection.</em>
            </h2>
            <div className="why-photo" data-parallax>
              <Image
                src="/images/learn2love/partner-photo-01.png"
                alt="Women connecting at a Learn 2 Love activity"
                fill
                sizes="(max-width: 900px) 90vw, 40vw"
              />
            </div>
          </Reveal>

          <div className="message-stack">
            <Reveal className="message message--left">
              <span className="message__avatar">L2L</span>
              <div>
                <small>Learn 2 Love · now</small>
                <p>A room where you never have to prove you belong.</p>
              </div>
            </Reveal>
            <Reveal className="message message--right" delay={0.07}>
              <span className="message__avatar">YOU</span>
              <div>
                <small>You · now</small>
                <p>Can I come alone?</p>
              </div>
            </Reveal>
            <Reveal
              className="message message--left message--pink"
              delay={0.14}
            >
              <span className="message__avatar">L2L</span>
              <div>
                <small>Learn 2 Love · now</small>
                <p>
                  Yes. Most beautiful friendships start with one brave hello.
                </p>
              </div>
            </Reveal>
            <div className="benefit-chips" aria-label="Community benefits">
              {[
                "safe & welcoming",
                "beginner-friendly",
                "meaningful conversation",
                "mindful activity",
                "beautiful little moments",
                "no wellness perfection",
              ].map((benefit, index) => (
                <motion.span
                  key={benefit}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
                  whileInView={
                    reduceMotion ? undefined : { opacity: 1, scale: 1 }
                  }
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05, duration: 0.45 }}
                >
                  {benefit}
                </motion.span>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section
        className="section experience-section"
        aria-labelledby="experience-title"
      >
        <div className="experience-heading section-shell">
          <Reveal>
            <p className="eyebrow eyebrow--light">05 · The experience</p>
            <h2 id="experience-title">
              A space designed
              <br />
              to help you <em>breathe.</em>
            </h2>
          </Reveal>
          <Reveal className="experience-copy" delay={0.1}>
            <p>Warm & cozy</p>
            <p>Quiet & mindful</p>
            <p>Intimate & welcoming</p>
          </Reveal>
        </div>
        <div className="experience-stage">
          <div className="experience-progress" aria-hidden="true">
            <span>Keep scrolling</span>
            <div className="experience-progress__rail">
              <span className="experience-progress__fill" />
            </div>
            <span>01 — 04</span>
          </div>
          <div className="experience-scroller">
            <div className="experience-track">
              {EXPERIENCES.map((item, index) => (
                <motion.article
                  className={`experience-card experience-card--${index + 1}`}
                  key={item.title}
                  whileHover={reduceMotion ? undefined : { y: -10 }}
                  transition={{ type: "spring", stiffness: 180, damping: 18 }}
                >
                  <div className="experience-card__image">
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 700px) 78vw, 34vw"
                    />
                  </div>
                  <span>{item.label}</span>
                  <h3>{item.title}</h3>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        className="section moments-section"
        aria-labelledby="moments-title"
      >
        <div className="section-shell">
          <Reveal className="section-heading-row moments-heading">
            <div>
              <p className="eyebrow">06 · From the camera roll</p>
              <h2 id="moments-title">
                Moments
                <br />
                <em>we shared.</em>
              </h2>
            </div>
            <p>
              No staged perfection. Just warmth, new friendships, and women
              choosing to show up for themselves.
            </p>
          </Reveal>
          <div className="moments-grid">
            <motion.figure
              className="moment moment--tall"
              whileHover={reduceMotion ? undefined : { scale: 0.985 }}
            >
              <Image
                src="/images/learn2love/ambience-05.png"
                alt="A sharing circle in a calm venue"
                fill
                sizes="(max-width: 800px) 92vw, 36vw"
              />
              <figcaption>the sharing circle · jakarta</figcaption>
            </motion.figure>
            <motion.figure
              className="moment moment--wide"
              whileHover={reduceMotion ? undefined : { scale: 0.985 }}
            >
              <Image
                src="/images/learn2love/partner-photo-01.png"
                alt="Community members after a shared activity"
                fill
                sizes="(max-width: 800px) 92vw, 50vw"
              />
              <figcaption>showing up, together</figcaption>
            </motion.figure>
            <motion.figure
              className="moment moment--square"
              whileHover={reduceMotion ? undefined : { scale: 0.985 }}
            >
              <Image
                src="/images/learn2love/partner-photo-02.png"
                alt="Wellness goodie bag products"
                fill
                sizes="(max-width: 800px) 92vw, 24vw"
              />
              <figcaption>lovely things from lovely partners</figcaption>
            </motion.figure>
            <div className="moment-quote" data-drift>
              <span>“</span>
              <p>
                I came alone and left feeling like I had known them for years.
              </p>
              <small>— the feeling we hope to make</small>
            </div>
          </div>
        </div>
      </section>

      <section
        id="journal"
        className="section journal-section"
        aria-labelledby="journal-title"
      >
        <div className="section-shell">
          <Reveal className="section-heading-row journal-heading">
            <div>
              <p className="eyebrow">07 · Wellness journal</p>
              <h2 id="journal-title">
                A little love for
                <br />
                <em>your everyday life.</em>
              </h2>
            </div>
            <a
              className="button button--outline"
              href="mailto:learntolove.idn@gmail.com?subject=Learn%202%20Love%20Journal"
            >
              Get journal updates <Arrow />
            </a>
          </Reveal>
          <div className="journal-grid">
            {JOURNAL_POSTS.map((post, index) => (
              <Reveal
                className="journal-card"
                delay={index * 0.08}
                key={post.title}
              >
                <a href="mailto:learntolove.idn@gmail.com?subject=Learn%202%20Love%20Journal">
                  <div className="journal-card__image">
                    <Image
                      src={post.image}
                      alt={post.alt}
                      fill
                      sizes="(max-width: 800px) 92vw, 29vw"
                    />
                    <span>{post.category}</span>
                  </div>
                  <div className="journal-card__meta">
                    <span>Journal 00{index + 1}</span>
                    <span>{post.meta}</span>
                  </div>
                  <h3>{post.title}</h3>
                  <span className="journal-card__link">
                    Read when you are ready <Arrow diagonal />
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section
        id="partnership"
        className="section partnership-section"
        aria-labelledby="partner-title"
      >
        <div className="section-shell partnership-grid">
          <Reveal className="partner-copy">
            <p className="eyebrow eyebrow--light">08 · Brand partnership</p>
            <h2 id="partner-title">
              Growing together
              <br />
              with brands <em>we love.</em>
            </h2>
            <p>
              We introduce thoughtful wellness and lifestyle products inside an
              intimate, editorially designed experience—where sharing happens
              naturally, not because a script told anyone to post.
            </p>
            <div className="partner-actions">
              <a
                className="button button--light"
                href="mailto:learntolove.idn@gmail.com?subject=Learn%202%20Love%20Partnership"
              >
                Build something lovely <Arrow />
              </a>
              <a
                className="text-link text-link--light"
                href="mailto:learntolove.idn@gmail.com?subject=Learn%202%20Love%20Proposal"
              >
                Request the proposal
              </a>
            </div>
          </Reveal>
          <Reveal className="partner-visual" delay={0.1}>
            <div className="partner-window" data-parallax>
              <div className="browser-card__bar browser-card__bar--dark">
                <span />
                <span />
                <span />
                <small>a thoughtful introduction</small>
              </div>
              <div className="partner-window__canvas">
                <Image
                  src="/images/learn2love/goodie-bag.png"
                  alt="Learn 2 Love event goodie bag"
                  fill
                  sizes="(max-width: 900px) 90vw, 40vw"
                />
                <div className="partner-window__tag">
                  your brand,
                  <br />
                  in good company.
                </div>
              </div>
            </div>
          </Reveal>
          <div className="partner-stats" aria-label="Projected campaign impact">
            <Reveal>
              <strong>25</strong>
              <span>curated participants</span>
            </Reveal>
            <Reveal delay={0.07}>
              <strong>20K+</strong>
              <span>collective social reach</span>
            </Reveal>
            <Reveal delay={0.14}>
              <strong>8–12%</strong>
              <span>projected engagement</span>
            </Reveal>
            <Reveal delay={0.21}>
              <strong>25K+</strong>
              <span>projected impressions</span>
            </Reveal>
          </div>
          <p className="partner-disclaimer">
            Projected figures from the 2026 partnership proposal.
          </p>
        </div>
      </section>

      <section className="section team-section" aria-labelledby="team-title">
        <div className="section-shell team-grid">
          <Reveal className="team-heading">
            <p className="eyebrow">09 · The women behind the room</p>
            <h2 id="team-title">
              Held with care.
              <br />
              <em>Built with experience.</em>
            </h2>
            <p>
              Creative direction, community care, and more than 180 cumulative
              event executions behind every gentle detail.
            </p>
          </Reveal>
          <Reveal className="team-card" delay={0.08}>
            <div className="team-card__photo">
              <Image
                src="/images/learn2love/founder-puti.jpg"
                alt="Puti Alysha Raya"
                fill
                sizes="(max-width: 800px) 88vw, 22vw"
              />
            </div>
            <div>
              <span>Founder & CEO</span>
              <h3>Puti Alysha Raya</h3>
              <p>
                Event director shaping creative lifestyle gatherings with warmth
                and intention.
              </p>
            </div>
          </Reveal>
          <Reveal className="team-card team-card--offset" delay={0.16}>
            <div className="team-card__photo">
              <Image
                src="/images/learn2love/founder-adzkia.jpg"
                alt="Adzkia Diandra"
                fill
                sizes="(max-width: 800px) 88vw, 22vw"
              />
            </div>
            <div>
              <span>Co-founder & COO</span>
              <h3>Adzkia Diandra</h3>
              <p>
                Digital marketer and project lead building thoughtful brands and
                engaged communities.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="join" className="join-section" aria-labelledby="join-title">
        <div className="join-grain" aria-hidden="true" />
        <Reveal className="join-inner">
          <p className="eyebrow">A note from us to you</p>
          <h2 id="join-title">
            You do not have
            <br />
            to grow <em>alone.</em>
          </h2>
          <p>
            Join women who are learning to live healthier, feel better, and love
            themselves a little more—one honest day at a time.
          </p>
          <div className="join-actions">
            <a
              className="button button--dark"
              href="mailto:learntolove.idn@gmail.com?subject=I%20want%20to%20join%20Learn%202%20Love"
            >
              Join Learn 2 Love <Arrow />
            </a>
            <a
              className="button button--outline-dark"
              href="https://www.instagram.com/we.learntolove"
              target="_blank"
              rel="noreferrer"
            >
              Follow on Instagram <Arrow diagonal />
            </a>
          </div>
          <div className="join-note" data-drift>
            take the soft way forward ✿
          </div>
        </Reveal>
      </section>

      <footer className="site-footer">
        <div className="site-footer__top">
          <a
            className="footer-wordmark flex w-fit items-center"
            href="#top"
            aria-label="Learn 2 Love home"
          >
            <Logo className="h-[clamp(3rem,7vw,6.5rem)]" color="cream" />
          </a>
          <p>
            A wellness community for girls who want peace <em>and</em> ambition.
          </p>
          <FlowerMark />
        </div>
        <div className="site-footer__grid">
          <div>
            <span className="footer-label">Explore</span>
            {NAV_ITEMS.map((item) => (
              <a href={item.href} key={item.href}>
                {item.label}
              </a>
            ))}
          </div>
          <div>
            <span className="footer-label">Say hello</span>
            <a href="mailto:learntolove.idn@gmail.com">Email</a>
            <a
              href="https://www.instagram.com/we.learntolove"
              target="_blank"
              rel="noreferrer"
            >
              Instagram ↗
            </a>
            <a
              href="https://www.threads.net/@learntoloveclub"
              target="_blank"
              rel="noreferrer"
            >
              Threads ↗
            </a>
          </div>
          <div>
            <span className="footer-label">Based in</span>
            <p>
              Jakarta, Indonesia
              <br />
              Gathering softly, growing boldly.
            </p>
          </div>
        </div>
        <div className="site-footer__bottom">
          <span>© 2026 Learn 2 Love</span>
          <span>Wellness, without the performance.</span>
        </div>
      </footer>
    </main>
  );
}

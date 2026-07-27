"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import Link from "next/link";
import type { EventRecord } from "@/lib/events";
import type { ProductRecord } from "@/lib/products";
import EventCarousel from "@/app/components/events/event-carousel";
import EventModal from "@/app/components/events/event-modal";

const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Events", href: "#events" },
  { label: "Partnership & Collaborations", href: "#partnership" },
  { label: "Our Product", href: "#product" },
];

const HERO_SLIDES = [
  {
    tags: ["for the girls", "who want peace AND ambition"],
    headline: "Grow together, love yourself.",
    subhead:
      "Learn2Love is a wellness & self-love community for Indonesian women, a safe space to grow physically, mentally, and socially alongside L2L Club nationwide.",
    image: "/images/learn2love/hero-community.jpg",
    alt: "A diverse group of young women sharing a joyful moment outdoors",
    positionDesktop: "center 48%",
    positionMobile: "58% center",
    ctaPrimary: { label: "Join L2L Club", href: "#join" },
    ctaSecondary: { label: "Partner With Us", href: "#partnership" },
  },
  {
    tags: ["our latest club moment"],
    headline: "A Space to Breathe",
    subhead:
      "Our latest gathering brought L2L Sista together for a morning of mindful movement and journaling, creating small moments, honest connection, and a little more room to breathe.",
    image: "/images/learn2love/hero-yoga.jpg",
    alt: "Women moving together during an outdoor yoga session",
    positionDesktop: "center 54%",
    positionMobile: "52% center",
    ctaPrimary: { label: "Join L2L Club", href: "#join" },
    ctaSecondary: undefined,
  },
  {
    tags: ["for brands & studios"],
    headline: "Grow alongside Indonesia's women's wellness community.",
    subhead:
      "Partner with L2L to reach women across Indonesia who show up, engage, and care about the brands they support.",
    image: "/images/learn2love/hero-partnership.jpg",
    alt: "Women collaborating around a table in a creative studio",
    positionDesktop: "center 52%",
    positionMobile: "57% center",
    ctaPrimary: { label: "Partner With Us", href: "#partnership" },
    ctaSecondary: undefined,
  },
] as const;

const PARTNER_LOGOS = [
  { src: "/images/brandpartner/8 1.png", alt: "Sonaire" },
  { src: "/images/brandpartner/image 20.png", alt: "Aiki" },
  { src: "/images/brandpartner/IMG_4960 1.png", alt: "Titisan" },
  { src: "/images/brandpartner/IMG_4996 1.png", alt: "(at) RUA" },
  {
    src: "/images/brandpartner/innisfree logo white 1.png",
    alt: "innisfree",
  },
  {
    src: "/images/brandpartner/lushglow.png",
    alt: "Lush & Glow Beauty Lounge",
  },
  { src: "/images/brandpartner/perla.png", alt: "Perla Essentials" },
  // "image 21.png" is excluded: it renders as blank/indeterminate in every
  // preview — confirm with the client what brand it represents (or replace
  // it) before adding it back here.
] as const;

const TESTIMONIALS = [
  {
    quote:
      "I came alone and left with a whole new circle. The journaling session helped me breathe again.",
    name: "Salsa, Jakarta",
    tag: "Yoga & Journaling participant",
    variant: "cream",
    rotate: -3,
  },
  {
    quote:
      "L2L Club feels like home. Every session reminds me self-love isn't selfish, it's necessary.",
    name: "Devi, Bandung",
    tag: "L2L Club member since 2025",
    variant: "pink",
    rotate: 2,
  },
  {
    quote:
      "Running with L2L Sista pushed me further than I ever expected — the cheers at the finish line said it all.",
    name: "Naila, Surabaya",
    tag: "Run to Shine participant",
    variant: "wine",
    rotate: -2,
  },
] as const;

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

export default function HomeClient({
  events,
  products,
}: {
  events: EventRecord[];
  products: ProductRecord[];
}) {
  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [slidesPaused, setSlidesPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goToSlide = (index: number) => {
    setActiveSlide(
      ((index % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length,
    );
  };
  const goPrevSlide = () => goToSlide(activeSlide - 1);
  const goNextSlide = () => goToSlide(activeSlide + 1);

  const handleHeroTouchStart = (event: ReactTouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
    setSlidesPaused(true);
  };
  const handleHeroTouchEnd = (event: ReactTouchEvent) => {
    const startX = touchStartX.current;
    if (startX !== null) {
      const deltaX = event.changedTouches[0]?.clientX ?? startX;
      const delta = deltaX - startX;
      if (Math.abs(delta) > 40) {
        if (delta < 0) goNextSlide();
        else goPrevSlide();
      }
    }
    touchStartX.current = null;
    setSlidesPaused(false);
  };

  useEffect(() => {
    if (slidesPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((index) => (index + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slidesPaused]);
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
          Join L2L Club <Arrow diagonal />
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
          for the girls who want peace AND ambition.
        </span>
        <nav aria-label="Mobile navigation">
          {NAV_ITEMS.map((item, index) => (
            <a href={item.href} key={item.href} onClick={closeMenu}>
              <span>0{index + 1}</span> {item.label}
            </a>
          ))}
          <a href="#join" onClick={closeMenu}>
            <span>05</span> Join L2L Club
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

      <section
        id="top"
        className="hero"
        aria-labelledby="hero-title"
        onMouseEnter={() => setSlidesPaused(true)}
        onMouseLeave={() => setSlidesPaused(false)}
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
      >
        <div className="hero-overlay" aria-hidden="true" />
        <div className="hero-grain" aria-hidden="true" />
        {(() => {
          const slide = HERO_SLIDES[activeSlide];
          return (
            <>
              <AnimatePresence initial={false}>
                <motion.div
                  key={`background-${activeSlide}`}
                  className="hero-background"
                  style={
                    {
                      position: "absolute",
                      inset: "-1.5%",
                      "--hero-position-desktop": slide.positionDesktop,
                      "--hero-position-mobile": slide.positionMobile,
                    } as CSSProperties
                  }
                  initial={reduceMotion ? false : { opacity: 0, scale: 1.035 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.9,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    priority={activeSlide === 0}
                    sizes="100vw"
                    className="hero-background__image"
                  />
                </motion.div>
              </AnimatePresence>
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={`copy-${activeSlide}`}
                  id="main-content"
                  className="hero-copy"
                  initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -24 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.6,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <p className="hero-kicker">
                    <FlowerMark /> {slide.tags.join(" · ")}
                  </p>
                  <h1
                    id="hero-title"
                    className={`hero-title${slide.headline.length > 35 ? " hero-title--long" : ""}`}
                  >
                    <span>{slide.headline}</span>
                  </h1>
                  <div className="hero-bottom">
                    <p>{slide.subhead}</p>
                    <div className="hero-actions">
                      <a
                        className="button button--light"
                        href={slide.ctaPrimary.href}
                      >
                        {slide.ctaPrimary.label} <Arrow />
                      </a>
                      {slide.ctaSecondary ? (
                        <a
                          className="text-link text-link--light"
                          href={slide.ctaSecondary.href}
                        >
                          {slide.ctaSecondary.label}
                        </a>
                      ) : null}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </>
          );
        })()}

        <div className="hero-dots" role="tablist" aria-label="Hero slides">
          {HERO_SLIDES.map((_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={index === activeSlide}
              aria-label={`Show slide ${index + 1}`}
              className={`hero-dot${index === activeSlide ? " hero-dot--active" : ""}`}
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
        <button
          type="button"
          className="hero-arrow hero-arrow--prev"
          aria-label="Previous slide"
          onClick={goPrevSlide}
        >
          ‹
        </button>
        <button
          type="button"
          className="hero-arrow hero-arrow--next"
          aria-label="Next slide"
          onClick={goNextSlide}
        >
          ›
        </button>
      </section>

      <section
        id="brand-partners"
        className="partner-marquee"
        aria-labelledby="partner-marquee-title"
      >
        <div className="partner-marquee__intro">
          <h2 id="partner-marquee-title">Brand Collaborations</h2>
        </div>
        <div className="partner-marquee__track">
          {[0, 1].map((group) => (
            <div
              className="partner-marquee__group"
              aria-hidden={group === 1}
              key={group}
            >
              {PARTNER_LOGOS.map((logo) => (
                <span className="partner-marquee__logo" key={`${group}-${logo.alt}`}>
                  <Image
                    src={logo.src}
                    alt={logo.alt}
                    fill
                    sizes="140px"
                    style={{ objectFit: "contain" }}
                  />
                </span>
              ))}
            </div>
          ))}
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
              <p className="eyebrow eyebrow--light">
                L2L Club · Our Community
              </p>
              <h2 id="event-title">
                Come alone,
                <br />
                leave with a new circle.
              </h2>
            </div>
            <div className="event-intro__side">
              <p>
                Every L2L Club event is designed as a space to slow down,
                reconnect with yourself, and build meaningful connections with
                other women across Indonesia.
              </p>
              {events.length > 0 && (
                <Link href="/events" className="event-view-all">
                  View All Events
                </Link>
              )}
            </div>
          </Reveal>

          {events.length > 0 ? (
            <Reveal delay={0.1}>
              <EventCarousel events={events} onSelect={setSelectedEvent} />
            </Reveal>
          ) : (
            <Reveal className="event-empty" delay={0.1}>
              <h3>New events dropping soon.</h3>
              <p>
                Follow @we.learntolove so you don&apos;t miss the next L2L
                Club session.
              </p>
              <a
                className="button button--dark"
                href="https://www.instagram.com/we.learntolove"
                target="_blank"
                rel="noreferrer"
              >
                Follow on Instagram <Arrow />
              </a>
            </Reveal>
          )}
        </div>
      </section>

      <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />

      <section id="about" className="section about-section">
        <div className="section-shell about-grid">
          <Reveal className="about-copy">
            <p className="eyebrow">Our Mission</p>
            <h2>
              Wellness that feels
              <br />
              close to home <em>for women across Indonesia.</em>
            </h2>
            <p className="lead-copy">
              We believe self-love is something you build together, not
              alone.
            </p>
            <p>
              Learn2Love exists to make wellness feel accessible, enjoyable,
              and empowering for women in Indonesia, bringing L2L Sista
              together to learn, grow, and love themselves a little more,
              every day.
            </p>
          </Reveal>
          <Reveal className="about-visual" delay={0.08}>
            <div className="browser-card" data-parallax>
              <div className="browser-card__bar">
                <span />
                <span />
                <span />
                <small>learntolove.space / our-mission</small>
              </div>
              <div className="browser-card__image">
                <Image
                  src="/images/learn2love/partner-photo-01.png"
                  alt="A group of women running together, laughing"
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
          <div className="pillar-grid" aria-label="What Learn 2 Love does">
            <Reveal className="pillar-card pillar-card--pink">
              <span className="offer-number">01</span>
              <h3>
                Media &amp;
                <br />
                Partnership
              </h3>
              <p>
                Daily positive content on @we.learntolove, plus a
                collaboration space for brands and wellness studios who want
                to grow alongside our community.
              </p>
            </Reveal>
            <Reveal className="pillar-card pillar-card--wine" delay={0.08}>
              <span className="offer-number">02</span>
              <h3>L2L Club</h3>
              <p>
                Regular movement sessions like yoga, pilates, padel, and more. A safe
                space for women across Indonesia to move together and
                connect with girls on the same wavelength.
              </p>
            </Reveal>
            <Reveal className="pillar-card pillar-card--yellow" delay={0.16}>
              <span className="offer-number">03</span>
              <h3>Our Product</h3>
              <p>
                Merchandise that carries the L2L spirit wherever you go,
                from sports gear to everyday essentials.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section
        className="section experience-section"
        aria-labelledby="experience-title"
      >
        <div className="experience-heading section-shell">
          <Reveal>
            <p className="eyebrow eyebrow--light">The experience</p>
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
            <span>01 / 04</span>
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

      <section id="testimonials" className="section testimonial-section">
        <div className="section-shell">
          <Reveal className="testimonial-heading">
            <p className="eyebrow">Love letters from L2L Sista</p>
            <h2>
              Real women, <em>real growth.</em>
            </h2>
            <p>
              Hear it straight from the L2L Sista who&apos;ve joined our
              event and community across Indonesia.
            </p>
          </Reveal>
          <div className="testimonial-grid">
            {TESTIMONIALS.map((item, index) => (
              <motion.article
                className={`testimonial-card testimonial-card--${item.variant}`}
                key={item.tag}
                initial={reduceMotion ? false : { opacity: 0, y: 40, rotate: 0 }}
                whileInView={
                  reduceMotion
                    ? undefined
                    : { opacity: 1, y: 0, rotate: item.rotate }
                }
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.7,
                  delay: index * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={
                  reduceMotion
                    ? undefined
                    : { rotate: 0, y: -10, scale: 1.03 }
                }
              >
                <div className="testimonial-card__stars" aria-hidden="true">
                  ★★★★★
                </div>
                <p className="testimonial-card__quote">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="testimonial-card__meta">
                  <span className="testimonial-card__avatar" aria-hidden="true">
                    {item.name.charAt(0)}
                  </span>
                  <div className="testimonial-card__identity">
                    <strong>{item.name}</strong>
                    <span>{item.tag}</span>
                  </div>
                </div>
              </motion.article>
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
            <p className="eyebrow eyebrow--light">L2L Media &amp; Partnership</p>
            <h2 id="partner-title">
              A promotion space
              <br />
              for brands <em>we love.</em>
            </h2>
            <p>
              We open collaborations for brands and wellness studios who
              want to show up on @we.learntolove in front of an audience
              that actually fits.
            </p>
            <div className="service-list">
              <div className="service-item">
                <span className="offer-number">01</span>
                <div>
                  <h3>Content Partnership</h3>
                  <p>
                    Feed &amp; story placement on @we.learntolove, curated to
                    match your brand&apos;s tone.
                  </p>
                </div>
              </div>
              <div className="service-item">
                <span className="offer-number">02</span>
                <div>
                  <h3>Event Sponsorship</h3>
                  <p>
                    Goodie bags, product seeding, and direct exposure at L2L
                    Club events.
                  </p>
                </div>
              </div>
              <div className="service-item">
                <span className="offer-number">03</span>
                <div>
                  <h3>Community Collab</h3>
                  <p>
                    Long-term collaboration with Jakarta&apos;s women&apos;s
                    wellness community.
                  </p>
                </div>
              </div>
            </div>
            <div className="partner-actions">
              <a
                className="button button--light"
                href="https://wa.me/6285121963433?text=Halo%20Min%20Love,%20saya%20ingin%20bertanya%20mengenai%20partnership%20Learn2Love"
                target="_blank"
                rel="noreferrer"
              >
                Chat Partnership via WhatsApp <Arrow />
              </a>
            </div>
            <p className="partner-microcopy">
              Package details &amp; rate card sent directly via WhatsApp (Min Love).
            </p>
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
        </div>
      </section>

      <section id="product" className="section product-section">
        <div className="section-shell">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">Our Product</p>
              <h2>
                Bring L2L
                <br />
                <em>wherever you go.</em>
              </h2>
            </div>
            <p>
              The bag charm is our first product, live now. Here&apos;s a
              preview of where the L2L merch line is headed next, from
              sports gear to everyday essentials.
            </p>
          </Reveal>
          {products.length > 0 ? (
            <div className="product-grid">
              {products.map((product, index) => (
                <Reveal
                  className="product-card"
                  delay={index * 0.08}
                  key={product.id}
                >
                  <div className="product-card__image">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      sizes="(max-width: 900px) 92vw, 29vw"
                    />
                    {product.badgeLabel && (
                      <span className="product-card__badge">
                        {product.badgeLabel}
                      </span>
                    )}
                  </div>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="event-empty" delay={0.1}>
              <h3>New merch dropping soon.</h3>
              <p>
                Follow @we.learntolove so you don&apos;t miss when the next
                L2L drop lands.
              </p>
              <a
                className="button button--dark"
                href="https://www.instagram.com/we.learntolove"
                target="_blank"
                rel="noreferrer"
              >
                Follow on Instagram <Arrow />
              </a>
            </Reveal>
          )}
          <p className="product-footnote">
            Grab yours at our next L2L Club event. Online store on Shopee
            coming soon.{" "}
            <a className="text-link" href="#shopee-coming-soon">
              Preview on Shopee <Arrow />
            </a>
          </p>
        </div>
      </section>

      <section className="section team-section" aria-labelledby="team-title">
        <div className="section-shell team-grid">
          <Reveal className="team-heading">
            <p className="eyebrow">The women behind the room</p>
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
          <p className="eyebrow">One last step</p>
          <h2 id="join-title">
            Ready to grow
            <br />
            <em>together?</em>
          </h2>
          <p>
            Join the L2L Club community group for event updates, open
            registration, and to connect with other L2L Sista across
            Indonesia.
          </p>
          <div className="join-actions">
            <a
              className="button button--dark"
              href="https://chat.whatsapp.com/FLkJ4koILoQHhFACOFsybb"
              target="_blank"
              rel="noreferrer"
            >
              Join Community Group <Arrow />
            </a>
            <a className="button button--outline-dark" href="#partnership">
              Partner With Us <Arrow diagonal />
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
            A wellness & self-love community for women in Indonesia who
            want peace <em>and</em> ambition at the same time.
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
            <a href="mailto:learntolove.idn@gmail.com">
              learntolove.idn@gmail.com
            </a>
            <a
              href="https://wa.me/6285121963433?text=Halo%20Min%20Love,%20saya%20ingin%20bertanya%20mengenai%20Learn2Love"
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp: 0851-2196-3433 (Min Love) ↗
            </a>
            <a
              href="https://www.instagram.com/we.learntolove"
              target="_blank"
              rel="noreferrer"
            >
              @we.learntolove ↗
            </a>
            <a
              href="https://www.instagram.com/learntolove.club"
              target="_blank"
              rel="noreferrer"
            >
              @learntolove.club ↗
            </a>
          </div>
          <div>
            <span className="footer-label">Based in</span>
            <p>Jakarta, Indonesia</p>
          </div>
        </div>
        <div className="site-footer__bottom">
          <span>
            © 2026 Learn2Love. All rights reserved. Made with love, in
            Jakarta, Indonesia.
          </span>
        </div>
      </footer>
    </main>
  );
}

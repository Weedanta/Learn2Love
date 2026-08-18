"use client";

import { useEffect, useState } from "react";

function Arrow() {
  return (
    <span className="arrow" aria-hidden="true">
      →
    </span>
  );
}

export default function MobileCTA() {
  const [visible, setVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 900);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile, { passive: true });

    const handleScroll = () => {
      if (window.innerWidth > 900) {
        setVisible(false);
        return;
      }

      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const joinSection = document.getElementById("join");

      // Show after scrolling past hero (~400px)
      const pastHero = scrollY > 400;

      // Hide when approaching the #join section or footer
      let nearJoin = false;
      if (joinSection) {
        const rect = joinSection.getBoundingClientRect();
        if (rect.top <= windowHeight && rect.bottom >= 0) {
          nearJoin = true;
        }
      }

      setVisible(pastHero && !nearJoin);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("resize", checkMobile);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (!isMobile) return null;

  return (
    <div
      className={`mobile-sticky-cta ${visible ? "mobile-sticky-cta--visible" : ""}`}
      style={{
        position: "fixed",
        zIndex: 80,
        bottom: 0,
        left: 0,
        right: 0,
        padding: "8px 14px max(12px, env(safe-area-inset-bottom))",
        pointerEvents: visible ? "auto" : "none",
        transform: visible ? "translateY(0)" : "translateY(120%)",
        opacity: visible ? 1 : 0,
        transition:
          "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease",
      }}
      aria-hidden={!visible}
    >
      <div
        className="mobile-sticky-cta__inner"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          padding: "10px 16px",
          borderRadius: "999px",
          background: "rgba(255, 249, 238, 0.94)",
          border: "1px solid rgba(50, 24, 34, 0.14)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          boxShadow: "0 8px 30px rgba(70, 18, 44, 0.16)",
        }}
      >
        <div
          className="mobile-sticky-cta__text"
          style={{
            display: "flex",
            flexDirection: "column",
            lineHeight: 1.25,
            minWidth: 0,
          }}
        >
          <strong
            style={{
              fontSize: "0.8rem",
              fontWeight: 700,
              color: "var(--dark-text)",
            }}
          >
            L2L Club
          </strong>
          <span
            style={{
              fontSize: "0.68rem",
              color: "var(--muted-text)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: "170px",
            }}
          >
            A softer space for stronger women
          </span>
        </div>
        <a
          href="#join"
          className="button button--dark mobile-sticky-cta__btn"
          style={{
            minHeight: "40px",
            padding: "0 16px",
            fontSize: "0.72rem",
            gap: "8px",
            flexShrink: 0,
          }}
        >
          Join Us <Arrow />
        </a>
      </div>
    </div>
  );
}

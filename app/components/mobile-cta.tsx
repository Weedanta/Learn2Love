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

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const joinSection = document.getElementById("join");

      // Show after scrolling past hero (~500px)
      const pastHero = scrollY > 400;

      // Hide when approaching the #join section or footer
      let nearJoin = false;
      if (joinSection) {
        const rect = joinSection.getBoundingClientRect();
        // If join section is in or near the viewport
        if (rect.top <= windowHeight && rect.bottom >= 0) {
          nearJoin = true;
        }
      }

      setVisible(pastHero && !nearJoin);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      className={`mobile-sticky-cta ${visible ? "mobile-sticky-cta--visible" : ""}`}
      aria-hidden={!visible}
    >
      <div className="mobile-sticky-cta__inner">
        <div className="mobile-sticky-cta__text">
          <strong>L2L Club</strong>
          <span>A softer space for stronger women</span>
        </div>
        <a href="#join" className="button button--dark mobile-sticky-cta__btn">
          Join Us <Arrow />
        </a>
      </div>
    </div>
  );
}

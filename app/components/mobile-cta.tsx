"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { COMMUNITY_URL } from "@/app/lib/links";

const MOBILE_QUERY = "(max-width: 900px)";

function subscribeToMobile(onChange: () => void) {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function StickyBar() {
  const [visible, setVisible] = useState(false);

  // Hidden while the hero, the join section or the footer is on screen: each
  // of those already offers the same action.
  useEffect(() => {
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      setVisible(onScreen.size === 0);
    });
    document
      .querySelectorAll("#top, #join, .site-footer")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`mobile-sticky-cta${visible ? " mobile-sticky-cta--visible" : ""}`}
      inert={!visible}
    >
      <div className="mobile-sticky-cta__inner">
        <div className="mobile-sticky-cta__text">
          <strong>L2L Club</strong>
          <span>WhatsApp community</span>
        </div>
        <a
          href={COMMUNITY_URL}
          target="_blank"
          rel="noreferrer"
          className="button button--dark mobile-sticky-cta__btn"
        >
          Join Us{" "}
          <span className="arrow arrow--diagonal" aria-hidden="true">
            →
          </span>
        </a>
      </div>
    </div>
  );
}

export default function MobileCTA() {
  const isMobile = useSyncExternalStore(
    subscribeToMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
  return isMobile ? <StickyBar /> : null;
}

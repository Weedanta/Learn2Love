import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/400-italic.css";
import "../globals.css";
import Logo from "@/app/components/logo";

type LinkItem = {
  label: string;
  href: string;
  external?: boolean;
  variant?: "primary";
};

const LINKS: LinkItem[] = [
  {
    label: "Join L2L Club (WhatsApp Community)",
    href: "https://chat.whatsapp.com/FLkJ4koILoQHhFACOFsybb",
    external: true,
    variant: "primary",
  },
  {
    label: "Chat with Min Love (WhatsApp)",
    href: "https://wa.me/6285121963433?text=Halo%20Min%20Love,%20saya%20ingin%20bertanya%20mengenai%20Learn2Love",
    external: true,
  },
  {
    label: "Instagram @we.learntolove",
    href: "https://www.instagram.com/we.learntolove",
    external: true,
  },
  {
    label: "Instagram @learntolove.club",
    href: "https://www.instagram.com/learntolove.club",
    external: true,
  },
  {
    label: "Email us",
    href: "mailto:learntolove.idn@gmail.com",
    external: true,
  },
  {
    label: "Upcoming Events",
    href: "/events",
  },
  {
    label: "Our Merch (coming soon on Shopee)",
    href: "/#product",
  },
  {
    label: "Visit our Website",
    href: "/",
  },
];

export const metadata: Metadata = {
  title: "Links",
  description:
    "All the ways to connect with Learn 2 Love — WhatsApp, Instagram, events, and more.",
  alternates: {
    canonical: "/links",
  },
};

export default function LinksPage() {
  return (
    <main
      className="links-page"
      style={{
        position: "relative",
        display: "flex",
        minHeight: "100svh",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 20px",
        background: "var(--off-white)",
        overflow: "hidden",
      }}
    >
      <div
        className="links-grain"
        style={{
          position: "absolute",
          zIndex: 0,
          inset: 0,
          pointerEvents: "none",
          opacity: 0.08,
          backgroundImage:
            "radial-gradient(var(--dark-text) 0.7px, transparent 0.7px)",
          backgroundSize: "6px 6px",
        }}
        aria-hidden="true"
      />
      <div
        className="links-card"
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          width: "min(100%, 420px)",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
          padding: "40px 28px 32px",
          borderRadius: "28px",
          background: "var(--cream)",
          boxShadow: "var(--shadow)",
          border: "1px solid rgba(50, 24, 34, 0.12)",
          textAlign: "center",
        }}
      >
        <Logo className="links-logo" color="dark" />
        <p className="links-tagline">
          A wellness &amp; self-love community for women in Indonesia.
        </p>
        <nav className="links-list" aria-label="Learn 2 Love links">
          {LINKS.map((item) => {
            const className = `button button--wide ${
              item.variant === "primary" ? "button--dark" : "button--outline-dark"
            }`;
            return item.external ? (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className={className}
              >
                {item.label}
              </a>
            ) : (
              <Link key={item.href} href={item.href} className={className}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <p className="links-footer">&copy; 2026 Learn2Love</p>
      </div>
    </main>
  );
}

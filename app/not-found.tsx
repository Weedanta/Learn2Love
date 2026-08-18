import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/400-italic.css";
import "./globals.css";
import Logo from "@/app/components/logo";

export const metadata: Metadata = {
  title: "404 - Page Not Found",
  description: "Halaman yang kamu cari tidak ditemukan. Mari kembali ke beranda Learn 2 Love.",
};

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

export default function NotFound() {
  return (
    <main
      className="not-found-page"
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
        className="not-found-grain"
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
        className="not-found-card"
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          width: "min(100%, 540px)",
          flexDirection: "column",
          alignItems: "center",
          padding: "clamp(36px, 6vw, 54px) clamp(24px, 5vw, 44px)",
          borderRadius: "32px",
          background: "var(--cream)",
          boxShadow: "var(--shadow)",
          border: "1px solid rgba(50, 24, 34, 0.12)",
          textAlign: "center",
        }}
      >
        <Link
          href="/"
          className="not-found-logo"
          style={{
            display: "inline-flex",
            marginBottom: "20px",
            transition: "transform 0.3s ease",
          }}
          aria-label="Learn 2 Love home"
        >
          <Logo className="w-36 sm:w-44" color="dark" />
        </Link>

        <div
          className="not-found-visual"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(6.5rem, 20vw, 10rem)",
            fontWeight: 700,
            lineHeight: 0.85,
            letterSpacing: "-0.06em",
            color: "var(--burgundy)",
            margin: "12px 0 18px",
            userSelect: "none",
          }}
          aria-hidden="true"
        >
          404
        </div>

        <h1
          className="not-found-title"
          style={{
            margin: "0 0 14px",
            fontSize: "clamp(1.5rem, 3.6vw, 2rem)",
            fontWeight: 650,
            lineHeight: 1.2,
            letterSpacing: "-0.035em",
            color: "var(--dark-text)",
          }}
        >
          Lost your way?
          <br />
          <em
            style={{
              fontFamily: "var(--font-serif), Georgia, serif",
              fontWeight: 400,
              fontStyle: "italic",
              color: "var(--burgundy)",
            }}
          >
            Take a gentle breath.
          </em>
        </h1>

        <p
          className="not-found-copy"
          style={{
            maxWidth: "36ch",
            margin: "0 0 32px",
            color: "var(--muted-text)",
            fontSize: "0.95rem",
            lineHeight: 1.6,
          }}
        >
          The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s
          get you back to a softer space.
        </p>

        <div
          className="not-found-actions"
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "12px",
            width: "100%",
            marginBottom: "8px",
          }}
        >
          <Link href="/" className="button button--dark">
            Back to Home <Arrow />
          </Link>
          <Link href="/events" className="button button--outline-dark">
            Explore Events <Arrow diagonal />
          </Link>
        </div>

        <p
          className="not-found-footer"
          style={{
            margin: "24px 0 0",
            color: "var(--muted-text)",
            fontSize: "0.72rem",
            letterSpacing: "0.02em",
          }}
        >
          &copy; 2026 Learn2Love &middot; A softer space for stronger women
        </p>
      </div>
    </main>
  );
}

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
    <main className="not-found-page">
      <div className="not-found-grain" aria-hidden="true" />
      <div className="not-found-card">
        <Link href="/" className="not-found-logo" aria-label="Learn 2 Love home">
          <Logo className="w-36 sm:w-44" color="dark" />
        </Link>

        <div className="not-found-visual" aria-hidden="true">
          404
        </div>

        <h1 className="not-found-title">
          Lost your way?
          <br />
          <em>Take a gentle breath.</em>
        </h1>

        <p className="not-found-copy">
          The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s
          get you back to a softer space.
        </p>

        <div className="not-found-actions">
          <Link href="/" className="button button--dark">
            Back to Home <Arrow />
          </Link>
          <Link href="/events" className="button button--outline-dark">
            Explore Events <Arrow diagonal />
          </Link>
        </div>

        <p className="not-found-footer">
          &copy; 2026 Learn2Love &middot; A softer space for stronger women
        </p>
      </div>
    </main>
  );
}

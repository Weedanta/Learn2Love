import Link from "next/link";
import Logo from "@/app/components/logo";
import { COMMUNITY_URL } from "@/app/lib/links";

export default function EventsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 pt-6">
        <Link
          href="/"
          aria-label="Learn 2 Love home"
          className="flex min-h-11 items-center"
        >
          <Logo className="h-6" color="dark" />
        </Link>
        <a
          href={COMMUNITY_URL}
          target="_blank"
          rel="noreferrer"
          className="nav-cta nav-cta--always"
        >
          Join L2L Club{" "}
          <span className="arrow arrow--diagonal" aria-hidden="true">
            →
          </span>
        </a>
      </header>
      {children}
    </>
  );
}

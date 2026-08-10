import { MdFace2, MdFace3, MdFace4 } from "react-icons/md";

export function SalsaAvatar({ className = "" }: { className?: string }) {
  return <MdFace2 className={className} aria-hidden="true" />;
}

export function DeviAvatar({ className = "" }: { className?: string }) {
  return <MdFace3 className={className} aria-hidden="true" />;
}

export function NailaAvatar({ className = "" }: { className?: string }) {
  return <MdFace4 className={className} aria-hidden="true" />;
}

export function TestimonialAvatar({
  id,
  className = "",
}: {
  id: "salsa" | "devi" | "naila" | string;
  className?: string;
}) {
  switch (id) {
    case "salsa":
      return <SalsaAvatar className={className} />;
    case "devi":
      return <DeviAvatar className={className} />;
    case "naila":
      return <NailaAvatar className={className} />;
    default:
      return <MdFace3 className={className} />;
  }
}

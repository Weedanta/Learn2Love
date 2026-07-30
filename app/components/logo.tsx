const LOGO_MASK_CLASSES =
  "inline-block shrink-0 bg-current transition-colors duration-350 ease-out " +
  "[mask-image:url('/images/learn2love/logo.svg')] [-webkit-mask-image:url('/images/learn2love/logo.svg')] " +
  "[mask-repeat:no-repeat] [-webkit-mask-repeat:no-repeat] " +
  "[mask-size:contain] [-webkit-mask-size:contain] " +
  "[mask-position:center] [-webkit-mask-position:center] [mask-mode:alpha]";

export default function Logo({
  className = "",
  color,
}: {
  className?: string;
  color: "cream" | "dark";
}) {
  return (
    <span
      aria-hidden="true"
      className={`${LOGO_MASK_CLASSES} aspect-[4.947] ${color === "dark" ? "text-[var(--dark-text)]" : "text-[var(--cream)]"} ${className}`}
    />
  );
}

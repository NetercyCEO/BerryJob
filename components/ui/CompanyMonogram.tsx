const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "h-8 w-8 text-sm",
  md: "h-10 w-10 text-base",
  lg: "h-12 w-12 text-xl",
};

function getMonogramInitial(name?: string | null): string {
  if (!name) return "B";
  const match = name.trim().match(/[A-Za-z0-9]/);
  return match ? match[0].toUpperCase() : "B";
}

export function CompanyMonogram({
  name,
  size = "md",
  className = "",
}: {
  name?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const initial = getMonogramInitial(name);

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-xl border border-accent/15 bg-accent-muted font-display font-semibold leading-none text-accent ${SIZE_CLASSES[size]} ${className}`.trim()}
    >
      {initial}
    </span>
  );
}

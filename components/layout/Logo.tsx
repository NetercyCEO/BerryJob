import Link from "next/link";

type Props = {
  href?: string;
};

export function Logo({ href = "/" }: Props) {
  return (
    <Link
      href={href}
      aria-label="NikooJob home"
      className="inline-flex items-center gap-2.5"
    >
      <span className="logo-gradient flex h-9 w-9 items-center justify-center rounded-[10px] shadow-card">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 18V6L12 14L19 6V18"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="18" r="2" fill="white" />
        </svg>
      </span>
      <span className="text-[19px] font-bold leading-7 tracking-[-0.02em] text-text-darkest">
        NikooJob
      </span>
    </Link>
  );
}

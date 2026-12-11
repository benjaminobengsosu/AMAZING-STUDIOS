export function StudioMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="#231C18" />
      <path
        d="M9.5 23L16 8.5L22.5 23"
        stroke="#FAF7F2"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.2 18.2H19.8"
        stroke="#C84B24"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

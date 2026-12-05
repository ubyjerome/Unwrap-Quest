interface IllustrationProps {
  className?: string;
}

export function SignupIllustration({ className }: IllustrationProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="110" cy="72" r="62" fill="#d64545" fillOpacity="0.06" />

      <path
        d="M190 42c-9-9-9-19 0-25 9 6 9 16 0 25Z"
        fill="#2a6142"
        fillOpacity="0.3"
        stroke="#f7e8c8"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M190 42V23" stroke="#f7e8c8" strokeWidth="2" strokeLinecap="round" />

      <circle cx="82" cy="52" r="16" stroke="#f7e8c8" strokeWidth="3" />
      <path
        d="M66 49c1-11 8-17 16-17s15 6 16 17"
        stroke="#f7e8c8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M56 118c4-20 13-30 26-30s22 10 26 30"
        stroke="#f7e8c8"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      <path
        d="M104 90c9 1 16 7 21 16"
        stroke="#f7e8c8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M120 68c7-4 13-3 17 3"
        stroke="#f7e8c8"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <rect
        x="128"
        y="44"
        width="38"
        height="66"
        rx="10"
        stroke="#f7e8c8"
        strokeWidth="3"
      />
      <path d="M140 100h14" stroke="#f7e8c8" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M142 72l4 4 8-9"
        stroke="#f5c542"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M140 58h14" stroke="#d64545" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

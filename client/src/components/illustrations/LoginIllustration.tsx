interface IllustrationProps {
  className?: string;
}

export function LoginIllustration({ className }: IllustrationProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="110" cy="72" r="62" fill="#f5c542" fillOpacity="0.08" />

      <path
        d="M33 36c8-8 8-17 0-23-8 6-8 15 0 23Z"
        fill="#d64545"
        fillOpacity="0.22"
        stroke="#f7e8c8"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M33 36V19" stroke="#f7e8c8" strokeWidth="2" strokeLinecap="round" />

      <path
        d="M190 42c-9-9-9-19 0-25 9 6 9 16 0 25Z"
        fill="#2a6142"
        fillOpacity="0.3"
        stroke="#f7e8c8"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M190 42V23" stroke="#f7e8c8" strokeWidth="2" strokeLinecap="round" />

      <circle cx="76" cy="58" r="16" stroke="#f7e8c8" strokeWidth="3" />
      <path
        d="M60 55c1-11 8-17 16-17s15 6 16 17"
        stroke="#f7e8c8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M50 118c4-20 13-30 26-30s22 10 26 30"
        stroke="#f7e8c8"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M98 96c8 4 14 12 17 22"
        stroke="#f7e8c8"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <rect
        x="124"
        y="20"
        width="58"
        height="100"
        rx="14"
        stroke="#f7e8c8"
        strokeWidth="3"
      />
      <path d="M145 108h16" stroke="#f7e8c8" strokeWidth="3" strokeLinecap="round" />

      <rect
        x="142"
        y="56"
        width="22"
        height="18"
        rx="5"
        fill="#f5c542"
        stroke="#0f2b1c"
        strokeWidth="2.5"
      />
      <path
        d="M147 56v-5a6 6 0 0 1 12 0v5"
        stroke="#f7e8c8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="153" cy="64" r="2" fill="#0f2b1c" />
      <path d="M153 66v3" stroke="#0f2b1c" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

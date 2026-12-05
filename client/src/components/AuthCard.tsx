import type { ReactNode } from "react";

interface AuthCardProps {
  heading: string;
  subtitle: string;
  illustration: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthCard({
  heading,
  subtitle,
  illustration,
  footer,
  children,
}: AuthCardProps) {
  return (
    <div className="flex w-full flex-1 items-center justify-center py-6">
      <section
        aria-labelledby="auth-heading"
        className="animate-fadeUp w-full max-w-[380px]"
      >
        <div className="mb-5 flex justify-center">{illustration}</div>

        <div className="text-center">
          <h1 id="auth-heading" className="text-[2rem] font-black text-cream">
            {heading}
          </h1>
          <p className="mt-1 text-sm font-semibold text-cream-300">{subtitle}</p>
        </div>

        <div className="mt-6">{children}</div>

        <div className="mt-6 text-center text-sm font-semibold text-cream-300">
          {footer}
        </div>
      </section>
    </div>
  );
}

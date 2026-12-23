import Image from "next/image";
import type { ReactNode } from "react";

export function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[17px] w-[17px]">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.91h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.4Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.97-.9 6.62-2.43l-3.24-2.54c-.9.6-2.05.96-3.38.96-2.61 0-4.82-1.76-5.61-4.13H3.05v2.62A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.39 13.86A6 6 0 0 1 6.08 12c0-.65.11-1.28.31-1.86V7.52H3.05A10 10 0 0 0 2 12c0 1.61.38 3.14 1.05 4.48l3.34-2.62Z"
      />
      <path
        fill="#EA4335"
        d="M12 6.01c1.47 0 2.79.51 3.83 1.5l2.87-2.88A9.64 9.64 0 0 0 12 2a10 10 0 0 0-8.95 5.52l3.34 2.62C7.18 7.77 9.39 6.01 12 6.01Z"
      />
    </svg>
  );
}

export function AuthLayout({ children, register = false }: {
  children: ReactNode;
  register?: boolean;
}) {
  return (
    <main className="auth-layout">
      <div className="auth-frame">
        <div className="auth-art" aria-hidden="true">
          <p className="loome-hero-pill"><span /> Made for the curious designer</p>
          <p className="auth-headline">
            {register ? <>Share your work.<br />Find your people.</> : <>Show the work<br />behind the work.</>}
          </p>
          <Image
            src="/images/loome-hero.webp"
            alt=""
            width={2169}
            height={1236}
            sizes="(max-width: 899px) 0px, (max-width: 1400px) 52vw, 720px"
          />
        </div>
        <section className="auth-panel">
          <h1>{register ? "Join Loome" : "Welcome back"}</h1>
          <p className="auth-intro">
            {register ? "Create your designer profile." : "Sign in to your Loome account."}
          </p>
          {children}
        </section>
      </div>
    </main>
  );
}

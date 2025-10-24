'use client';

import { useEffect, useRef } from 'react';

export default function Landing() {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroBackdropRef = useRef<HTMLDivElement | null>(null);
  const heroTextureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const motionPrefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (motionPrefersReduced) {
      return;
    }

    const sectionNode = heroSectionRef.current;
    const animatedNodes = [heroBackdropRef.current, heroTextureRef.current].filter(
      (node): node is HTMLDivElement => Boolean(node)
    );

    if (!sectionNode || animatedNodes.length === 0) {
      return;
    }

    const restartAnimation = () => {
      animatedNodes.forEach((node) => {
        node.classList.remove('is-active');
        // Force layout to allow the animation to restart from the first frame.
        node.getBoundingClientRect();
        node.classList.add('is-active');
      });
    };

    restartAnimation();

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;

        if (entry?.isIntersecting) {
          restartAnimation();
        } else {
          animatedNodes.forEach((node) => node.classList.remove('is-active'));
        }
      },
      { threshold: 0.45 }
    );

    observer.observe(sectionNode);

    return () => observer.disconnect();
  }, []);

  return (
    <main className="min-h-screen text-white bg-[#0f0f14]">
      <header className="mx-auto max-w-6xl flex items-center justify-between px-4 py-5">
        <div className="font-black tracking-tight">Atlas</div>
        <nav className="hidden md:flex items-center gap-6 text-sm text-white/70">
          <a href="#product" className="hover:text-white">Product</a>
          <a href="#docs" className="hover:text-white">Docs</a>
          <a href="#pricing" className="hover:text-white">Pricing</a>
          <a href="/auth/login" className="hover:text-white">Log in</a>
          <a href="/auth/signup" className="ml-2 cta-button">
            Get started
            <svg fill="currentColor" viewBox="0 0 24 24" className="cta-icon">
              <path clipRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z" fillRule="evenodd"></path>
            </svg>
          </a>
        </nav>
      </header>

      <section ref={heroSectionRef} className="relative overflow-hidden">
        <div ref={heroBackdropRef} className="absolute inset-0 hero-aurora-orange" aria-hidden="true" />
        <div ref={heroTextureRef} className="absolute inset-0 hero-noise-overlay" aria-hidden="true" />

        <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-24">
          <div className="max-w-5xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70 backdrop-blur">
              AI-assisted project tracker
              <span className="h-1.5 w-1.5 rounded-full bg-coral"></span>
              Free to start
            </div>
            <h1 className="mt-5 text-5xl md:text-6xl font-black tracking-tight">
              For the builders who think faster than they can organize.
            </h1>
            <p className="mt-4 text-white/70 max-w-xl">
              Context. Clarity. Continuity. Built for AI-native builders with five GPT threads, three half-built ideas, and one question — where did I leave off?
            </p>
            <div className="mt-8 flex items-center gap-3">
              <a href="/auth/signup" className="cta-button">
                Try it free
                <svg fill="currentColor" viewBox="0 0 24 24" className="cta-icon">
                  <path clipRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm4.28 10.28a.75.75 0 000-1.06l-3-3a.75.75 0 10-1.06 1.06l1.72 1.72H8.25a.75.75 0 000 1.5h5.69l-1.72 1.72a.75.75 0 101.06 1.06l3-3z" fillRule="evenodd"></path>
                </svg>
              </a>
              <a href="/auth/login" className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm text-white/80 hover:bg-white/10">Log in</a>
            </div>
            <div className="mt-6 text-xs text-white/50">Trusted by builders</div>
          </div>

          <div className="mt-14">
            <div className="glass-panel relative mx-auto h-72 w-full rounded-3xl border border-white/10 bg-white/5">
              <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />
              <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-coral/40 blur-3xl" />
              <div className="absolute left-6 top-6 h-10 w-28 rounded-xl bg-white/8" />
              <div className="absolute left-6 top-20 right-6 h-36 rounded-2xl bg-white/5" />
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

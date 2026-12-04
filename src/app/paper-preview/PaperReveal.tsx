"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function PaperReveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const card = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = card.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!element || !window.IntersectionObserver || !element.animate || preference.matches) return;

    let animation: Animation | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (preference.matches || element.contains(document.activeElement)) return;
      animation = element.animate(
        [{ transform: "translateY(16px)" }, { transform: "none" }],
        { duration: 540, delay, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" },
      );
    }, { threshold: 0.18 });

    function cancelForReducedMotion() {
      if (preference.matches) animation?.cancel();
    }

    observer.observe(element);
    preference.addEventListener("change", cancelForReducedMotion);

    return () => {
      observer.disconnect();
      preference.removeEventListener("change", cancelForReducedMotion);
      animation?.cancel();
    };
  }, [delay]);

  return (
    <article ref={card} onFocus={() => card.current?.getAnimations?.().forEach((animation) => animation.cancel())}>
      {children}
    </article>
  );
}

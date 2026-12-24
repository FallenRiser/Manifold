"use client";

import { useEffect, useRef, useState } from "react";

// A section below the fold waits a little low and glides up as it arrives. It is never hidden, so a
// fast scroll, a slow script or no script at all still shows the whole page (globals.css .reveal-item).
export function Reveal({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [low, setLow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return; // already in view
    setLow(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLow(false);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -30px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={"reveal-item" + (low ? " low" : "")}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
}

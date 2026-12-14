"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function Chapter({
  kind,
  children,
  className = "",
}: {
  kind: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setEntered(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -9% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <section
      ref={ref}
      data-chapter={kind}
      data-entered={entered || undefined}
      className={className}
    >
      {children}
    </section>
  );
}

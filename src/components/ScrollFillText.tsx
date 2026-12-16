import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import StudyBackground from "./StudyBackground";

// Ensure GSAP ScrollTrigger plugin is registered once
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollFillTextProps {
  text?: string;
  className?: string;
}

const ScrollFillText: React.FC<ScrollFillTextProps> = ({
  text = "Babin Bid",
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textFillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!containerRef.current || !textFillRef.current) return;

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const fillEl = textFillRef.current;

    const setClip = (percentage: number) => {
      if (!fillEl) return;
      const val = `inset(${percentage.toFixed(2)}% 0 0 0)`;
      fillEl.style.clipPath = val;
      (fillEl.style as CSSStyleDeclaration & { WebkitClipPath: string }).WebkitClipPath = val;
    };

    if (prefersReducedMotion) {
      setClip(0);
      return;
    }

    // Set initial unrevealed state
    setClip(100);

    // Use GSAP's matchMedia so switching between mobile and desktop automatically
    // rebuilds the triggers and recalculates positions without breaking animations
    const mm = gsap.matchMedia();

    // Mobile viewport
    mm.add("(max-width: 767px)", () => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top 98%",
        end: "top 75%",
        scrub: 0.7,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          const inset = p >= 0.9 ? 0 : Math.max(0, (1 - p) * 100);
          setClip(inset);
        },
      });
    });

    // Tablet and Desktop viewports
    mm.add("(min-width: 768px)", () => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top 95%",
        end: "top 65%",
        scrub: 0.4,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          const inset = p >= 0.9 ? 0 : Math.max(0, (1 - p) * 100);
          setClip(inset);
        },
      });
    });

    // Fail-safe scroll listener: If the user is near or at the bottom of the page,
    // guarantee the text is 100% fully filled regardless of device viewport nuances
    const handleScrollSafety = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll > 0 && maxScroll - scrollY <= 10) {
        setClip(0);
      }
    };

    window.addEventListener("scroll", handleScrollSafety, { passive: true });

    // Handle window resize dynamically to refresh Lenis and recalculate triggers
    const handleWindowResize = () => {
      if (window.lenis) {
        window.lenis.resize();
      }
      ScrollTrigger.refresh();
      handleScrollSafety();
    };

    window.addEventListener("resize", handleWindowResize);

    // Sync seamlessly with Lenis smooth scrolling if active
    const handleLenisScroll = () => {
      ScrollTrigger.update();
      handleScrollSafety();
    };

    if (window.lenis) {
      window.lenis.on("scroll", handleLenisScroll);
    }

    // Refresh ScrollTrigger when web fonts finish loading
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    // Recalculate dimensions shortly after mount to ensure layout stability
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
      handleScrollSafety();
    }, 250);

    // Watch for dynamic size changes (e.g. mobile address bar or image loads)
    const resizeObserver = new ResizeObserver(() => {
      ScrollTrigger.refresh();
      handleScrollSafety();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    resizeObserver.observe(document.body);

    return () => {
      clearTimeout(timer);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", handleScrollSafety);
      window.removeEventListener("resize", handleWindowResize);
      if (window.lenis) {
        window.lenis.off("scroll", handleLenisScroll);
      }
      mm.revert();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`footer-section w-full min-h-[22vh] sm:min-h-[26vh] lg:min-h-[28vh] pt-6 sm:pt-8 lg:pt-10 pb-12 sm:pb-16 flex flex-col items-center justify-center relative overflow-hidden select-none ${className}`}
      role="img"
      aria-label={text}
    >
      {/* 1. Interactive Floating Dot-Dot Particles */}
      <StudyBackground particleCount={18} showLines={false} />

      {/* 2. Compact Centered Animated Text Layer */}
      <div className="relative z-10 my-auto mb-2 sm:mb-4 flex items-center justify-center w-full px-4">
        <div className="relative inline-block">
          {/* Base text (muted/unfilled state) */}
          <span
            style={{
              fontFamily:
                "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            }}
            className="block font-extrabold tracking-[-0.04em] leading-[0.9] text-[clamp(4.5rem,15vw,13.5rem)] whitespace-nowrap pointer-events-none text-slate-900/10 dark:text-sky-100/10 [mask-image:linear-gradient(to_bottom,black_30%,transparent_92%)] [-webkit-mask-image:linear-gradient(to_bottom,black_30%,transparent_92%)]"
            aria-hidden="true"
          >
            {text.split("").map((char, i) => (
              <span key={i} className="inline-block">
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </span>
          {/* Filled text layer revealed smoothly on scroll */}
          <span
            ref={textFillRef}
            style={{
              fontFamily:
                "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            }}
            className="absolute inset-0 block font-extrabold tracking-[-0.04em] leading-[0.9] text-[clamp(4.5rem,15vw,13.5rem)] whitespace-nowrap"
            aria-hidden="true"
          >
            {text.split("").map((char, i) => (
              <span
                key={i}
                className="inline-block cursor-default transition-all duration-300 ease-out bg-gradient-to-b from-slate-900 via-sky-600/50 to-[#f7f4ee]/0 dark:from-sky-400 dark:via-sky-300/55 dark:to-[#060a10]/0 hover:from-blue-600 hover:via-sky-500 hover:to-cyan-500 dark:hover:from-sky-300 dark:hover:via-cyan-300 dark:hover:to-blue-400 bg-clip-text text-transparent hover:-translate-y-1 [mask-image:linear-gradient(to_bottom,black_30%,transparent_92%)] [-webkit-mask-image:linear-gradient(to_bottom,black_30%,transparent_92%)]"
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ScrollFillText;

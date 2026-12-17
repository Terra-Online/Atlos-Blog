"use client";

import { useEffect, useRef, useState } from "react";
import { PillButton } from "./pill-button";

const IMAGES = [
  "/home/bg/bg5.webp",
  "/home/bg/bg1.webp",
  "/home/bg/bg2.webp",
  "/home/bg/bg3.webp",
  "/home/bg/bg4.webp",
  "/home/bg/bg6.webp",
];

const DISPLAY_MS = 30_000;

export function HeroBanner({ title, subtitle, open, github }: {
  title: string; subtitle: string; open: string; github: string;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [incoming, setIncoming] = useState<number | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const layer = layerRef.current;
    if (!outer || !layer) return;
    const query = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let visible = false;
    let active = false;
    let timer: ReturnType<typeof setTimeout>;
    let version = 0;

    const advance = async () => {
      const request = version;
      const next = (current + 1) % IMAGES.length;
      const image = new Image();
      image.src = IMAGES[next];
      try {
        await image.decode();
      } catch {
        if (request === version) timer = setTimeout(advance, DISPLAY_MS);
        return;
      }
      if (request === version) setIncoming(next);
    };

    const reset = () => { layer.style.removeProperty('--parallax'); };
    const exit = (event: PointerEvent) => {
      if (!event.relatedTarget) reset();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = outer.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) {
        reset();
        return;
      }
      const x = (rect.left + rect.width / 2 - event.clientX) * .05;
      const y = (rect.top + rect.height / 2 - event.clientY) * .05;
      layer.style.setProperty('--parallax', `translate3d(${x}px, ${y}px, 0)`);
    };
    const stop = () => {
      version++;
      clearTimeout(timer);
      outer.removeEventListener('pointermove', move);
      outer.removeEventListener('pointerleave', reset);
      window.removeEventListener('pointerout', exit, true);
      window.removeEventListener('resize', reset);
      outer.removeEventListener('pointercancel', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('scroll', reset);
      reset();
    };
    const update = () => {
      const enabled = visible && !document.hidden && query.matches;
      if (enabled === active) return;
      active = enabled;
      if (!active) {
        stop();
        setIncoming(null);
        return;
      }
      timer = setTimeout(advance, DISPLAY_MS);
      outer.addEventListener('pointermove', move);
      outer.addEventListener('pointerleave', reset);
      window.addEventListener('pointerout', exit, true);
      window.addEventListener('resize', reset);
      outer.addEventListener('pointercancel', reset);
      window.addEventListener('blur', reset);
      window.addEventListener('scroll', reset, { passive: true });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(outer);
    document.addEventListener('visibilitychange', update);
    query.addEventListener('change', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      query.removeEventListener('change', update);
      stop();
    };
  }, [current]);

  return (
    <div className="hero-banner" ref={outerRef}>
      <div className="hero-banner__layer" ref={layerRef} aria-hidden>
        {[current, incoming].map(index => index === null ? null : (
          <div
            key={index}
            className="hero-banner__image"
            data-incoming={index === incoming || undefined}
            data-deep-shadow={index === 3 || index === 4 || undefined}
            style={{ backgroundImage: `url('${IMAGES[index]}')` }}
            onAnimationEnd={event => {
              if (index !== incoming || event.animationName !== 'hero-crossfade') return;
              setCurrent(index);
              setIncoming(null);
            }}
          />
        ))}
      </div>
      <div className="hero-banner__text">
        <h1 className="hero-banner__title">{title}</h1>
        <p className="hero-banner__subtitle">{subtitle}</p>
          <div className="hero-banner__cta">
            <PillButton
              href="https://opendfieldmap.org/"
              label={open}
              iconMask="/ui/forward.svg"
              backgroundColor="#FFC428"
              backgroundColorHovered="#FFAD28"
              color="#333"
            />
            <PillButton
              href="https://github.com/Terra-Online/Atlos"
              label={github}
              iconMask="/ui/gh.svg"
              backgroundColor="#222"
              mixBlendMode="luminosity"
              color="#F2F2EB"
            />
        </div>
      </div>
    </div>
  );
}

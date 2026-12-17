'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function Voices({ pause, children }: { pause: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wall = root.current;
    if (!wall) return;
    const track = wall.querySelector<HTMLElement>('.voices-track')!;
    const input = wall.querySelector('input')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let hovered = false;
    let frame = 0;
    let hold: number | undefined;
    let pointer: number | undefined;
    let fast = false;
    let skipClick = false;

    function update() {
      cancelAnimationFrame(frame);
      const animation = track.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'reply-scroll');
      if (!animation) return;
      if (!visible || document.hidden || reduced.matches) {
        animation.pause();
        return;
      }
      // Keep the same playhead when the reader pauses or reverses a fade.
      const start = animation.playState === 'paused' ? 0 : animation.playbackRate;
      const end = fast ? 5 : hovered || input.checked ? 0 : 1;
      if (!start && !end) {
        animation.pause();
        return;
      }
      const at = performance.now();
      animation.playbackRate = start;
      animation.play();
      const ease = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - at) / (end === 1 ? 460 : 240)));
        animation.updatePlaybackRate(start + (end - start) * t * t * (3 - 2 * t));
        if (t < 1) frame = requestAnimationFrame(ease);
        else if (!end) animation.pause();
      };
      frame = requestAnimationFrame(ease);
    }

    function hover(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return;
      hovered = event.type === 'pointerenter';
      update();
    }
    function press(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || reduced.matches) return;
      skipClick = false;
      pointer = event.pointerId;
      hold = window.setTimeout(() => {
        fast = true;
        skipClick = true;
        update();
      }, 360);
    }

    function release(event: Event) {
      if (event instanceof PointerEvent && event.pointerId !== pointer) return;
      clearTimeout(hold);
      pointer = undefined;
      if (!fast) return;
      fast = false;
      update();
    }

    function preventHeldClick(event: MouseEvent) {
      if (skipClick && event.detail) event.preventDefault();
      skipClick = false;
    }

    function preventDrag(event: Event) {
      if (pointer !== undefined) event.preventDefault();
    }

    const controller = new AbortController();
    const { signal } = controller;
    track.addEventListener('pointerdown', press, { signal });
    track.addEventListener('click', preventHeldClick, { signal });
    track.addEventListener('dragstart', preventDrag, { signal });
    track.addEventListener('contextmenu', preventDrag, { signal });
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    window.addEventListener('blur', release, { signal });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(wall);
    track.addEventListener('pointerenter', hover);
    track.addEventListener('pointerleave', hover);
    input.addEventListener('change', update);
    track.addEventListener('animationstart', update);
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', update);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(hold);
      controller.abort();
      observer.disconnect();
      track.removeEventListener('pointerenter', hover);
      track.removeEventListener('pointerleave', hover);
      input.removeEventListener('change', update);
      track.removeEventListener('animationstart', update);
      document.removeEventListener('visibilitychange', update);
      reduced.removeEventListener('change', update);
    };
  }, []);

  return (
    <div className="voices" ref={root}>
      <label>
        <input type="checkbox" aria-label={pause} />
        <span aria-hidden />
      </label>
      <div className="voices-window">{children}</div>
    </div>
  );
}

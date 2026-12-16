'use client';

import { useEffect, useRef, useState } from 'react';

type Option = { mode: string; image: string; name: string; description: string };

export function MapShowcase({ title, options }: { title: string; options: Option[] }) {
  const section = useRef<HTMLElement>(null);
  const manual = useRef(false);

  const [{ current, previous }, setSlide] = useState({ current: 0, previous: 0 });

  function select(index: number) {
    setSlide(slide => slide.current === index ? slide : { current: index, previous: slide.current });
  }

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const query = matchMedia('(min-width: 60.01rem) and (prefers-reduced-motion: no-preference)');
    let frame = 0;

    function update() {
      frame = 0;
      if (!element || !query.matches) return;
      const { top, bottom, height } = element.getBoundingClientRect();
      if (bottom < 0 || top > innerHeight) manual.current = false;
      if (manual.current || element.querySelector(':focus-visible')) return;

      // Change views as the centre crosses the viewport, without pinning the page.
      const centre = (top + height / 2) / innerHeight;
      select(centre > 0.64 ? 0 : centre > 0.39 ? 1 : 2);
    }

    function schedule() {
      if (query.matches && !frame) frame = requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(element);
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    query.addEventListener('change', schedule);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      query.removeEventListener('change', schedule);
    };
  }, []);

  const { mode, name, description } = options[current];
  return (
    <section className="map-showcase" aria-label={title} ref={section} data-back={current < previous}>
      <div className="map-views" aria-hidden>
        {options.map(({ mode: item, image }, index) => (
          <div
            key={item}
            className="map-scene" data-mode={item}
            data-state={index === current ? 'current' : index === previous ? 'previous' : 'idle'}
          >
            <div className="map-ink"><img src={image} alt="" loading="lazy" /></div>
            <img src={image} alt="" loading="lazy" />
          </div>
        ))}
      </div>
      <div className="map-caption">
        <a href={`https://${mode}.oem.re/`}>
          <h2 key={mode}>{name} <span aria-hidden>↗</span></h2>
          <p key={mode + '-description'}>{description}</p>
        </a>
      </div>
      <div className="map-picker" role="group" aria-label={title}>
        {options.map(({ mode: item, image, name: label }, index) => (
          <button
            type="button"
            key={item}
            aria-pressed={current === index}
            aria-label={label}
            onClick={() => { manual.current = true; select(index); }}
          >
            <img src={image} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}

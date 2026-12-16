'use client';

import { useEffect, useRef, useState } from 'react';

type Option = { mode: string; image?: string; name: string; description: string };

function Wuling() {
  // The tile coordinates follow the original satellite grid, west to east.
  return (
    <div className="wuling">
      {[3, 4, 5].flatMap(y => [9, 10, 11, 12, 13].map(x => (
        <img key={`${x}_${y}`} src={`/home/wuling/${x}_${y}.webp`} width="500" height="500" loading="lazy" alt="" />
      )))}
    </div>
  );
}

function SceneImage({ image }: { image?: string }) {
  return image ? <img src={image} width="1920" height="1080" loading="lazy" alt="" /> : <Wuling />;
}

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

  const { mode, name } = options[current];
  return (
    <section className="map-showcase" aria-label={title} ref={section} data-back={current < previous}>
      <div className="map-caption">
        <div className="map-picker" role="group" aria-label={title}>
          {options.map((item, index) => (
            <button
              type="button"
              key={item.mode}
              aria-pressed={current === index}
              aria-label={item.name}
              title={item.name}
              onClick={() => {
                manual.current = true;
                select(index);
              }}
            >
              <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                {index === 0 && <path d="M16 2v7m0 14v7M2 16h7m14 0h7M27 16a11 11 0 1 0-22 0 11 11 0 1 0 22 0M19 16a3 3 0 1 0-6 0 3 3 0 1 0 6 0" />}
                {index === 1 && <path d="m2 10 14-7 14 7-14 7zM2 16l14 7 14-7M2 22l14 7 14-7" />}
                {index === 2 && <path d="M5 3h16l6 6v20H5zM20 3v7h7M10 15h12M10 20h12M10 25h7" />}
              </svg>
            </button>
          ))}
        </div>
        <a className="map-story" href={`https://${mode}.oem.re/`}>
          {options.map((item, index) => (
            <div key={item.mode} aria-hidden={current !== index}>
              <h2>{item.name} <span aria-hidden>↗</span></h2>
              <p>{item.description}</p>
            </div>
          ))}
        </a>
      </div>
      <a className="map-views" href={`https://${mode}.oem.re/`} aria-label={name}>
        <svg width="0" height="0" aria-hidden>
          <filter id="map-duotone" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncG type="linear" slope="0.769" />
              <feFuncB type="linear" slope="0.157" />
            </feComponentTransfer>
          </filter>
        </svg>
        {options.map((item, index) => (
          <div key={item.mode} className="map-scene"
            data-state={index === current ? 'current' : index === previous ? 'previous' : 'idle'}>
            <div className="map-ink"><SceneImage image={item.image} /></div>
            <div className="map-original"><SceneImage image={item.image} /></div>
          </div>
        ))}
        <img className="map-brand" src="/home/brand.png" width="1584" height="373" alt="Powered by Open Endfield Map" />
      </a>
    </section>
  );
}

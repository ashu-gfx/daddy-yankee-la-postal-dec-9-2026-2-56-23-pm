import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface YearMilestone {
  year: number;
  text: string;
  image?: string;
  imageAlt?: string;
  imageAspect?: 'square' | 'portrait' | 'landscape';
}

interface StickyYearSectionProps {
  id?: string;
  chapterLabel: string;
  milestones: YearMilestone[];
  className?: string;
}

const DIGIT_STRIP = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const StickyYearSection: React.FC<StickyYearSectionProps> = ({
  id,
  chapterLabel,
  milestones,
  className = '',
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);

  const startYear = milestones[0]?.year ?? 1990;
  const endYear = milestones[milestones.length - 1]?.year ?? startYear;

  useEffect(() => {
    const updateDigits = (continuousYear: number) => {
      const clamped = Math.max(startYear, Math.min(endYear, continuousYear));
      const yFloor = Math.floor(clamped);
      const yNext = Math.min(endYear, yFloor + 1);
      const frac = clamped - yFloor;
      // Hold cleanly on each integer year then roll smoothly through the middle
      const t = smoothstep(0.18, 0.82, frac);

      const sFloor = String(yFloor).padStart(4, '0');
      const sNext = String(yNext).padStart(4, '0');

      for (let col = 0; col < 4; col++) {
        const el = colRefs.current[col];
        if (!el) continue;
        const dA = parseInt(sFloor[col], 10);
        const dB = parseInt(sNext[col], 10);

        let pos = dA;
        if (dA !== dB) {
          // Wrap 9 -> 0 smoothly upward onto the 11th strip element ('0' at index 10)
          const targetIdx = dA === 9 && dB === 0 ? 10 : dB;
          pos = dA + (targetIdx - dA) * t;
        }
        el.style.transform = `translate3d(0, -${(pos / DIGIT_STRIP.length) * 100}%, 0)`;
      }
    };

    updateDigits(startYear);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 25%',
        end: 'bottom 75%',
        scrub: true,
        onUpdate: (self) => {
          const currentYear = startYear + self.progress * (endYear - startYear);
          updateDigits(currentYear);
        },
      });

      blockRefs.current.forEach((el) => {
        if (!el) return;
        const card = el.querySelector('.milestone-card');
        if (card) {
          gsap.fromTo(
            card,
            { y: 36, opacity: 0.25 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 82%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [startYear, endYear]);

  return (
    <section
      id={id}
      ref={sectionRef}
      data-header-theme="dark"
      className={`relative bg-[#ECE8DE] text-[#0C2F70] px-5 sm:px-10 md:px-14 py-12 md:py-20 ${className}`}
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 relative">
        {/* Left Sticky Continuous Per-Digit Odometer Counter (00:17-00:19, 01:00-01:01, 01:12-01:14, 01:26) */}
        <div className="md:col-span-6 relative">
          <div className="md:sticky md:top-0 md:h-screen flex flex-col justify-between py-10 md:py-24">
            <div className="hidden md:block" />

            <div
              className="font-display text-[#0C2F70] tabular-nums select-none flex items-start overflow-hidden"
              style={{
                fontSize: 'clamp(7.5rem, 19vw, 19rem)',
                height: '0.86em',
                lineHeight: '0.86em',
              }}
              aria-label={`${startYear} to ${endYear}`}
            >
              {[0, 1, 2, 3].map((colIdx) => (
                <div key={colIdx} className="overflow-hidden h-[0.86em] relative">
                  <div
                    ref={(el) => {
                      colRefs.current[colIdx] = el;
                    }}
                    className="flex flex-col will-change-transform"
                  >
                    {DIGIT_STRIP.map((digit, dIdx) => (
                      <span
                        key={dIdx}
                        className="block h-[0.86em] leading-[0.86em] text-center"
                      >
                        {digit}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 md:mt-0">
              <span className="font-editorial-serif italic text-base sm:text-lg text-[#0C2F70]/85 tracking-wide">
                {chapterLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Right Scrolling Editorial Narrative & Red-Bordered Archival Cards */}
        <div className="md:col-span-6 flex flex-col gap-20 md:gap-36 md:pt-[18vh] pb-12 md:pb-24 md:border-l md:border-[#0C2F70]/15 md:pl-10">
          {milestones.map((item, idx) => (
            <div
              key={`${item.year}-${idx}`}
              ref={(el) => {
                blockRefs.current[idx] = el;
              }}
              className="flex flex-col gap-8"
            >
              <p className="text-lg sm:text-xl md:text-[22px] leading-[1.42] font-normal text-[#0C2F70] max-w-[38ch]">
                {item.text}
              </p>

              {item.image && (
                <div className="milestone-card max-w-[260px] sm:max-w-[300px] border-[3px] border-[#D93326] bg-[#EAE5DB] overflow-hidden shadow-sm">
                  <img
                    src={item.image}
                    alt={item.imageAlt || `Daddy Yankee ${item.year}`}
                    referrerPolicy="no-referrer"
                    className={`w-full object-cover block ${
                      item.imageAspect === 'portrait'
                        ? 'aspect-[3/4]'
                        : item.imageAspect === 'landscape'
                        ? 'aspect-[4/3]'
                        : 'aspect-square'
                    }`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ASSETS, COPY, Lang } from '../data/timelineData';
import { getProceduralArt } from '../utils/proceduralArt';
import { LaPostalHeroCanvas } from './webgl/LaPostalHeroCanvas';
import { PortraitMorphCanvas } from './webgl/PortraitMorphCanvas';
import { TornPaperEdge } from './TornPaperEdge';
import { StickyYearSection, YearMilestone } from './StickyYearSection';
import { BrushPortal1995 } from './BrushPortal1995';
import { DYMonogram } from './DYMonogram';
import { HeaderTheme } from './Header';

gsap.registerPlugin(ScrollTrigger);

interface TimelineExperienceProps {
  lang: Lang;
  onOpenListen: () => void;
  onOpenSignUp: () => void;
  onHeaderThemeChange: (theme: HeaderTheme) => void;
  scrollToSection: (id: string) => void;
}

export const TimelineExperience: React.FC<TimelineExperienceProps> = ({
  lang,
  onOpenListen,
  onOpenSignUp,
  onHeaderThemeChange,
  scrollToSection,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const morphProgressRef = useRef<number>(0);

  // Pre-compute procedural archival covers once
  const art = useMemo(() => {
    return {
      cangri: getProceduralArt('cangri_cover'),
      gasolina: getProceduralArt('gasolina_cover'),
      medallion: getProceduralArt('barrio_medallion'),
      retroCar: getProceduralArt('retro_car_2004'),
      cartel: getProceduralArt('cartel_2007'),
      prestige: getProceduralArt('prestige_2012'),
      despacitoCar: getProceduralArt('despacito_car_2017'),
      legendaddyGoat: getProceduralArt('legendaddy_goat_2022'),
      personOfYear: getProceduralArt('person_of_year_2026'),
    };
  }, []);

  // Milestones arrays for sticky odometer sections
  const foundationsMilestones: YearMilestone[] = useMemo(
    () => [
      {
        year: 1990,
        text: COPY.milestones.y1990.text[lang],
        image: ASSETS.earlyArchival,
        imageAlt: 'Young Daddy Yankee in Puerto Rico, 1990',
        imageAspect: 'portrait',
      },
      {
        year: 1994,
        text: COPY.milestones.y1994.text[lang],
      },
    ],
    [lang]
  );

  const globalization1Milestones: YearMilestone[] = useMemo(
    () => [
      {
        year: 2007,
        text: COPY.milestones.y2007.text[lang],
        image: art.cartel,
        imageAlt: 'El Cartel: The Big Boss (2007)',
        imageAspect: 'square',
      },
      {
        year: 2008,
        text: COPY.milestones.y2008.text[lang],
        image: ASSETS.barrioPortrait,
        imageAlt: 'Talento de Barrio (2008)',
        imageAspect: 'square',
      },
      {
        year: 2009,
        text: COPY.milestones.y2009.text[lang],
      },
    ],
    [lang, art]
  );

  const globalization2Milestones: YearMilestone[] = useMemo(
    () => [
      {
        year: 2012,
        text: COPY.milestones.y2012.text[lang],
        image: art.prestige,
        imageAlt: 'Prestige (2012)',
        imageAspect: 'square',
      },
      {
        year: 2013,
        text: COPY.milestones.y2013.text[lang],
      },
      {
        year: 2016,
        text: COPY.milestones.y2016.text[lang],
      },
    ],
    [lang, art]
  );

  const crystallization1Milestones: YearMilestone[] = useMemo(
    () => [
      {
        year: 2018,
        text: COPY.milestones.y2018.text[lang],
        image: ASSETS.entryPortrait,
        imageAlt: 'Dura Era (2018)',
        imageAspect: 'square',
      },
      {
        year: 2019,
        text: COPY.milestones.y2019.text[lang],
        image: art.prestige,
        imageAlt: 'Con Calma Pa l Choli (2019)',
        imageAspect: 'square',
      },
      {
        year: 2021,
        text: COPY.milestones.y2021.text[lang],
        image: ASSETS.barrioPortrait,
        imageAlt: 'Billboard Hall of Fame (2021)',
        imageAspect: 'square',
      },
    ],
    [lang, art]
  );

  const crystallization2Milestones: YearMilestone[] = useMemo(
    () => [
      {
        year: 2024,
        text: COPY.milestones.y2024.text[lang],
      },
      {
        year: 2025,
        text: COPY.milestones.y2025.text[lang],
      },
    ],
    [lang]
  );

  const morphPinRef = useRef<HTMLDivElement>(null);
  const morphFrameRef = useRef<HTMLDivElement>(null);
  const reggaetonSubRef = useRef<HTMLDivElement>(null);
  const scriptFlashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Pinned Portrait Morph Shader Scrub (00:09 - 00:12)
      if (morphPinRef.current) {
        gsap.timeline({
          scrollTrigger: {
            trigger: morphPinRef.current,
            start: 'center center',
            end: '+=115%',
            pin: true,
            scrub: 0.4,
            onUpdate: (self) => {
              morphProgressRef.current = self.progress;
            },
          },
        }).fromTo(
          morphFrameRef.current,
          { scale: 1.08 },
          { scale: 1.0, ease: 'power1.out' },
          0
        );
      }

      // 2. Adaptive Header Contrast Watcher across colored sections
      const themedSections = gsap.utils.toArray<HTMLElement>('[data-header-theme]');
      themedSections.forEach((sec) => {
        const theme = (sec.getAttribute('data-header-theme') as HeaderTheme) || 'light';
        ScrollTrigger.create({
          trigger: sec,
          start: 'top 56px',
          end: 'bottom 56px',
          onEnter: () => onHeaderThemeChange(theme),
          onEnterBack: () => onHeaderThemeChange(theme),
        });
      });

      // 3. Kinetic display block subtle scroll parallax (vertical + slight horizontal drift)
      gsap.utils.toArray<HTMLElement>('.parallax-card').forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: i % 2 === 0 ? 50 : -35, x: i % 2 === 0 ? -12 : 12 },
          {
            y: i % 2 === 0 ? -50 : 35,
            x: i % 2 === 0 ? 12 : -12,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      });

      // 4. Torn-crest year numbers rising cleanly out of the paint ridge (00:26, 00:49, 01:02)
      gsap.utils.toArray<HTMLElement>('.crest-emerge').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 70, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              end: 'top 55%',
              scrub: 0.6,
            },
          }
        );
      });

      // 5. Tracking expansion on WORLD  R E G G A E T Ó N  WIDE (00:36 - 00:37)
      if (reggaetonSubRef.current) {
        gsap.fromTo(
          reggaetonSubRef.current,
          { letterSpacing: '0.45em', opacity: 0.4 },
          {
            letterSpacing: '1.35em',
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: reggaetonSubRef.current,
              start: 'top 85%',
              end: 'top 40%',
              scrub: 0.7,
            },
          }
        );
      }

      // 6. "La Postal" script signature reveal before THE NEXT ERA (01:30)
      if (scriptFlashRef.current) {
        gsap.fromTo(
          scriptFlashRef.current,
          { scale: 0.82, opacity: 0, y: 24 },
          {
            scale: 1.06,
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: scriptFlashRef.current,
              start: 'top 80%',
              end: 'top 30%',
              scrub: 0.6,
            },
          }
        );
      }

      // 7. Staggered reveal for monumental statements
      gsap.utils.toArray<HTMLElement>('.kinetic-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [onHeaderThemeChange]);

  return (
    <div ref={rootRef} className="w-full overflow-x-hidden">
      {/* =====================================================================
          SECTION 1: HERO — LA POSTAL (00:04 - 00:08)
         ===================================================================== */}
      <section
        id="hero-postal"
        data-header-theme="light"
        className="relative w-full min-h-[106vh] bg-[#2B58A4] flex flex-col items-center justify-start pt-24 sm:pt-28 overflow-hidden select-none"
      >
        {/* Title & Date positioned behind the rising volumetric WebGL cloud */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col items-center">
          <div className="w-full max-w-[92vw] flex justify-start mb-1 sm:mb-2">
            <span className="text-xs sm:text-sm font-semibold tracking-wide text-[#E8EC26]">
              {COPY.hero.date[lang]}
            </span>
          </div>
          <h1
            className="font-display text-[#E8EC26] text-center w-full leading-[0.8] tracking-[-0.03em]"
            style={{ fontSize: 'clamp(5.2rem, 23vw, 22rem)' }}
          >
            {COPY.hero.title}
          </h1>
        </div>

        {/* WebGL Volumetric Cloud + Beach + Crimson Running Silhouettes */}
        <LaPostalHeroCanvas className="absolute inset-x-0 bottom-0 h-[76vh] z-20" />

        {/* Centered Red LISTEN CTA floating over the cloud */}
        <div className="relative z-30 mt-2 sm:mt-4">
          <button
            type="button"
            onClick={onOpenListen}
            className="cta-flank-btn text-[#D93326] font-display text-xl sm:text-2xl tracking-wider px-4 py-2 drop-shadow-sm"
          >
            <span className="flank-line bg-[#D93326]" aria-hidden="true" />
            <span>{COPY.hero.listen[lang]}</span>
            <span className="flank-line bg-[#D93326]" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: INTRO — DADDY [WEBGL MORPH] YANKEE (00:09 - 00:15)
         ===================================================================== */}
      <section
        id="era-intro"
        data-header-theme="dark"
        className="relative bg-[#ECE8DE] text-[#0C2F70] pt-16 sm:pt-24 pb-20 sm:pb-28 px-4 sm:px-8"
      >
        {/* Giant Flanking Red Typography + Center Square WebGL Morph Canvas (pinned 00:09 - 00:12) */}
        <div
          ref={morphPinRef}
          className="max-w-[1520px] mx-auto flex flex-col md:flex-row items-center justify-center gap-4 sm:gap-8 py-12 sm:py-16"
        >
          <div
            className="font-display text-[#D93326] leading-[0.82] select-none shrink-0"
            style={{ fontSize: 'clamp(4.5rem, 13.5vw, 13rem)' }}
          >
            DADDY
          </div>

          <div
            ref={morphFrameRef}
            className="w-[78vw] max-w-[440px] aspect-square shrink-0 border border-[#0C2F70]/15 bg-[#DFDAD0] overflow-hidden shadow-sm"
          >
            <PortraitMorphCanvas progressRef={morphProgressRef} />
          </div>

          <div
            className="font-display text-[#D93326] leading-[0.82] select-none shrink-0"
            style={{ fontSize: 'clamp(4.5rem, 13.5vw, 13rem)' }}
          >
            YANKEE
          </div>
        </div>

        {/* 3 Clickable Eras Index */}
        <div className="max-w-md mx-auto mt-6 sm:mt-10 flex flex-col gap-2 text-[#0C2F70]">
          <button
            type="button"
            onClick={() => scrollToSection('chapter-foundations')}
            className="flex items-baseline justify-between group cursor-pointer text-left hover:text-[#D93326] transition-colors"
          >
            <span className="font-display text-3xl sm:text-4xl">{COPY.intro.era1Label[lang]}</span>
            <span className="text-xs sm:text-sm font-medium tabular-nums opacity-75">
              {COPY.intro.era1Years}
            </span>
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('chapter-globalization')}
            className="flex items-baseline justify-between group cursor-pointer text-left hover:text-[#D93326] transition-colors"
          >
            <span className="font-display text-3xl sm:text-4xl">{COPY.intro.era2Label[lang]}</span>
            <span className="text-xs sm:text-sm font-medium tabular-nums opacity-75">
              {COPY.intro.era2Years}
            </span>
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('chapter-crystallization')}
            className="flex items-baseline justify-between group cursor-pointer text-left hover:text-[#D93326] transition-colors"
          >
            <span className="font-display text-3xl sm:text-4xl">{COPY.intro.era3Label[lang]}</span>
            <span className="text-xs sm:text-sm font-medium tabular-nums opacity-75">
              {COPY.intro.era3Years[lang]}
            </span>
          </button>
        </div>

        {/* Lead Paragraph + THE HISTORY */}
        <div className="max-w-3xl mx-auto mt-20 sm:mt-28 text-center">
          <p className="kinetic-reveal text-xl sm:text-2xl md:text-[26px] leading-[1.38] text-[#0C2F70]">
            {COPY.intro.lead[lang]}
          </p>
          <div className="mt-16 sm:mt-24 font-display text-2xl sm:text-3xl tracking-wide text-[#0C2F70]">
            {COPY.intro.historyKicker[lang]}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: CHAPTER 1 — FOUNDATIONS (1990 - 1995)
         ===================================================================== */}
      <StickyYearSection
        id="chapter-foundations"
        chapterLabel={COPY.chapters.foundations[lang]}
        milestones={foundationsMilestones}
      />

      <BrushPortal1995
        title={COPY.milestones.y1995.title}
        body={COPY.milestones.y1995.text[lang]}
      />

      {/* =====================================================================
          SECTION 4: CHAPTER 2 — GLOBALIZATION (2002 - 2016)
         ===================================================================== */}
      {/* 2002: Torn-Paper Blue -> Signal Red (THE RISE OF EL CANGRI) */}
      <div id="chapter-globalization" className="relative bg-[#23509E]">
        <TornPaperEdge fillColor="#D93326" variant="a" />
      </div>

      <section
        data-header-theme="light"
        className="relative bg-[#D93326] text-[#ECE8DE] pt-10 sm:pt-16 pb-0 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          {/* Giant 2002 */}
          <div
            className="crest-emerge font-display text-[#ECE8DE] text-center leading-[0.82] tabular-nums"
            style={{ fontSize: 'clamp(7rem, 22vw, 22rem)' }}
          >
            2002
          </div>

          {/* Staggered THE RISE OF EL CANGRI + Yellow-Bordered Cards */}
          <div className="relative mt-12 sm:mt-20 grid grid-cols-12 gap-4 items-center">
            <div className="col-span-5 sm:col-span-3 flex justify-start">
              <div className="parallax-card w-36 sm:w-52 border-[3px] border-[#E8EC26] bg-[#1D0906] overflow-hidden shadow-md">
                <img
                  src={art.cangri}
                  alt="El Cangri.com Album Cover"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-square object-cover"
                />
              </div>
            </div>

            <div className="col-span-7 sm:col-span-9 text-right">
              <div
                className="font-display text-[#ECE8DE] leading-[0.84]"
                style={{ fontSize: 'clamp(4.2rem, 14vw, 13rem)' }}
              >
                {COPY.milestones.y2002.heading[lang]}
              </div>
            </div>
          </div>

          <div className="mt-10 sm:mt-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7">
              <p className="kinetic-reveal text-lg sm:text-xl leading-relaxed text-[#ECE8DE]/95 max-w-[44ch]">
                {COPY.milestones.y2002.text[lang]}
              </p>
            </div>
            <div className="md:col-span-5 flex justify-end">
              <div className="parallax-card w-40 sm:w-56 border-[3px] border-[#E8EC26] bg-[#1D0906] overflow-hidden shadow-md">
                <img
                  src={ASSETS.earlyArchival}
                  alt="Puerto Rico Studio 2002"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-square object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Warm Portrait Band (00:30) */}
        <div className="mt-14 sm:mt-20 w-full h-[52vh] sm:h-[68vh] overflow-hidden relative">
          <img
            src={ASSETS.editorialShearling}
            alt="Daddy Yankee 2002 Editorial"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#ECE8DE]/25 via-transparent to-transparent pointer-events-none" />
        </div>
      </section>

      {/* 2004: GASOLINA & WORLD WIDE REGGAETÓN (Warm Cream) */}
      <section
        data-header-theme="dark"
        className="relative bg-[#ECE8DE] text-[#0C2F70] py-20 sm:py-32 px-5 sm:px-10 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto relative">
          <div className="text-center font-display text-5xl sm:text-7xl text-[#0C2F70] tabular-nums mb-4">
            2004
          </div>

          {/* Floating Red-Bordered Archival Cards flanking massive typography */}
          <div className="relative flex flex-col items-center text-center">
            <div className="hidden md:block parallax-card absolute -top-4 right-4 lg:right-14 w-48 border-[3px] border-[#D93326] bg-white z-20 shadow-md">
              <img
                src={art.gasolina}
                alt="Gasolina Single"
                referrerPolicy="no-referrer"
                className="w-full aspect-square object-cover"
              />
            </div>

            <div className="hidden md:block parallax-card absolute top-[38%] left-2 lg:left-10 w-52 border-[3px] border-[#D93326] bg-white z-20 shadow-md">
              <img
                src={art.medallion}
                alt="Barrio Fino Medallion"
                referrerPolicy="no-referrer"
                className="w-full aspect-square object-cover"
              />
            </div>

            <div className="hidden md:block parallax-card absolute bottom-[12%] right-2 lg:right-8 w-56 border-[3px] border-[#D93326] bg-white z-20 shadow-md">
              <img
                src={art.retroCar}
                alt="2004 Barrio Fino Street"
                referrerPolicy="no-referrer"
                className="w-full aspect-square object-cover"
              />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto">
              {COPY.milestones.y2004.headlineLines[lang].map((line, i) => (
                <div
                  key={i}
                  className="font-display text-[#0C2F70] leading-[0.86] tracking-tight"
                  style={{ fontSize: 'clamp(3.6rem, 11.5vw, 10.5rem)' }}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>

          {/* WORLD  R E G G A E T Ó N  WIDE (00:36 - 00:38) */}
          <div className="mt-20 sm:mt-32 text-center">
            <div
              className="font-display text-[#0C2F70] leading-[0.82]"
              style={{ fontSize: 'clamp(6rem, 21vw, 20rem)' }}
            >
              {COPY.milestones.y2004.world[lang]}
            </div>
            <div
              ref={reggaetonSubRef}
              className="my-4 sm:my-6 text-xs sm:text-base font-bold tracking-[0.9em] sm:tracking-[1.4em] text-[#0C2F70] pl-[0.9em]"
            >
              {COPY.milestones.y2004.subtitle}
            </div>
            <div
              className="font-display text-[#0C2F70] leading-[0.82]"
              style={{ fontSize: 'clamp(6rem, 21vw, 20rem)' }}
            >
              {COPY.milestones.y2004.wide[lang]}
            </div>
          </div>

          <p className="kinetic-reveal max-w-xl mx-auto mt-14 sm:mt-20 text-center text-lg sm:text-xl leading-relaxed text-[#0C2F70]">
            {COPY.milestones.y2004.text[lang]}
          </p>
        </div>
      </section>

      {/* 2006: TIME 100 MOST INFLUENTIAL PEOPLE (Torn-Paper Cream -> Cobalt Blue) */}
      <div className="bg-[#ECE8DE]">
        <TornPaperEdge fillColor="#23509E" variant="b" />
      </div>

      <section
        data-header-theme="light"
        className="relative bg-[#23509E] text-[#ECE8DE] pt-12 sm:pt-20 pb-0 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-8">
              {COPY.milestones.y2006.headline[lang].map((line, idx) => (
                <div
                  key={idx}
                  className="font-display text-[#ECE8DE] leading-[0.84]"
                  style={{ fontSize: 'clamp(4.4rem, 13vw, 12.5rem)' }}
                >
                  {line}
                </div>
              ))}
            </div>
            <div className="md:col-span-4 flex flex-col items-end justify-between gap-12 pt-4">
              <div className="w-full max-w-[280px] border-2 border-[#E8EC26] overflow-hidden shadow-lg">
                <img
                  src={ASSETS.laMetaStage}
                  alt="Time 100 Spotlight"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-video object-cover"
                />
              </div>
              <div className="font-display text-4xl sm:text-6xl text-[#ECE8DE]">
                {COPY.milestones.y2006.byTime[lang]}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Split Portrait + Copy (00:42 - 00:43) */}
        <div className="mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-12 bg-[#ECE8DE] text-[#0C2F70]">
          <div className="md:col-span-8 h-[50vh] sm:h-[65vh] overflow-hidden">
            <img
              src={ASSETS.editorialShearling}
              alt="Daddy Yankee Shearling Jacket Editorial"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="md:col-span-4 bg-[#23509E] text-[#ECE8DE] p-6 sm:p-10 flex items-center">
            <p className="text-lg sm:text-xl leading-relaxed">{COPY.milestones.y2006.text[lang]}</p>
          </div>
        </div>
      </section>

      {/* 2007 - 2009 Sticky Rolling Counter (2. Globalization) */}
      <StickyYearSection
        chapterLabel={COPY.chapters.globalization[lang]}
        milestones={globalization1Milestones}
      />

      {/* 2010: ALBUM OF THE 2000s BARRIO FINO (Torn-Paper Cream -> Signal Red) */}
      <div className="bg-[#ECE8DE]">
        <TornPaperEdge fillColor="#D93326" variant="c" />
      </div>

      <section
        data-header-theme="light"
        className="relative bg-[#D93326] text-[#ECE8DE] pt-10 sm:pt-16 pb-0 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 text-center relative">
          <div className="crest-emerge font-display text-5xl sm:text-7xl text-[#ECE8DE] tabular-nums mb-6">
            2010
          </div>

          <div className="hidden lg:block parallax-card absolute top-24 left-8 w-44 border-[3px] border-[#E8EC26] bg-white">
            <img
              src={ASSETS.barrioPortrait}
              alt="2010 Archive"
              referrerPolicy="no-referrer"
              className="w-full aspect-square object-cover"
            />
          </div>
          <div className="hidden lg:block parallax-card absolute top-[35%] right-8 w-44 border-[3px] border-[#E8EC26] bg-white">
            <img
              src={art.gasolina}
              alt="Barrio Fino Archive"
              referrerPolicy="no-referrer"
              className="w-full aspect-square object-cover"
            />
          </div>

          <div className="max-w-4xl mx-auto">
            {COPY.milestones.y2010.lines[lang].map((line, i) => (
              <div
                key={i}
                className="font-display text-[#ECE8DE] leading-[0.84]"
                style={{ fontSize: 'clamp(4rem, 12vw, 11.5rem)' }}
              >
                {line}
              </div>
            ))}
          </div>

          <div className="mt-16 sm:mt-24">
            <div className="text-xl sm:text-3xl font-bold tracking-[0.14em] uppercase text-[#ECE8DE] mb-4">
              {COPY.milestones.y2010.kicker[lang]}
            </div>
            <div
              className="font-display text-[#ECE8DE] leading-[0.82]"
              style={{ fontSize: 'clamp(5.5rem, 19vw, 18rem)' }}
            >
              {COPY.milestones.y2010.album}
            </div>
          </div>
        </div>

        <div className="mt-12 sm:mt-16 w-full h-[46vh] sm:h-[60vh] overflow-hidden">
          <img
            src={ASSETS.entryPortrait}
            alt="Daddy Yankee Portrait"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        </div>
      </section>

      {/* 2012 - 2016 Sticky Rolling Counter (2. Globalization) */}
      <StickyYearSection
        chapterLabel={COPY.chapters.globalization[lang]}
        milestones={globalization2Milestones}
      />

      {/* =====================================================================
          SECTION 5: CHAPTER 3 — CRYSTALLIZATION (2017 - 2026)
         ===================================================================== */}
      {/* 2017: DESPACITO (Torn-Paper Cream -> Cobalt Blue) */}
      <div id="chapter-crystallization" className="bg-[#ECE8DE]">
        <TornPaperEdge fillColor="#23509E" variant="a" />
      </div>

      <section
        data-header-theme="light"
        className="relative bg-[#23509E] text-[#ECE8DE] py-14 sm:py-24 px-5 sm:px-10 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto text-center relative">
          <div className="crest-emerge font-display text-5xl sm:text-7xl text-[#ECE8DE] tabular-nums mb-4">
            2017
          </div>

          <div className="hidden md:block parallax-card absolute top-8 left-4 w-44 border-[3px] border-[#E8EC26]">
            <img
              src={art.despacitoCar}
              alt="Despacito Vintage Car"
              referrerPolicy="no-referrer"
              className="w-full aspect-square object-cover"
            />
          </div>

          <div
            className="font-display text-[#ECE8DE] leading-[0.84] max-w-5xl mx-auto"
            style={{ fontSize: 'clamp(4.2rem, 13vw, 12.5rem)' }}
          >
            {COPY.milestones.y2017.headline1[lang]}
          </div>

          <div className="my-14 sm:my-20 flex flex-col items-center gap-6">
            <div className="w-64 sm:w-80 border-[3px] border-[#E8EC26] overflow-hidden shadow-lg">
              <img
                src={art.despacitoCar}
                alt="Daddy Yankee Despacito Era"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>

            <div
              className="font-display text-[#ECE8DE] leading-[0.86] max-w-4xl mx-auto"
              style={{ fontSize: 'clamp(3.2rem, 8vw, 7.5rem)' }}
            >
              {COPY.milestones.y2017.headline2[lang]}
            </div>
          </div>

          <p className="kinetic-reveal max-w-xl mx-auto text-lg sm:text-xl leading-relaxed text-[#ECE8DE]/95">
            {COPY.milestones.y2017.text[lang]}
          </p>
        </div>
      </section>

      {/* 2018 - 2021 Sticky Rolling Counter (Torn-Paper Blue -> Cream) */}
      <div className="bg-[#23509E]">
        <TornPaperEdge fillColor="#ECE8DE" variant="b" />
      </div>

      <StickyYearSection
        chapterLabel={COPY.chapters.crystallization[lang]}
        milestones={crystallization1Milestones}
      />

      {/* 2022: LEGENDADDY / LA ÚLTIMA VUELTA (Torn-Paper Cream -> Signal Red) */}
      <div className="bg-[#ECE8DE]">
        <TornPaperEdge fillColor="#D93326" variant="c" />
      </div>

      <section
        data-header-theme="light"
        className="relative bg-[#D93326] text-[#ECE8DE] py-16 sm:py-24 px-5 sm:px-10 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto relative">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-6">
              <div
                className="font-display text-[#ECE8DE] leading-[0.82]"
                style={{ fontSize: 'clamp(5.2rem, 15vw, 13.5rem)' }}
              >
                {COPY.milestones.y2022.title1}
              </div>
            </div>
            <div className="md:col-span-6 flex justify-end">
              <div className="parallax-card w-44 sm:w-56 border-[3px] border-[#E8EC26]">
                <img
                  src={art.legendaddyGoat}
                  alt="Legendaddy Emblem"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-square object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-4">
              <div className="parallax-card w-48 sm:w-64 border-[3px] border-[#E8EC26]">
                <img
                  src={ASSETS.laMetaStage}
                  alt="La Última Vuelta World Tour"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-square object-cover"
                />
              </div>
            </div>
            <div className="md:col-span-8 text-right">
              <div
                className="font-display text-[#ECE8DE] leading-[0.84]"
                style={{ fontSize: 'clamp(4rem, 11vw, 10rem)' }}
              >
                {COPY.milestones.y2022.title2[lang]}
              </div>
            </div>
          </div>

          <p className="kinetic-reveal max-w-xl mx-auto mt-16 sm:mt-24 text-center text-lg sm:text-xl leading-relaxed text-[#ECE8DE]/95">
            {COPY.milestones.y2022.text[lang]}
          </p>
        </div>
      </section>

      {/* 2023: LA META (Torn-Paper Red -> Cobalt Blue) */}
      <div className="bg-[#D93326]">
        <TornPaperEdge fillColor="#23509E" variant="a" />
      </div>

      <section
        data-header-theme="light"
        className="relative bg-[#23509E] text-[#ECE8DE] py-16 sm:py-24 px-5 sm:px-10 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto text-center">
          <div
            className="font-display text-[#ECE8DE] leading-[0.82]"
            style={{ fontSize: 'clamp(5.5rem, 18vw, 17rem)' }}
          >
            {COPY.milestones.y2023.title}
          </div>

          <div className="max-w-5xl mx-auto mt-6 sm:mt-10 overflow-hidden shadow-2xl border border-white/15">
            <img
              src={ASSETS.laMetaStage}
              alt="La Meta Final Concert 2023"
              referrerPolicy="no-referrer"
              className="w-full aspect-[16/9] object-cover"
            />
          </div>

          <div
            className="kinetic-reveal font-display text-[#ECE8DE] leading-[0.86] max-w-4xl mx-auto mt-16 sm:mt-24"
            style={{ fontSize: 'clamp(3.6rem, 9.5vw, 9rem)' }}
          >
            {COPY.milestones.y2023.statement[lang]}
          </div>
        </div>
      </section>

      {/* 2024 - 2026 Sticky Rolling Counter + Person of the Year '26 */}
      <div className="bg-[#23509E]">
        <TornPaperEdge fillColor="#ECE8DE" variant="b" />
      </div>

      <StickyYearSection
        chapterLabel={COPY.chapters.crystallization[lang]}
        milestones={crystallization2Milestones}
      />

      {/* 2026 Person of the Year Feature Band (01:27 - 01:29) */}
      <section
        data-header-theme="dark"
        className="relative bg-[#ECE8DE] text-[#D93326] pt-10 sm:pt-16 pb-0 px-5 sm:px-10 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto relative">
          <div className="grid grid-cols-1 md:grid-cols-12 items-end gap-4">
            <div className="md:col-span-5 pb-8 sm:pb-14 z-10">
              <div className="font-editorial-serif italic text-xl sm:text-2xl text-[#D93326] mb-3">
                {COPY.milestones.y2026.academy[lang]}
              </div>
              <div
                className="font-display text-[#D93326] leading-[0.82]"
                style={{ fontSize: 'clamp(4.2rem, 11vw, 10rem)' }}
              >
                {COPY.milestones.y2026.names[lang]}
              </div>
            </div>

            <div className="md:col-span-3 flex justify-center z-20">
              <img
                src={art.personOfYear}
                alt="Daddy Yankee Person of the Year 2026"
                referrerPolicy="no-referrer"
                className="w-64 sm:w-80 md:w-full max-w-[360px] aspect-[3/4] object-cover object-top"
              />
            </div>

            <div className="md:col-span-4 pb-8 sm:pb-14 text-right z-10">
              <div
                className="font-display text-[#D93326] leading-[0.82]"
                style={{ fontSize: 'clamp(4.2rem, 11vw, 10rem)' }}
              >
                {COPY.milestones.y2026.honor[lang]}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: FINALE — THE NEXT ERA & LA POSTAL FOOTER (01:30 - 01:37)
         ===================================================================== */}
      <div className="bg-[#ECE8DE]">
        <TornPaperEdge fillColor="#23509E" variant="c" />
      </div>

      <section
        id="finale-next-era"
        data-header-theme="light"
        className="relative bg-[#23509E] text-white pt-10 sm:pt-16 overflow-hidden"
      >
        {/* Cursive "La Postal" script reveal before THE NEXT ERA (01:30) */}
        <div
          ref={scriptFlashRef}
          className="py-12 sm:py-20 flex items-center justify-center select-none pointer-events-none"
        >
          <span className="font-editorial-serif italic text-3xl sm:text-5xl text-[#E8EC26] tracking-wide">
            La Postal
          </span>
        </div>

        {/* THE NEXT ERA Split Intro */}
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 grid grid-cols-1 md:grid-cols-12 gap-10 items-center pb-20 sm:pb-28">
          <div className="md:col-span-6">
            <h2
              className="font-display text-[#E8EC26] leading-[0.84]"
              style={{ fontSize: 'clamp(5.5rem, 16vw, 15rem)' }}
            >
              {COPY.finale.title[lang]}
            </h2>
          </div>

          <div className="md:col-span-6 md:border-l md:border-white/25 md:pl-12">
            <p className="text-lg sm:text-xl md:text-2xl leading-[1.45] text-white/95 max-w-[38ch]">
              {COPY.finale.description[lang]}
            </p>
          </div>
        </div>

        {/* LA POSTAL Reprise + Live WebGL Beach & Clouds + Footer */}
        <div className="relative min-h-[108vh] flex flex-col justify-between pt-8">
          <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-8 flex flex-col items-center">
            <div className="w-full max-w-[92vw] flex justify-start mb-1">
              <span className="text-xs sm:text-sm font-semibold text-[#E8EC26]">
                {COPY.hero.date[lang]}
              </span>
            </div>
            <div
              className="font-display text-[#E8EC26] text-center w-full leading-[0.8]"
              style={{ fontSize: 'clamp(5.2rem, 23vw, 22rem)' }}
            >
              {COPY.hero.title}
            </div>
          </div>

          <LaPostalHeroCanvas className="absolute inset-x-0 bottom-0 h-[82vh] z-20" />

          <div className="relative z-30 flex justify-center mt-2">
            <button
              type="button"
              onClick={onOpenListen}
              className="cta-flank-btn text-[#D93326] font-display text-xl sm:text-2xl tracking-wider px-4 py-2"
            >
              <span className="flank-line bg-[#D93326]" aria-hidden="true" />
              <span>{COPY.hero.listen[lang]}</span>
              <span className="flank-line bg-[#D93326]" aria-hidden="true" />
            </button>
          </div>

          {/* Warm Sandy Translucent Footer Overlay (01:37) */}
          <footer className="relative z-30 mt-auto pt-28 pb-6 px-5 sm:px-10 bg-gradient-to-t from-[#756757]/95 via-[#8B7A67]/75 to-transparent text-white">
            <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center pb-10">
              <div className="md:col-span-3 flex justify-start">
                <DYMonogram className="w-9 h-9" color="#FFFFFF" />
              </div>

              <div className="md:col-span-6 flex flex-col items-center text-center gap-3">
                <p className="text-sm sm:text-base font-medium text-white/95">
                  {COPY.footer.ctaText[lang]}
                </p>
                <button
                  type="button"
                  onClick={onOpenSignUp}
                  className="cta-flank-btn text-white font-display text-lg sm:text-xl tracking-wider px-3 py-1"
                >
                  <span className="flank-line bg-white" aria-hidden="true" />
                  <span>{COPY.footer.signUp[lang]}</span>
                  <span className="flank-line bg-white" aria-hidden="true" />
                </button>
              </div>

              <div className="md:col-span-3 flex justify-start md:justify-end gap-4 items-center text-white">
                <button
                  type="button"
                  onClick={onOpenListen}
                  aria-label="Instagram"
                  className="hover:text-[#E8EC26] transition-colors cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={onOpenListen}
                  aria-label="Spotify"
                  className="hover:text-[#E8EC26] transition-colors cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round">
                    <circle cx="12" cy="12" r="9.5" />
                    <path d="M7.5 10c3.2-1 6.8-.7 9.5.8" />
                    <path d="M8.5 13c2.5-.7 5.2-.5 7.4.6" />
                    <path d="M9.5 15.8c1.8-.4 3.8-.3 5.3.4" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={onOpenListen}
                  aria-label="Music Stream"
                  className="hover:text-[#E8EC26] transition-colors cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                    <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={onOpenListen}
                  aria-label="YouTube"
                  className="hover:text-[#E8EC26] transition-colors cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                    <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15V9l5.2 3L10 15z" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={onOpenListen}
                  aria-label="X"
                  className="hover:text-[#E8EC26] transition-colors cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                    <path d="M18.2 2H21l-6.4 7.3L22 22h-5.8l-4.5-6-5.2 6H3.7l6.9-7.9L2 2h6l4.1 5.5L18.2 2z" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="max-w-[1440px] mx-auto pt-4 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/80">
              <div className="font-display text-xl tracking-[0.28em] text-white">
                DADDY YANKEE
              </div>
              <div className="flex items-center gap-4">
                <button type="button" onClick={onOpenSignUp} className="hover:text-white cursor-pointer">
                  {COPY.footer.privacy[lang]}
                </button>
                <span aria-hidden="true">|</span>
                <button type="button" onClick={onOpenSignUp} className="hover:text-white cursor-pointer">
                  {COPY.footer.terms[lang]}
                </button>
                <span aria-hidden="true">|</span>
                <button type="button" onClick={onOpenSignUp} className="hover:text-white cursor-pointer">
                  {COPY.footer.cookies[lang]}
                </button>
              </div>
              <div className="text-white/75">La Postal · 1990–2026</div>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
};

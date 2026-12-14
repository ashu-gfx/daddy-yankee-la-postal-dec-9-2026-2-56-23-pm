import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lang } from './data/timelineData';
import { EntryGate } from './components/EntryGate';
import { Header, HeaderTheme } from './components/Header';
import { TimelineExperience } from './components/TimelineExperience';
import {
  ListenModal,
  MenuModal,
  SignUpModal,
  StoreModal,
} from './components/InteractiveModals';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [entered, setEntered] = useState(false);
  const [lang, setLang] = useState<Lang>('en');
  const [headerTheme, setHeaderTheme] = useState<HeaderTheme>('light');
  const [listenOpen, setListenOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signUpOpen, setSignUpOpen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lock body scroll until user enters the experience
  useEffect(() => {
    if (!entered) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
      // Refresh ScrollTrigger measurements once gate exits
      window.setTimeout(() => ScrollTrigger.refresh(), 150);
    }
  }, [entered]);

  const scrollToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const scrollToFooter = useCallback(() => {
    scrollToSection('finale-next-era');
  }, [scrollToSection]);

  return (
    <div className="relative min-h-screen bg-[#23509E]">
      {!entered && <EntryGate lang={lang} onEnter={() => setEntered(true)} />}

      <Header
        lang={lang}
        onToggleLang={setLang}
        onOpenStore={() => setStoreOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
        onScrollToFooter={scrollToFooter}
        onScrollToTop={scrollToTop}
        theme={headerTheme}
      />

      <main>
        <TimelineExperience
          lang={lang}
          onOpenListen={() => setListenOpen(true)}
          onOpenSignUp={() => setSignUpOpen(true)}
          onHeaderThemeChange={setHeaderTheme}
          scrollToSection={scrollToSection}
        />
      </main>

      <ListenModal open={listenOpen} onClose={() => setListenOpen(false)} lang={lang} />
      <StoreModal open={storeOpen} onClose={() => setStoreOpen(false)} lang={lang} />
      <MenuModal
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        lang={lang}
        onNavigate={scrollToSection}
      />
      <SignUpModal open={signUpOpen} onClose={() => setSignUpOpen(false)} lang={lang} />
    </div>
  );
}

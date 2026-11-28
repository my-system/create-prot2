import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { PROJECTS } from './data/projects';
import type { ActId, ProjectItem } from './types/portfolio';
import { CinemaIntro } from './components/CinemaIntro';
import { FilmGrainOverlay } from './components/FilmGrainOverlay';
import { Navbar } from './components/Navbar';
import { HeroStage } from './components/HeroStage';
import { SelectedWorks } from './components/SelectedWorks';
import { SceneModal } from './components/SceneModal';
import { DirectorAbout } from './components/DirectorAbout';
import { DirectorsCutOverlay } from './components/DirectorsCutOverlay';
import { ClapperboardContact } from './components/ClapperboardContact';
import { Footer } from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export function App() {
  const [introMounted, setIntroMounted] = useState(() => !shouldAutostart());
  const [introKey, setIntroKey] = useState(0);
  const [heroRevealed, setHeroRevealed] = useState(() => shouldAutostart());
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [directorsCut, setDirectorsCut] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeAct, setActiveAct] = useState<ActId>('act-01');

  const lenisRef = useRef<Lenis | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  // Ensure page refresh always starts cleanly at top with intro active
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  // Lock page scroll strictly while intro or modal is active; unlock smoothly when settled
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    if (introMounted) {
      html.classList.add('intro-locked');
      body.classList.add('intro-locked');
      lenisRef.current?.stop();
    } else {
      html.classList.remove('intro-locked');
      body.classList.remove('intro-locked');
      if (selectedProject) {
        lenisRef.current?.stop();
      } else {
        lenisRef.current?.start();
      }
      ScrollTrigger.refresh();
    }
  }, [introMounted, selectedProject]);

  // Lenis smooth scroll wired cleanly to GSAP ticker & ScrollTrigger
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    if (introMounted) {
      lenis.stop();
    }

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
    // Mount Lenis once for the app lifecycle; pause/resume handled by introMounted effect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // GSAP ScrollTrigger subtle weighted reveals & active Act tracking
  useEffect(() => {
    if (!mainRef.current) return;

    const ctx = gsap.context(() => {
      const revealEls = gsap.utils.toArray<HTMLElement>('.reveal-act');
      revealEls.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      const actSections = gsap.utils.toArray<HTMLElement>('[data-act]');
      actSections.forEach((section) => {
        const actId = section.dataset.act as ActId | undefined;
        if (!actId) return;
        ScrollTrigger.create({
          trigger: section,
          start: 'top 52%',
          end: 'bottom 52%',
          onEnter: () => setActiveAct(actId),
          onEnterBack: () => setActiveAct(actId),
        });
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  const handleHeroReveal = useCallback(() => {
    setHeroRevealed(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setHeroRevealed(true);
    setIntroMounted(false);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setSelectedProject(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
    lenisRef.current?.scrollTo(0, { immediate: true });
    setHeroRevealed(false);
    setIntroKey((prev) => prev + 1);
    setIntroMounted(true);
  }, []);

  // Keyboard shortcut 'R' to replay full 35mm cinema intro anytime (when not typing in form controls)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() !== 'r') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!introMounted && !selectedProject) {
        e.preventDefault();
        handleReplayIntro();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleReplayIntro, introMounted, selectedProject]);

  const handleNavigate = useCallback((targetId: string) => {
    if (targetId === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const el = document.getElementById(targetId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64, duration: 1.15 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="relative min-h-[100dvh] bg-[#0A0A0B] text-[#F4F1EA]">
      {/* Ultra-subtle animated 35mm analog film grain across the viewport */}
      <FilmGrainOverlay />

      {/* Dual-Video Seamless Optical Lens Intro Engine */}
      {introMounted && (
        <CinemaIntro
          key={introKey}
          audioEnabled={audioEnabled}
          onToggleAudio={() => setAudioEnabled((prev) => !prev)}
          onHeroReveal={handleHeroReveal}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Persistent Minimal Sticky Navbar */}
      <Navbar
        visible={heroRevealed}
        directorsCut={directorsCut}
        onToggleDirectorsCut={() => setDirectorsCut((prev) => !prev)}
        audioEnabled={audioEnabled}
        onToggleAudio={() => setAudioEnabled((prev) => !prev)}
        onReplayIntro={handleReplayIntro}
        onNavigate={handleNavigate}
      />

      {/* Global Director's Cut Mode Overlay (2.39:1 Guides + 12-Col Grid + Live FPS Telemetry) */}
      <DirectorsCutOverlay active={directorsCut && !introMounted} activeAct={activeAct} />

      {/* 5 Cohesive Cinema Acts — elevates to z-30 over video z-20 as soon as heroRevealed triggers at 3.20s */}
      <main
        ref={mainRef}
        className={introMounted && heroRevealed ? 'relative z-30' : 'relative z-10'}
      >
        <HeroStage
          revealed={heroRevealed}
          videoBackdropActive={introMounted && heroRevealed}
          projects={PROJECTS}
          audioEnabled={audioEnabled}
          directorsCut={directorsCut && !introMounted}
          onSelectProject={setSelectedProject}
          onNavigate={handleNavigate}
        />

        <SelectedWorks
          projects={PROJECTS}
          audioEnabled={audioEnabled}
          directorsCut={directorsCut && !introMounted}
          onSelectProject={setSelectedProject}
        />

        <DirectorAbout
          audioEnabled={audioEnabled}
          directorsCut={directorsCut && !introMounted}
        />

        <ClapperboardContact
          audioEnabled={audioEnabled}
          directorsCut={directorsCut && !introMounted}
        />
      </main>

      <Footer audioEnabled={audioEnabled} onReplayIntro={handleReplayIntro} />

      {/* Full-Height Scene Breakdown Dossier Modal */}
      <SceneModal
        project={selectedProject}
        projects={PROJECTS}
        audioEnabled={audioEnabled}
        onClose={() => setSelectedProject(null)}
        onSelectProject={setSelectedProject}
      />
    </div>
  );
}

export default App;

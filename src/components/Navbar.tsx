import { useState } from 'react';
import { Clapperboard, Menu, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { playHoverTick, playSwitchClick } from '../utils/audio';
import { cn } from '../utils/cn';

interface NavbarProps {
  visible: boolean;
  directorsCut: boolean;
  onToggleDirectorsCut: () => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onReplayIntro: () => void;
  onNavigate: (targetId: string) => void;
}

export function Navbar({
  visible,
  directorsCut,
  onToggleDirectorsCut,
  audioEnabled,
  onToggleAudio,
  onReplayIntro,
  onNavigate,
}: NavbarProps) {
  const { locale, toggleLocale, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'works', label: t.nav.works },
    { id: 'about', label: t.nav.about },
    { id: 'capabilities', label: t.nav.capabilities },
    { id: 'contact', label: t.nav.contact },
  ];

  const handleLinkClick = (id: string) => {
    setMobileMenuOpen(false);
    playHoverTick(audioEnabled);
    onNavigate(id);
  };

  return (
    <header
      className={cn(
        'fixed top-0 right-0 left-0 z-40 border-b border-white/[0.08] bg-[#0A0A0B]/78 backdrop-blur-md transition-all duration-700 ease-optical',
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none -translate-y-4 opacity-0',
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Left: YUSUF Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('top')}
          className="inline-flex min-h-[44px] items-center gap-2.5 text-left cursor-pointer group"
        >
          <span className="font-serif text-2xl tracking-[-0.02em] text-[#F4F1EA] transition-colors duration-300 group-hover:text-[#D98A3C]">
            YUSUF
          </span>
          <span className="hidden font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E] sm:inline">
            35MM
          </span>
        </button>

        {/* Center: Editorial Navigation Links (Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item, idx) => (
            <div key={item.id} className="flex items-center">
              <button
                type="button"
                onClick={() => handleLinkClick(item.id)}
                onMouseEnter={() => playHoverTick(audioEnabled)}
                className="min-h-[44px] px-3.5 text-[13px] font-normal tracking-[0.02em] text-[#9A968E] transition-colors duration-300 ease-optical hover:text-[#F4F1EA] cursor-pointer"
              >
                {item.label}
              </button>
              {idx < navItems.length - 1 && (
                <span aria-hidden="true" className="text-[10px] text-white/18">
                  ·
                </span>
              )}
            </div>
          ))}
        </nav>

        {/* Right: Director's Cut Pill + EN/ID + Audio + Replay + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              playSwitchClick(audioEnabled, !directorsCut);
              onToggleDirectorsCut();
            }}
            aria-pressed={directorsCut}
            className={cn(
              'inline-flex min-h-[44px] items-center gap-1.5 border px-2.5 sm:px-3.5 font-mono-tabular text-[10px] tracking-[0.16em] transition-all duration-300 ease-optical cursor-pointer',
              directorsCut
                ? 'border-[#D98A3C] bg-[#D98A3C]/16 text-[#D98A3C] shadow-[0_0_20px_-6px_rgba(217,138,60,0.55)]'
                : 'border-white/12 bg-white/[0.02] text-[#F4F1EA]/85 hover:border-[#C26D2D]/70 hover:text-[#D98A3C]',
            )}
          >
            <Clapperboard className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            <span className="hidden sm:inline">{t.nav.directorsCut}</span>
            <span className="inline sm:hidden">CUT</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSwitchClick(audioEnabled, true);
              toggleLocale();
            }}
            aria-label="Toggle language EN or ID"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-white/10 px-2.5 font-mono-tabular text-[10px] tracking-[0.16em] transition-colors duration-300 hover:border-[#C26D2D]/70 cursor-pointer"
          >
            <span className={locale === 'en' ? 'text-[#D98A3C]' : 'text-[#9A968E]'}>EN</span>
            <span className="mx-1 text-white/20">/</span>
            <span className={locale === 'id' ? 'text-[#D98A3C]' : 'text-[#9A968E]'}>ID</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSwitchClick(true, !audioEnabled);
              onToggleAudio();
            }}
            aria-label={audioEnabled ? t.intro.audioOn : t.intro.audioOff}
            title={audioEnabled ? t.intro.audioOn : t.intro.audioOff}
            className={cn(
              'inline-flex h-[44px] w-[44px] items-center justify-center border transition-colors duration-300 cursor-pointer',
              audioEnabled
                ? 'border-[#D98A3C]/45 text-[#D98A3C]'
                : 'border-white/10 text-[#9A968E] hover:border-white/25 hover:text-[#F4F1EA]',
            )}
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            ) : (
              <VolumeX className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              playSwitchClick(audioEnabled, true);
              onReplayIntro();
            }}
            aria-label={t.nav.replayTitle}
            title={t.nav.replayTitle}
            className="hidden h-[44px] w-[44px] items-center justify-center border border-white/10 text-[#9A968E] transition-colors duration-300 hover:border-[#C26D2D]/70 hover:text-[#D98A3C] sm:inline-flex cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-[44px] w-[44px] items-center justify-center border border-white/10 text-[#F4F1EA] lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/[0.08] bg-[#0A0A0B]/96 px-5 py-4 backdrop-blur-lg lg:hidden">
          <nav className="flex flex-col divide-y divide-white/[0.07]">
            {navItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="flex min-h-[48px] items-center justify-between text-left text-base text-[#F4F1EA] transition-colors hover:text-[#D98A3C] cursor-pointer"
              >
                <span>{item.label}</span>
                <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E]">
                  0{idx + 1}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onReplayIntro();
              }}
              className="flex min-h-[48px] items-center justify-between text-left font-mono-tabular text-xs tracking-[0.18em] text-[#D98A3C] cursor-pointer"
            >
              <span>{t.nav.replayTitle}</span>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}

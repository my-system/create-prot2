import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { CAPABILITIES, CAREER_CREDITS, SITE_META } from '../data/site';
import { useLanguage } from '../i18n/LanguageContext';
import { playHoverTick } from '../utils/audio';
import { DirectorPin } from './DirectorsCutOverlay';
import { cn } from '../utils/cn';

interface DirectorAboutProps {
  audioEnabled: boolean;
  directorsCut: boolean;
}

export function DirectorAbout({ audioEnabled, directorsCut }: DirectorAboutProps) {
  const { locale, t } = useLanguage();
  const [portraitIdx, setPortraitIdx] = useState(0);
  const [activeCapIndex, setActiveCapIndex] = useState<string>('01');

  const portraitSrc =
    portraitIdx < SITE_META.portraitPaths.length
      ? SITE_META.portraitPaths[portraitIdx]
      : null;

  return (
    <section
      id="about"
      data-act="act-03"
      className="relative border-t border-white/[0.08] py-20 sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Act Header */}
        <div className="reveal-act max-w-3xl">
          <p className="font-mono-tabular text-[11px] tracking-[0.22em] text-[#D98A3C]">
            {t.director.actLabel}
          </p>
          <h2 className="mt-3 font-serif text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[0.98] tracking-[-0.02em] text-[#F4F1EA]">
            {t.director.heading}
          </h2>
        </div>

        {/* Asymmetric Editorial 2-Column Layout */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* LEFT COLUMN: Editorial Portrait + Positioning Bio */}
          <div className="reveal-act lg:col-span-5">
            <div className="relative overflow-hidden border border-white/[0.1] bg-[#121214]">
              {/* Top Portrait Spec Bar */}
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5 font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E]">
                <span>{t.director.portraitFrameSpec}</span>
                <span className="text-[#D98A3C]">ISO 400</span>
              </div>

              {/* Portrait Frame */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#0E0E10]">
                {portraitSrc ? (
                  <img
                    src={portraitSrc}
                    alt="Yusuf — Creative Developer & Statistician (B.Stat)"
                    loading="lazy"
                    onError={() => setPortraitIdx((prev) => prev + 1)}
                    className="h-full w-full object-cover object-top grayscale brightness-95 contrast-115 transition-all duration-700 ease-optical hover:grayscale-[25%]"
                  />
                ) : (
                  /* Clean dark cinema placeholder ready for public/images/yusuf-portrait.jpg */
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_70%_20%,rgba(217,138,60,0.2),#0A0A0B_72%)] p-8 text-center">
                    <span className="font-serif text-7xl italic text-[#F4F1EA]/85">Y</span>
                    <span className="mt-4 font-mono-tabular text-[10px] tracking-[0.24em] text-[#9A968E]">
                      DIRECTOR PORTRAIT · 35MM
                    </span>
                  </div>
                )}

                {/* Editorial vignette & perimeter rim blend */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse 72% 72% at 50% 42%, rgba(10,10,11,0) 52%, rgba(10,10,11,0.72) 100%), linear-gradient(180deg, rgba(10,10,11,0.18) 0%, rgba(10,10,11,0) 42%, rgba(10,10,11,0.82) 100%)',
                  }}
                />
                <span className="pointer-events-none absolute bottom-3 left-4 font-mono-tabular text-[10px] tracking-[0.18em] text-[#F4F1EA]/85">
                  {t.director.portraitCaption}
                </span>
              </div>
            </div>

            {/* Positioning Bio Statement */}
            <div className="mt-7 space-y-4">
              <p className="text-base leading-relaxed text-[#F4F1EA]/92 sm:text-[17px]">
                {t.director.bioLead}
              </p>
              <p className="text-sm leading-relaxed text-[#9A968E]">
                {t.director.bioSecondary}
              </p>
            </div>

            {/* 3 Concise Editorial Credentials */}
            <div className="mt-7 grid grid-cols-3 divide-x divide-white/[0.09] border border-white/[0.09] bg-[#121214]/60">
              {t.director.stats.map((stat) => (
                <div key={stat.label} className="px-3 py-4 sm:px-4">
                  <p className="font-serif text-2xl text-[#D98A3C] sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 font-mono-tabular text-[9px] tracking-[0.14em] text-[#9A968E]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: Production Capabilities (4 tight hover-reveal rows) */}
          <div id="capabilities" className="reveal-act relative lg:col-span-7">
            {/* Director's Cut Pin 04 (Capabilities — positioned above header bar with zero text overlap) */}
            <DirectorPin
              anchorId="capabilities"
              active={directorsCut}
              audioEnabled={audioEnabled}
              className="-top-14 right-0"
            />

            <div className="flex items-center justify-between border-b border-white/[0.09] pb-4">
              <p className="font-mono-tabular text-[11px] tracking-[0.22em] text-[#9A968E]">
                {t.director.capabilitiesLabel}
              </p>
              <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#D98A3C]">
                {t.director.capabilitiesCount}
              </span>
            </div>

            <div className="divide-y divide-white/[0.09] border-b border-white/[0.09]">
              {CAPABILITIES.map((cap) => {
                const isOpen = activeCapIndex === cap.index;
                return (
                  <div
                    key={cap.index}
                    onMouseEnter={() => {
                      if (activeCapIndex !== cap.index) {
                        setActiveCapIndex(cap.index);
                        playHoverTick(audioEnabled);
                      }
                    }}
                    className={cn(
                      'transition-colors duration-400 ease-optical',
                      isOpen ? 'bg-[#121214]/85' : 'bg-transparent hover:bg-[#121214]/45',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        playHoverTick(audioEnabled);
                        setActiveCapIndex(cap.index);
                      }}
                      aria-expanded={isOpen}
                      className="flex w-full items-start justify-between gap-4 px-3 py-6 text-left sm:px-5 cursor-pointer"
                    >
                      <div className="flex items-start gap-4 sm:gap-6">
                        <span
                          className={cn(
                            'pt-1 font-mono-tabular text-xs tracking-[0.2em] transition-colors duration-300',
                            isOpen ? 'text-[#D98A3C]' : 'text-[#9A968E]',
                          )}
                        >
                          {cap.index}
                        </span>
                        <div>
                          <h3 className="font-serif text-[clamp(1.5rem,2.7vw,2.15rem)] leading-tight text-[#F4F1EA]">
                            {cap.title[locale]}
                          </h3>
                          <p className="mt-1.5 font-mono-tabular text-[10px] sm:text-[11px] tracking-[0.12em] text-[#9A968E]">
                            {cap.disciplines[locale]}
                          </p>
                        </div>
                      </div>

                      <ChevronRight
                        className={cn(
                          'mt-2 h-4 w-4 shrink-0 transition-transform duration-400 ease-optical',
                          isOpen ? 'rotate-90 text-[#D98A3C]' : 'text-[#9A968E]',
                        )}
                        strokeWidth={1.5}
                      />
                    </button>

                    {/* Smooth Editorial Reveal */}
                    <div
                      className={cn(
                        'grid transition-all duration-500 ease-optical',
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                      )}
                    >
                      <div className="overflow-hidden">
                        <div className="flex flex-col gap-3 px-3 pb-6 pl-11 sm:flex-row sm:items-end sm:justify-between sm:px-5 sm:pl-16">
                          <p className="max-w-xl text-sm leading-relaxed text-[#9A968E]">
                            {cap.detail[locale]}
                          </p>
                          <span className="shrink-0 self-start border border-[#D98A3C]/40 bg-[#D98A3C]/10 px-2.5 py-1 font-mono-tabular text-[10px] tracking-[0.14em] text-[#D98A3C] sm:self-end">
                            {cap.deliverable[locale]}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* CAREER CREDITS TIMELINE (2020–2026) — Film End-Credits Style */}
            <div className="mt-14">
              <div className="flex items-center justify-between border-b border-white/[0.09] pb-4">
                <p className="font-mono-tabular text-[11px] tracking-[0.22em] text-[#D98A3C]">
                  {t.director.creditsLabel}
                </p>
                <span className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#9A968E]">
                  {t.director.creditsTag}
                </span>
              </div>

              <ol className="divide-y divide-white/[0.07]">
                {CAREER_CREDITS.map((item) => (
                  <li
                    key={item.period}
                    className="group grid grid-cols-1 gap-2 py-5 transition-colors duration-300 hover:bg-white/[0.015] sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:px-2"
                  >
                    <div className="font-mono-tabular text-xs tracking-[0.18em] text-[#D98A3C] sm:col-span-3">
                      {item.period}
                    </div>
                    <div className="sm:col-span-6">
                      <p className="font-serif text-xl leading-snug text-[#F4F1EA]">
                        {item.role[locale]}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9A968E]">
                        {item.organization[locale]}
                      </p>
                    </div>
                    <div className="flex items-center justify-between sm:col-span-3 sm:flex-col sm:items-end sm:text-right">
                      <span className="font-mono-tabular text-[10px] tracking-[0.18em] text-[#9A968E]">
                        {item.location[locale]}
                      </span>
                      <span className="mt-0.5 font-mono-tabular text-[9px] tracking-[0.22em] text-[#D98A3C]/75">
                        {item.creditTag[locale]}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

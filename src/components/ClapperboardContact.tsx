import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Mail, RotateCcw } from 'lucide-react';
import { SITE_META } from '../data/site';
import { useLanguage } from '../i18n/LanguageContext';
import { playClapperClap, playHoverTick, playSwitchClick } from '../utils/audio';
import { DirectorPin } from './DirectorsCutOverlay';
import { cn } from '../utils/cn';

interface ClapperboardContactProps {
  audioEnabled: boolean;
  directorsCut: boolean;
}

export function ClapperboardContact({
  audioEnabled,
  directorsCut,
}: ClapperboardContactProps) {
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectTypeIdx, setProjectTypeIdx] = useState(0);
  const [budgetIdx, setBudgetIdx] = useState(1);
  const [brief, setBrief] = useState('');
  const [takeNumber, setTakeNumber] = useState(1);
  const [clapping, setClapping] = useState(false);
  const [amberFlash, setAmberFlash] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const todayFormatted = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}.${m}.${d}`;
  }, []);

  const selectedProjectType = t.contact.projectTypes[projectTypeIdx] ?? t.contact.projectTypes[0];
  const selectedBudget = t.contact.budgets[budgetIdx] ?? t.contact.budgets[1];
  const paddedTake = String(takeNumber).padStart(2, '0');

  const formattedBriefText = useMemo(() => {
    return [
      `PRODUCTION SLATE — TAKE ${paddedTake} (${todayFormatted})`,
      `Client: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Project Type: ${selectedProjectType}`,
      `Budget Range: ${selectedBudget}`,
      '',
      'Brief:',
      brief.trim(),
    ].join('\n');
  }, [brief, email, name, paddedTake, selectedBudget, selectedProjectType, todayFormatted]);

  const mailtoHref = useMemo(() => {
    const safeName = (name.trim() || 'New Project').replace(/[\r\n]+/g, ' ');
    const subject = `[TAKE ${paddedTake}] ${selectedProjectType} — ${safeName}`;
    return `mailto:${SITE_META.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formattedBriefText)}`;
  }, [formattedBriefText, name, paddedTake, selectedProjectType]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (clapping) return;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name.trim() || !emailPattern.test(email.trim()) || brief.trim().length < 6) {
      setError(t.contact.validationError);
      playSwitchClick(audioEnabled, false);
      return;
    }

    setError(null);
    setClapping(true);

    // Physical wooden clapperboard impact synced to hinge snap completion (~130ms)
    scheduleTimer(() => {
      playClapperClap(audioEnabled);
      setAmberFlash(true);
      setRecorded(true);
    }, 130);

    scheduleTimer(() => {
      setAmberFlash(false);
    }, 620);
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(formattedBriefText);
      setCopied(true);
      playSwitchClick(audioEnabled, true);
      scheduleTimer(() => setCopied(false), 2400);
    } catch {
      // Fallback textarea copy if clipboard API unavailable
      const el = document.createElement('textarea');
      el.value = formattedBriefText;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      try {
        el.select();
        document.execCommand('copy');
        setCopied(true);
        scheduleTimer(() => setCopied(false), 2400);
      } finally {
        document.body.removeChild(el);
      }
    }
  };

  const handleNewTake = () => {
    playSwitchClick(audioEnabled, true);
    setClapping(false);
    setRecorded(false);
    setTakeNumber((prev) => prev + 1);
  };

  return (
    <section
      id="contact"
      data-act="act-05"
      className="relative border-t border-white/[0.08] py-20 sm:py-28 lg:py-32"
    >
      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Director's Cut Pin 05 (Clapperboard) */}
        <DirectorPin
          anchorId="clapperboard"
          active={directorsCut}
          audioEnabled={audioEnabled}
          className="top-0 right-4 sm:right-6 lg:right-10"
        />

        {/* Header */}
        <div className="reveal-act mx-auto max-w-3xl text-center">
          <p className="font-mono-tabular text-[11px] tracking-[0.22em] text-[#D98A3C]">
            {t.contact.actLabel}
          </p>
          <h2 className="mt-3 font-serif text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[0.98] tracking-[-0.02em] text-[#F4F1EA]">
            {t.contact.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#9A968E] sm:text-[15px]">
            {t.contact.subheading}
          </p>
        </div>

        {/* DARK MATTE CINEMA CLAPPERBOARD — generous top clearance so -18deg hinged stick never overlaps header */}
        <div className="reveal-act relative mx-auto mt-10 max-w-3xl pt-24 sm:mt-14 sm:pt-48 md:pt-56">
          {/* Hinged Top Clapper Stick (rotates -18deg -> 0deg on submit) */}
          <div
            aria-hidden="true"
            className="relative z-20 h-9 w-full origin-bottom-left border border-white/15 bg-[#121214] shadow-[0_10px_30px_rgba(0,0,0,0.65)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-11"
            style={{
              transform: clapping ? 'rotate(0deg)' : 'rotate(-18deg)',
            }}
          >
            <div className="clapper-stripes h-full w-full opacity-90" />
            {/* Metallic Corner Hinge Rivet */}
            <span className="absolute bottom-2 left-3 h-3 w-3 rounded-full border border-white/40 bg-[#0A0A0B]" />
          </div>

          {/* Lower Fixed Slate Bar */}
          <div
            aria-hidden="true"
            className="relative z-10 h-6 w-full border-x border-b border-white/15 bg-[#121214] sm:h-7"
          >
            <div className="clapper-stripes-lower h-full w-full opacity-80" />
          </div>

          {/* Matte Slate Body */}
          <div
            className={cn(
              'relative border-x border-b bg-[#121214] transition-all duration-500 ease-optical',
              amberFlash
                ? 'border-[#D98A3C] shadow-[0_0_70px_-10px_rgba(217,138,60,0.55)]'
                : 'border-white/[0.11] shadow-[0_32px_90px_-30px_rgba(0,0,0,0.9)]',
            )}
          >
            {/* Slate Production Metadata Header Grid */}
            <div className="grid grid-cols-2 divide-x divide-y divide-white/[0.09] border-b border-white/[0.09] font-mono-tabular sm:grid-cols-4 sm:divide-y-0">
              <div className="px-4 py-3.5 sm:px-5">
                <p className="text-[9px] tracking-[0.22em] text-[#9A968E]">
                  {t.contact.slateProduction}
                </p>
                <p className="mt-1 text-xs font-medium tracking-[0.14em] text-[#F4F1EA]">
                  {t.contact.slateProductionVal}
                </p>
              </div>
              <div className="px-4 py-3.5 sm:px-5">
                <p className="text-[9px] tracking-[0.22em] text-[#9A968E]">
                  {t.contact.slateDirector}
                </p>
                <p className="mt-1 text-xs font-medium tracking-[0.14em] text-[#D98A3C]">
                  {t.contact.slateDirectorVal}
                </p>
              </div>
              <div className="px-4 py-3.5 sm:px-5">
                <p className="text-[9px] tracking-[0.22em] text-[#9A968E]">
                  {t.contact.slateTake}
                </p>
                <p className="mt-1 text-xs font-medium tracking-[0.18em] text-[#F4F1EA]">
                  {paddedTake}
                </p>
              </div>
              <div className="px-4 py-3.5 sm:px-5">
                <p className="text-[9px] tracking-[0.22em] text-[#9A968E]">
                  {t.contact.slateDate}
                </p>
                <p className="mt-1 text-xs font-medium tracking-[0.16em] text-[#F4F1EA]">
                  {todayFormatted}
                </p>
              </div>
            </div>

            {/* Slate Form OR Recorded Take Confirmation */}
            {!recorded ? (
              <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-8 lg:p-10">
                <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="slate-name"
                      className="block font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]"
                    >
                      {t.contact.nameLabel}
                    </label>
                    <input
                      id="slate-name"
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.contact.namePlaceholder}
                      className="mt-2.5 w-full border-b border-white/[0.16] bg-transparent py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#9A968E]/45 transition-colors duration-300 focus:border-[#D98A3C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="slate-email"
                      className="block font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]"
                    >
                      {t.contact.emailLabel}
                    </label>
                    <input
                      id="slate-email"
                      type="email"
                      required
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.contact.emailPlaceholder}
                      className="mt-2.5 w-full border-b border-white/[0.16] bg-transparent py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#9A968E]/45 transition-colors duration-300 focus:border-[#D98A3C] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Project Type Selector Pills */}
                <div className="mt-8">
                  <p className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]">
                    {t.contact.typeLabel}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {t.contact.projectTypes.map((label, idx) => {
                      const active = projectTypeIdx === idx;
                      return (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            playHoverTick(audioEnabled);
                            setProjectTypeIdx(idx);
                          }}
                          className={cn(
                            'min-h-[44px] border px-3.5 text-xs tracking-[0.04em] transition-all duration-300 ease-optical cursor-pointer',
                            active
                              ? 'border-[#D98A3C] bg-[#D98A3C]/14 text-[#D98A3C]'
                              : 'border-white/[0.11] bg-[#0A0A0B]/60 text-[#9A968E] hover:border-[#C26D2D]/60 hover:text-[#F4F1EA]',
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Budget Range Pills */}
                <div className="mt-7">
                  <p className="font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]">
                    {t.contact.budgetLabel}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {t.contact.budgets.map((label, idx) => {
                      const active = budgetIdx === idx;
                      return (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            playHoverTick(audioEnabled);
                            setBudgetIdx(idx);
                          }}
                          className={cn(
                            'min-h-[44px] border px-4 font-mono-tabular text-xs tracking-[0.12em] transition-all duration-300 ease-optical cursor-pointer',
                            active
                              ? 'border-[#D98A3C] bg-[#D98A3C]/14 text-[#D98A3C]'
                              : 'border-white/[0.11] bg-[#0A0A0B]/60 text-[#9A968E] hover:border-[#C26D2D]/60 hover:text-[#F4F1EA]',
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Project Brief Input */}
                <div className="mt-8">
                  <label
                    htmlFor="slate-brief"
                    className="block font-mono-tabular text-[10px] tracking-[0.22em] text-[#9A968E]"
                  >
                    {t.contact.briefLabel}
                  </label>
                  <textarea
                    id="slate-brief"
                    rows={4}
                    required
                    maxLength={1500}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder={t.contact.briefPlaceholder}
                    className="mt-2.5 w-full resize-y border-b border-white/[0.16] bg-transparent py-2.5 text-sm leading-relaxed text-[#F4F1EA] placeholder:text-[#9A968E]/45 transition-colors duration-300 focus:border-[#D98A3C] focus:outline-none"
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="mt-4 font-mono-tabular text-xs tracking-[0.06em] text-[#E5484D]"
                  >
                    {error}
                  </p>
                )}

                {/* Submit Action */}
                <div className="mt-9 flex flex-col items-stretch justify-between gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center">
                  <span className="font-mono-tabular text-[10px] tracking-[0.18em] text-[#9A968E]">
                    {t.contact.directToLabel}: {SITE_META.email}
                  </span>

                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2.5 border border-[#D98A3C] bg-[#D98A3C] px-7 font-mono-tabular text-xs font-semibold tracking-[0.2em] text-[#0A0A0B] transition-all duration-300 ease-optical hover:bg-[#F4F1EA] hover:border-[#F4F1EA] cursor-pointer"
                  >
                    <span>{t.contact.submitBtn}</span>
                  </button>
                </div>
              </form>
            ) : (
              /* Recorded Take Warm Amber Confirmation */
              <div className="p-6 sm:p-10">
                <div className="border border-[#D98A3C]/50 bg-[#D98A3C]/[0.08] p-5 sm:p-6">
                  <div className="flex items-center gap-2.5 font-mono-tabular text-xs font-medium tracking-[0.22em] text-[#D98A3C]">
                    <span className="h-2 w-2 rounded-full bg-[#D98A3C]" />
                    <span>
                      {t.contact.recordedBanner.replace('{take}', paddedTake)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#F4F1EA]/85">
                    {t.contact.recordedDesc}
                  </p>
                </div>

                {/* Formatted Slate Preview */}
                <pre className="mt-6 overflow-x-auto border border-white/[0.09] bg-[#0A0A0B] p-4 font-mono-tabular text-xs leading-relaxed whitespace-pre-wrap text-[#9A968E]">
                  {formattedBriefText}
                </pre>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={mailtoHref}
                    className="inline-flex min-h-[46px] items-center gap-2 border border-[#D98A3C] bg-[#D98A3C] px-5 font-mono-tabular text-xs font-semibold tracking-[0.14em] uppercase text-[#0A0A0B] transition-colors duration-300 hover:bg-[#F4F1EA] hover:border-[#F4F1EA]"
                  >
                    <Mail className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{t.contact.openMailBtn}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="inline-flex min-h-[46px] items-center gap-2 border border-white/15 px-5 font-mono-tabular text-xs tracking-[0.14em] uppercase text-[#F4F1EA] transition-colors duration-300 hover:border-[#D98A3C] hover:text-[#D98A3C] cursor-pointer"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#D98A3C]" strokeWidth={1.5} />
                    ) : (
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    )}
                    <span>{copied ? t.contact.copiedBtn : t.contact.copyBriefBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNewTake}
                    className="inline-flex min-h-[46px] items-center gap-2 border border-white/10 px-4 font-mono-tabular text-xs tracking-[0.14em] uppercase text-[#9A968E] transition-colors duration-300 hover:border-white/30 hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{t.contact.newTakeBtn}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Exact CSS cubic-bezier(x1, y1, x2, y2) solver for GSAP.
 * Keeps JS tweens on the exact same curves as CSS --ease-smooth-out and --ease-out.
 */
function cubicBezier(x1: number, y1: number, x2: number, y2: number): gsap.EaseFunction {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDerivativeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;

    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleX(t) - x;
      if (Math.abs(dx) < 1e-6) return sampleY(t);
      const d = sampleDerivativeX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= dx / d;
    }

    let lo = 0;
    let hi = 1;
    t = x;
    while (lo < hi) {
      const xEst = sampleX(t);
      if (Math.abs(xEst - x) < 1e-6) return sampleY(t);
      if (x > xEst) lo = t;
      else hi = t;
      t = (lo + hi) * 0.5;
      if (hi - lo < 1e-6) break;
    }
    return sampleY(t);
  };
}

// Shared motion tokens aligned with transitions-polish & Emil Kowalski philosophy
const MOTION = {
  // Durations (seconds — aligned with global.css --duration-* scale)
  stagger: 0.04, // --duration-stagger: 40ms
  staggerLarge: 0.075, // capped wide stagger: 75ms
  maxStaggerTotal: 0.3, // <= 300ms total stagger cap
  maxStaggerReturn: 0.24, // <= 240ms snappier cap on upward scroll return
  durationMicro: 0.08, // --duration-micro: 80ms
  durationQuick: 0.15, // --duration-quick: 150ms (max fade under reduced motion)
  durationFast: 0.25, // --duration-fast: 250ms (tabs sliding, nav indicator, swaps)
  durationMedium: 0.35, // --duration-medium: 350ms
  durationSlow: 0.4, // --duration-slow: 400ms
  durationVerySlow: 0.5, // --duration-very-slow: 500ms

  // Scales
  scaleLarge: 0.96, // --scale-large
  scaleMedium: 0.97, // --scale-medium
  scaleSmall: 0.98, // --scale-small

  // Exact CSS-matched easing curves
  easeSmoothOut: cubicBezier(0.22, 1, 0.36, 1), // --ease-smooth-out
  easeOut: cubicBezier(0.23, 1, 0.32, 1), // --ease-out
} as const;

interface ResponsiveMotionProfile {
  name: 'large-desktop' | 'desktop-tablet' | 'mobile' | 'reduced';
  start: string;
  startRatio: number;
  endBack: string;
  endBackRatio: number;
  revealY: number;
  revealYCompact: number;
  revealYBack: number;
  revealYCompactBack: number;
  revealX: number;
  fromOpacity: number;
  fromScale: number;
  duration: number;
  durationTitle: number;
  durationCompact: number;
  durationReturn: number;
  stagger: number;
  staggerLarge: number;
  parallaxScrub: number | false;
  parallaxDistance: number;
  timelineScrub: number | false;
  allowHorizontal: boolean;
  reduced: boolean;
}

type RevealState = 'visible' | 'armed-below' | 'armed-above';

interface ManagedRevealEntry {
  elements: HTMLElement[];
  trigger: Element;
  downFromVars: gsap.TweenVars;
  upFromVars: gsap.TweenVars;
  toVars: gsap.TweenVars;
  returnToVars: gsap.TweenVars;
  clearProps: string;
  state: RevealState;
}

const MOBILE_SKILL_DESCRIPTIONS: Record<string, string> = {
  '.NET': '.NET: servicios empresariales y pagos en la nube',
  Angular: 'Angular: aplicaciones web interactivas y sistemas de diseño',
  'Spring Boot': 'Spring Boot: plataformas web, inventarios y lógica de negocio',
  Docker: 'Docker: entornos consistentes y despliegues ordenados',
  PostgreSQL: 'PostgreSQL: bases de datos confiables e historial íntegro',
  Astro: 'Astro: sitios web rápidos con diseño editorial a medida',
};

let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;
let motionMatchMedia: gsap.MatchMedia | null = null;
let cleanupListeners: Array<() => void> = [];
let activeTimers: number[] = [];
let activeTimelines: gsap.core.Timeline[] = [];
let managedReveals: ManagedRevealEntry[] = [];
let motionGeneration = 0;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function cappedStagger(
  count: number,
  step: number,
  maxTotal: number = MOTION.maxStaggerTotal
): number {
  if (count <= 1) return 0;
  return Math.min(step, maxTotal / (count - 1));
}

function buildMotionProfile(conditions: {
  isLargeDesktop?: boolean;
  isDesktopTablet?: boolean;
  isMobile?: boolean;
  isLgUp?: boolean;
  reduceMotion?: boolean;
}): ResponsiveMotionProfile {
  if (conditions.reduceMotion) {
    return {
      name: 'reduced',
      start: 'top 95%',
      startRatio: 0.95,
      endBack: 'bottom 5%',
      endBackRatio: 0.05,
      revealY: 0,
      revealYCompact: 0,
      revealYBack: 0,
      revealYCompactBack: 0,
      revealX: 0,
      fromOpacity: 1,
      fromScale: 1,
      duration: 0.14,
      durationTitle: 0.14,
      durationCompact: 0.14,
      durationReturn: 0.14,
      stagger: 0,
      staggerLarge: 0,
      parallaxScrub: false,
      parallaxDistance: 0,
      timelineScrub: false,
      allowHorizontal: false,
      reduced: true,
    };
  }

  if (conditions.isLargeDesktop) {
    return {
      name: 'large-desktop',
      start: 'top 84%',
      startRatio: 0.84,
      endBack: 'bottom 14%',
      endBackRatio: 0.14,
      revealY: 22,
      revealYCompact: 18,
      revealYBack: -16,
      revealYCompactBack: -14,
      revealX: 20,
      fromOpacity: 0.08,
      fromScale: MOTION.scaleMedium,
      duration: 0.5,
      durationTitle: 0.52,
      durationCompact: 0.44,
      durationReturn: 0.42,
      stagger: 0.045,
      staggerLarge: MOTION.staggerLarge,
      parallaxScrub: 0.45,
      parallaxDistance: 20,
      timelineScrub: 0.45,
      allowHorizontal: true,
      reduced: false,
    };
  }

  if (conditions.isDesktopTablet) {
    const hasLgParallax = Boolean(conditions.isLgUp);
    return {
      name: 'desktop-tablet',
      start: 'top 88%',
      startRatio: 0.88,
      endBack: 'bottom 12%',
      endBackRatio: 0.12,
      revealY: 16,
      revealYCompact: 12,
      revealYBack: -12,
      revealYCompactBack: -10,
      revealX: 14,
      fromOpacity: 0,
      fromScale: MOTION.scaleSmall,
      duration: 0.46,
      durationTitle: 0.48,
      durationCompact: 0.42,
      durationReturn: 0.38,
      stagger: MOTION.stagger,
      staggerLarge: 0.065,
      parallaxScrub: hasLgParallax ? 0.35 : false,
      parallaxDistance: hasLgParallax ? 12 : 0,
      timelineScrub: 0.3,
      allowHorizontal: true,
      reduced: false,
    };
  }

  // Mobile (<= 767px): short Y-only travel, agile durations, zero lateral x or scrub parallax
  return {
    name: 'mobile',
    start: 'top 90%',
    startRatio: 0.9,
    endBack: 'bottom 10%',
    endBackRatio: 0.1,
    revealY: 10,
    revealYCompact: 10,
    revealYBack: -8,
    revealYCompactBack: -8,
    revealX: 0,
    fromOpacity: 0,
    fromScale: MOTION.scaleSmall,
    duration: 0.42,
    durationTitle: 0.44,
    durationCompact: 0.38,
    durationReturn: 0.34,
    stagger: MOTION.stagger,
    staggerLarge: 0.05,
    parallaxScrub: false,
    parallaxDistance: 0,
    timelineScrub: 0.25,
    allowHorizontal: false,
    reduced: false,
  };
}

function getCurrentMotionProfile(): ResponsiveMotionProfile {
  return buildMotionProfile({
    isLargeDesktop: window.matchMedia('(min-width: 1440px)').matches,
    isDesktopTablet: window.matchMedia('(min-width: 768px) and (max-width: 1439.98px)').matches,
    isMobile: window.matchMedia('(max-width: 767.98px)').matches,
    isLgUp: window.matchMedia('(min-width: 1024px)').matches,
    reduceMotion: prefersReducedMotion(),
  });
}

/**
 * Reconciles all managed scroll reveals after anchor jumps or reaching scroll extremes:
 * - Elements completely outside the viewport stay cleanly re-armed for their next entrance.
 * - Elements currently inside the viewport are guaranteed to animate/settle at opacity: 1.
 */
function syncRevealsInViewport(forceAnimateVisible = false): void {
  const vh = window.innerHeight;
  const atTop = window.scrollY <= 12;
  const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 12;

  managedReveals.forEach((entry) => {
    const rect = entry.trigger.getBoundingClientRect();

    // Off-screen above: re-arm silently for downward-gliding upward-scroll return
    if (rect.bottom < -8) {
      if (entry.state !== 'armed-above') {
        entry.state = 'armed-above';
        gsap.killTweensOf(entry.elements);
        gsap.set(entry.elements, entry.upFromVars);
      }
      return;
    }

    // Off-screen below: re-arm silently for upward-gliding downward-scroll entrance
    if (rect.top > vh + 8) {
      if (entry.state !== 'armed-below') {
        entry.state = 'armed-below';
        gsap.killTweensOf(entry.elements);
        gsap.set(entry.elements, entry.downFromVars);
      }
      return;
    }

    // Currently visible inside the viewport: never leave stuck below opacity: 1
    if (entry.state !== 'visible' && (forceAnimateVisible || atTop || atBottom)) {
      const wasAbove = entry.state === 'armed-above';
      entry.state = 'visible';
      gsap.to(entry.elements, {
        ...(wasAbove ? entry.returnToVars : entry.toVars),
        clearProps: entry.clearProps,
        overwrite: 'auto',
      });
    }
  });
}

function destroyMotion(): void {
  motionGeneration += 1;

  activeTimers.forEach((id) => window.clearTimeout(id));
  activeTimers = [];

  activeTimelines.forEach((tl) => tl.kill());
  activeTimelines = [];

  cleanupListeners.forEach((fn) => fn());
  cleanupListeners = [];

  managedReveals = [];

  if (motionMatchMedia) {
    motionMatchMedia.revert();
    motionMatchMedia = null;
  }

  ScrollTrigger.getAll().forEach((trigger) => trigger.kill(true));
  gsap.killTweensOf('*');

  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }

  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

function initMobileMenu(): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-mobile-menu-toggle]');
  const panel = document.querySelector<HTMLElement>('[data-mobile-menu-panel]');
  if (!toggle || !panel) return;

  const iconOpen = toggle.querySelector<SVGElement>('[data-menu-icon-open]');
  const iconClose = toggle.querySelector<SVGElement>('[data-menu-icon-close]');
  const links = panel.querySelectorAll<HTMLAnchorElement>('[data-mobile-nav-link]');

  let isOpen = false;

  const setOpen = (next: boolean) => {
    isOpen = next;
    panel.dataset.open = String(next);
    toggle.setAttribute('aria-expanded', String(next));
    toggle.setAttribute('aria-label', next ? 'Cerrar navegación' : 'Abrir navegación');
    iconOpen?.classList.toggle('hidden', next);
    iconClose?.classList.toggle('hidden', !next);
  };

  const onToggleClick = () => setOpen(!isOpen);
  toggle.addEventListener('click', onToggleClick);
  cleanupListeners.push(() => toggle.removeEventListener('click', onToggleClick));

  links.forEach((link) => {
    const onLinkClick = () => setOpen(false);
    link.addEventListener('click', onLinkClick);
    cleanupListeners.push(() => link.removeEventListener('click', onLinkClick));
  });

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isOpen) {
      setOpen(false);
      toggle.focus();
    }
  };
  document.addEventListener('keydown', onKeyDown);
  cleanupListeners.push(() => document.removeEventListener('keydown', onKeyDown));

  const onClickOutside = (event: MouseEvent) => {
    const target = event.target as Node | null;
    if (isOpen && target && !panel.contains(target) && !toggle.contains(target)) {
      setOpen(false);
    }
  };
  document.addEventListener('click', onClickOutside);
  cleanupListeners.push(() => document.removeEventListener('click', onClickOutside));
}

function initCopyEmail(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-copy-email]');
  const statusEl = document.querySelector<HTMLElement>('[data-copy-status]');

  buttons.forEach((button) => {
    const copyIcon = button.querySelector<SVGElement>('[data-copy-icon]');
    const copiedIcon = button.querySelector<SVGElement>('[data-copied-icon]');
    const labelEl = button.querySelector<HTMLElement>('[data-copy-label]');
    const defaultLabel = labelEl?.textContent?.trim() || 'Copiar correo';
    let resetTimerId: number | null = null;

    button.dataset.copied = 'false';

    const onClick = async () => {
      const email = button.dataset.copyEmail;
      if (!email) return;

      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (copied) {
        if (resetTimerId !== null) {
          window.clearTimeout(resetTimerId);
        }

        button.dataset.copied = 'true';
        copyIcon?.classList.add('hidden');
        copiedIcon?.classList.remove('hidden');
        if (labelEl) labelEl.textContent = 'Copiado';
        if (statusEl) statusEl.textContent = 'Correo copiado al portapapeles.';

        resetTimerId = window.setTimeout(() => {
          button.dataset.copied = 'false';
          copyIcon?.classList.remove('hidden');
          copiedIcon?.classList.add('hidden');
          if (labelEl) labelEl.textContent = defaultLabel;
          if (statusEl) statusEl.textContent = '';
          resetTimerId = null;
        }, 2400);
        activeTimers.push(resetTimerId);
      } else {
        button.dataset.copied = 'false';
        if (statusEl) {
          statusEl.textContent = `Copia manualmente: ${email}`;
        }
      }
    };

    button.addEventListener('click', onClick);
    cleanupListeners.push(() => button.removeEventListener('click', onClick));
  });
}

function initMobileSkillStrip(): void {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-mobile-skill-btn]'));
  const labelEl = document.querySelector<HTMLElement>('[data-mobile-skill-label]');
  if (buttons.length === 0 || !labelEl) return;

  const selectButton = (selectedBtn: HTMLButtonElement) => {
    const skillName = selectedBtn.dataset.skillName?.trim() ?? '';

    buttons.forEach((btn) => {
      const isSelected = btn === selectedBtn;
      btn.dataset.active = String(isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    if (skillName) {
      const customDescription = selectedBtn.dataset.skillDescription?.trim();
      labelEl.textContent =
        customDescription || MOBILE_SKILL_DESCRIPTIONS[skillName] || skillName;
      labelEl.classList.remove('hidden');
    }
  };

  buttons.forEach((btn) => {
    const onActivate = () => selectButton(btn);
    btn.addEventListener('click', onActivate);
    btn.addEventListener('focus', onActivate);

    cleanupListeners.push(() => {
      btn.removeEventListener('click', onActivate);
      btn.removeEventListener('focus', onActivate);
    });
  });
}

function initWordmarkInteraction(reduced: boolean): void {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const stage = document.querySelector<HTMLElement>('[data-hero-stage]');
  if (!hero || !stage) return;

  const solidChars = Array.from(stage.querySelectorAll<HTMLElement>('[data-wordmark-solid]'));
  const letterBtns = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-wordmark-letter]'));
  const resetBtn =
    hero.querySelector<HTMLButtonElement>('[data-wordmark-reset]') ??
    document.querySelector<HTMLButtonElement>('[data-wordmark-reset]');
  if (solidChars.length === 0 || letterBtns.length === 0) return;

  const defaultTheme = {
    accent: '#4c7fcc',
    rimLeft: 'rgba(76, 127, 204, 0.24)',
    rimRight: 'rgba(194, 106, 156, 0.2)',
  };

  let lockedIdx: number | null = null;
  let isWireframe = false;

  const syncResetButton = () => {
    if (!resetBtn) return;
    const isVisible = lockedIdx !== null || isWireframe;
    resetBtn.classList.toggle('hidden', !isVisible);
    resetBtn.dataset.visible = String(isVisible);
    resetBtn.setAttribute('aria-hidden', String(!isVisible));
  };

  const applyThemeByIndex = (idx: number | null) => {
    const rootStyle = hero.style;

    solidChars.forEach((el, i) => {
      el.dataset.charActive = String(i === idx);
    });
    letterBtns.forEach((btn, i) => {
      btn.dataset.charActive = String(i === idx);
      btn.setAttribute('aria-pressed', String(i === lockedIdx));
    });

    if (idx === null) {
      rootStyle.setProperty('--hero-accent', defaultTheme.accent);
      rootStyle.setProperty('--hero-rim-left', defaultTheme.rimLeft);
      rootStyle.setProperty('--hero-rim-right', defaultTheme.rimRight);
      return;
    }

    const btn = letterBtns[idx];
    if (!btn) return;
    const accent = btn.dataset.themeAccent ?? defaultTheme.accent;
    const rimLeft = btn.dataset.themeRimLeft ?? defaultTheme.rimLeft;
    const rimRight = btn.dataset.themeRimRight ?? defaultTheme.rimRight;

    rootStyle.setProperty('--hero-accent', accent);
    rootStyle.setProperty('--hero-rim-left', rimLeft);
    rootStyle.setProperty('--hero-rim-right', rimRight);
  };

  syncResetButton();

  if (resetBtn) {
    const onReset = () => {
      lockedIdx = null;
      isWireframe = false;
      stage.dataset.wordmarkMode = 'studio';
      applyThemeByIndex(null);
      syncResetButton();

      if (!reduced) {
        gsap.to([...solidChars, ...letterBtns], {
          y: 0,
          duration: MOTION.durationFast,
          ease: MOTION.easeSmoothOut,
          overwrite: 'auto',
        });
      }
    };

    resetBtn.addEventListener('click', onReset);
    cleanupListeners.push(() => resetBtn.removeEventListener('click', onReset));
  }

  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  letterBtns.forEach((btn, idx) => {
    const solidEl = solidChars[idx];
    if (!solidEl) return;

    const onEnter = () => {
      applyThemeByIndex(idx);
      if (!reduced && supportsHover) {
        gsap.to([solidEl, btn], {
          y: -12,
          duration: MOTION.durationFast,
          ease: MOTION.easeSmoothOut,
          overwrite: 'auto',
        });
      }
    };

    const onLeave = () => {
      applyThemeByIndex(lockedIdx);
      if (!reduced && supportsHover) {
        gsap.to([solidEl, btn], {
          y: 0,
          duration: 0.44,
          ease: 'elastic.out(1, 0.55)',
          overwrite: 'auto',
        });
      }
    };

    const onClick = () => {
      if (lockedIdx === idx) {
        if (!isWireframe) {
          isWireframe = true;
        } else {
          isWireframe = false;
          lockedIdx = null;
        }
      } else {
        lockedIdx = idx;
      }

      stage.dataset.wordmarkMode = isWireframe ? 'wireframe' : 'studio';
      applyThemeByIndex(lockedIdx);
      syncResetButton();

      if (reduced) return;

      letterBtns.forEach((targetBtn, targetIdx) => {
        const targetSolid = solidChars[targetIdx];
        if (!targetSolid) return;
        const dist = Math.abs(targetIdx - idx);
        gsap.fromTo(
          [targetSolid, targetBtn],
          { y: 0 },
          {
            y: -16,
            duration: 0.16,
            delay: dist * 0.032,
            ease: MOTION.easeOut,
            yoyo: true,
            repeat: 1,
            overwrite: 'auto',
          }
        );
      });
    };

    btn.addEventListener('pointerenter', onEnter);
    btn.addEventListener('pointerleave', onLeave);
    btn.addEventListener('focus', onEnter);
    btn.addEventListener('blur', onLeave);
    btn.addEventListener('click', onClick);

    cleanupListeners.push(() => {
      btn.removeEventListener('pointerenter', onEnter);
      btn.removeEventListener('pointerleave', onLeave);
      btn.removeEventListener('focus', onEnter);
      btn.removeEventListener('blur', onLeave);
      btn.removeEventListener('click', onClick);
    });
  });
}

function initAnchorLinks(reduced: boolean): void {
  const anchors = document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]');
  anchors.forEach((anchor) => {
    const handler = (event: MouseEvent) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;

      event.preventDefault();

      const onArrival = () => {
        syncRevealsInViewport(true);
      };

      const scrollMarginTop = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;

      if (lenisInstance && !reduced) {
        lenisInstance.scrollTo(target, {
          offset: -scrollMarginTop,
          duration: 0.9,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          onComplete: onArrival,
        });
      } else {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
        requestAnimationFrame(onArrival);
      }
    };

    anchor.addEventListener('click', handler);
    cleanupListeners.push(() => anchor.removeEventListener('click', handler));
  });
}

function initNavSpy(): void {
  const nav = document.querySelector<HTMLElement>('[data-nav-spy]');
  const indicator = document.querySelector<HTMLElement>('[data-nav-indicator]');
  const contactBtn = document.querySelector<HTMLAnchorElement>('[data-contact-nav]');
  const mobileLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-mobile-nav-link][data-nav-link]')
  );
  if (!nav || !indicator) return;

  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  if (links.length === 0 && mobileLinks.length === 0) return;

  // Span full nav width statically so indicator animates clip-path + opacity only (zero width/layout animation)
  gsap.set(indicator, {
    left: 0,
    right: 0,
    width: 'auto',
    x: 0,
    opacity: 0,
  });

  let activeId: string | null = null;
  let indicatorVisible = false;
  const reduced = prefersReducedMotion();

  const setContactActive = (active: boolean) => {
    if (contactBtn) {
      contactBtn.dataset.active = String(active);
    }
  };

  const syncMobileLinks = (id: string | null) => {
    mobileLinks.forEach((link) => {
      const isMatch = id !== null && link.dataset.navLink === id;
      link.dataset.active = String(isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const moveIndicatorTo = (targetLink: HTMLAnchorElement | null, instant = false) => {
    links.forEach((link) => {
      link.dataset.active = String(link === targetLink);
    });

    if (!targetLink) {
      indicatorVisible = false;
      gsap.to(indicator, {
        opacity: 0,
        duration: instant || reduced ? 0 : MOTION.durationQuick,
        ease: MOTION.easeOut,
        overwrite: true,
      });
      return;
    }

    const navRect = nav.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    if (navRect.width === 0 || linkRect.width === 0) return;

    const leftInset = Math.max(0, linkRect.left - navRect.left);
    const rightInset = Math.max(0, navRect.width - (leftInset + linkRect.width));
    const clipPath = `inset(0px ${rightInset.toFixed(1)}px 0px ${leftInset.toFixed(1)}px round 9999px)`;

    if (instant || reduced) {
      indicatorVisible = true;
      gsap.set(indicator, { clipPath, opacity: 1 });
      return;
    }

    if (!indicatorVisible) {
      indicatorVisible = true;
      gsap.set(indicator, { clipPath });
      gsap.to(indicator, {
        opacity: 1,
        duration: MOTION.durationQuick,
        ease: MOTION.easeOut,
        overwrite: true,
      });
      return;
    }

    gsap.to(indicator, {
      clipPath,
      opacity: 1,
      duration: MOTION.durationFast,
      ease: MOTION.easeSmoothOut,
      overwrite: true,
    });
  };

  const setActiveById = (id: string | null, instant = false) => {
    if (id === activeId && !instant) return;
    activeId = id;
    setContactActive(id === 'contacto');
    syncMobileLinks(id);
    const match = id && id !== 'contacto' ? links.find((l) => l.dataset.navLink === id) ?? null : null;
    moveIndicatorTo(match, instant);
  };

  links.forEach((link) => {
    const id = link.dataset.navLink;
    if (!id) return;
    const section = document.getElementById(id);
    if (!section) {
      if (id === 'proyectos' && window.location.pathname.startsWith('/proyectos/')) {
        setActiveById('proyectos', true);
      }
      return;
    }

    ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveById(id),
      onEnterBack: () => setActiveById(id),
    });

    if (id === links[0]?.dataset.navLink) {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 45%',
        onLeaveBack: () => setActiveById(null),
      });
    }

    const onClick = () => setActiveById(id);
    link.addEventListener('click', onClick);
    cleanupListeners.push(() => link.removeEventListener('click', onClick));
  });

  mobileLinks.forEach((link) => {
    const id = link.dataset.navLink;
    if (!id) return;
    const onClick = () => setActiveById(id);
    link.addEventListener('click', onClick);
    cleanupListeners.push(() => link.removeEventListener('click', onClick));
  });

  const contactSection = document.getElementById('contacto');
  if (contactSection) {
    ScrollTrigger.create({
      trigger: contactSection,
      start: 'top 55%',
      end: 'bottom bottom',
      onEnter: () => setActiveById('contacto'),
      onEnterBack: () => setActiveById('contacto'),
    });
  }

  const onResize = () => {
    if (activeId && activeId !== 'contacto') {
      const match = links.find((l) => l.dataset.navLink === activeId) ?? null;
      moveIndicatorTo(match, true);
    }
  };
  window.addEventListener('resize', onResize);
  cleanupListeners.push(() => window.removeEventListener('resize', onResize));
}

function initArchitectureInteractions(): void {
  const section = document.querySelector<HTMLElement>('[data-arch-section]');
  if (!section) return;

  const planes = Array.from(section.querySelectorAll<HTMLElement>('[data-strata-plane]'));
  const rows = Array.from(section.querySelectorAll<HTMLElement>('[data-arch-row]'));
  if (planes.length === 0 || rows.length === 0) return;

  let activeIdx = 0;

  const setActive = (nextIdx: number) => {
    if (nextIdx === activeIdx && planes[nextIdx]?.dataset.active === 'true') return;
    activeIdx = nextIdx;

    planes.forEach((plane, idx) => {
      plane.dataset.active = String(idx === nextIdx);
    });
    rows.forEach((row, idx) => {
      row.dataset.active = String(idx === nextIdx);
    });
  };

  rows.forEach((row, idx) => {
    const onActivate = () => setActive(idx);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setActive(idx);
      }
    };

    row.addEventListener('pointerenter', onActivate);
    row.addEventListener('click', onActivate);
    row.addEventListener('focus', onActivate);
    row.addEventListener('keydown', onKeyDown);

    cleanupListeners.push(() => {
      row.removeEventListener('pointerenter', onActivate);
      row.removeEventListener('click', onActivate);
      row.removeEventListener('focus', onActivate);
      row.removeEventListener('keydown', onKeyDown);
    });
  });
}

function initMedallion3D(heroSection: HTMLElement, reduced: boolean): void {
  if (reduced) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const cards = Array.from(heroSection.querySelectorAll<HTMLElement>('[data-tilt-card]'));
  if (cards.length === 0) return;

  cards.forEach((card) => {
    const isLeft = card.dataset.side === 'left';
    const restX = 4;
    const restY = isLeft ? 10 : -10;
    const sheen = card.querySelector<HTMLElement>('[data-tilt-sheen]');
    const icon = card.querySelector<HTMLElement>('[data-tilt-icon]');

    const rotXTo = gsap.quickTo(card, 'rotateX', { duration: 0.22, ease: MOTION.easeSmoothOut });
    const rotYTo = gsap.quickTo(card, 'rotateY', { duration: 0.22, ease: MOTION.easeSmoothOut });
    const sheenXTo = sheen ? gsap.quickTo(sheen, 'x', { duration: 0.2, ease: MOTION.easeSmoothOut }) : null;
    const sheenYTo = sheen ? gsap.quickTo(sheen, 'y', { duration: 0.2, ease: MOTION.easeSmoothOut }) : null;

    const onPointerEnter = () => {
      if (sheen) {
        gsap.to(sheen, { opacity: 0.95, duration: 0.2, ease: MOTION.easeOut, overwrite: 'auto' });
      }
      if (icon) {
        gsap.to(icon, { z: 20, scale: 1.05, duration: 0.24, ease: MOTION.easeSmoothOut, overwrite: 'auto' });
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      const clampedX = Math.max(-1, Math.min(1, nx));
      const clampedY = Math.max(-1, Math.min(1, ny));

      rotXTo(-clampedY * 13);
      rotYTo(clampedX * 13);
      sheenXTo?.(clampedX * 18);
      sheenYTo?.(clampedY * 18);
    };

    const onPointerLeave = () => {
      gsap.to(card, {
        rotateX: restX,
        rotateY: restY,
        scale: 1,
        z: 0,
        duration: 0.56,
        ease: 'elastic.out(1, 0.58)',
        overwrite: 'auto',
      });
      if (sheen) {
        gsap.to(sheen, { opacity: 0, x: 0, y: 0, duration: 0.26, ease: MOTION.easeOut, overwrite: 'auto' });
      }
      if (icon) {
        gsap.to(icon, { z: 14, scale: 1, duration: 0.34, ease: MOTION.easeSmoothOut, overwrite: 'auto' });
      }
    };

    const onPointerDown = () => {
      gsap.to(card, { scale: 0.95, z: -4, duration: 0.12, ease: MOTION.easeOut, overwrite: 'auto' });
    };

    const onPointerUp = () => {
      gsap.to(card, { scale: 1, z: 0, duration: 0.22, ease: MOTION.easeSmoothOut, overwrite: 'auto' });
    };

    const onFocus = () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.25, ease: MOTION.easeSmoothOut, overwrite: 'auto' });
      if (sheen) gsap.to(sheen, { opacity: 0.75, duration: 0.2, overwrite: 'auto' });
    };

    card.addEventListener('pointerenter', onPointerEnter);
    card.addEventListener('pointermove', onPointerMove);
    card.addEventListener('pointerleave', onPointerLeave);
    card.addEventListener('pointerdown', onPointerDown);
    card.addEventListener('pointerup', onPointerUp);
    card.addEventListener('focus', onFocus);
    card.addEventListener('blur', onPointerLeave);

    cleanupListeners.push(() => {
      card.removeEventListener('pointerenter', onPointerEnter);
      card.removeEventListener('pointermove', onPointerMove);
      card.removeEventListener('pointerleave', onPointerLeave);
      card.removeEventListener('pointerdown', onPointerDown);
      card.removeEventListener('pointerup', onPointerUp);
      card.removeEventListener('focus', onFocus);
      card.removeEventListener('blur', onPointerLeave);
    });
  });
}

function initHeroEntrance(heroSection: HTMLElement, profile: ResponsiveMotionProfile): void {
  const masthead = heroSection.querySelectorAll<HTMLElement>('[data-hero-masthead]');
  const portraitImg = heroSection.querySelector<HTMLElement>('[data-hero-portrait] img');
  const solidChars = Array.from(heroSection.querySelectorAll<HTMLElement>('[data-wordmark-solid]'));
  const letterBtns = Array.from(heroSection.querySelectorAll<HTMLElement>('[data-wordmark-letter]'));
  const medallions = heroSection.querySelectorAll<HTMLElement>('[data-hero-medallion]');
  const tiltCards = Array.from(heroSection.querySelectorAll<HTMLElement>('[data-tilt-card]'));
  const hudItems = heroSection.querySelectorAll<HTMLElement>('[data-hero-hud]');

  if (profile.reduced) {
    // Reduced motion: brief opacity-only fade (<= 150ms), zero transforms or loops
    const gentleTargets = [
      ...Array.from(masthead),
      ...Array.from(medallions),
      ...Array.from(hudItems),
    ];
    if (gentleTargets.length > 0) {
      gsap.fromTo(
        gentleTargets,
        { opacity: 0.82 },
        {
          opacity: 1,
          duration: 0.14,
          ease: MOTION.easeOut,
          clearProps: 'opacity',
        }
      );
    }
    return;
  }

  const isMobile = profile.name === 'mobile';

  // Sequenced 4-beat editorial Hero choreography (~0.82s desktop / ~0.68s mobile, LCP-safe)
  const tl = gsap.timeline({ defaults: { ease: MOTION.easeOut } });
  activeTimelines.push(tl);

  // Beat 1 (0ms): Clean upward silhouette rise
  if (portraitImg) {
    tl.fromTo(
      portraitImg,
      {
        yPercent: isMobile ? 7 : 10,
        scale: MOTION.scaleSmall,
        opacity: 0.15,
        transformOrigin: 'bottom center',
      },
      {
        yPercent: 0,
        scale: 1,
        opacity: 1,
        duration: isMobile ? 0.64 : 0.82,
        clearProps: 'transform,opacity',
      },
      0
    );
  }

  // Beat 2 (+60ms): Per-letter upward curtain reveal on IJosueeh synced tightly with portrait rise
  if (solidChars.length > 0 && solidChars.length === letterBtns.length) {
    const letterStep = cappedStagger(solidChars.length, 0.028, 0.22);
    solidChars.forEach((solidEl, idx) => {
      const btnEl = letterBtns[idx];
      if (!btnEl) return;
      const offset = 0.06 + idx * letterStep;
      tl.fromTo(
        [solidEl, btnEl],
        {
          clipPath: 'inset(0 0 100% 0)',
          yPercent: isMobile ? 16 : 22,
          opacity: 0.08,
        },
        {
          clipPath: 'inset(0 0 0% 0)',
          yPercent: 0,
          opacity: 1,
          duration: isMobile ? 0.48 : 0.6,
          clearProps: 'clipPath,opacity,transform',
        },
        offset
      );
    });
  }

  // Beat 3 (+190ms): 3D obsidian medallions settle cleanly into studio stance (desktop md+)
  if (!isMobile && medallions.length > 0) {
    tl.fromTo(
      medallions,
      { opacity: 0, scale: 0.94 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.5,
        ease: 'back.out(1.2)',
        stagger: { amount: 0.18, from: 'center' },
        clearProps: 'opacity,scale',
      },
      0.19
    );
  }

  if (!isMobile && tiltCards.length > 0) {
    tiltCards.forEach((card, idx) => {
      const isLeft = card.dataset.side === 'left';
      const restY = isLeft ? 10 : -10;
      const distFromMid = Math.abs(idx - (tiltCards.length - 1) / 2);
      tl.fromTo(
        card,
        {
          rotateX: 18,
          rotateY: isLeft ? 26 : -26,
          z: -16,
        },
        {
          rotateX: 4,
          rotateY: restY,
          z: 0,
          duration: 0.58,
          ease: 'back.out(1.2)',
        },
        0.19 + distFromMid * 0.045
      );
    });
  }

  // Beat 4 (+260ms): Masthead + bottom HUD (pitch, CTAs, mobile skill strip)
  const textBeat = [...Array.from(masthead), ...Array.from(hudItems)];
  if (textBeat.length > 0) {
    tl.fromTo(
      textBeat,
      { opacity: 0, y: profile.revealYCompact },
      {
        opacity: 1,
        y: 0,
        duration: profile.duration,
        ease: MOTION.easeSmoothOut,
        stagger: cappedStagger(textBeat.length, profile.stagger),
        clearProps: 'transform,opacity',
      },
      isMobile ? 0.2 : 0.26
    );
  }

  // Ambient float on desktop 3D medallions and calm vertical wave on mobile strip
  tl.add(() => {
    if (!isMobile) {
      const floatItems = heroSection.querySelectorAll<HTMLElement>('[data-float]');
      floatItems.forEach((el, idx) => {
        const yRange = 9 + (idx % 3) * 2.5;
        const xRange = idx % 2 === 0 ? 4 : -4;
        const rotate = idx % 2 === 0 ? 2.6 : -2.6;
        const duration = 2.7 + (idx % 3) * 0.55;

        gsap.to(el, {
          y: -yRange,
          x: xRange,
          rotation: rotate,
          duration,
          delay: idx * 0.16,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    } else {
      const mobileFloatItems = heroSection.querySelectorAll<HTMLElement>('[data-mobile-float]');
      mobileFloatItems.forEach((el, idx) => {
        gsap.to(el, {
          y: -4,
          duration: 2.2 + (idx % 2) * 0.3,
          delay: idx * 0.14,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }
  }, isMobile ? 0.54 : 0.62);

  initMedallion3D(heroSection, false);
}

function computeReachableStart(trigger: Element, profile: ResponsiveMotionProfile): string {
  const rect = trigger.getBoundingClientRect();
  const docHeight = document.documentElement.scrollHeight;
  const triggerTopDoc = rect.top + window.scrollY;
  const distanceToBottom = docHeight - triggerTopDoc;
  const minRequired = window.innerHeight * (1 - profile.startRatio) + 24;
  if (distanceToBottom < minRequired) {
    return 'top 98%';
  }
  return profile.start;
}

function computeReachableEndBack(trigger: Element, profile: ResponsiveMotionProfile): string {
  const rect = trigger.getBoundingClientRect();
  const triggerBottomDoc = rect.bottom + window.scrollY;
  const minRequired = window.innerHeight * profile.endBackRatio + 24;
  if (triggerBottomDoc < minRequired) {
    return 'bottom top';
  }
  return profile.endBack;
}

/**
 * Mirrors vertical y travel for upward scroll re-entry (spatial consistency:
 * scrolling down enters from below, scrolling up enters gently from above).
 */
function deriveUpwardFromVars(
  downFromVars: gsap.TweenVars,
  profile: ResponsiveMotionProfile
): gsap.TweenVars {
  const up: gsap.TweenVars = { ...downFromVars };
  if (typeof downFromVars.y === 'number' && downFromVars.y !== 0) {
    const isCompact = Math.abs(downFromVars.y) <= profile.revealYCompact;
    up.y = isCompact ? profile.revealYCompactBack : profile.revealYBack;
  }
  return up;
}

/**
 * Bidirectional hysteresis scroll reveal:
 * - Outer trigger (strictly off-screen: ±8px outside viewport) silently re-arms elements
 *   so content NEVER fades out while the user is reading it.
 * - Inner trigger (`start` down / `endBack` up) plays directional entrances on both scroll down & up,
 *   with snappier return timing and zero flash/stuck opacity.
 */
function safeScrollReveal(
  targets: gsap.TweenTarget,
  trigger: Element | null | undefined,
  fromVars: gsap.TweenVars,
  toVars: gsap.TweenVars,
  profile: ResponsiveMotionProfile,
  customStart?: string
): void {
  if (!trigger) return;

  const elements = gsap.utils.toArray<HTMLElement>(targets);
  if (elements.length === 0) return;

  const clearPropsValue =
    typeof toVars.clearProps === 'string' ? toVars.clearProps : 'transform,opacity,clipPath';

  // Reduced motion: immediate final state, zero transforms or re-hiding
  if (profile.reduced) {
    gsap.set(elements, { clearProps: clearPropsValue });
    return;
  }

  const downFromVars: gsap.TweenVars = { ...fromVars };
  const upFromVars: gsap.TweenVars = deriveUpwardFromVars(downFromVars, profile);
  const returnToVars: gsap.TweenVars = {
    ...toVars,
    duration: Math.min(
      typeof toVars.duration === 'number' ? toVars.duration : profile.durationReturn,
      profile.durationReturn
    ),
    delay: 0,
  };

  const initialRect = trigger.getBoundingClientRect();
  const vh = window.innerHeight;
  let initialState: RevealState = 'visible';

  if (initialRect.bottom < -8) {
    // Loaded below this element (e.g. anchor jump / scroll restore): arm off-screen above
    initialState = 'armed-above';
    gsap.set(elements, upFromVars);
  } else if (initialRect.top > vh * profile.startRatio) {
    // Strictly below active reveal band: arm for downward entrance
    initialState = 'armed-below';
    gsap.set(elements, downFromVars);
  } else {
    // Already visible in active band on load: guarantee 100% visibility immediately
    initialState = 'visible';
    gsap.set(elements, { clearProps: clearPropsValue });
  }

  const entry: ManagedRevealEntry = {
    elements,
    trigger,
    downFromVars,
    upFromVars,
    toVars,
    returnToVars,
    clearProps: clearPropsValue,
    state: initialState,
  };
  managedReveals.push(entry);

  const start = customStart ?? computeReachableStart(trigger, profile);
  const end = computeReachableEndBack(trigger, profile);

  // Inner trigger: plays directional entrance scrolling down (onEnter) and scrolling up (onEnterBack)
  ScrollTrigger.create({
    trigger,
    start,
    end,
    onEnter: () => {
      if (entry.state === 'visible') return;
      if (trigger.getBoundingClientRect().bottom < -8) return;
      entry.state = 'visible';
      gsap.to(elements, {
        ...toVars,
        clearProps: clearPropsValue,
        overwrite: 'auto',
      });
    },
    onEnterBack: () => {
      if (entry.state === 'visible') return;
      if (trigger.getBoundingClientRect().top > window.innerHeight + 8) return;
      entry.state = 'visible';
      gsap.to(elements, {
        ...returnToVars,
        clearProps: clearPropsValue,
        overwrite: 'auto',
      });
    },
  });

  // Outer off-screen trigger: silently re-arms only once element is 100% outside viewport
  ScrollTrigger.create({
    trigger,
    start: 'top bottom+=8',
    end: 'bottom top-=8',
    onLeave: () => {
      if (entry.state === 'armed-above') return;
      entry.state = 'armed-above';
      gsap.killTweensOf(elements);
      gsap.set(elements, upFromVars);
    },
    onLeaveBack: () => {
      if (entry.state === 'armed-below') return;
      entry.state = 'armed-below';
      gsap.killTweensOf(elements);
      gsap.set(elements, downFromVars);
    },
  });
}

function safeBatchReveal(
  targets: NodeListOf<HTMLElement> | HTMLElement[],
  fromVars: gsap.TweenVars,
  toVars: gsap.TweenVars,
  profile: ResponsiveMotionProfile,
  staggerStep: number
): void {
  const elements = Array.from(targets);
  if (elements.length === 0) return;

  const clearPropsValue =
    typeof toVars.clearProps === 'string' ? toVars.clearProps : 'transform,opacity,clipPath';

  if (profile.reduced) {
    gsap.set(elements, { clearProps: clearPropsValue });
    return;
  }

  const downFromVars: gsap.TweenVars = { ...fromVars };
  const upFromVars: gsap.TweenVars = deriveUpwardFromVars(downFromVars, profile);
  const returnToVars: gsap.TweenVars = {
    ...toVars,
    duration: Math.min(
      typeof toVars.duration === 'number' ? toVars.duration : profile.durationReturn,
      profile.durationReturn
    ),
    delay: 0,
  };

  const vh = window.innerHeight;
  const thresholdY = vh * profile.startRatio;
  const entryMap = new Map<HTMLElement, ManagedRevealEntry>();

  const armedAbove: HTMLElement[] = [];
  const armedBelow: HTMLElement[] = [];
  const initiallyVisible: HTMLElement[] = [];

  elements.forEach((el) => {
    const rect = el.getBoundingClientRect();
    let state: RevealState = 'visible';

    if (rect.bottom < -8) {
      state = 'armed-above';
      armedAbove.push(el);
    } else if (rect.top > thresholdY) {
      state = 'armed-below';
      armedBelow.push(el);
    } else {
      state = 'visible';
      initiallyVisible.push(el);
    }

    const entry: ManagedRevealEntry = {
      elements: [el],
      trigger: el,
      downFromVars,
      upFromVars,
      toVars,
      returnToVars,
      clearProps: clearPropsValue,
      state,
    };
    entryMap.set(el, entry);
    managedReveals.push(entry);
  });

  if (initiallyVisible.length > 0) {
    gsap.set(initiallyVisible, { clearProps: clearPropsValue });
  }
  if (armedBelow.length > 0) {
    gsap.set(armedBelow, downFromVars);
  }
  if (armedAbove.length > 0) {
    gsap.set(armedAbove, upFromVars);
  }

  // Inner batch: staggered directional reveal going down AND reversed bottom-first cascade going up
  ScrollTrigger.batch(elements, {
    start: profile.start,
    end: profile.endBack,
    onEnter: (batch) => {
      const entering: HTMLElement[] = [];
      (batch as HTMLElement[]).forEach((el) => {
        const entry = entryMap.get(el);
        if (!entry || entry.state === 'visible') return;
        if (el.getBoundingClientRect().bottom < -8) return;
        entry.state = 'visible';
        entering.push(el);
      });

      if (entering.length > 0) {
        gsap.to(entering, {
          ...toVars,
          stagger: cappedStagger(entering.length, staggerStep),
          clearProps: clearPropsValue,
          overwrite: 'auto',
        });
      }
    },
    onEnterBack: (batch) => {
      const returning: HTMLElement[] = [];
      (batch as HTMLElement[]).forEach((el) => {
        const entry = entryMap.get(el);
        if (!entry || entry.state === 'visible') return;
        if (el.getBoundingClientRect().top > window.innerHeight + 8) return;
        entry.state = 'visible';
        returning.push(el);
      });

      if (returning.length > 0) {
        // Spatial consistency: when scrolling up, lower elements enter the viewport first
        returning.reverse();
        gsap.to(returning, {
          ...returnToVars,
          stagger: cappedStagger(
            returning.length,
            Math.min(staggerStep, 0.045),
            MOTION.maxStaggerReturn
          ),
          clearProps: clearPropsValue,
          overwrite: 'auto',
        });
      }
    },
  });

  // Outer off-screen batch: silently re-arms only once elements are completely out of view
  ScrollTrigger.batch(elements, {
    start: 'top bottom+=8',
    end: 'bottom top-=8',
    onLeave: (batch) => {
      const toArm: HTMLElement[] = [];
      (batch as HTMLElement[]).forEach((el) => {
        const entry = entryMap.get(el);
        if (!entry || entry.state === 'armed-above') return;
        entry.state = 'armed-above';
        toArm.push(el);
      });
      if (toArm.length > 0) {
        gsap.killTweensOf(toArm);
        gsap.set(toArm, upFromVars);
      }
    },
    onLeaveBack: (batch) => {
      const toArm: HTMLElement[] = [];
      (batch as HTMLElement[]).forEach((el) => {
        const entry = entryMap.get(el);
        if (!entry || entry.state === 'armed-below') return;
        entry.state = 'armed-below';
        toArm.push(el);
      });
      if (toArm.length > 0) {
        gsap.killTweensOf(toArm);
        gsap.set(toArm, downFromVars);
      }
    },
  });
}

function initDeclarativeReveals(profile: ResponsiveMotionProfile): void {
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    const kind = el.dataset.reveal ?? 'slide-up';
    const delayMs = Number(el.dataset.revealDelay ?? '0');
    const delay = Number.isFinite(delayMs) ? Math.max(0, delayMs) / 1000 : 0;

    let fromVars: gsap.TweenVars = { y: profile.revealYCompact, opacity: profile.fromOpacity };
    let toVars: gsap.TweenVars = {
      y: 0,
      opacity: 1,
      duration: profile.durationCompact,
      delay,
      ease: MOTION.easeSmoothOut,
    };

    if (kind === 'curtain') {
      fromVars = { y: profile.revealY, opacity: profile.fromOpacity };
      toVars = {
        ...toVars,
        duration: profile.durationTitle,
        ease: MOTION.easeOut,
      };
    } else if (kind === 'focus') {
      fromVars = { y: profile.revealYCompact, opacity: profile.fromOpacity };
      toVars = {
        ...toVars,
        duration: profile.durationCompact,
      };
    } else if (kind === 'scale') {
      fromVars = { scale: profile.fromScale, y: profile.revealYCompact, opacity: profile.fromOpacity };
      toVars = {
        ...toVars,
        scale: 1,
        duration: profile.duration,
      };
    }

    safeScrollReveal(el, el, fromVars, toVars, profile);
  });
}

function initResponsiveScrollMotion(): void {
  const mm = gsap.matchMedia();
  motionMatchMedia = mm;

  mm.add(
    {
      isLargeDesktop: '(min-width: 1440px)',
      isDesktopTablet: '(min-width: 768px) and (max-width: 1439.98px)',
      isMobile: '(max-width: 767.98px)',
      isLgUp: '(min-width: 1024px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      managedReveals = [];
      const profile = buildMotionProfile(context.conditions ?? {});

      // Reduced motion: zero scroll transforms, zero scrub, zero parallax — immediate final state
      if (profile.reduced) {
        document.querySelectorAll<HTMLElement>('[data-timeline-line]').forEach((line) => {
          gsap.set(line, { scaleY: 1, transformOrigin: 'top center' });
        });
        return () => {
          managedReveals = [];
        };
      }

      // 0. Global top reading progress hairline (scaleX only)
      const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]');
      if (progressBar) {
        gsap.to(progressBar, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.15,
          },
        });
      }

      // 0b. Hero scroll-linked editorial parallax (desktop/laptop only; zero scrub on mobile)
      const heroSection = document.querySelector<HTMLElement>('[data-hero]');
      if (heroSection && profile.parallaxScrub !== false) {
        const parallaxItems = heroSection.querySelectorAll<HTMLElement>('[data-parallax]');
        parallaxItems.forEach((el) => {
          const speed = parseFloat(el.dataset.parallax ?? '40');
          gsap.to(el, {
            y: -speed,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: profile.parallaxScrub,
            },
          });
        });

        const portraitWrap = heroSection.querySelector<HTMLElement>('[data-hero-portrait]');
        if (portraitWrap) {
          gsap.to(portraitWrap, {
            yPercent: 4.5,
            ease: 'none',
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: 'bottom top',
              scrub: profile.parallaxScrub,
            },
          });
        }
      }

      // 1. Declarative [data-reveal] primitives
      initDeclarativeReveals(profile);

      // 2. Editorial section headlines
      document.querySelectorAll<HTMLElement>('[data-section-curtain]').forEach((el) => {
        safeScrollReveal(
          el,
          el,
          { y: profile.revealY, opacity: profile.fromOpacity },
          { y: 0, opacity: 1, duration: profile.durationTitle, ease: MOTION.easeOut },
          profile
        );
      });

      // 3. Principios: bidirectional staggered batch (desktop 3-col wave / mobile per-item)
      const manifestoSection = document.querySelector<HTMLElement>('[data-manifesto]');
      if (manifestoSection) {
        const cols = manifestoSection.querySelectorAll<HTMLElement>('[data-manifesto-col]');
        if (cols.length > 0) {
          safeBatchReveal(
            cols,
            { y: profile.revealY, opacity: profile.fromOpacity },
            {
              y: 0,
              opacity: 1,
              duration: profile.duration,
              ease: MOTION.easeSmoothOut,
            },
            profile,
            profile.staggerLarge
          );
        }
      }

      // 4. Proyectos: opposing editorial settle (desktop) / independent Y-only (mobile) + plate parallax
      document.querySelectorAll<HTMLElement>('[data-project-spread]').forEach((spread) => {
        const plate = spread.querySelector<HTMLElement>('[data-project-plate]');
        const story = spread.querySelector<HTMLElement>('[data-project-story]');
        const isRight = spread.dataset.spreadDir === 'right';
        const usePlateParallax = profile.parallaxScrub !== false && profile.parallaxDistance > 0;

        if (plate) {
          safeScrollReveal(
            plate,
            plate,
            usePlateParallax
              ? { scale: profile.fromScale, opacity: profile.fromOpacity }
              : { scale: profile.fromScale, y: profile.revealY, opacity: profile.fromOpacity },
            usePlateParallax
              ? {
                  scale: 1,
                  opacity: 1,
                  duration: profile.duration,
                  ease: MOTION.easeSmoothOut,
                  clearProps: 'opacity',
                }
              : {
                  scale: 1,
                  y: 0,
                  opacity: 1,
                  duration: profile.duration,
                  ease: MOTION.easeSmoothOut,
                },
            profile
          );

          if (usePlateParallax) {
            gsap.fromTo(
              plate,
              { y: profile.parallaxDistance },
              {
                y: -profile.parallaxDistance,
                ease: 'none',
                scrollTrigger: {
                  trigger: spread,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: profile.parallaxScrub,
                },
              }
            );
          }
        }

        if (story) {
          safeScrollReveal(
            story,
            story,
            profile.allowHorizontal
              ? { x: isRight ? -profile.revealX : profile.revealX, opacity: profile.fromOpacity }
              : { y: profile.revealY, opacity: profile.fromOpacity },
            {
              x: 0,
              y: 0,
              opacity: 1,
              duration: profile.duration,
              delay: profile.allowHorizontal ? MOTION.stagger : 0,
              ease: MOTION.easeSmoothOut,
            },
            profile
          );
        }
      });

      // 5. Proceso / Arquitectura: strata planes (transform-only) + batched rows + scroll-linked active state
      const archSection = document.querySelector<HTMLElement>('[data-arch-section]');
      if (archSection) {
        const planes = Array.from(archSection.querySelectorAll<HTMLElement>('[data-strata-plane]'));
        const rows = Array.from(archSection.querySelectorAll<HTMLElement>('[data-arch-row]'));

        if (planes.length > 0 && profile.allowHorizontal) {
          safeScrollReveal(
            planes,
            planes[0],
            { x: -Math.round(profile.revealX * 0.7), scale: MOTION.scaleSmall },
            {
              x: 0,
              scale: 1,
              duration: profile.durationCompact,
              stagger: cappedStagger(planes.length, profile.stagger),
              ease: MOTION.easeSmoothOut,
              clearProps: 'transform',
            },
            profile
          );
        }

        if (rows.length > 0) {
          safeBatchReveal(
            rows,
            { y: profile.revealYCompact, opacity: profile.fromOpacity },
            {
              y: 0,
              opacity: 1,
              duration: profile.durationCompact,
              ease: MOTION.easeSmoothOut,
            },
            profile,
            profile.stagger
          );

          const syncActiveRow = (nextIdx: number) => {
            planes.forEach((plane, idx) => {
              plane.dataset.active = String(idx === nextIdx);
            });
            rows.forEach((row, idx) => {
              row.dataset.active = String(idx === nextIdx);
            });
          };

          rows.forEach((row, idx) => {
            ScrollTrigger.create({
              trigger: row,
              start: 'top 56%',
              end: 'bottom 44%',
              onEnter: () => syncActiveRow(idx),
              onEnterBack: () => syncActiveRow(idx),
            });
          });
        }
      }

      // 6. Trayectoria: progressive vertical rim rail + batched milestones + batched grouped credentials
      const timelineWrap = document.querySelector<HTMLElement>('[data-timeline]');
      const timelineLine = document.querySelector<HTMLElement>('[data-timeline-line]');
      if (timelineWrap && timelineLine && profile.timelineScrub !== false) {
        gsap.fromTo(
          timelineLine,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: 'top center',
            scrollTrigger: {
              trigger: timelineWrap,
              start: 'top 72%',
              end: 'bottom 78%',
              scrub: profile.timelineScrub,
            },
          }
        );
      }

      const timelineItems = document.querySelectorAll<HTMLElement>('[data-timeline-item]');
      if (timelineItems.length > 0) {
        safeBatchReveal(
          timelineItems,
          profile.allowHorizontal
            ? { x: profile.revealX, opacity: profile.fromOpacity }
            : { y: profile.revealYCompact, opacity: profile.fromOpacity },
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: profile.durationCompact,
            ease: MOTION.easeSmoothOut,
          },
          profile,
          profile.staggerLarge
        );
      }

      const credentialItems = document.querySelectorAll<HTMLElement>('[data-credential-item]');
      if (credentialItems.length > 0) {
        safeBatchReveal(
          credentialItems,
          { y: profile.revealYCompact, opacity: profile.fromOpacity },
          {
            y: 0,
            opacity: 1,
            duration: profile.durationCompact,
            ease: MOTION.easeSmoothOut,
          },
          profile,
          profile.stagger
        );
      }

      // 7. Herramientas: batched scale + lift columns (total stagger <= 300ms)
      const stackCols = document.querySelectorAll<HTMLElement>('[data-stack-col]');
      if (stackCols.length > 0) {
        safeBatchReveal(
          stackCols,
          { scale: profile.fromScale, y: profile.revealY, opacity: profile.fromOpacity },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: profile.duration,
            ease: MOTION.easeSmoothOut,
          },
          profile,
          profile.staggerLarge
        );
      }

      // 8. Contacto: triggered from #contacto container so it always completes on tall monitors
      const contactSection = document.getElementById('contacto');
      const contactItems = document.querySelectorAll<HTMLElement>('[data-contact-reveal]');
      if (contactItems.length > 0) {
        safeScrollReveal(
          contactItems,
          contactSection ?? contactItems[0],
          { y: profile.revealYCompact, opacity: profile.fromOpacity },
          {
            y: 0,
            opacity: 1,
            duration: profile.durationCompact,
            stagger: cappedStagger(contactItems.length, 0.05),
            ease: MOTION.easeSmoothOut,
          },
          profile
        );
      }

      // 9. Case study (/proyectos/[slug]): above-the-fold immediate stagger, below-the-fold bidirectional batch
      const caseEnterItems = Array.from(document.querySelectorAll<HTMLElement>('[data-case-enter]'));
      if (caseEnterItems.length > 0) {
        const thresholdY = window.innerHeight * profile.startRatio;
        const aboveFold: HTMLElement[] = [];
        const belowFold: HTMLElement[] = [];

        caseEnterItems.forEach((el) => {
          if (el.getBoundingClientRect().top <= thresholdY) {
            aboveFold.push(el);
          } else {
            belowFold.push(el);
          }
        });

        if (aboveFold.length > 0) {
          gsap.fromTo(
            aboveFold,
            { y: profile.revealYCompact, opacity: profile.fromOpacity },
            {
              y: 0,
              opacity: 1,
              duration: profile.durationCompact,
              stagger: cappedStagger(aboveFold.length, profile.stagger),
              ease: MOTION.easeSmoothOut,
              clearProps: 'transform,opacity',
            }
          );
        }

        if (belowFold.length > 0) {
          safeBatchReveal(
            belowFold,
            { y: profile.revealYCompact, opacity: profile.fromOpacity },
            {
              y: 0,
              opacity: 1,
              duration: profile.durationCompact,
              ease: MOTION.easeSmoothOut,
            },
            profile,
            profile.stagger
          );
        }
      }

      // Scroll-extremes guarantee: never leave any visible element below opacity: 1 at top or bottom
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'bottom bottom+=16',
        onEnter: () => syncRevealsInViewport(true),
      });

      return () => {
        managedReveals = [];
      };
    }
  );
}

function initMotion(): void {
  destroyMotion();

  const currentGen = motionGeneration;
  const profile = getCurrentMotionProfile();
  const reduced = profile.reduced;

  initMobileMenu();
  initCopyEmail();
  initMobileSkillStrip();
  initAnchorLinks(reduced);
  initWordmarkInteraction(reduced);
  initArchitectureInteractions();
  initNavSpy();

  const heroSection = document.querySelector<HTMLElement>('[data-hero]');
  const preloaderState = document.documentElement.dataset.preloaderState;
  const preloaderRunning =
    preloaderState === 'running' &&
    !document.documentElement.classList.contains('intro-seen');

  if (reduced) {
    let reducedHeroStarted = false;
    const startReducedHero = () => {
      if (reducedHeroStarted || currentGen !== motionGeneration) return;
      reducedHeroStarted = true;
      if (heroSection) {
        initHeroEntrance(heroSection, profile);
      }
    };

    if (preloaderRunning) {
      const onPreloaderExit = () => {
        window.removeEventListener('ijosueeh:preloader-exit', onPreloaderExit);
        window.removeEventListener('ijosueeh:preloader-done', onPreloaderExit);
        startReducedHero();
      };
      window.addEventListener('ijosueeh:preloader-exit', onPreloaderExit, { once: true });
      window.addEventListener('ijosueeh:preloader-done', onPreloaderExit, { once: true });
      cleanupListeners.push(() => {
        window.removeEventListener('ijosueeh:preloader-exit', onPreloaderExit);
        window.removeEventListener('ijosueeh:preloader-done', onPreloaderExit);
      });
    } else {
      startReducedHero();
    }

    initResponsiveScrollMotion();
    return;
  }

  // 1. Lenis Smooth Scroll synced cleanly with gsap.ticker & ScrollTrigger
  const lenis = new Lenis({
    duration: 1.0,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.35,
  });

  lenisInstance = lenis;
  lenis.on('scroll', () => {
    ScrollTrigger.update();
    if (
      window.scrollY <= 12 ||
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 12
    ) {
      syncRevealsInViewport(true);
    }
  });

  const onTick = (time: number) => {
    lenis.raf(time * 1000);
  };
  tickerCallback = onTick;
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  // 2. Hero 4-beat entrance + desktop social rail synced with Preloader state machine
  const socialRail = document.querySelector<HTMLElement>('[data-social-rail]');
  let heroStarted = false;

  const startHeroAndRail = () => {
    if (heroStarted || currentGen !== motionGeneration) return;
    heroStarted = true;

    const liveProfile = getCurrentMotionProfile();
    if (heroSection) {
      initHeroEntrance(heroSection, liveProfile);
    }

    if (socialRail && window.matchMedia('(min-width: 1024px)').matches) {
      const railTween = gsap.fromTo(
        socialRail,
        { opacity: 0, x: 8 },
        {
          opacity: 1,
          x: 0,
          duration: MOTION.durationSlow,
          delay: heroSection ? 0.3 : 0.08,
          ease: MOTION.easeSmoothOut,
          clearProps: 'transform,opacity',
        }
      );
      cleanupListeners.push(() => railTween.kill());
    }
  };

  const refreshScrollSystems = () => {
    if (currentGen !== motionGeneration) return;
    lenisInstance?.resize();
    ScrollTrigger.refresh();
  };

  if (preloaderRunning) {
    lenis.stop();

    const onPreloaderExit = () => {
      if (currentGen !== motionGeneration) return;
      lenis.start();
      startHeroAndRail();
      requestAnimationFrame(refreshScrollSystems);
    };

    const onPreloaderDone = () => {
      if (currentGen !== motionGeneration) return;
      lenis.start();
      startHeroAndRail();
      requestAnimationFrame(refreshScrollSystems);
    };

    window.addEventListener('ijosueeh:preloader-exit', onPreloaderExit, { once: true });
    window.addEventListener('ijosueeh:preloader-done', onPreloaderDone, { once: true });
    cleanupListeners.push(() => {
      window.removeEventListener('ijosueeh:preloader-exit', onPreloaderExit);
      window.removeEventListener('ijosueeh:preloader-done', onPreloaderDone);
    });
  } else {
    startHeroAndRail();
    if (preloaderState === 'exiting') {
      const onPreloaderDone = () => {
        requestAnimationFrame(refreshScrollSystems);
      };
      window.addEventListener('ijosueeh:preloader-done', onPreloaderDone, { once: true });
      cleanupListeners.push(() => {
        window.removeEventListener('ijosueeh:preloader-done', onPreloaderDone);
      });
    }
  }

  // 3. Responsive scroll motion profiles via gsap.matchMedia()
  initResponsiveScrollMotion();

  // 4. Sync ScrollTrigger & Lenis after first frame and after web fonts finish loading
  requestAnimationFrame(refreshScrollSystems);
  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      requestAnimationFrame(refreshScrollSystems);
    });
  }
}

const win = window as Window & { __ijosueehMotionBound?: boolean };
if (!win.__ijosueehMotionBound) {
  win.__ijosueehMotionBound = true;
  document.addEventListener('astro:page-load', initMotion);
  document.addEventListener('astro:before-swap', destroyMotion);
}

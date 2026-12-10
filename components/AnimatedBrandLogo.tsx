'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './AnimatedBrandLogo.module.css';

const LETTERS = 'LABEL4STREET'.split('');
const KEEP = new Set([0, 5, 6]); // L, 4, S stay visible in compact monogram state

// Exact artboard bounds from supplied code (1600x900 stage)
const BX = 178.6;
const BY = 341.3;
const BW = 1238;
const BH = 211.5;
const COMPACT_ARTBOARD_W = 375;
const SHIFT_ARTBOARD_X = 613.5 - 178.6;

const DURATION = 680; // Crisp hover transition (ms)
const EASE = 'cubic-bezier(0.77, 0, 0.18, 1)';
const TAG_EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

export function AnimatedBrandLogo({ animated = true }: { animated?: boolean } = {}) {
  const pathname = usePathname();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const shiftRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const tagRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<HTMLDivElement | null>(null);
  const brrRef = useRef<HTMLDivElement | null>(null);

  const animsRef = useRef<Animation[]>([]);
  const reducedMotionRef = useRef(false);
  const isExpandedRef = useRef(false);
  const readyRef = useRef(false);
  const replayTimerRef = useRef<number | null>(null);

  const [expanded, setExpanded] = useState(!animated);
  const [widths, setWidths] = useState<{ compact: number; open: number }>({
    compact: 85,
    open: animated ? 281 : 248,
  });

  const buildAnimations = useCallback(() => {
    const shiftEl = shiftRef.current;
    const stageEl = stageRef.current;
    const wordEl = wordRef.current;
    const tagEl = tagRef.current;
    const tlEl = tlRef.current;
    const brrEl = brrRef.current;
    if (!shiftEl || !stageEl || !wordEl || !tagEl || !tlEl || !brrEl) return;

    animsRef.current.forEach((a) => a.cancel());
    animsRef.current = [];

    // 48px logo height in navbar (>=640px), 42px in static footer so it fits 4-col grid cleanly
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const LH = !animated ? 42 : isMobile ? 36 : 48;
    const boxH = !animated ? 56 : 80;
    const K = LH / BH;

    stageEl.style.transform = `translate(${-BX * K}px, ${(boxH - LH) / 2 - BY * K}px) scale(${K})`;

    const compactW = Math.round(COMPACT_ARTBOARD_W * K) + 4;
    const openW = Math.round(BW * K) + 4;
    setWidths({ compact: compactW, open: openW });

    if (!animated) {
      isExpandedRef.current = true;
      setExpanded(true);
      shiftEl.style.transform = 'translateX(0px)';
      tlEl.style.transform = 'translate(0px, 0px)';
      brrEl.style.transform = 'translate(0px, 0px)';
      tagEl.style.opacity = '1';
      tagEl.style.transform = 'translateY(0px)';
      tagEl.style.letterSpacing = '0.3em';
      Array.from(wordEl.children).forEach((el) => {
        const span = el as HTMLElement;
        span.style.opacity = '1';
        span.style.transform = 'translate(0px, 0px) scale(1)';
      });
      return;
    }

    const spans = Array.from(wordEl.children) as HTMLElement[];
    if (spans.length !== LETTERS.length) return;

    const k = 154 / 138;
    const fx = spans.map((s) => s.offsetLeft + wordEl.offsetLeft);
    const w = spans.map((s) => s.offsetWidth);

    const monoW = (w[0] + w[5] + w[6]) * k;
    let x = 800 - monoW / 2;
    const sx: Record<number, number> = {};
    [0, 5, 6].forEach((i) => {
      sx[i] = x;
      x += w[i] * k;
    });

    const gapL = sx[5];
    const gapR = sx[6] + w[6] * k;
    const created: Animation[] = [];

    // 1. Individual letter animations (exact artboard coordinates)
    spans.forEach((span, i) => {
      const start = KEEP.has(i)
        ? sx[i]
        : i < 5
          ? gapL - w[i] * k * 0.6
          : gapR - w[i] * k;
      const from = `translate(${start - fx[i]}px, 0.5px) scale(${k})`;
      const to = 'translate(0px, 0px) scale(1)';
      const lag = KEEP.has(i) ? 0 : i < 5 ? i * 0.05 : (i - 6) * 0.05;
      const op0 = KEEP.has(i) ? 1 : 0;

      const keyframes: Keyframe[] = KEEP.has(i)
        ? [
            { offset: 0, transform: from, opacity: 1, easing: EASE },
            { offset: 1, transform: to, opacity: 1 },
          ]
        : [
            { offset: 0, transform: from, opacity: 0, easing: EASE },
            { offset: Math.min(0.25 + lag, 0.65), opacity: op0 },
            { offset: 1, transform: to, opacity: 1 },
          ];

      const anim = span.animate(keyframes, { duration: DURATION, fill: 'both' });
      anim.pause();
      anim.currentTime = isExpandedRef.current ? DURATION : 0;
      created.push(anim);
    });

    // 2. Corner brackets
    const makeBracket = (el: HTMLElement, dx: number, dy: number) => {
      const anim = el.animate(
        [
          { offset: 0, transform: `translate(${dx}px, ${dy}px)`, easing: EASE },
          { offset: 1, transform: 'translate(0px, 0px)' },
        ],
        { duration: DURATION, fill: 'both' }
      );
      anim.pause();
      anim.currentTime = isExpandedRef.current ? DURATION : 0;
      created.push(anim);
    };

    makeBracket(tlEl, 613.5 - 178.6, 345 - 341.3);
    makeBracket(brrEl, 988.1 - 1416.6, 570.3 - 552.8);

    // 3. Stage shift so left bracket stays pinned to the navbar left padding edge in both states
    const sh = SHIFT_ARTBOARD_X * K;
    const shiftAnim = shiftEl.animate(
      [
        { offset: 0, transform: `translateX(${-sh}px)`, easing: EASE },
        { offset: 1, transform: 'translateX(0px)' },
      ],
      { duration: DURATION, fill: 'both' }
    );
    shiftAnim.pause();
    shiftAnim.currentTime = isExpandedRef.current ? DURATION : 0;
    created.push(shiftAnim);

    // 4. Tagline reveal
    const tagAnim = tagEl.animate(
      [
        { offset: 0, opacity: 0, transform: 'translateY(14px)', letterSpacing: '0.55em' },
        {
          offset: 0.45,
          opacity: 0,
          transform: 'translateY(14px)',
          letterSpacing: '0.55em',
          easing: TAG_EASE,
        },
        { offset: 1, opacity: 1, transform: 'translateY(0px)', letterSpacing: '0.3em' },
      ],
      { duration: DURATION, fill: 'both' }
    );
    tagAnim.pause();
    tagAnim.currentTime = isExpandedRef.current ? DURATION : 0;
    created.push(tagAnim);

    animsRef.current = created;
  }, []);

  const playOpenAnimation = useCallback(() => {
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }

    const anims = animsRef.current;
    if (anims.length === 0) return;

    if (reducedMotionRef.current) {
      isExpandedRef.current = true;
      setExpanded(true);
      anims.forEach((a) => {
        a.pause();
        a.currentTime = DURATION;
      });
      return;
    }

    // Reset to compact L4S state, then animate open and stay open
    isExpandedRef.current = false;
    setExpanded(false);
    anims.forEach((a) => {
      a.pause();
      a.currentTime = 0;
    });

    replayTimerRef.current = window.setTimeout(() => {
      replayTimerRef.current = null;
      isExpandedRef.current = true;
      setExpanded(true);
      animsRef.current.forEach((a) => {
        a.playbackRate = 1;
        a.play();
      });
    }, 40);
  }, []);

  useEffect(() => {
    if (!animated) {
      buildAnimations();
      const onResize = () => buildAnimations();
      window.addEventListener('resize', onResize);
      return () => {
        window.removeEventListener('resize', onResize);
      };
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onMotionChange);

    let cancelled = false;
    const init = () => {
      if (cancelled) return;
      buildAnimations();
      readyRef.current = true;
      playOpenAnimation();
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(init);
    } else {
      init();
    }

    const onResize = () => buildAnimations();
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      readyRef.current = false;
      if (replayTimerRef.current !== null) {
        window.clearTimeout(replayTimerRef.current);
        replayTimerRef.current = null;
      }
      mq.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', onResize);
      animsRef.current.forEach((a) => a.cancel());
      animsRef.current = [];
    };
  }, [animated, buildAnimations, playOpenAnimation]);

  // Replay opening animation whenever the user navigates to a different page
  useEffect(() => {
    if (!animated || !readyRef.current) return;
    playOpenAnimation();
  }, [animated, pathname, playOpenAnimation]);

  return (
    <Link
      href="/"
      aria-label="Label4Street Home"
      className={styles.logoLink}
    >
      <div
        ref={boxRef}
        className={styles.logoBox}
        style={{
          width: expanded ? `${widths.open}px` : `${widths.compact}px`,
          height: animated ? '80px' : '56px',
          transition: animated ? undefined : 'none',
        }}
      >
        <div ref={shiftRef} className={styles.shift}>
          <div ref={stageRef} className={styles.stage}>
            <div ref={tlRef} className={`${styles.br} ${styles.tl}`} aria-hidden="true">
              <i className={styles.tlH} />
              <i className={styles.tlV} />
            </div>
            <div ref={brrRef} className={`${styles.br} ${styles.brr}`} aria-hidden="true">
              <i className={styles.brrH} />
              <i className={styles.brrV} />
            </div>
            <div ref={wordRef} className={styles.word} aria-hidden="true">
              {LETTERS.map((char, idx) => (
                <span
                  key={`${char}-${idx}`}
                  className={`${styles.letter} ${
                    !KEEP.has(idx) ? styles.letterHidden : ''
                  } ${idx === 5 ? styles.accentFour : ''}`}
                >
                  {char}
                </span>
              ))}
            </div>
            <div ref={tagRef} className={styles.tag} aria-hidden="true">
              STREETWEAR. BRANDED. BETTER PRICED.
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

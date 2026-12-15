import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Spring } from '../utils/spring';
import { computePricingEstimate, formatCountValue, type ServiceModuleKey } from '../utils/pricing';
import { splitText } from '../utils/splitText';
import { createSkyController, createSkyUniforms, type SkyController } from '../utils/skyShader';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __booted?: boolean;
    __ga?: {
      coins: () => number;
      drop: (x: number, y: number, n?: number) => void;
    };
  }
}

interface CountElement extends HTMLElement {
  _done?: number;
}

interface StageLayout {
  apple: [number, number];
  appleR: number;
  tip: [number, number];
  tipL: [number, number];
  handW: number;
}

interface CoinParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  r: number;
  life: number;
  rot: number;
}

interface GlintParticle {
  x: number;
  y: number;
  t: number;
  big: boolean;
}

interface PollenMote {
  x: number;
  y: number;
  s: number;
  sp: number;
  ph: number;
  w: number;
}

export function useGildboughMotion() {
  useEffect(() => {
    window.__booted = true;
    const root = document.documentElement;
    const REDUCED = root.classList.contains('reduced');
    const FAST_START = root.classList.contains('fast-start');
    const FINE = window.matchMedia('(pointer: fine)').matches;
    const EXPO = 'expo.out';

    const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document): T | null =>
      el.querySelector<T>(s);
    const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document): T[] =>
      Array.from(el.querySelectorAll<T>(s));

    const cleanups: Array<() => void> = [];
    const on = <K extends keyof WindowEventMap>(
      target: EventTarget | null,
      event: string,
      handler: EventListenerOrEventListenerObject,
      options?: AddEventListenerOptions | boolean,
    ) => {
      if (!target) return;
      target.addEventListener(event, handler, options);
      cleanups.push(() => target.removeEventListener(event, handler, options));
    };

    const riseFrom = { y: '.42em', opacity: 0, filter: 'blur(12px)' };
    const riseTo = { y: 0, opacity: 1, filter: 'blur(0px)', ease: EXPO };

    // ═════════ SKY (Three.js plate shader) ═════════
    const skyCanvas = $<HTMLCanvasElement>('#sky');
    const skyU = createSkyUniforms();
    let skyCtrl: SkyController | null = null;
    let skyOK = false;

    const initSky = (img: HTMLImageElement) => {
      if (!skyCanvas) return;
      skyCtrl = createSkyController(skyCanvas, img, skyU);
      if (skyCtrl) {
        skyOK = true;
      } else {
        skyOK = false;
        root.classList.add('no-gl');
      }
    };

    // ═════════ HERO STAGE ═════════
    const hero = $('#hero');
    const stage = $('#stage');
    const fxCanvas = $<HTMLCanvasElement>('#fx');
    const ctx = fxCanvas?.getContext('2d') ?? null;

    if (!hero || !stage || !fxCanvas || !ctx) {
      root.classList.remove('is-loading');
      return;
    }

    let BW = 1440;
    let BH = 900;
    let S = 1;
    let PHONE = false;
    const L: StageLayout = {
      apple: [1000, 430],
      appleR: 118,
      tip: [1249, 535],
      tipL: [1064, 690],
      handW: 266,
    };

    const fx = { dpr: Math.min(window.devicePixelRatio || 1, 2), w: 0, h: 0, W: 0, H: 0 };

    const layout = () => {
      PHONE = window.innerWidth <= 640;
      BW = PHONE ? 390 : 1440;
      BH = PHONE ? 844 : 900;
      const W = hero.clientWidth;
      const H = hero.clientHeight;
      S = Math.max(W / BW, H / BH);
      stage.style.transform = `translate(-50%,-50%) scale(${S})`;
      if (PHONE) {
        Object.assign(L, { apple: [250, 250], appleR: 70, tip: [349, 565], tipL: [254, 647], handW: 136 });
      } else {
        Object.assign(L, { apple: [1000, 430], appleR: 118, tip: [1249, 535], tipL: [1064, 690], handW: 266 });
      }
      fx.w = fxCanvas.width = Math.round(W * fx.dpr);
      fx.h = fxCanvas.height = Math.round(H * fx.dpr);
      fx.W = W;
      fx.H = H;
      skyCtrl?.resize();
    };

    const toBoard = (x: number, y: number): [number, number] => {
      const r = hero.getBoundingClientRect();
      return [(x - r.left - r.width / 2) / S + BW / 2, (y - r.top - r.height / 2) / S + BH / 2];
    };
    const toScreen = (bx: number, by: number): [number, number] => [
      (bx - BW / 2) * S + fx.W / 2,
      (by - BH / 2) * S + fx.H / 2,
    ];

    // ═════════ FX canvas: coins, glints, pollen ═════════
    const coinImg = new Image();
    coinImg.src = '/assets/coin.webp';
    const coins: CoinParticle[] = [];
    const glints: GlintParticle[] = [];
    const motes: PollenMote[] = [];
    let seed = 20261006;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 46; i++) {
      motes.push({
        x: rnd(),
        y: rnd(),
        s: 0.5 + rnd() * 1.1,
        sp: 0.006 + rnd() * 0.018,
        ph: rnd() * 6.28,
        w: 0.2 + rnd() * 0.6,
      });
    }

    let gilded = 0;
    const gEl = $('#gcount');
    const appleSp = new Spring(0, 38, 2.6);

    const dropCoin = (sx: number, sy: number, burst = 1) => {
      for (let i = 0; i < burst; i++) {
        coins.push({
          x: sx,
          y: sy,
          vx: (rnd() - 0.5) * (burst > 1 ? 260 : 90),
          vy: -120 - rnd() * (burst > 1 ? 260 : 120),
          a: rnd() * 6.28,
          va: 7 + rnd() * 7,
          r: (PHONE ? 15 : 22) * (S * 0.9 + 0.1) * (0.85 + rnd() * 0.35),
          life: 0,
          rot: (rnd() - 0.5) * 0.6,
        });
      }
      glints.push({ x: sx, y: sy, t: 0, big: burst > 1 });
      gilded += burst;
      if (gEl) {
        gEl.textContent = String(gilded).padStart(3, '0');
        gsap.fromTo(
          gEl,
          { y: -6, filter: 'blur(4px)', opacity: 0.3 },
          { y: 0, filter: 'blur(0px)', opacity: 1, duration: 0.6, ease: EXPO },
        );
      }
      appleSp.v += (sx < toScreen(...L.apple)[0] ? -1 : 1) * (burst > 1 ? 70 : 26);
    };

    const star = (x: number, y: number, size: number, alpha: number, rot = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.55);
      g.addColorStop(0, 'rgba(255,250,235,1)');
      g.addColorStop(0.25, 'rgba(255,217,163,.55)');
      g.addColorStop(1, 'rgba(255,179,92,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.55, 0, 6.283);
      ctx.fill();
      for (let k = 0; k < 2; k++) {
        ctx.rotate((Math.PI / 2) * k);
        const lg = ctx.createLinearGradient(-size, 0, size, 0);
        lg.addColorStop(0, 'rgba(255,217,163,0)');
        lg.addColorStop(0.5, 'rgba(255,250,235,.95)');
        lg.addColorStop(1, 'rgba(255,217,163,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.ellipse(0, 0, size, size * 0.035 + 0.6, 0, 0, 6.283);
        ctx.fill();
      }
      ctx.restore();
    };

    let heroVis = 1;

    const drawFx = (dt: number, t: number) => {
      ctx.setTransform(fx.dpr, 0, 0, fx.dpr, 0, 0);
      ctx.clearRect(0, 0, fx.W, fx.H);
      ctx.globalCompositeOperation = 'lighter';
      const [ax, ay] = toScreen(...L.apple);

      for (const m of motes) {
        if (!REDUCED) {
          m.y -= m.sp * dt * 0.25;
          if (m.y < -0.05) {
            m.y = 1.05;
            m.x = rnd();
          }
        }
        const x = (m.x + Math.sin(t * m.w + m.ph) * 0.012) * fx.W;
        const y = m.y * fx.H;
        const near = Math.exp(-(((x - ax) ** 2 + (y - ay) ** 2) / (fx.W * fx.W * 0.06)));
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.1 + m.ph * 3));
        ctx.globalAlpha = (0.22 + near * 0.45) * tw * heroVis;
        const rr = m.s * 2.6 * (1 + near * 0.6);
        const gg = ctx.createRadialGradient(x, y, 0, x, y, rr);
        gg.addColorStop(0, 'rgba(255,236,200,.95)');
        gg.addColorStop(0.3, 'rgba(255,200,130,.35)');
        gg.addColorStop(1, 'rgba(255,179,92,0)');
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, 6.283);
        ctx.fill();
      }

      for (let i = glints.length - 1; i >= 0; i--) {
        const g = glints[i];
        g.t += dt;
        const k = g.t / (g.big ? 1.1 : 0.8);
        if (k >= 1) {
          glints.splice(i, 1);
          continue;
        }
        const e = 1 - Math.pow(1 - k, 3);
        star(g.x, g.y, (g.big ? 150 : 90) * (0.3 + e), (1 - k) ** 1.5, e * 0.6);
        ctx.globalAlpha = (1 - k) * 0.55;
        ctx.strokeStyle = '#ffd9a3';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(g.x, g.y, 10 + e * (g.big ? 110 : 60), 0, 6.283);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.life += dt;
        c.vy += 1500 * dt;
        c.vx *= Math.exp(-dt * 0.6);
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.a += c.va * dt;
        if (c.y - c.r > fx.H + 40) {
          coins.splice(i, 1);
          continue;
        }
        const fl = Math.cos(c.a);
        const sx = Math.max(0.08, Math.abs(fl));
        const ar = coinImg.naturalHeight / coinImg.naturalWidth || 1.1;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(sx, 1);
        ctx.globalAlpha = Math.min(1, c.life * 8);
        ctx.filter = fl < 0 ? 'brightness(.72) saturate(1.1)' : 'none';
        if (coinImg.complete && coinImg.naturalWidth > 0) {
          ctx.drawImage(coinImg, -c.r, -c.r * ar, c.r * 2, c.r * 2 * ar);
        }
        ctx.restore();
        ctx.filter = 'none';
        if (Math.abs(fl) > 0.985) {
          ctx.globalCompositeOperation = 'lighter';
          star(c.x - c.r * 0.3, c.y - c.r * 0.35, c.r * 2.2, 0.9);
          ctx.globalCompositeOperation = 'source-over';
        }
      }
      ctx.globalAlpha = 1;
    };

    // ═════════ hero interaction: hand reaches, apple sways with memory ═════════
    const branchEl = $('#branch');
    const appleEl = $('#apple');
    const appleHitEl = $('#applehit');
    const handEl = $('#hand');

    const handX = new Spring(0, 46, 13);
    const handY = new Spring(0, 46, 13);
    const handR = new Spring(0, 60, 14);
    const lightX = new Spring(0.72, 30, 11);
    const lightY = new Spring(0.3, 30, 11);
    const lightA = new Spring(0.22, 18, 9);
    const parX = new Spring(0, 40, 14);
    const parY = new Spring(0, 40, 14);

    let ptr: [number, number] | null = null;
    let lastPtr: [number, number] | null = null;
    let pace = 0;
    const handIn = { y: 0 };
    const branchIn = { y: 0, r: 0 };
    let heroScroll = 0;

    on(
      hero,
      'pointermove',
      ((e: PointerEvent) => {
        const p: [number, number] = [e.clientX, e.clientY];
        if (!ptr) {
          const r = hero.getBoundingClientRect();
          lightX.x = lightX.t = (p[0] - r.left) / r.width;
          lightY.x = lightY.t = 1 - (p[1] - r.top) / r.height;
        }
        if (lastPtr) {
          pace = Math.min(1, pace + Math.hypot(p[0] - lastPtr[0], p[1] - lastPtr[1]) / 160);
        }
        lastPtr = ptr = p;
      }) as EventListener,
      { passive: true },
    );

    on(hero, 'pointerleave', () => {
      ptr = null;
      lastPtr = null;
    });

    on(hero, 'click', ((e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button:not(#applehit)')) return;
      const [ax, ay] = toScreen(...L.apple);
      // Keyboard activation on #applehit has clientX/Y === 0 and detail === 0
      if (target?.closest('#applehit') && e.detail === 0) {
        dropCoin(ax, ay + L.appleR * S * 0.6, 5);
        handR.v += -40;
        return;
      }
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const onApple = Boolean(target?.closest('#applehit')) || Math.hypot(x - ax, y - ay) < L.appleR * S * 1.05;
      dropCoin(onApple ? ax : x, onApple ? ay + L.appleR * S * 0.6 : y, onApple ? 5 : 1);
      if (!FINE) ptr = [e.clientX, e.clientY];
      handR.v += onApple ? -40 : -12;
    }) as EventListener);

    const heroTick = (dt: number, t: number) => {
      let tx = 0;
      let ty = 0;
      let reach = 0;
      const idle = Math.sin(t * 0.9) * 0.5 + 0.5;
      if (ptr) {
        const [bx, by] = toBoard(...ptr);
        tx = (PHONE ? 26 : 48) * Math.tanh((bx - L.tip[0]) / (PHONE ? 140 : 360));
        ty = (PHONE ? 26 : 55) * Math.tanh((by - L.tip[1]) / (PHONE ? 160 : 300));
        const d = Math.hypot(bx - L.apple[0], by - L.apple[1]);
        reach = Math.max(0, Math.min(1, 1 - (d - L.appleR * 0.6) / (L.appleR * 3.2)));
        const r = hero.getBoundingClientRect();
        lightX.t = (ptr[0] - r.left) / r.width;
        lightY.t = 1 - (ptr[1] - r.top) / r.height;
        parX.t = ((ptr[0] - r.left) / r.width - 0.5) * 2;
        parY.t = ((ptr[1] - r.top) / r.height - 0.5) * 2;
      } else {
        lightX.t = 0.72 + Math.sin(t * 0.13) * 0.05;
        lightY.t = 0.32 + Math.cos(t * 0.11) * 0.04;
        parX.t = parY.t = 0;
        reach = REDUCED ? 0 : 0.25 * idle;
      }
      const toA = [L.apple[0] - L.tip[0], L.apple[1] - L.tip[1]];
      handX.t = tx * (1 - reach * 0.6) + toA[0] * 0.14 * reach;
      handY.t = ty * (1 - reach) + (toA[1] + L.appleR * 1.25) * 0.35 * reach - (PHONE ? 10 : 18) * reach;
      handR.t = -3.5 * reach + tx * 0.02;
      appleSp.t = 4.5 * reach + (ptr ? parX.x * 0.8 : 0);
      if (pace > 0.02 && ptr) {
        const [bx, by] = toBoard(...ptr);
        const d = Math.hypot(bx - L.apple[0], by - L.apple[1]);
        if (d < L.appleR * 1.6) appleSp.v += (bx < L.apple[0] ? 1 : -1) * pace * 9;
      }
      pace *= Math.exp(-dt / 0.35);
      lightA.t = 0.2 + (ptr ? 0.32 + pace * 0.6 : 0);
      [appleSp, handX, handY, handR, lightX, lightY, lightA, parX, parY].forEach((s) => s.step(dt));

      const sway = REDUCED ? 0 : Math.sin(t * 0.5) * 0.35 + Math.sin(t * 0.83 + 1) * 0.18;
      const bob = REDUCED ? 0 : Math.sin(t * 1.3) * 4;
      if (branchEl) {
        branchEl.style.transform = `translate(${parX.x * -6}px,${branchIn.y + heroScroll * -0.32 * BH}px) rotate(${sway + branchIn.r + appleSp.x * 0.04}deg)`;
      }
      if (appleEl) {
        appleEl.style.transform = `translate(${parX.x * -6}px,${branchIn.y + heroScroll * -0.32 * BH}px) rotate(${sway * 0.6 + branchIn.r}deg) rotate(${appleSp.x + (REDUCED ? 0 : Math.sin(t * 0.7) * 1.1)}deg)`;
      }
      if (handEl) {
        handEl.style.transform = `translate(${handX.x + parX.x * 8}px,${handY.x + bob + handIn.y + heroScroll * 0.28 * BH}px) rotate(${handR.x}deg)`;
      }
      if (appleHitEl && appleEl) {
        appleHitEl.style.transform = appleEl.style.transform;
      }

      skyU.uLight.value.set(lightX.x, lightY.x);
      skyU.uLightAmt.value = lightA.x;
      skyU.uPar.value.set(parX.x, parY.x);
      skyU.uTime.value = t;
      skyU.uScroll.value = heroScroll;
    };

    // ═════════ counters ═════════
    const fmtCount = (el: HTMLElement, v: number) =>
      formatCountValue(v, {
        prefix: el.dataset.prefix,
        suffix: el.dataset.suffix,
        decimals: Number(el.dataset.dec || 0),
        pad: Number(el.dataset.pad || 0) || undefined,
      });

    const countUp = (el: CountElement) => {
      if (el._done || REDUCED) return;
      el._done = 1;
      const o = { v: 0 };
      gsap.to(o, {
        v: Number(el.dataset.count || 0),
        duration: 1.9,
        ease: 'expo.out',
        onUpdate: () => {
          el.textContent = fmtCount(el, o.v);
        },
      });
    };

    // ═════════ entrance timeline ═════════
    const h1Chars = splitText($('#h1 .l1')).concat(splitText($('#h1 .l2')));
    const flp = $<SVGPathElement>('#flp');
    if (flp) {
      const flLen = flp.getTotalLength();
      flp.style.strokeDasharray = String(flLen);
      flp.style.strokeDashoffset = String(flLen);
    }

    if (!REDUCED && !FAST_START) {
      gsap.set(['.nav', '[data-hud]', '#frame b', '#band'], { opacity: 0 });
    }

    const enter = () => {
      const tl = gsap.timeline();
      tl.to(skyU.uZoom, { value: 1, duration: 2.8, ease: EXPO }, 0)
        .to(skyU.uExpo, { value: 1, duration: 1.6, ease: 'power2.out' }, 0)
        .fromTo(
          '#frame b',
          { opacity: 0, scale: 1.6, filter: 'blur(6px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.1, ease: EXPO, stagger: 0.06, clearProps: 'scale' },
          0.15,
        )
        .fromTo(
          '.nav',
          { y: -14, opacity: 0, filter: 'blur(6px)' },
          { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: EXPO },
          0.25,
        )
        .fromTo(
          branchIn,
          { y: -90, r: 4 },
          {
            y: 0,
            r: 0,
            duration: 2.2,
            ease: EXPO,
            onStart: () => {
              appleSp.v -= 60;
            },
          },
          0.35,
        )
        .fromTo([branchEl, appleEl], { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.35)
        .fromTo(h1Chars, riseFrom, { ...riseTo, duration: 1.3, stagger: 0.034 }, 0.6)
        .to(flp, { strokeDashoffset: 0, duration: 1.6, ease: 'power3.inOut' }, 1.25)
        .fromTo(handIn, { y: PHONE ? 300 : 420 }, { y: 0, duration: 2.4, ease: EXPO }, 0.85)
        .fromTo(handEl, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.85)
        .fromTo('#band', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.2, ease: EXPO }, 1.3)
        .fromTo(
          '[data-hud]',
          { opacity: 0, y: 14, filter: 'blur(8px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease: EXPO, stagger: 0.09 },
          1.45,
        )
        .add(() => $$<CountElement>('#band [data-count]').forEach(countUp), 1.7)
        .fromTo('#band .btn', { x: -22 }, { x: 0, duration: 1.2, ease: EXPO }, 1.75);
    };

    const finalState = () => {
      skyU.uZoom.value = 1;
      skyU.uExpo.value = 1;
      if (flp) flp.style.strokeDashoffset = '0';
      gsap.set(['.nav', '[data-hud]', '#frame b', '#band', ...h1Chars], { opacity: 1, clearProps: 'filter' });
      $$<CountElement>('[data-count]').forEach((el) => {
        el.textContent = fmtCount(el, Number(el.dataset.count || 0));
      });
    };

    // ═════════ loader milestones ═════════
    const ld = { fonts: 0, imgs: 0, gl: 0, frame: 0 };
    const loadImg = (src: string) =>
      new Promise<HTMLImageElement | null>((res) => {
        const i = new Image();
        i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i));
        i.onerror = () => res(null);
        i.src = src;
      });

    const imgList = [
      '/assets/sky.webp',
      '/assets/branch.webp',
      '/assets/apple.webp',
      '/assets/hand.webp',
      '/assets/coin.webp',
    ];
    let imgsDone = 0;

    const pFonts = Promise.all([
      document.fonts.load('400 100px "Instrument Serif"'),
      document.fonts.load('italic 400 100px "Instrument Serif"'),
      document.fonts.load('400 16px Mulish'),
      document.fonts.load('300 16px Mulish'),
      document.fonts.load('400 12px "DM Mono"'),
    ])
      .then(() => document.fonts.ready)
      .then(() => {
        ld.fonts = 1;
      })
      .catch(() => {
        ld.fonts = 1;
      });

    const pImgs = Promise.all(
      imgList.map((s) =>
        loadImg(s).then((i) => {
          imgsDone++;
          ld.imgs = imgsDone / imgList.length;
          return i;
        }),
      ),
    );

    const pGL = pImgs.then(([sky]) => {
      if (sky) initSky(sky);
      ld.gl = 1;
    });

    let shown = 0;
    let readyAt = 0;
    let leaving = REDUCED || FAST_START;
    const t0 = performance.now();
    const lpct = $('#lpct');
    const lfill = $('#lfill');
    const ltrack = $('#ltrack');
    let enterTimer: number | null = null;

    const leave = () => {
      if (leaving) return;
      leaving = true;
      window.__booted = true;
      gsap.to('#loader .lw', { y: -30, opacity: 0, filter: 'blur(8px)', duration: 0.5, ease: 'power2.in' });
      gsap.to('#loader', {
        yPercent: -100,
        duration: 1.1,
        ease: 'expo.inOut',
        delay: 0.28,
        onStart: () => {
          enterTimer = window.setTimeout(enter, 220);
        },
        onComplete: () => {
          const loaderEl = $('#loader');
          if (loaderEl) loaderEl.style.display = 'none';
          root.classList.remove('is-loading');
        },
      });
    };

    const loaderTick = (dt: number) => {
      const el = (performance.now() - t0) / 1000;
      const real = ld.fonts * 0.15 + ld.imgs * 0.5 + ld.gl * 0.25 + ld.frame * 0.1;
      const target = real >= 1 ? 1 : Math.max(real * 0.92, Math.min(0.18, (el / 2.4) * 0.18));
      shown = Math.min(target, shown + 0.62 * dt);
      if (lpct) lpct.textContent = String(Math.round(shown * 100));
      if (lfill) lfill.style.transform = `scaleY(${shown})`;
      if (ltrack) ltrack.style.transform = `scaleX(${shown})`;
      if (shown >= 0.999 && !readyAt) readyAt = performance.now();
      if (!leaving && ((readyAt && performance.now() - readyAt > 260 && el > 1.8) || el > 9)) {
        leave();
      }
    };

    // ═════════ scroll: Lenis on the shared ticker ═════════
    let lenis: Lenis | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!REDUCED) {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
      if (!FAST_START) lenis.stop();
    }

    // ═════════ phone menu ═════════
    const burger = $('#burger');
    const menu = $('#menu');
    const openMenu = () => {
      root.classList.add('menu-open');
      burger?.setAttribute('aria-expanded', 'true');
      menu?.setAttribute('aria-hidden', 'false');
      lenis?.stop();
      gsap.to(menu, { autoAlpha: 1, duration: 0.5, ease: EXPO });
      gsap.fromTo(
        '#menu > a, #menu .mfoot',
        { y: 40, opacity: 0, filter: 'blur(10px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: EXPO, stagger: 0.055 },
      );
    };
    const closeMenu = () => {
      if (!root.classList.contains('menu-open')) return;
      root.classList.remove('menu-open');
      burger?.setAttribute('aria-expanded', 'false');
      menu?.setAttribute('aria-hidden', 'true');
      lenis?.start();
      gsap.to(menu, { autoAlpha: 0, duration: 0.4, ease: 'power2.out' });
    };
    on(burger, 'click', () => (root.classList.contains('menu-open') ? closeMenu() : openMenu()));

    $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
      on(a, 'click', ((e: MouseEvent) => {
        const id = a.getAttribute('href');
        if (!id) return;
        const el = id === '#top' ? document.body : $(id);
        if (!el) return;
        e.preventDefault();
        closeMenu();
        if (lenis) {
          lenis.scrollTo(el as HTMLElement, { duration: 1.6 });
        } else {
          el.scrollIntoView();
        }
      }) as EventListener);
    });

    // Hero parallax out & light nav on Process
    ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (s) => {
        heroScroll = s.progress;
        heroVis = 1 - s.progress;
      },
    });
    gsap.to('#h1', {
      y: -120,
      filter: 'blur(6px)',
      opacity: 0.2,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
    ScrollTrigger.create({
      trigger: '.process',
      start: 'top 48px',
      end: 'bottom 48px',
      toggleClass: { targets: '#nav', className: 'light' },
    });

    // ═════════ section reveals ═════════
    const rv = (target: gsap.TweenTarget, from: gsap.TweenVars, to: gsap.TweenVars) => {
      if (REDUCED) {
        const {
          ease: _ease,
          duration: _duration,
          stagger: _stagger,
          scrollTrigger: _st,
          delay: _delay,
          ...rest
        } = to;
        return gsap.set(target, { ...rest, filter: 'none' });
      }
      return gsap.fromTo(target, from, to);
    };

    const revealWords = (el: HTMLElement) => {
      const u = splitText(el, 'w');
      rv(
        u,
        { y: 18, opacity: 0, filter: 'blur(12px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1.2,
          ease: EXPO,
          stagger: el.classList.contains('big') ? 0.045 : 0.08,
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        },
      );
    };

    $$<HTMLElement>('[data-words]').forEach(revealWords);
    $$<HTMLElement>('[data-rise]').forEach((el) =>
      rv(
        el,
        { y: 30, opacity: 0, filter: 'blur(8px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1.3,
          ease: EXPO,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        },
      ),
    );
    $$<HTMLElement>('.eyebrow, .sh .idx').forEach((el) => {
      if (el.closest('.hero')) return;
      rv(
        el,
        { x: -14, opacity: 0 },
        { x: 0, opacity: 1, duration: 1, ease: EXPO, scrollTrigger: { trigger: el, start: 'top 92%', once: true } },
      );
    });
    $$<CountElement>('.case .kpis .n, .fig .n, .idea-metric .n, .proc-sum-item .n').forEach((el) =>
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el) }),
    );

    const wmEl = $<HTMLElement>('.wordmark');
    const wm = splitText(wmEl);
    rv(
      wm,
      { yPercent: 60, opacity: 0, filter: 'blur(14px)' },
      {
        yPercent: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 1.5,
        ease: EXPO,
        stagger: 0.045,
        scrollTrigger: { trigger: '.wordmark', start: 'top 95%', once: true },
      },
    );

    // Case stack receding cards
    const cases = $$<HTMLElement>('.case');
    if (window.innerWidth > 640) {
      cases.forEach((c, i) => {
        if (i === cases.length - 1) return;
        const inner = $('.in', c);
        const shade = $('.shade', c);
        if (inner) {
          gsap.to(inner, {
            scale: 0.92,
            ease: 'none',
            scrollTrigger: { trigger: cases[i + 1], start: 'top bottom', end: 'top 6.5rem', scrub: true },
          });
        }
        if (shade) {
          gsap.to(shade, {
            opacity: 0.55,
            ease: 'none',
            scrollTrigger: { trigger: cases[i + 1], start: 'top bottom', end: 'top 6.5rem', scrub: true },
          });
        }
      });
    }

    // Before/After sliders
    $$<HTMLElement>('[data-ba]').forEach((ba) => {
      const o = { p: REDUCED ? 22 : 82 };
      if (REDUCED) ba.style.setProperty('--p', '22%');
      ScrollTrigger.create({
        trigger: ba,
        start: 'top 70%',
        once: true,
        onEnter: () => {
          if (!REDUCED) {
            gsap.to(o, {
              p: 22,
              duration: 2.2,
              ease: 'expo.inOut',
              onUpdate: () => ba.style.setProperty('--p', `${o.p}%`),
            });
          }
        },
      });
      let drag = false;
      const setPos = (e: PointerEvent) => {
        const r = ba.getBoundingClientRect();
        const p = Math.max(2, Math.min(98, ((e.clientX - r.left) / r.width) * 100));
        gsap.killTweensOf(o);
        gsap.to(o, {
          p,
          duration: 0.5,
          ease: EXPO,
          onUpdate: () => ba.style.setProperty('--p', `${o.p}%`),
        });
      };
      on(ba, 'pointerdown', ((e: PointerEvent) => {
        drag = true;
        try {
          ba.setPointerCapture(e.pointerId);
        } catch {
          // ignore if synthetic pointer
        }
        setPos(e);
      }) as EventListener);
      on(ba, 'pointermove', ((e: PointerEvent) => {
        if (drag || e.pointerType === 'mouse') setPos(e);
      }) as EventListener);
      on(ba, 'pointerup', () => {
        drag = false;
      });
    });

    // ═════════ Process [05/07] Orchard Almanac — growth arc, ripening waypoints, botanical SVG draw & span bars ═════════
    const procSteps = $$<HTMLElement>('[data-step]');
    const procWps = $$<HTMLElement>('[data-proc-wp]');
    if (REDUCED) {
      gsap.set('#tline', { strokeDashoffset: 0 });
      gsap.set('#vfill', { scaleY: 1 });
      gsap.set('.node i', { scale: 1 });
      gsap.set('.proc-glyph .proc-dot', { opacity: 1 });
      gsap.set('.proc-glyph .proc-draw', { strokeDashoffset: 0 });
      $$<HTMLElement>('.proc-span-fill').forEach((fill) => {
        gsap.set(fill, { scaleX: Number(fill.dataset.spanRatio || 1) });
      });
    } else {
      gsap.to('#tline', {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: { trigger: '#track', start: 'top 76%', end: 'bottom 68%', scrub: 0.6 },
      });
      gsap.to('#vfill', {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: '#track', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
      });

      // Ripen top horizon waypoints in sequence along the arc
      procWps.forEach((wp, i) => {
        ScrollTrigger.create({
          trigger: '#track',
          start: `top ${78 - i * 4}%`,
          once: true,
          onEnter: () => {
            const dot = $('.node i', wp);
            const ring = $('.proc-ring', wp);
            if (dot) {
              gsap.to(dot, { scale: 1, duration: 0.9, ease: 'back.out(2.4)', delay: i * 0.22 });
            }
            if (ring) {
              gsap.fromTo(
                ring,
                { scale: 0.7, opacity: 0.85 },
                { scale: 1.75, opacity: 0, duration: 1.25, ease: EXPO, delay: i * 0.22 },
              );
            }
          },
        });
      });

      // Staggered folio plate reveals with individual botanical draw-on & week-span bar fill
      procSteps.forEach((plate, i) => {
        const plateTl = gsap.timeline({
          scrollTrigger: { trigger: plate, start: 'top 84%', once: true },
        });
        const delayBase = window.innerWidth > 1024 ? i * 0.09 : 0;
        const draws = $$<SVGElement>('.proc-glyph .proc-draw', plate);
        const dots = $$<SVGElement>('.proc-glyph .proc-dot', plate);
        const rule = $<HTMLElement>('.proc-plate-rule', plate);
        const lis = $$<HTMLElement>('li', plate);
        const spanFill = $<HTMLElement>('.proc-span-fill', plate);
        const mobileDot = $<HTMLElement>('.proc-mobile-node i', plate);

        plateTl
          .fromTo(
            plate,
            { y: 44, opacity: 0, filter: 'blur(8px)' },
            { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.25, ease: EXPO, clearProps: 'transform,filter' },
            delayBase,
          )
          .to(draws, { strokeDashoffset: 0, duration: 1.05, stagger: 0.08, ease: 'power3.out' }, delayBase + 0.18)
          .to(dots, { opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power2.out' }, delayBase + 0.45);

        if (rule) {
          plateTl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: EXPO }, delayBase + 0.35);
        }
        if (lis.length) {
          plateTl.fromTo(
            lis,
            { x: -10, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.75, stagger: 0.06, ease: EXPO },
            delayBase + 0.42,
          );
        }
        if (spanFill) {
          const ratio = Number(spanFill.dataset.spanRatio || 0.25);
          plateTl.fromTo(
            spanFill,
            { scaleX: 0 },
            { scaleX: ratio, duration: 1.15, ease: EXPO },
            delayBase + 0.5,
          );
        }
        if (mobileDot) {
          plateTl.to(mobileDot, { scale: 1, duration: 0.85, ease: 'back.out(2.2)' }, delayBase + 0.1);
        }
      });

      // Summary bar gentle entrance
      rv(
        '#proc-summary',
        { y: 24, opacity: 0, filter: 'blur(6px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.15, ease: EXPO, scrollTrigger: { trigger: '#proc-summary', start: 'top 88%', once: true } },
      );
    }

    // FAQ accordion
    $$<HTMLElement>('.qa').forEach((q) => {
      const b = $<HTMLButtonElement>('button', q);
      const a = $<HTMLElement>('.a', q);
      if (!b || !a) return;
      on(b, 'click', () => {
        const open = !q.classList.contains('open');
        $$<HTMLElement>('.qa.open').forEach((o) => {
          if (o !== q) {
            o.classList.remove('open');
            $('button', o)?.setAttribute('aria-expanded', 'false');
            gsap.to($('.a', o), { height: 0, duration: 0.7, ease: EXPO });
          }
        });
        q.classList.toggle('open', open);
        b.setAttribute('aria-expanded', String(open));
        gsap.to(a, { height: open ? 'auto' : 0, duration: 0.8, ease: EXPO });
        if (open) {
          rv(
            $('p', a),
            { y: 12, opacity: 0, filter: 'blur(6px)' },
            { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: EXPO, delay: 0.05 },
          );
        }
      });
    });

    // ═════════ The idea [02/07] choreographed entrance, reticle draw-on, 3D spring tilt & pendulum apple ═════════
    const ideaSec = $<HTMLElement>('#idea');
    const ideaSpec = $<HTMLElement>('#idea-specimen');
    const ideaApple = $<HTMLElement>('#idea-apple');
    const ideaAppleWrap = $<HTMLElement>('#idea-apple-wrap');
    const ideaGlow = $<HTMLElement>('#idea-glow');
    const ideaAppleSp = new Spring(0, 38, 2.6);
    const ideaTiltX = new Spring(0, 170, 26);
    const ideaTiltY = new Spring(0, 170, 26);
    let ideaOn = false;
    let ideaScrollY = 0;

    if (ideaSec) {
      rv(
        '#idea-rule',
        { scaleX: 0 },
        { scaleX: 1, duration: 1.25, ease: EXPO, scrollTrigger: { trigger: '#idea-rule', start: 'top 90%', once: true } },
      );
      rv(
        '#idea-disciplines span',
        { y: 14, opacity: 0, filter: 'blur(6px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1,
          ease: EXPO,
          stagger: 0.04,
          scrollTrigger: { trigger: '#idea-disciplines', start: 'top 92%', once: true },
        },
      );
      rv(
        '#idea-actions',
        { x: -18, opacity: 0, filter: 'blur(6px)' },
        {
          x: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1.15,
          ease: EXPO,
          scrollTrigger: { trigger: '#idea-actions', start: 'top 92%', once: true },
        },
      );

      if (ideaSpec) {
        if (REDUCED) {
          gsap.set('#idea-plumb, #idea-ring-outer', { strokeDashoffset: 0 });
          gsap.set(['#idea-specimen', '#idea-ring-inner', '.idea-tick', '#idea-apple-wrap', '#idea-caption', '.idea-specimen-top', '.idea-metric'], {
            opacity: 1,
            clearProps: 'filter,transform',
          });
        } else {
          const specTl = gsap.timeline({
            scrollTrigger: { trigger: ideaSpec, start: 'top 82%', once: true },
          });
          specTl
            .fromTo(
              ideaSpec,
              { y: 60, opacity: 0, rotateX: 8, filter: 'blur(10px)' },
              { y: 0, opacity: 1, rotateX: 0, filter: 'blur(0px)', duration: 1.4, ease: EXPO, clearProps: 'transform,filter' },
              0,
            )
            .fromTo(
              '.idea-specimen-top',
              { y: -10, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.9, ease: EXPO },
              0.2,
            )
            .to('#idea-plumb', { strokeDashoffset: 0, duration: 0.95, ease: 'power3.out' }, 0.25)
            .to('#idea-ring-outer', { strokeDashoffset: 0, duration: 1.45, ease: 'expo.inOut' }, 0.35)
            .fromTo('#idea-ring-inner', { opacity: 0, scale: 0.88, svgOrigin: '140 146' }, { opacity: 1, scale: 1, svgOrigin: '140 146', duration: 1.1, ease: EXPO }, 0.5)
            .fromTo('.idea-tick', { opacity: 0 }, { opacity: 1, duration: 0.7, stagger: 0.08, ease: EXPO }, 0.55)
            .fromTo(
              ideaAppleWrap,
              { y: -26, opacity: 0, scale: 0.9, filter: 'blur(8px)' },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                filter: 'blur(0px)',
                duration: 1.4,
                ease: EXPO,
                onStart: () => {
                  ideaAppleSp.v -= 48;
                },
              },
              0.42,
            )
            .fromTo(
              '#idea-caption',
              { y: 14, opacity: 0, filter: 'blur(6px)' },
              { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: EXPO },
              0.68,
            )
            .fromTo(
              '.idea-metric',
              { y: 18, opacity: 0, filter: 'blur(6px)' },
              { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, stagger: 0.08, ease: EXPO },
              0.74,
            );

          // Continuous slow orbital drift on inner golden dashed ring
          gsap.to('#idea-ring-inner', {
            rotation: 360,
            duration: 48,
            ease: 'none',
            repeat: -1,
            svgOrigin: '140 146',
          });

          // Subtle scroll parallax offset for the hanging apple
          ScrollTrigger.create({
            trigger: ideaSec,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (s) => {
              ideaScrollY = (0.5 - s.progress) * 24;
            },
          });
        }

        on(ideaSpec, 'pointermove', ((e: PointerEvent) => {
          if (!FINE) return;
          const r = ideaSpec.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          ideaSpec.style.setProperty('--mx', `${x * 100}%`);
          ideaSpec.style.setProperty('--my', `${y * 100}%`);
          ideaTiltY.t = (x - 0.5) * 7;
          ideaTiltX.t = -(y - 0.5) * 7;
          ideaAppleSp.t = (x - 0.5) * 7;
        }) as EventListener);

        on(ideaSpec, 'pointerleave', () => {
          ideaTiltX.t = 0;
          ideaTiltY.t = 0;
          ideaAppleSp.t = 0;
        });

        on(ideaSpec, 'click', ((e: MouseEvent) => {
          const r = ideaSpec.getBoundingClientRect();
          const dir = e.clientX < r.left + r.width / 2 ? 1 : -1;
          ideaAppleSp.v += dir * 68;
          if (ideaGlow && !REDUCED) {
            gsap.fromTo(ideaGlow, { scale: 1.32, opacity: 1 }, { scale: 1, opacity: 0.78, duration: 0.9, ease: EXPO });
          }
        }) as EventListener);
      }
    }

    // Footer coin scroll parallax
    rv(
      '#fcoin',
      { y: 140, rotate: -25 },
      {
        y: -40,
        rotate: 12,
        ease: 'none',
        scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true },
      },
    );

    // ═════════ Services [03/07] Atelier ledger + live specimen stage animations ═════════
    const svcSec = $<HTMLElement>('#services');
    const svcStage = $<HTMLElement>('#svc-stage');
    const svcGlow = $<HTMLElement>('#svc-glow');
    const svcTiltX = new Spring(0, 170, 26);
    const svcTiltY = new Spring(0, 170, 26);
    const svcSpinSp = new Spring(0, 42, 3.2);
    let svcOn = false;
    let svcObserver: MutationObserver | null = null;

    const animateSvcEmblem = () => {
      if (!svcStage || REDUCED) return;
      const slot = $<HTMLElement>('#svc-emblem-slot', svcStage);
      const draws = $$<SVGElement>('.svc-emblem-svg .svc-draw', svcStage);
      if (slot) {
        gsap.fromTo(
          slot,
          { scale: 0.86, opacity: 0, filter: 'blur(8px)' },
          { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.75, ease: EXPO, clearProps: 'filter' },
        );
      }
      if (draws.length) {
        gsap.fromTo(
          draws,
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 0.95, stagger: 0.07, ease: 'power3.out' },
        );
      }
      svcSpinSp.v += 52;
      if (svcGlow) {
        gsap.fromTo(svcGlow, { scale: 1.24, opacity: 1 }, { scale: 1, opacity: 0.78, duration: 0.85, ease: EXPO });
      }
    };

    if (svcSec) {
      rv(
        '#svc-rule',
        { scaleX: 0 },
        { scaleX: 1, duration: 1.25, ease: EXPO, scrollTrigger: { trigger: '#svc-rule', start: 'top 90%', once: true } },
      );
      rv(
        '.svc-row',
        { y: 34, opacity: 0, filter: 'blur(8px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1.15,
          ease: EXPO,
          stagger: 0.08,
          scrollTrigger: { trigger: '#svc-atelier', start: 'top 84%', once: true },
        },
      );
      rv(
        '.svc-row-line',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.1,
          ease: EXPO,
          stagger: 0.08,
          scrollTrigger: { trigger: '#svc-atelier', start: 'top 84%', once: true },
        },
      );

      if (svcStage) {
        if (REDUCED) {
          gsap.set('#svc-ring-outer', { strokeDashoffset: 0 });
          gsap.set(['#svc-stage', '#svc-ring-inner', '.svc-tick', '.svc-stage-top'], {
            opacity: 1,
            clearProps: 'filter,transform',
          });
        } else {
          const svcTl = gsap.timeline({
            scrollTrigger: { trigger: svcStage, start: 'top 82%', once: true },
          });
          svcTl
            .fromTo(
              svcStage,
              { y: 58, opacity: 0, rotateX: 7, filter: 'blur(10px)' },
              { y: 0, opacity: 1, rotateX: 0, filter: 'blur(0px)', duration: 1.35, ease: EXPO, clearProps: 'transform,filter' },
              0,
            )
            .fromTo('.svc-stage-top', { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: EXPO }, 0.2)
            .to('#svc-ring-outer', { strokeDashoffset: 0, duration: 1.4, ease: 'expo.inOut' }, 0.28)
            .fromTo(
              '#svc-ring-inner',
              { opacity: 0, scale: 0.88, svgOrigin: '140 140' },
              { opacity: 1, scale: 1, svgOrigin: '140 140', duration: 1.05, ease: EXPO },
              0.42,
            )
            .fromTo('.svc-tick', { opacity: 0 }, { opacity: 1, duration: 0.7, stagger: 0.06, ease: EXPO }, 0.48)
            .add(() => animateSvcEmblem(), 0.38);

          // Continuous slow orbital drift on inner golden reticle ring
          gsap.to('#svc-ring-inner', {
            rotation: -360,
            duration: 54,
            ease: 'none',
            repeat: -1,
            svgOrigin: '140 140',
          });
        }

        svcObserver = new MutationObserver(() => {
          animateSvcEmblem();
        });
        svcObserver.observe(svcStage, { attributes: true, attributeFilter: ['data-active-svc'] });

        on(svcStage, 'pointermove', ((e: PointerEvent) => {
          if (!FINE) return;
          const r = svcStage.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          svcStage.style.setProperty('--mx', `${x * 100}%`);
          svcStage.style.setProperty('--my', `${y * 100}%`);
          svcTiltY.t = (x - 0.5) * 7;
          svcTiltX.t = -(y - 0.5) * 7;
          svcSpinSp.t = (x - 0.5) * 9;
        }) as EventListener);

        on(svcStage, 'pointerleave', () => {
          svcTiltX.t = 0;
          svcTiltY.t = 0;
          svcSpinSp.t = 0;
        });

        on(svcStage, 'click', ((e: MouseEvent) => {
          const r = svcStage.getBoundingClientRect();
          const dir = e.clientX < r.left + r.width / 2 ? -1 : 1;
          svcSpinSp.v += dir * 88;
          if (svcGlow && !REDUCED) {
            gsap.fromTo(svcGlow, { scale: 1.32, opacity: 1 }, { scale: 1, opacity: 0.78, duration: 0.9, ease: EXPO });
          }
        }) as EventListener);
      }
    }

    // ═════════ Pricing calculator — springs on every output ═════════
    let scaleI = 1;
    let rush = false;
    let calcActive = 0;

    const out = {
      price: new Spring(0, 90, 22),
      weeks: new Spring(0, 90, 22),
      team: new Spring(0, 90, 22),
      b: [0, 1, 2, 3].map(() => new Spring(0, 120, 20)),
      h: [0, 1, 2, 3].map(() => new Spring(0, 90, 22)),
    };
    const segSl = new Spring(1, 260, 26);

    const segNoteEl = $('#segnote');
    const segSlEl = $<HTMLElement>('#segsl');
    const priceEl = $('#price');
    const weeksEl = $('#weeks');
    const teamEl = $('#team');
    const barEls = $$<HTMLElement>('#bars .bar');

    const calc = () => {
      const selected = $$<HTMLButtonElement>('.mod')
        .filter((m) => m.getAttribute('aria-pressed') === 'true')
        .map((m) => m.dataset.k as ServiceModuleKey);

      const est = computePricingEstimate(selected, scaleI, rush);
      out.price.t = est.price;
      out.weeks.t = est.weeks;
      out.team.t = est.team;
      out.b.forEach((s, i) => {
        s.t = est.barRatios[i];
      });
      out.h.forEach((s, i) => {
        s.t = est.hours[i];
      });
      if (segNoteEl) segNoteEl.textContent = est.scaleNote;
      calcActive = 1.5;
    };

    $$<HTMLButtonElement>('.mod').forEach((m) => {
      on(m, 'click', () => {
        m.setAttribute('aria-pressed', String(m.getAttribute('aria-pressed') !== 'true'));
        calc();
      });
    });

    const segButtons = $$<HTMLButtonElement>('#seg button');
    segButtons.forEach((b) => {
      on(b, 'click', () => {
        scaleI = Number(b.dataset.s || 0);
        segButtons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        segSl.t = scaleI;
        calc();
      });
    });

    const rushBtn = $<HTMLButtonElement>('#rush');
    on(rushBtn, 'click', () => {
      if (!rushBtn) return;
      rush = !rush;
      rushBtn.setAttribute('aria-pressed', String(rush));
      const tg = $<HTMLElement>('#rush .tg');
      const knob = $<HTMLElement>('#rush .tg i');
      const travel = tg && knob ? (window.innerWidth <= 640 ? 18 : tg.clientWidth - knob.clientWidth - 8) : 22;
      gsap.to('#rush .tg i', { x: rush ? travel : 0, duration: 0.6, ease: 'back.out(1.6)' });
      calc();
    });

    const calcTick = (dt: number) => {
      segSl.step(dt);
      if (segSlEl) segSlEl.style.transform = `translateX(${segSl.x * 100}%)`;
      const unsettled =
        Math.abs(out.price.x - out.price.t) > 5 ||
        Math.abs(out.price.v) > 5 ||
        Math.abs(out.weeks.x - out.weeks.t) > 0.05 ||
        Math.abs(out.team.x - out.team.t) > 0.05 ||
        out.b.some((s) => Math.abs(s.x - s.t) > 0.002) ||
        out.h.some((s) => Math.abs(s.x - s.t) > 0.2);
      if (calcActive <= 0 && !unsettled) return;
      calcActive = Math.max(0, calcActive - dt);
      out.price.step(dt);
      out.weeks.step(dt);
      out.team.step(dt);
      if (calcActive <= 0 && !unsettled) {
        out.price.x = out.price.t;
        out.price.v = 0;
        out.weeks.x = out.weeks.t;
        out.weeks.v = 0;
        out.team.x = out.team.t;
        out.team.v = 0;
      }
      if (priceEl) {
        const displayPrice =
          Math.abs(out.price.x - out.price.t) < 25 ? out.price.t : Math.round(out.price.x / 100) * 100;
        priceEl.textContent = Math.max(0, displayPrice).toLocaleString('en-GB');
      }
      if (weeksEl) weeksEl.textContent = String(Math.max(0, Math.round(out.weeks.x)));
      if (teamEl) teamEl.textContent = String(Math.max(0, Math.round(out.team.x)));
      barEls.forEach((b, i) => {
        out.b[i].step(dt);
        out.h[i].step(dt);
        const fill = $<HTMLElement>('b', b);
        const val = $<HTMLElement>('.v', b);
        if (fill) fill.style.transform = `scaleX(${Math.max(0, out.b[i].x)})`;
        if (val) val.textContent = `${Math.max(0, Math.round(out.h[i].x))}h`;
      });
    };

    ScrollTrigger.create({ trigger: '.calc', start: 'top 75%', once: true, onEnter: calc });

    // ═════════ Marquee + Grain + Unified Ticker ═════════
    const mq = $<HTMLElement>('#marq');
    let mqX = 0;
    let mqV = 0;
    const grain = $<HTMLElement>('#grain');
    let gt = 0;

    let heroOn = true;
    let tabOn = !document.hidden;
    let last = performance.now();
    let T = 0;
    let firstFrame = false;
    let lastSkyRender = 0;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === hero) heroOn = entry.isIntersecting;
          if (entry.target === ideaSec) ideaOn = entry.isIntersecting;
          if (entry.target === svcSec) svcOn = entry.isIntersecting;
        }
      },
      { rootMargin: '10% 0px' },
    );
    io.observe(hero);
    if (ideaSec) io.observe(ideaSec);
    if (svcSec) io.observe(svcSec);

    on(document, 'visibilitychange', () => {
      tabOn = !document.hidden;
    });

    let lastScrollY = window.scrollY;

    const mainTick = () => {
      const now = performance.now();
      const dt = Math.min(0.064, (now - last) / 1000);
      last = now;
      T += dt;

      if (!leaving && !REDUCED && !FAST_START) loaderTick(dt);

      if (heroOn && tabOn) {
        heroTick(REDUCED ? 0.5 : dt, REDUCED ? 0 : T);
        if (skyOK && skyCtrl && (!REDUCED || !firstFrame)) {
          const minInterval = skyCtrl.isSoftwareGl ? 50 : 0;
          if (!firstFrame || now - lastSkyRender >= minInterval) {
            skyCtrl.render();
            lastSkyRender = now;
            if (!firstFrame) {
              firstFrame = true;
              ld.frame = 1;
            }
          }
        }
        if (!REDUCED || coins.length || glints.length) {
          drawFx(dt, T);
        }
      }
      if (!skyOK && ld.gl) ld.frame = 1;

      if (ideaOn && tabOn && !REDUCED) {
        ideaAppleSp.step(dt);
        ideaTiltX.step(dt);
        ideaTiltY.step(dt);
        if (ideaSpec && (Math.abs(ideaTiltX.x) + Math.abs(ideaTiltY.x) + Math.abs(ideaTiltX.v) + Math.abs(ideaTiltY.v) > 0.002 || ideaTiltX.t || ideaTiltY.t)) {
          ideaSpec.style.transform = `rotateX(${ideaTiltX.x}deg) rotateY(${ideaTiltY.x}deg)`;
        }
        if (ideaApple) {
          const idleSway = Math.sin(T * 0.85) * 1.4 + Math.sin(T * 1.35 + 0.8) * 0.55;
          const idleFloat = Math.sin(T * 1.2) * 3.5;
          ideaApple.style.transform = `translate3d(0, ${(ideaScrollY + idleFloat).toFixed(2)}px, 0) rotate(${(ideaAppleSp.x + idleSway).toFixed(2)}deg)`;
        }
        if (ideaGlow) {
          const breathe = 0.72 + 0.22 * (0.5 + 0.5 * Math.sin(T * 1.6));
          ideaGlow.style.opacity = breathe.toFixed(3);
        }
      }

      if (svcOn && tabOn && !REDUCED) {
        svcTiltX.step(dt);
        svcTiltY.step(dt);
        svcSpinSp.step(dt);
        if (svcStage && (Math.abs(svcTiltX.x) + Math.abs(svcTiltY.x) + Math.abs(svcTiltX.v) + Math.abs(svcTiltY.v) > 0.002 || svcTiltX.t || svcTiltY.t)) {
          svcStage.style.transform = `rotateX(${svcTiltX.x}deg) rotateY(${svcTiltY.x}deg)`;
        }
        const emblem = svcStage ? $<HTMLElement>('[data-svc-emblem]', svcStage) : null;
        if (emblem) {
          const floatY = Math.sin(T * 1.15) * 4;
          const idleRot = Math.sin(T * 0.7) * 2.2;
          emblem.style.transform = `translate3d(0, ${floatY.toFixed(2)}px, 0) rotate(${(svcSpinSp.x + idleRot).toFixed(2)}deg)`;
        }
        if (svcGlow) {
          const breathe = 0.7 + 0.22 * (0.5 + 0.5 * Math.sin(T * 1.45 + 0.9));
          svcGlow.style.opacity = breathe.toFixed(3);
        }
      }

      if (mq) {
        const sy = lenis ? lenis.scroll : window.scrollY;
        const v = sy - lastScrollY;
        lastScrollY = sy;
        mqV += ((REDUCED ? 0 : 28 + Math.abs(v) * 22) - mqV) * (1 - Math.exp(-dt * 4));
        mqX -= mqV * dt * (v < 0 ? -1 : 1);
        const half = mq.scrollWidth / 2;
        if (half) {
          mqX = ((mqX % half) - half) % half;
          mq.style.transform = `translate3d(${mqX}px,0,0)`;
        }
      }

      calcTick(dt);

      if (!REDUCED && grain) {
        gt += dt;
        if (gt > 0.08) {
          gt = 0;
          grain.style.transform = `translate(${(rnd() * 10 - 5) | 0}%,${(rnd() * 10 - 5) | 0}%)`;
        }
      }
    };

    gsap.ticker.add(mainTick);

    // ═════════ Boot ═════════
    layout();
    const handleResize = () => {
      layout();
      ScrollTrigger.refresh();
    };
    on(window, 'resize', handleResize);

    if (REDUCED || FAST_START) {
      finalState();
      root.classList.remove('is-loading');
      Promise.all([pFonts, pGL]).then(() => {
        finalState();
        root.classList.remove('is-loading');
        calc();
        for (let i = 0; i < 90; i++) calcTick(1 / 30);
        lenis?.start();
      });
    } else {
      Promise.all([pFonts, pGL]).then(() => {
        lenis?.start();
      });
    }

    window.__ga = {
      coins: () => gilded,
      drop: (x: number, y: number, n = 1) => dropCoin(x, y, n),
    };

    return () => {
      if (enterTimer !== null) window.clearTimeout(enterTimer);
      svcObserver?.disconnect();
      gsap.ticker.remove(mainTick);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      io.disconnect();
      ScrollTrigger.getAll().forEach((st) => st.kill());
      skyCtrl?.dispose();
      cleanups.forEach((fn) => fn());
    };
  }, []);
}

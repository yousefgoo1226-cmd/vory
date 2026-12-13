const FEEL: Record<string, [number, number]> = {
  soft: [60, 0.05],
  balanced: [95, 0.04],
  snappy: [160, 0.03],
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

export function decodeRunwayImage(image: HTMLImageElement) {
  const reveal = () => {
    image
      .decode()
      .then(() => image.classList.add('is-decoded'))
      .catch(() => {
        if (image.naturalWidth) image.classList.add('is-decoded');
      });
  };
  if (image.complete && image.naturalWidth) reveal();
  else image.addEventListener('load', reveal, { once: true });
}

interface SimItem {
  el: HTMLElement;
  a: number;
  look: number;
  hit: HTMLElement | null;
  x: number;
  v: number;
  g: number;
  prev: number;
  trip: boolean;
  from: number;
  blur: number;
  w: number;
}

export class RunwaySectionElement extends HTMLElement {
  private _ready = false;
  private _bound = false;
  private stage!: HTMLElement;
  private actorLayer!: HTMLElement;
  private heroes: HTMLElement[] = [];
  private base: HTMLElement[] = [];
  private panels: HTMLElement[] = [];
  private ticks: HTMLElement[] = [];
  private piecesEl: HTMLElement | null = null;
  private liveEl: HTMLElement | null = null;
  private lb: HTMLElement | null = null;
  private lbStage: HTMLElement | null = null;
  private lbModel: HTMLElement | null = null;
  private n = 0;
  private N = 0;
  private K = 95;
  private C = 2 * Math.sqrt(95);
  private lag = 0.04;
  private blurOn = true;
  private motionBlur = true;
  private speed = 5000;
  private reduce = false;
  private mode: 'ring' | 'cinema' | 'classic' | 'scroll' = 'ring';
  private morph = false;
  private mobile = false;
  private visible = true;
  private playing = false;
  private engaged = false;
  private panelHover = false;
  private zoomed = false;
  private still = false;
  private dragging = false;
  private suppress = false;
  private index = 0;
  private target = 0;
  private cur = 0;
  private vel = 0;
  private last = 0;
  private raf: number | null = null;
  private autoTimer: ReturnType<typeof setTimeout> | undefined;
  private snapT: ReturnType<typeof setTimeout> | undefined;
  private _zoomT: ReturnType<typeof setTimeout> | undefined;
  private sim: SimItem[] = [];
  private front: HTMLElement | null = null;
  private _host: HTMLElement | null = null;
  private _cursor: { x: number; y: number; tx: number; ty: number; raf: number | null } | null = null;
  private ro: ResizeObserver | null = null;
  private io: IntersectionObserver | null = null;
  private revealIO: IntersectionObserver | null = null;
  private _vw = 0;
  private _vh = 0;
  private frameH = 0;
  private stick = 0;
  private stepPx = 400;
  private W = 0;
  private H = 0;
  private fs = 1;
  private modelH = 560;
  private cx = 0;
  private R = 0;
  private P = 0;
  private floor = 0;
  private horizon = 0;
  private unit = 120;
  private hx = 0;
  private hy = 34;
  private Cl = { ax: 0.3, ay: 22, sx: 0.32, sy: 22, sr: 0.76, ex: 0.55, d: 4 };
  private L = { ax: 0.75, g1: 0.2, r: 0.86, s0: 0.3, sr: 0.6, ay: 30, rise: 3 };
  private drag: {
    x: number;
    y: number;
    t: number;
    id: number;
    dx?: number;
    samples: { x: number; time: number }[];
  } | null = null;
  private _onResize: () => void = () => {};
  private _onVis: () => void = () => {};
  private _roRaf: number | null = null;
  private _roW = 0;
  private _roH = 0;

  connectedCallback() {
    if (this._ready) return;
    this._ready = true;

    this.querySelectorAll('[data-rw-clone]').forEach((x) => x.remove());
    this.stage = this.querySelector('[data-rw-stage]') as HTMLElement;
    this.actorLayer = this.querySelector('[data-rw-actors]') as HTMLElement;
    this.heroes = Array.from(this.querySelectorAll('[data-rw-hero]'));
    this.base = Array.from(this.querySelectorAll('[data-rw-model]'));
    this.n = this.heroes.length;
    if (!this.n || !this.stage) return;

    this.panels = Array.from(this.querySelectorAll('[data-rw-panel]'));
    this.ticks = Array.from(this.querySelectorAll('[data-rw-tick]'));
    this.piecesEl = this.querySelector('[data-rw-pieces]');
    this.liveEl = this.querySelector('[data-rw-live]');
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.classList.add('rw--js');
    if (this.reduce) this.classList.add('is-revealed');
    this.lb = this.querySelector('[data-rw-lb]');
    this.lbStage = this.querySelector('[data-rw-lb-stage]');

    const f = FEEL[this.dataset.feel || 'balanced'] || FEEL.balanced;
    this.K = f[0];
    this.C = 2 * Math.sqrt(f[0]);
    this.lag = f[1];
    this.blurOn = this.dataset.blur === 'true';
    this.motionBlur = this.dataset.mblur === 'true';
    this.speed = parseInt(this.dataset.speed || '5000', 10);

    this.N = this.n * Math.ceil(8 / this.n);
    const els: HTMLElement[] = [];
    for (let a = 0; a < this.N; a++) {
      let el = this.base[a % this.n];
      if (a >= this.n) {
        el = el.cloneNode(true) as HTMLElement;
        el.setAttribute('data-rw-clone', '');
        el.querySelectorAll('img').forEach((x) => x.setAttribute('loading', 'lazy'));
        this.actorLayer.appendChild(el);
      }
      els.push(el);
    }

    this.index = 0;
    this.target = 0;
    this.vel = 0;
    const start = this.reduce ? 0 : 1.15;
    this.sim = els.map((el, a) => ({
      el,
      a,
      look: a % this.n,
      hit: el.querySelector('[data-rw-go]'),
      x: a + start,
      v: 0,
      g: a + start,
      prev: a,
      trip: false,
      from: 0,
      blur: -1,
      w: 0,
    }));
    this.cur = -start;

    this.step = this.step.bind(this);
    this.onScroll = this.onScroll.bind(this);
    this.querySelectorAll<HTMLImageElement>('img[data-model-image]').forEach(decodeRunwayImage);
    this.measure();
    this.bind();
    this.setIndex(0, { silent: true });
    this.initPickers();
    this.heroes.forEach((h, i) => this.findFeet(h, i));

    this.io = new IntersectionObserver(
      (entries) => {
        this.visible = entries[0].isIntersecting;
        if (this.visible) this.kick();
      },
      { threshold: 0 }
    );
    this.io.observe(this);

    if (!this.classList.contains('is-revealed')) {
      this.revealIO = new IntersectionObserver(
        (entries) => {
          if (!entries[0].isIntersecting) return;
          this.revealIO?.disconnect();
          requestAnimationFrame(() => requestAnimationFrame(() => this.classList.add('is-revealed')));
        },
        { threshold: 0, rootMargin: '0px 0px -10% 0px' }
      );
      this.revealIO.observe(this);
      // fallback in case viewport check fires immediately
      setTimeout(() => this.classList.add('is-revealed'), 120);
    }

    if (this.dataset.autoplay === 'true' && !this.reduce && this.mode !== 'scroll') {
      this.play(true);
    }
  }

  disconnectedCallback() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    if (this._roRaf) cancelAnimationFrame(this._roRaf);
    this._roRaf = null;
    clearTimeout(this.autoTimer);
    clearTimeout(this.snapT);
    this.ro?.disconnect();
    this.io?.disconnect();
    this.revealIO?.disconnect();
    if (this._cursor?.raf) {
      cancelAnimationFrame(this._cursor.raf);
      this._cursor.raf = null;
    }
    clearTimeout(this._zoomT);
    if (this._host) {
      this._host.querySelectorAll<HTMLElement>('[data-rw-picker]').forEach((pk) => {
        pk.hidden = true;
        this.dock(pk);
      });
      this._host.remove();
      this._host = null;
    }
    this.querySelectorAll('[data-rw-clone]').forEach((x) => x.remove());
    window.removeEventListener('scroll', this.onScroll);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVis);
    this._ready = false;
  }

  findFeet(hero: HTMLElement, look: number) {
    const url = hero.dataset.probe;
    if (!url) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = 48;
        const h = Math.max(1, Math.round((w * img.naturalHeight) / img.naturalWidth));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        const d = ctx.getImageData(0, 0, w, h).data;
        let last = -1;
        for (let y = h - 1; y >= 0 && last < 0; y--) {
          for (let x = 0; x < w; x++) {
            if (d[(y * w + x) * 4 + 3] > 40) {
              last = y;
              break;
            }
          }
        }
        if (last < 0) return;
        const foot = clamp((h - 1 - last) / h, 0, 0.4).toFixed(4);
        hero.style.setProperty('--rw-foot', foot);
        this.sim.forEach((s) => {
          if (s.look === look) s.el.style.setProperty('--rw-foot', foot);
        });
      } catch {
        /* ignore canvas error */
      }
    };
    img.src = url;
  }

  measure() {
    const mobile = window.matchMedia('(max-width: 749px)').matches;
    const wasScroll = this.mode === 'scroll';
    const style = mobile ? this.dataset.mstyle || 'classic' : this.dataset.style || 'ring';
    this.mode =
      style === 'line' || style === 'cinema'
        ? 'cinema'
        : style === 'classic'
        ? 'classic'
        : style === 'scroll'
        ? 'scroll'
        : 'ring';
    this.mobile = mobile;
    if (!mobile && this._host) {
      this._host.querySelectorAll<HTMLElement>('[data-rw-picker]').forEach((pk) => this.dock(pk));
      this.syncPicking();
    }
    this.classList.toggle('rw--scroll', this.mode === 'scroll');
    this.classList.toggle('rw--ring', this.mode === 'ring');
    this.classList.toggle('rw--cinema', this.mode === 'cinema');
    this.classList.toggle('rw--classic', this.mode === 'classic');
    this.morph = this.mode === 'cinema' || this.mode === 'scroll';
    this.classList.toggle('rw--morph', this.morph);

    const vw = window.innerWidth;
    const ih = window.innerHeight;
    if (!(mobile && this._vh && vw === this._vw && Math.abs(ih - this._vh) < 160)) {
      this._vw = vw;
      this._vh = ih;
    }
    const heightMode = (mobile ? this.dataset.mheightMode : this.dataset.heightMode) || 'original';
    const heightValue = Number(mobile ? this.dataset.mheightVh : this.dataset.heightVh) || 100;
    if (heightMode === 'custom') {
      this.frameH = (this._vh * clamp(heightValue, 50, 120)) / 100;
    } else if (heightMode === 'fullscreen') {
      this.frameH = this._vh;
    } else {
      this.frameH = Math.max(380, this._vh - (this.dataset.fit === 'true' ? this.headerHeight() : 0));
    }
    const nextFrameH = Math.round(this.frameH) + 'px';
    if (this.style.getPropertyValue('--rw-frame-h') !== nextFrameH) {
      this.style.setProperty('--rw-frame-h', nextFrameH);
    }

    if (wasScroll) {
      this.target = this.cur = Math.round(this.cur);
    }

    const r = this.stage.getBoundingClientRect();
    this.W = r.width;
    this.H = r.height;
    this.fs = this.mode === 'ring' ? 1.08 : 1;
    const room =
      this.mode === 'ring'
        ? (this.H - 34 - 18) / this.fs
        : this.mode === 'classic'
        ? this.H - (this.mobile ? 24 : 36) - 18
        : this.H - (this.mobile ? 20 : 30) - 18;
    this.modelH = Math.max(200, Math.round(room));
    const nextModelH = this.modelH + 'px';
    if (this.stage.style.getPropertyValue('--rw-model-h') !== nextModelH) {
      this.stage.style.setProperty('--rw-model-h', nextModelH);
    }

    const nextFs = String(this.fs);
    if (this.style.getPropertyValue('--rw-fs') !== nextFs) {
      this.style.setProperty('--rw-fs', nextFs);
    }
    if (this.mode === 'classic') {
      this.Cl = this.mobile
        ? { ax: 0.3, ay: 22, sx: 0.32, sy: 22, sr: 0.76, ex: 0.55, d: 4 }
        : { ax: 0.4, ay: 36, sx: 0.125, sy: 58, sr: 0.76, ex: 0.38, d: 5 };
      this.unit = Math.max(90, this.W * this.Cl.sx * 1.6);
      this.hx = this.W * this.Cl.ax;
      this.hy = this.Cl.ay;
    } else if (this.mode === 'ring') {
      this.cx = this.W * 0.5;
      this.R = this.W * (this.mobile ? 0.72 : 0.62);
      this.P = this.W * (this.mobile ? 1.9 : 1.65);
      this.floor = this.H - 34;
      this.horizon = this.H * 0.36;
      this.unit = Math.max(this.mobile ? 90 : 120, this.W * 0.3);
      this.hx = this.cx;
      this.hy = 34;
    } else {
      this.L = this.mobile
        ? { ax: 0.74, g1: 0.36, r: 0.95, s0: 0.34, sr: 0.55, ay: 20, rise: 2 }
        : { ax: 0.75, g1: 0.2, r: 0.86, s0: 0.3, sr: 0.6, ay: 30, rise: 3 };
      this.unit = Math.max(80, this.W * this.L.g1);
      this.hx = this.W * this.L.ax;
      this.hy = this.L.ay;
    }
    this.stage.style.setProperty('--rw-hx', this.hx.toFixed(1) + 'px');
    this.stage.style.setProperty('--rw-hy', this.hy + 'px');
    this.style.setProperty('--rw-ax', ((this.hx / (this.W || 1)) * 100).toFixed(2) + '%');
    this.sim.forEach((s) => {
      s.w = s.el.offsetWidth || s.w;
      s.blur = -1;
    });
    this.renderAll();
    if (this.zoomed) this.layoutZoom();
  }

  engage() {
    this.engaged = true;
    if (this.playing) this.play(false);
  }

  zoom(open: boolean) {
    if (!this.lb || !this.lbStage || open === !!this.zoomed) return;
    const hero = this.front || this.heroes[this.index];
    const src = hero?.querySelector<HTMLElement>('.rw__figure');
    if (!src) return;
    clearTimeout(this._zoomT);
    if (open) {
      this.engage();
      this.clearHot();
      const wrap = document.createElement('div');
      wrap.className = 'rw__lb-model';
      const shadow = hero.querySelector('.rw__morph > .rw__shadow');
      if (shadow) wrap.appendChild(shadow.cloneNode(true));
      const fig = src.cloneNode(true) as HTMLElement;
      fig.querySelectorAll('[data-rw-zoom]').forEach((x) => x.remove());
      fig.querySelectorAll<HTMLElement>('[data-rw-pin]').forEach((p) => {
        p.tabIndex = 0;
        p.classList.remove('is-hot');
      });
      fig.querySelectorAll('img').forEach((im) => im.setAttribute('loading', 'eager'));
      fig.querySelectorAll<HTMLImageElement>('img[data-model-image]').forEach(decodeRunwayImage);
      wrap.appendChild(fig);
      wrap.style.setProperty('--rw-foot', getComputedStyle(hero).getPropertyValue('--rw-foot').trim() || '0');
      this.lbStage.replaceChildren(wrap);
      this.lbModel = wrap;
      const no = this.index + 1;
      const kicker = this.lb.querySelector('[data-rw-lb-kicker]');
      const name = this.lb.querySelector('[data-rw-lb-name]');
      if (kicker) kicker.textContent = `${this.lb.dataset.word || ''} ${no < 10 ? '0' : ''}${no}`.trim();
      if (name) name.textContent = hero.dataset.name || '';
      this.zoomed = true;
      this.layoutZoom();
      this.classList.add('rw--zoom');
      this.lb.setAttribute('aria-hidden', 'false');
      this.flip(wrap, src, true);
      const close = this.lb.querySelector<HTMLElement>('[data-rw-zoom-close]');
      close?.focus({ preventScroll: true });
    } else {
      this.zoomed = false;
      this.clearHot();
      const hadFocus = this.lb.contains(document.activeElement);
      if (this.lbModel) this.flip(this.lbModel, src, false);
      this.classList.remove('rw--zoom');
      this.lb.setAttribute('aria-hidden', 'true');
      this._zoomT = setTimeout(() => {
        if (!this.zoomed && this.lbStage) {
          this.lbStage.replaceChildren();
          this.lbModel = null;
        }
      }, 950);
      if (hadFocus) this.stage.focus({ preventScroll: true });
    }
  }

  layoutZoom() {
    const wrap = this.lbModel;
    if (!wrap || !this.lbStage) return;
    const fig = wrap.querySelector<HTMLElement>('.rw__figure');
    if (!fig) return;
    const ar = parseFloat(fig.style.getPropertyValue('--rw-ar')) || 0.558;
    const r = this.lbStage.getBoundingClientRect();
    const h = Math.max(160, Math.min(r.height, r.width / ar));
    wrap.style.setProperty('--rw-model-h', Math.round(h) + 'px');
    fig.querySelectorAll('img').forEach((im) => {
      im.sizes = Math.round(h * ar) + 'px';
    });
  }

  flip(wrap: HTMLElement, src: HTMLElement, opening: boolean) {
    if (this.reduce) return;
    const fig = wrap.querySelector<HTMLElement>('.rw__figure');
    if (!fig) return;
    const a = src.getBoundingClientRect();
    const b = fig.getBoundingClientRect();
    if (!a.height || !b.height) return;
    const at = `translate3d(${(a.left - b.left).toFixed(1)}px,${(a.bottom - b.bottom).toFixed(1)}px,0) scale(${(
      a.height / b.height
    ).toFixed(4)})`;
    wrap.style.transformOrigin = '0 100%';
    if (opening) {
      wrap.style.transition = 'none';
      wrap.style.transform = at;
      void wrap.offsetWidth;
      wrap.style.transition = '';
      wrap.style.transform = '';
    } else {
      wrap.style.transform = at;
    }
  }

  pickerOf(card: HTMLElement | null): (HTMLElement & { _card?: HTMLElement; _variants?: { id: number; a: boolean; o: string[] }[] }) | null {
    if (!card) return null;
    return ((card as unknown as { _pk?: HTMLElement })._pk || card.querySelector('[data-rw-picker]')) as HTMLElement | null;
  }

  sheetHost() {
    if (this._host && this._host.isConnected) return this._host;
    const host = document.createElement('div');
    host.className = 'rw-sheet-host';
    const scrim = document.createElement('button');
    scrim.type = 'button';
    scrim.className = 'rw__pick-scrim';
    scrim.tabIndex = -1;
    scrim.setAttribute('aria-hidden', 'true');
    scrim.setAttribute('data-rw-pick-close', '');
    host.appendChild(scrim);
    host.addEventListener('click', (e) => this.onClick(e));
    host.addEventListener('change', (e) => {
      const target = e.target as HTMLElement;
      if (target.matches('[data-rw-option]')) {
        this.onOptionChange(target.closest('[data-rw-picker]'), false);
        this.engage();
      }
    });
    host.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closePickers();
    });
    document.body.appendChild(host);
    this._host = host;
    return host;
  }

  themeHost(host: HTMLElement) {
    const cs = getComputedStyle(this);
    [
      '--rw-panel',
      '--rw-text',
      '--rw-muted',
      '--rw-line',
      '--rw-accent',
      '--rw-on-accent',
      '--rw-btn-bg',
      '--rw-btn-fg',
      '--rw-btn-radius',
      '--rw-pill-radius',
      '--rw-bar-r',
      '--rw-thumb-radius',
      '--rw-pt-size',
      '--rw-price',
      '--rw-opt',
      '--rw-ease',
      '--rw-ease-sheet',
      '--rw-ease-spring',
    ].forEach((v) => host.style.setProperty(v, cs.getPropertyValue(v)));
    host.style.fontFamily = cs.fontFamily;
    host.style.color = cs.color;
  }

  dock(pk: HTMLElement | null) {
    const typed = pk as (HTMLElement & { _card?: HTMLElement }) | null;
    if (typed && typed._card && typed.parentElement !== typed._card) {
      typed._card.appendChild(typed);
    }
  }

  openPicker(card: HTMLElement, open: boolean) {
    const pk = this.pickerOf(card);
    if (!pk) return;
    if (open && this.mobile) {
      this.closePickers(card);
      const host = this.sheetHost();
      this.themeHost(host);
      host.appendChild(pk);
    }
    pk.hidden = !open;
    if (!open) this.dock(pk);
    card.classList.toggle('is-picking', open);
    const btn = card.querySelector('[data-rw-add]');
    btn?.setAttribute('aria-expanded', open ? 'true' : 'false');
    this.syncPicking();
  }

  closePickers(except?: HTMLElement) {
    this.querySelectorAll<HTMLElement>('[data-rw-card].is-picking').forEach((c) => {
      if (c !== except) this.openPicker(c, false);
    });
    this.syncPicking();
  }

  syncPicking() {
    const host = this._host;
    const on = !!(this.mobile && host && host.querySelector('[data-rw-picker]:not([hidden])'));
    this.classList.toggle('rw--picking', on);
    host?.classList.toggle('is-open', on);
  }

  setStill(on: boolean) {
    if (this.still === on) return;
    this.still = on;
    this.classList.toggle('rw--still', on);
    if (!this.morph) this.renderAll();
  }

  headerHeight() {
    let h = 0;
    document.querySelectorAll('.shopify-section-group-header-group, .site-header').forEach((el) => {
      if (el.contains(this)) return;
      const cs = getComputedStyle(el);
      if (cs.display !== 'none' && cs.position !== 'absolute') h += el.getBoundingClientRect().height;
    });
    return Math.round(h);
  }

  wrapN(v: number) {
    const N = this.N;
    return ((v % N) + N) % N;
  }

  put(s: SimItem, x: number, bottom: number, sc: number, o: number, blur: number, z: number) {
    const half = (s.w || 200) * sc * 0.5;
    if (x + half < -4 || x - half > this.W + 4) o = 0;
    const st = s.el.style;
    st.transform = `translate3d(${x.toFixed(2)}px,${(-bottom).toFixed(2)}px,0) translateX(-50%) scale(${sc.toFixed(4)})`;
    st.opacity = o.toFixed(3);
    st.zIndex = String(z);
    st.visibility = o < 0.01 ? 'hidden' : 'visible';
    st.pointerEvents = o < 0.5 ? 'none' : '';
    const bb = Math.round(blur * 10) / 10;
    if (bb !== s.blur) {
      st.filter = bb > 0.05 ? `blur(${bb}px)` : '';
      s.blur = bb;
    }
  }

  placeRing(s: SimItem) {
    const step = TAU / this.N;
    let phi = ((s.a - this.cur) * step) % TAU;
    if (phi > Math.PI) phi -= TAU;
    if (phi < -Math.PI) phi += TAU;
    const z = this.R * (1 - Math.cos(phi));
    const sl = Math.abs(phi) / step;
    const p = (this.P / (this.P + z)) * (1 + (this.fs - 1) * clamp(1 - sl, 0, 1));
    const x = this.cx + this.R * Math.sin(phi) * (this.P / (this.P + z));
    const feet = this.horizon + (this.floor - this.horizon) * (this.P / (this.P + z));
    let blur = 0;
    if (this.blurOn) blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5);
    let o = clamp((Math.cos(phi) + 0.55) / 0.3, 0, 1);
    if (this.still && sl < 0.02) o = 0;
    this.put(s, x, this.H - feet, p, o, blur, Math.round(p * 1000));
  }

  placeClassic(s: SimItem) {
    const C = this.Cl;
    let k = s.x;
    let e = -1;
    if (s.trip) {
      const goal = s.prev;
      const fwd = goal > s.from;
      const u = clamp(Math.abs(s.x - s.from) / (Math.abs(goal - s.from) || 1), 0, 1);
      if (fwd) {
        if (u < 0.5) e = u * 2 * 1.4;
        else k = goal + (1 - u) * 2;
      } else {
        if (u < 0.5) k = s.from + u * 2;
        else e = (1 - u) * 2 * 1.4;
      }
    } else if (k < 0) e = Math.min(-k, 1.4);

    let x: number, b: number, sc: number, o: number, blur = 0, z: number;
    if (e >= 0) {
      x = this.W * (C.ax - C.ex * e);
      b = C.ay - 22 * e;
      sc = 1 + 0.14 * e;
      o = Math.max(0, 1 - e * 1.05);
      if (this.blurOn) blur = 4 * Math.min(e, 1);
      z = 1100;
    } else {
      x = this.W * (C.ax + C.sx * k);
      b = C.ay + C.sy * k;
      sc = Math.pow(C.sr, k);
      o = k <= C.d - 1 ? 1 - 0.13 * k : Math.max(0, (1 - 0.13 * (C.d - 1)) * (C.d - k));
      if (this.blurOn) blur = Math.min(k * 0.9, 3.2);
      if (this.still && Math.abs(k) < 0.02) o = 0;
      z = 1000 - Math.round(k * 10);
    }
    this.put(s, x, b, sc, o, blur, z);
  }

  posLine(k: number) {
    const L = this.L;
    return {
      x: this.W * (L.ax - (L.g1 * (1 - Math.pow(L.r, k))) / (1 - L.r)),
      b: L.ay + L.rise * k,
      s: L.s0 + (1 - L.s0) * Math.pow(L.sr, k),
    };
  }

  placeLine(s: SimItem) {
    const k = clamp(s.x, -1.5, this.N);
    let o: number, blur = 0, z: number;
    let p: { x: number; b: number; s: number };
    if (k >= 0) {
      p = this.posLine(k);
      o = clamp((k - 0.12) / 0.55, 0, 1);
      if (this.blurOn) blur = Math.min(k * 0.55, 2.2);
      z = 1000 - Math.round(k * 10);
    } else {
      p = this.posLine(0);
      p.x += this.W * 0.3 * -k;
      o = 0;
      z = 1;
    }
    if (s.trip) {
      const dist = Math.abs(s.g - s.x);
      const done = Math.abs(s.x - s.from);
      const ghost = clamp(Math.min(dist, done) / 0.55, 0, 1);
      o = o * (1 - 0.78 * ghost);
      blur += 3 * ghost;
      z = 5;
    }
    if (this.motionBlur && !this.mobile) blur += Math.min(Math.abs(s.v) * 0.45, 2);
    this.put(s, p.x, p.b, p.s, o, blur, z);
  }

  renderAll() {
    if (this.mode === 'ring') this.sim.forEach((s) => this.placeRing(s));
    else if (this.mode === 'classic') this.sim.forEach((s) => this.placeClassic(s));
    else this.sim.forEach((s) => this.placeLine(s));
  }

  kick() {
    if (this.raf || !this.visible) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.step);
  }

  step(t: number) {
    const dt = this.last ? Math.min(0.034, (t - this.last) / 1000) : 1 / 60;
    this.last = t;
    let busy = false;
    const K = this.K,
      C = this.C,
      sub = 3,
      h = dt / sub;

    if (this.mode === 'ring' || this.mode === 'scroll') {
      if (this.reduce) {
        this.cur = this.target;
        this.vel = 0;
      } else {
        const k2 = this.mode === 'scroll' ? K * 2.2 : K;
        const c2 = 2 * Math.sqrt(k2);
        for (let j = 0; j < sub; j++) {
          const acc = -k2 * (this.cur - this.target) - c2 * this.vel;
          this.vel += acc * h;
          this.cur += this.vel * h;
        }
      }
      if (Math.abs(this.cur - this.target) > 0.0005 || Math.abs(this.vel) > 0.0005) busy = true;
      else {
        this.cur = this.target;
        this.vel = 0;
      }
      this.renderAll();
    } else {
      const N = this.N;
      for (const s of this.sim) {
        const goal = this.wrapN(s.a - this.target);
        if (Math.abs(goal - s.prev) > N / 2) {
          s.trip = true;
          s.from = s.x;
        }
        s.prev = goal;
        if (this.reduce) {
          s.x = s.g = goal;
          s.v = 0;
          s.trip = false;
          this.mode === 'classic' ? this.placeClassic(s) : this.placeLine(s);
          continue;
        }
        const tau = this.dragging ? 0.016 : s.trip ? 0.1 : 0.03 + this.lag * Math.min(goal, 4);
        s.g += (goal - s.g) * (1 - Math.exp(-dt / tau));
        for (let j = 0; j < sub; j++) {
          const acc = -K * (s.x - s.g) - C * s.v;
          s.v += acc * h;
          s.x += s.v * h;
        }
        if (s.trip && Math.abs(s.x - goal) < 0.02) s.trip = false;
        if (Math.abs(s.x - goal) > 0.0006 || Math.abs(s.v) > 0.0006 || Math.abs(s.g - goal) > 0.0006) busy = true;
        else {
          s.x = s.g = goal;
          s.v = 0;
          s.trip = false;
        }
        this.mode === 'classic' ? this.placeClassic(s) : this.placeLine(s);
      }
    }
    const moving = busy || this.dragging;
    if (moving) this.setStill(false);
    if (moving && this.visible && !document.hidden) this.raf = requestAnimationFrame(this.step);
    else {
      this.raf = null;
      if (!moving) this.setStill(true);
    }
  }

  onScroll() {}

  mod(i: number) {
    const n = this.n;
    return ((i % n) + n) % n;
  }

  moveTo(T: number) {
    this.target = T;
    this.setStill(false);
    this.setIndex(this.mod(Math.round(T)));
  }

  go(i: number) {
    let d = this.mod(i - this.index);
    if (d > this.n / 2) d -= this.n;
    this.moveTo(Math.round(this.target) + d);
  }

  next() {
    this.moveTo(Math.round(this.target) + 1);
  }

  prev() {
    this.moveTo(Math.round(this.target) - 1);
  }

  rankOf(s: SimItem) {
    if (this.mode === 'ring') {
      let k = this.wrapN(s.a - Math.round(this.target));
      if (k > this.N / 2) k -= this.N;
      return k;
    }
    return this.wrapN(s.a - Math.round(this.target));
  }

  replay(el: HTMLElement | null, cls: string) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  setIndex(i: number, opts: { silent?: boolean } = {}) {
    const changed = i !== this.index || opts.silent;
    const was = this.index;
    this.index = i;
    this.kick();
    this.sim.forEach((s) => {
      const k = this.rankOf(s);
      const near = k !== 0 && Math.abs(k) <= (this.mode === 'ring' ? 2 : 3);
      if (s.hit) {
        s.hit.tabIndex = near ? 0 : -1;
        s.hit.setAttribute('aria-hidden', near ? 'false' : 'true');
      }
      if (near) s.el.removeAttribute('aria-hidden');
      else s.el.setAttribute('aria-hidden', 'true');
    });
    if (!changed) return;
    if (this.zoomed && !opts.silent) this.zoom(false);
    if (this.mobile && !opts.silent) this.closePickers();
    this.style.setProperty('--rw-progress', ((i + 1) / this.n).toFixed(3));

    this.heroes.forEach((h, j) => {
      h.classList.toggle('is-on', j === i);
      h.classList.toggle('was', j === was && j !== i && !opts.silent);
      h.setAttribute('aria-hidden', j === i ? 'false' : 'true');
      const z = h.querySelector<HTMLElement>('[data-rw-zoom]');
      if (z) z.tabIndex = j === i ? 0 : -1;
    });
    this.front = this.heroes[i];
    if (!opts.silent && !this.reduce) this.replay(this.stage, 'is-sweep');

    if (this.liveEl && !opts.silent) this.liveEl.textContent = this.heroes[i].dataset.label || '';
    this.ticks.forEach((t, j) => {
      t.setAttribute('aria-current', j === i ? 'true' : 'false');
      t.classList.toggle('is-past', j < i);
    });
    this.panels.forEach((p, j) => {
      const on = j === i;
      p.hidden = !on;
      p.classList.remove('is-in');
      if (on && !opts.silent) {
        void p.offsetWidth;
        p.classList.add('is-in');
      }
    });
    const active = this.panels[i];
    if (this.piecesEl && active) {
      const tpl = active.querySelector('[data-rw-pieces-text]');
      this.piecesEl.textContent = tpl ? tpl.textContent?.trim() || '' : '';
      if (!opts.silent) this.replay(this.piecesEl, 'is-swap');
    }
    this.clearHot();
    this.restartAutoBar();
  }

  hot(n: string, scroll: boolean) {
    this.clearHot();
    const m = this.zoomed ? this.lb : this.front;
    const panel = this.panels[this.index];
    if (!panel) return;
    const pin = m?.querySelector(`[data-rw-pin="${n}"]`);
    const card = panel.querySelector<HTMLElement>(`[data-rw-card="${n}"]`);
    pin?.classList.add('is-hot');
    if (card) {
      card.classList.add('is-hot');
      if (scroll) this.reveal(card);
    }
  }

  reveal(card: HTMLElement) {
    const list = card.parentElement;
    if (!list) return;
    const behavior: ScrollBehavior = this.reduce ? 'auto' : 'smooth';
    if (list.scrollWidth > list.clientWidth + 2) {
      const lr = list.getBoundingClientRect();
      const cr = card.getBoundingClientRect();
      list.scrollTo({ left: list.scrollLeft + (cr.left - lr.left) - 20, behavior });
    } else if (list.scrollHeight > list.clientHeight + 2 && getComputedStyle(list).overflowY !== 'visible') {
      list.scrollTo({ top: card.offsetTop - list.offsetTop - 12, behavior });
    }
  }

  clearHot() {
    this.querySelectorAll('.is-hot').forEach((el) => el.classList.remove('is-hot'));
  }

  play(on: boolean) {
    this.playing = on;
    this.classList.toggle('is-playing', on);
    const btn = this.querySelector('[data-rw-auto]');
    btn?.setAttribute('aria-pressed', on ? 'true' : 'false');
    this.restartAutoBar();
  }

  schedule() {
    clearTimeout(this.autoTimer);
    if (!this.playing) return;
    this.autoTimer = setTimeout(() => {
      if (this.playing && this.visible && !this.dragging && !document.hidden && !this.panelHover && !this.zoomed && !this.engaged) {
        this.next();
      } else {
        this.restartAutoBar();
      }
    }, this.speed);
  }

  restartAutoBar() {
    const t = this.ticks[this.index];
    this.ticks.forEach((x) => x.classList.remove('is-run'));
    if (this.playing && t) {
      void t.offsetWidth;
      t.classList.add('is-run');
    }
    this.schedule();
  }

  initCursor() {
    const c = this.querySelector<HTMLElement>('[data-rw-cursor]');
    if (!c) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      c.remove();
      return;
    }
    this.classList.add('rw--cursor');
    const st = (this._cursor = { x: 0, y: 0, tx: 0, ty: 0, raf: null as number | null });
    const loop = () => {
      const k = this.reduce ? 1 : 0.18;
      st.x += (st.tx - st.x) * k;
      st.y += (st.ty - st.y) * k;
      c.style.transform = `translate3d(${st.x.toFixed(1)}px,${st.y.toFixed(1)}px,0)`;
      st.raf = Math.abs(st.tx - st.x) + Math.abs(st.ty - st.y) > 0.2 ? requestAnimationFrame(loop) : null;
    };
    this.stage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = this.stage.getBoundingClientRect();
      st.tx = e.clientX - r.left;
      st.ty = e.clientY - r.top;
      if (!c.classList.contains('is-on')) {
        st.x = st.tx;
        st.y = st.ty;
        c.classList.add('is-on');
      }
      const target = e.target as HTMLElement;
      const view = !this.dragging && !!target.closest('.rw__zoom');
      c.classList.toggle('is-view', view);
      c.classList.toggle('is-link', !this.dragging && !view && !!target.closest('.rw__pin, .rw__hit'));
      if (!st.raf) st.raf = requestAnimationFrame(loop);
    });
    this.stage.addEventListener('pointerleave', () => c.classList.remove('is-on', 'is-link', 'is-view'));
  }

  bind() {
    let rt: ReturnType<typeof setTimeout>;
    this._onResize = () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        this.measure();
      }, 120);
    };
    window.addEventListener('resize', this._onResize);
    this.ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        const w = Math.round(entry.contentRect.width);
        const h = Math.round(entry.contentRect.height);
        if (w === this._roW && h === this._roH) return;
        this._roW = w;
        this._roH = h;
      }
      if (this._roRaf) cancelAnimationFrame(this._roRaf);
      this._roRaf = requestAnimationFrame(() => {
        this._roRaf = null;
        if (this.isConnected) this.measure();
      });
    });
    this.ro.observe(this.stage);

    this._onVis = () => {
      if (!document.hidden) this.kick();
    };
    document.addEventListener('visibilitychange', this._onVis);
    if (this._bound) return;
    this._bound = true;

    this.addEventListener('click', (e) => this.onClick(e));
    this.addEventListener('change', (e) => {
      const target = e.target as HTMLElement;
      if (target.matches('[data-rw-option]')) {
        this.onOptionChange(target.closest('[data-rw-picker]'), false);
      }
    });
    this.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (this.classList.contains('rw--picking')) {
        const c = this.querySelector<HTMLElement>('[data-rw-card].is-picking');
        this.closePickers();
        c?.querySelector<HTMLElement>('[data-rw-add]')?.focus({ preventScroll: true });
      } else if (this.zoomed) {
        this.zoom(false);
      }
    });

    this.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const card = (e.target as HTMLElement).closest<HTMLElement>('[data-rw-card]');
      if (card && this.contains(card) && card.dataset.rwCard) this.hot(card.dataset.rwCard, false);
    });
    this.addEventListener('pointerout', (e) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('[data-rw-card]');
      if (card && !card.contains(e.relatedTarget as Node)) this.clearHot();
    });

    // RTL keyboard nav: ArrowLeft advances forward, ArrowRight returns
    this.stage.addEventListener('keydown', (e) => {
      const rtl = getComputedStyle(this).direction === 'rtl';
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        rtl ? this.prev() : this.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        rtl ? this.next() : this.prev();
      }
    });

    const panelBox = this.querySelector('.rw__panel');
    if (panelBox) {
      panelBox.addEventListener('pointerenter', (e) => {
        if ((e as PointerEvent).pointerType === 'mouse') this.panelHover = true;
      });
      panelBox.addEventListener('pointerleave', (e) => {
        if ((e as PointerEvent).pointerType === 'mouse') {
          this.panelHover = false;
          this.restartAutoBar();
        }
      });
      panelBox.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('button, a, input, select, label')) this.engage();
      });
      panelBox.addEventListener('change', () => this.engage());
    }

    let acc = 0;
    let lock = 0;
    this.stage.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault();
        const now = performance.now();
        if (now < lock) return;
        acc += e.deltaX;
        if (Math.abs(acc) > 45) {
          (acc < 0) === (this.mode === 'cinema') ? this.next() : this.prev();
          acc = 0;
          lock = now + 520;
        }
      },
      { passive: false }
    );

    const end = (e: PointerEvent) => {
      const d = this.drag;
      if (!d || (e.pointerId !== undefined && e.pointerId !== d.id)) return;
      this.drag = null;
      if (!this.dragging) return;
      this.dragging = false;
      this.classList.remove('is-dragging');
      this.suppress = true;
      setTimeout(() => {
        this.suppress = false;
      }, 60);
      const a = d.samples[0];
      const z = d.samples[d.samples.length - 1];
      const vx = z.time > a.time ? (z.x - a.x) / (z.time - a.time) : 0;
      const sign = this.mode === 'cinema' ? 1 : -1;
      const from = Math.round(d.t);
      if (this.mobile) {
        if (Math.abs(d.dx || 0) > 30 || Math.abs(vx) > 0.3) {
          this.moveTo(from + sign * ((d.dx || vx) > 0 ? 1 : -1));
        } else {
          this.moveTo(from);
        }
        return;
      }
      let i = Math.round(this.target + (sign * vx * 160) / this.unit);
      if (i === from && Math.abs(vx) > 0.3) i += sign * (vx > 0 ? 1 : -1);
      i = clamp(i, from - 2, from + 2);
      this.moveTo(i);
    };

    this.stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      this.drag = { x: e.clientX, y: e.clientY, t: this.target, id: e.pointerId, samples: [{ x: e.clientX, time: e.timeStamp }] };
    });

    this.stage.addEventListener('pointermove', (e) => {
      const d = this.drag;
      if (!d || e.pointerId !== d.id) return;
      if (e.pointerType === 'mouse' && !(e.buttons & 1)) {
        end(e);
        return;
      }
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!this.dragging) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          this.dragging = true;
          this.classList.add('is-dragging');
          try {
            this.stage.setPointerCapture(e.pointerId);
          } catch {}
        } else if (Math.abs(dy) > 10) {
          this.drag = null;
          return;
        } else return;
      }
      d.samples.push({ x: e.clientX, time: e.timeStamp });
      if (d.samples.length > 6) d.samples.shift();
      d.dx = dx;
      this.target = this.mode === 'cinema' ? d.t + dx / this.unit : d.t - dx / this.unit;
      this.kick();
    });

    this.stage.addEventListener('pointerup', end);
    this.stage.addEventListener('pointercancel', end);
    this.stage.addEventListener(
      'click',
      (e) => {
        if (this.suppress) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );

    this.initCursor();
  }

  onClick(e: Event) {
    const t = e.target as HTMLElement;
    let el: HTMLElement | null;
    if (t.closest('[data-rw-pick-close]')) return this.closePickers();
    if (t.closest('[data-rw-zoom-close]')) return this.zoom(false);
    if (this.lb && (t === this.lb || t === this.lbStage)) return this.zoom(false);
    if (t.closest('[data-rw-zoom]')) return this.zoom(true);
    if (t.closest('[data-rw-next]')) return this.next();
    if (t.closest('[data-rw-prev]')) return this.prev();
    if ((el = t.closest('[data-rw-tick]'))) return this.go(parseInt(el.dataset.rwTick || '0', 10));
    if (t.closest('[data-rw-auto]')) {
      if (!this.playing) this.engaged = false;
      return this.play(!this.playing);
    }
    if ((el = t.closest('[data-rw-pin]'))) {
      this.engage();
      if (el.dataset.rwPin) this.hot(el.dataset.rwPin, true);
      return;
    }
    if ((el = t.closest('[data-rw-go]'))) {
      const s = this.sim.find((x) => x.el.contains(el));
      const k = s ? this.rankOf(s) : 0;
      if (k && Math.abs(k) < this.N / 2) this.moveTo(Math.round(this.target) + k);
      else if (!k) this.zoom(true);
      return;
    }
    if ((el = t.closest('[data-rw-confirm]'))) {
      const pk = el.closest<HTMLElement>('[data-rw-picker]') as (HTMLElement & { _card?: HTMLElement }) | null;
      return this.onConfirm((pk && pk._card) || el.closest('[data-rw-card]'));
    }
    if ((el = t.closest('[data-rw-add]'))) return this.onAdd(el.closest('[data-rw-card]'));
    if ((el = t.closest('[data-rw-all]'))) return this.addLookPiece(el.closest('[data-rw-panel]'), el);
  }

  initPickers() {
    this.querySelectorAll<HTMLElement>('[data-rw-picker]').forEach((pk) => {
      const typed = pk as HTMLElement & { _variants?: { id: number; a: boolean; o: string[] }[]; _card?: HTMLElement };
      try {
        const raw = pk.dataset.rwVariants || pk.querySelector('[data-rw-variants]')?.textContent || '[]';
        typed._variants = JSON.parse(raw);
      } catch {
        typed._variants = [];
      }
      typed._card = pk.closest('[data-rw-card]') || undefined;
      if (typed._card) (typed._card as unknown as { _pk?: HTMLElement })._pk = pk;
      this.onOptionChange(pk, true);
    });
  }

  selected(pk: HTMLElement) {
    const groups: Record<string, string> = {};
    pk.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-rw-option]').forEach((inp) => {
      const g = inp.dataset.rwOption || '0';
      if (inp.tagName === 'SELECT') groups[g] = inp.value;
      else if ((inp as HTMLInputElement).checked) groups[g] = inp.value;
    });
    return Object.keys(groups)
      .sort()
      .map((k) => groups[k]);
  }

  onOptionChange(pk: HTMLElement | null, initial: boolean) {
    if (!pk) return;
    const typed = pk as HTMLElement & { _variants?: { id: number; a: boolean; o: string[] }[]; _card?: HTMLElement };
    const card = typed._card || pk.closest<HTMLElement>('[data-rw-card]');
    if (!card) return;
    const sel = this.selected(pk);
    const vs = typed._variants || [];
    const match = vs.find((v) => v.o.every((o, i) => o === sel[i]));
    const btn = pk.querySelector<HTMLButtonElement>('[data-rw-confirm]');
    const label = pk.querySelector<HTMLElement>('[data-rw-confirm-label]');
    const ok = !!(match && match.a);
    if (btn) btn.disabled = !ok;
    if (label) label.textContent = ok ? label.dataset.add || 'إضافة إلى الحقيبة' : this.dataset.msgSoldout || 'غير متاح';
    card.dataset.selected = ok && match ? String(match.id) : '';
    if (!initial) card.dataset.touched = '1';
  }

  msg(panel: HTMLElement | null, text: string) {
    const m = panel?.querySelector('[data-rw-msg]');
    if (m) m.textContent = text || '';
  }

  buzz() {
    if (!this.mobile || this.reduce || typeof navigator.vibrate !== 'function') return;
    try {
      navigator.vibrate(12);
    } catch {}
  }

  async cartAdd(variantId: number) {
    window.dispatchEvent(new CustomEvent('rw:add-to-bag', { detail: { variantId } }));
  }

  onAdd(card: HTMLElement | null) {
    if (!card || card.classList.contains('is-loading')) return;
    const pk = this.pickerOf(card);
    if (!pk) return;
    const open = Boolean(pk.hidden);
    this.openPicker(card, open);
    if (open) {
      const first = pk.querySelector<HTMLElement>('input:checked, select');
      first?.focus({ preventScroll: true });
      if (!this.mobile) this.reveal(card);
    }
  }

  onConfirm(card: HTMLElement | null) {
    if (!card || !card.dataset.selected) return;
    card.dataset.touched = '1';
    this.addCard(card, card.dataset.selected);
  }

  async addCard(card: HTMLElement, id: string) {
    const panel = card.closest<HTMLElement>('[data-rw-panel]');
    card.classList.add('is-loading');
    this.msg(panel, '');
    try {
      await this.cartAdd(Number(id));
      this.markAdded(card);
      this.buzz();
      if (panel) panel.classList.add('is-complete');
    } catch (err) {
      card.classList.remove('is-loading');
      this.msg(panel, err instanceof Error ? err.message : 'تعذرت الإضافة');
    }
  }

  markAdded(card: HTMLElement) {
    card.classList.remove('is-loading', 'is-picking');
    card.classList.add('is-added');
    const pk = this.pickerOf(card);
    if (pk) {
      pk.hidden = true;
      this.dock(pk);
    }
    const btn = card.querySelector('[data-rw-add]');
    if (btn) {
      btn.setAttribute('aria-label', btn.getAttribute('data-added-label') || btn.getAttribute('aria-label') || '');
      btn.removeAttribute('aria-expanded');
    }
    this.syncPicking();
  }

  async addLookPiece(panel: HTMLElement | null, btn: HTMLElement | null) {
    if (!panel) return;
    if (panel.classList.contains('is-complete')) {
      window.dispatchEvent(new CustomEvent('rw:open-bag'));
      return;
    }
    const card = panel.querySelector<HTMLElement>('[data-rw-card]');
    if (!card) return;
    const id = card.dataset.touched ? card.dataset.selected : '';
    if (id) {
      btn?.classList.add('is-loading');
      await this.addCard(card, id);
      btn?.classList.remove('is-loading');
      return;
    }
    this.openPicker(card, true);
    this.msg(panel, (this.dataset.msgChoose || 'اختر المقاس أولاً: [items]').replace('[items]', card.dataset.title || ''));
    this.reveal(card);
  }
}

export function registerRunwayElement() {
  if (!customElements.get('runway-section')) {
    customElements.define('runway-section', RunwaySectionElement);
  }
}

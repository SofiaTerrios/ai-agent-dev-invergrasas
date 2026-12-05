"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Archivo, Instrument_Sans } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import "./aceites.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});
const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

type Scene3D = {
  a: number[];
  b: number[];
  noise: number;
  freq: number;
  cube: number;
  gloss: number;
  x: number;
  y: number;
  s: number;
};

const STATES: Record<string, Scene3D> = {
  hero: { a: [1.0, 0.45, 0.18], b: [0.42, 0.05, 0.02], noise: 0.22, freq: 1.4, cube: 0, gloss: 0.75, x: 0.42, y: 0.05, s: 1.0 },
  crude: { a: [0.95, 0.38, 0.1], b: [0.3, 0.06, 0.01], noise: 0.16, freq: 1.1, cube: 0, gloss: 0.6, x: 0.5, y: 0, s: 0.8 },
  fruit: { a: [1.0, 0.42, 0.2], b: [0.45, 0.06, 0.03], noise: 0.24, freq: 1.6, cube: 0, gloss: 0.7, x: 0.55, y: -0.28, s: 0.65 },
  craw: { a: [0.9, 0.33, 0.08], b: [0.25, 0.04, 0.0], noise: 0.14, freq: 1.0, cube: 0, gloss: 0.55, x: 0.55, y: -0.28, s: 0.65 },
  ref: { a: [1.0, 0.8, 0.3], b: [0.55, 0.28, 0.0], noise: 0.2, freq: 1.8, cube: 0, gloss: 1, x: 0.55, y: -0.28, s: 0.65 },
  box: { a: [1.0, 0.96, 0.86], b: [0.7, 0.6, 0.42], noise: 0.03, freq: 1.0, cube: 0.8, gloss: 0.4, x: 0.55, y: -0.28, s: 0.6 },
  olein: { a: [1.0, 0.82, 0.32], b: [0.6, 0.3, 0.0], noise: 0.3, freq: 2.2, cube: 0, gloss: 1, x: 0.5, y: 0, s: 1.0 },
  olein2: { a: [1.0, 0.84, 0.36], b: [0.62, 0.32, 0.0], noise: 0.4, freq: 2.8, cube: 0, gloss: 1, x: 0, y: 0, s: 0.7 },
  solid: { a: [1.0, 0.96, 0.86], b: [0.72, 0.62, 0.44], noise: 0.025, freq: 1.0, cube: 0.85, gloss: 0.35, x: -0.5, y: 0, s: 0.95 },
  pack: { a: [1.0, 0.8, 0.32], b: [0.58, 0.3, 0.0], noise: 0.18, freq: 1.6, cube: 0, gloss: 0.9, x: 0.75, y: 0.55, s: 0.35 },
  final: { a: [1.0, 0.78, 0.28], b: [0.55, 0.26, 0.0], noise: 0.26, freq: 2.0, cube: 0, gloss: 1, x: 0, y: 0.05, s: 0.85 },
};
const KEYS = ["noise", "freq", "cube", "gloss", "x", "y", "s"] as const;

const NOISE_GLSL = `vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);vec4 norm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;

const VERT = `
    uniform float uTime,uNoise,uFreq,uCube;varying vec3 vN;varying vec3 vV;
    vec3 shape(vec3 p){vec3 s=normalize(p);vec3 a=abs(s);float m=max(a.x,max(a.y,a.z));vec3 c=mix(s/m,s*1.25,.22)*.8;
      vec3 base=mix(s,c,uCube);float n=snoise(s*uFreq+uTime*.32)+.35*snoise(s*uFreq*2.3-uTime*.21);return base*(1.+n*uNoise);}
    void main(){vec3 s=normalize(position);vec3 t=normalize(cross(s,vec3(.01,1.,.02)));vec3 b=cross(s,t);float e=.012;
      vec3 p0=shape(s);vec3 p1=shape(s+t*e);vec3 p2=shape(s+b*e);vec3 n=normalize(cross(p1-p0,p2-p0));if(dot(n,p0)<0.)n=-n;
      vN=normalize(normalMatrix*n);vec4 mv=modelViewMatrix*vec4(p0,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;

const FRAG = `uniform vec3 uA,uB;uniform float uGloss;varying vec3 vN;varying vec3 vV;
    void main(){vec3 N=normalize(vN);vec3 V=normalize(vV);float ndv=max(dot(N,V),0.);
      vec3 L1=normalize(vec3(.6,.8,.7));vec3 L2=normalize(vec3(-.8,-.3,.4));
      float d=max(dot(N,L1),0.);vec3 col=mix(uB,uA,smoothstep(0.,1.,d*.85+.2));
      col+=uA*.35*pow(1.-ndv,1.6)*vec3(1.,.9,.7);
      float sh=mix(18.,140.,uGloss);float sp=pow(max(dot(N,normalize(L1+V)),0.),sh)*mix(.25,1.5,uGloss);
      float sp2=pow(max(dot(N,normalize(L2+V)),0.),sh*.6)*.35*uGloss;
      vec3 R=reflect(-V,N);float env=smoothstep(.35,.95,R.y)*.28*uGloss+smoothstep(.9,1.,sin(R.x*7.+R.y*3.))*.12*uGloss;
      col+=vec3(1.,.97,.88)*(sp+env)+vec3(1.,.8,.5)*sp2;
      gl_FragColor=vec4(col,1.);}`;

const esc = (c: string) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : c);
const WORDS = ["Fritura", "Panadería", "Repostería", "Restaurantes", "Snacks", "Distribuidores", "Galletería", "Comidas rápidas"];

function marqueeHTML(off: number) {
  let s = "";
  for (let k = 0; k < 2; k++) {
    s += WORDS.map((w, i) => `<span class="${(i + off) % 2 ? "o" : ""}">${w} ·</span>`).join("");
  }
  return s;
}

export default function AceitesLanding() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
    const qa = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(pointer: fine)").matches;
    const cleanups: Array<() => void> = [];

    gsap.registerPlugin(ScrollTrigger);

    /* ---------- texto dividido en letras ---------- */
    qa(".split").forEach((el) => {
      const t = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim();
      el.setAttribute("aria-label", t);
      el.innerHTML = t
        .split(/\s+/)
        .map((w) => '<span class="w" aria-hidden="true">' + [...w].map((c) => '<span class="c">' + esc(c) + "</span>").join("") + "</span>")
        .join(" ");
    });

    /* ---------- marquesina ---------- */
    const r1 = q("#r1");
    const r2 = q("#r2");
    r1.innerHTML = marqueeHTML(0);
    r2.innerHTML = marqueeHTML(1);

    /* ---------- nav ---------- */
    const nav = q("#nav");
    const onScrollNav = () => nav.classList.toggle("solid", window.scrollY > 40);
    onScrollNav();
    addEventListener("scroll", onScrollNav, { passive: true });
    cleanups.push(() => removeEventListener("scroll", onScrollNav));

    /* ---------- gota 3D ---------- */
    const cur: Scene3D = JSON.parse(JSON.stringify(STATES.hero));
    let tgt: Scene3D = STATES.hero;
    const setState = (n: string) => {
      if (STATES[n]) tgt = STATES[n];
    };

    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = (e.clientY / innerHeight) * 2 - 1;
    };
    addEventListener("pointermove", onPointer, { passive: true });
    cleanups.push(() => removeEventListener("pointermove", onPointer));

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: q<HTMLCanvasElement>("#gl"), antialias: true, alpha: true });
    } catch {
      root.classList.add("fallback");
    }

    if (renderer) {
      const rd = renderer;
      rd.setPixelRatio(Math.min(devicePixelRatio, 2));
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      cam.position.z = 6;

      const U = {
        uTime: { value: 0 },
        uNoise: { value: 0.2 },
        uFreq: { value: 1.4 },
        uCube: { value: 0 },
        uGloss: { value: 0.8 },
        uA: { value: new THREE.Color() },
        uB: { value: new THREE.Color() },
      };
      const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: NOISE_GLSL + VERT, fragmentShader: FRAG });
      const geo = new THREE.IcosahedronGeometry(1, 64);
      const drop = new THREE.Mesh(geo, mat);
      scene.add(drop);

      // gotitas flotantes
      const N = reduce ? 0 : 260;
      const pos = new Float32Array(N * 3);
      const sz = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 14;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
        sz[i] = Math.random() * 1.5 + 0.5;
      }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      pg.setAttribute("sz", new THREE.BufferAttribute(sz, 1));
      const pm = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uT: { value: 0 }, uC: U.uA, uPR: { value: rd.getPixelRatio() } },
        vertexShader: `attribute float sz;uniform float uT,uPR;varying float a;void main(){vec3 p=position;p.y=mod(p.y+uT*.12*sz+5.,10.)-5.;p.x+=sin(uT*.3+p.y)*.15;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=sz*7.*uPR*(4./-mv.z);a=.25+.35*sz/2.;gl_Position=projectionMatrix*mv;}`,
        fragmentShader: `uniform vec3 uC;varying float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(uC,a*smoothstep(.5,.0,d));}`,
      });
      const pts = new THREE.Points(pg, pm);
      scene.add(pts);

      const resize = () => {
        const w = innerWidth;
        const h = innerHeight;
        rd.setSize(w, h, false);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
      };
      resize();
      addEventListener("resize", resize);

      const halfH = Math.tan(THREE.MathUtils.degToRad(17.5)) * 6;
      let last = performance.now();
      let t = 0;
      let raf = 0;
      const loop = (now: number) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        t += reduce ? 0 : dt;
        const k = 1 - Math.pow(0.025, dt);
        for (const key of KEYS) cur[key] += (tgt[key] - cur[key]) * k;
        for (let i = 0; i < 3; i++) {
          cur.a[i] += (tgt.a[i] - cur.a[i]) * k;
          cur.b[i] += (tgt.b[i] - cur.b[i]) * k;
        }
        pointer.sx += (pointer.x - pointer.sx) * k;
        pointer.sy += (pointer.y - pointer.sy) * k;
        const mob = innerWidth < 860;
        const halfW = halfH * cam.aspect;
        U.uTime.value = t;
        U.uNoise.value = cur.noise;
        U.uFreq.value = cur.freq;
        U.uCube.value = cur.cube;
        U.uGloss.value = cur.gloss;
        U.uA.value.setRGB(cur.a[0], cur.a[1], cur.a[2]);
        U.uB.value.setRGB(cur.b[0], cur.b[1], cur.b[2]);
        const sc = cur.s * (mob ? 0.62 : 1) * Math.min(1, halfW / 1.6);
        drop.scale.setScalar(sc);
        drop.position.set(mob ? cur.x * 0.25 * halfW : cur.x * halfW, mob ? 0.38 * halfH : -cur.y * halfH, 0);
        drop.rotation.y = t * 0.15 + scrollY * 0.0016 + pointer.sx * 0.5;
        drop.rotation.x = scrollY * 0.0006 + pointer.sy * 0.4;
        pm.uniforms.uT.value = t;
        pts.position.y = scrollY * 0.0015;
        pts.rotation.y = pointer.sx * 0.08;
        rd.render(scene, cam);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);

      cleanups.push(() => {
        cancelAnimationFrame(raf);
        removeEventListener("resize", resize);
        geo.dispose();
        mat.dispose();
        pg.dispose();
        pm.dispose();
        rd.dispose();
      });
    }

    /* ---------- letras del hero reaccionan al mouse ---------- */
    const heroChars = qa("#heroTitle .c");
    if (fine && !reduce) {
      let mx = -999;
      let my = -999;
      const onMove = (e: PointerEvent) => {
        mx = e.clientX;
        my = e.clientY;
      };
      addEventListener("pointermove", onMove, { passive: true });
      let raf2 = 0;
      const tick = () => {
        if (scrollY < innerHeight) {
          for (const c of heroChars) {
            const r = c.getBoundingClientRect();
            const d = Math.hypot(r.left + r.width / 2 - mx, r.top + r.height / 2 - my);
            const f = Math.max(0, 1 - d / 320);
            c.style.fontVariationSettings = `"wdth" ${(112 + 13 * f).toFixed(1)},"wght" ${(800 + 100 * f).toFixed(0)}`;
            c.style.translate = `0 ${(-f * 14).toFixed(1)}px`;
          }
        }
        raf2 = requestAnimationFrame(tick);
      };
      raf2 = requestAnimationFrame(tick);
      cleanups.push(() => {
        cancelAnimationFrame(raf2);
        removeEventListener("pointermove", onMove);
      });
    }

    /* ---------- historia con scroll ---------- */
    const ctx = gsap.context(() => {
      qa("[data-state]").forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => setState(el.dataset.state!),
          onEnterBack: () => setState(el.dataset.state!),
        });
      });
      ScrollTrigger.create({ trigger: q(".hero"), start: "top top", end: "bottom 40%", onEnterBack: () => setState("hero") });

      if (!reduce) {
        const bar = q("#bar");
        gsap.from(heroChars, { yPercent: 115, rotate: 8, duration: 1.1, ease: "expo.out", stagger: 0.035, delay: 0.15 });
        gsap.from(q(".hero-foot"), { y: 30, opacity: 0, duration: 1, delay: 0.8, ease: "power3.out" });
        // el punto de partida va explícito: si no, GSAP toma la posición oculta de la entrada
        gsap.fromTo(
          qa("#heroTitle .l1 .c"),
          { yPercent: 0, rotate: 0, opacity: 1 },
          {
            yPercent: (i: number) => -40 - (i % 3) * 35,
            rotate: (i: number) => (i % 2 ? -1 : 1) * 10,
            opacity: 0,
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: q(".hero"), start: "top top", end: "bottom top", scrub: true },
          },
        );
        gsap.fromTo(
          qa("#heroTitle .l2 .c"),
          { xPercent: 0, opacity: 1 },
          {
            xPercent: (i: number) => (i - 5) * 30,
            opacity: 0,
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: q(".hero"), start: "15% top", end: "bottom top", scrub: true },
          },
        );
        gsap.to(q("#fillA"), {
          backgroundPosition: "0% 0",
          ease: "none",
          scrollTrigger: { trigger: q(".statement"), start: "top 70%", end: "bottom 70%", scrub: true },
        });
        qa(".rv").forEach((h) =>
          gsap.from(h.querySelectorAll(".c"), {
            yPercent: 110,
            rotate: 6,
            stagger: 0.025,
            ease: "power3.out",
            scrollTrigger: { trigger: h, start: "top 88%", end: "top 45%", scrub: 1 },
          }),
        );
        qa(".prod .lead,.prod .brand,.spec,.uses li").forEach((el) =>
          gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } }),
        );

        // proceso horizontal anclado
        const track = q("#track");
        const dist = () => Math.max(0, track.scrollWidth - innerWidth);
        const sub = ["fruit", "craw", "ref", "box"];
        gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: q("#proceso"),
            pin: true,
            scrub: 1,
            start: "top top",
            end: () => "+=" + (dist() + innerHeight * 0.6),
            invalidateOnRefresh: true,
            onUpdate: (s) => {
              bar.style.transform = `scaleX(${s.progress})`;
              setState(sub[Math.min(3, Math.floor(s.progress * 4))]);
            },
            onLeave: () => setState("olein"),
            onEnterBack: () => setState("fruit"),
            onLeaveBack: () => setState("crude"),
          },
        });

        // marquesina movida por la velocidad del scroll
        let x1 = 0;
        let x2 = 0;
        let boost = 0;
        ScrollTrigger.create({
          trigger: q(".marq"),
          start: "top bottom",
          end: "bottom top",
          onUpdate: (s) => {
            boost = Math.min(18, Math.abs(s.getVelocity()) / 120);
          },
        });
        const marqTick = () => {
          boost *= 0.92;
          const sp = 0.6 + boost;
          const w1 = r1.scrollWidth / 2;
          const w2 = r2.scrollWidth / 2;
          x1 = (x1 - sp) % w1;
          x2 = (x2 + sp) % w2;
          r1.style.transform = `translateX(${x1}px)`;
          r2.style.transform = `translateX(${x2 - w2}px)`;
        };
        gsap.ticker.add(marqTick);
        cleanups.push(() => gsap.ticker.remove(marqTick));

        // la caneca se llena con el scroll
        gsap.fromTo([q("#liq"), q("#wave")], { y: 0 }, { y: -250, ease: "none", scrollTrigger: { trigger: q(".pack"), start: "top 75%", end: "center 40%", scrub: true } });
        gsap.to(q("#wave"), { x: -150, duration: 2.4, ease: "none", repeat: -1 });
        gsap.from(qa(".cta .contact div"), { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, scrollTrigger: { trigger: q(".contact"), start: "top 90%" } });
      } else {
        gsap.set([q("#liq"), q("#wave")], { y: -250 });
        q("#fillA").style.backgroundPosition = "0 0";
      }
    }, root);

    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    /* ---------- la caneca se inclina hacia el puntero ---------- */
    const canWrap = q("#can");
    const canSvg = q<SVGSVGElement>("#can svg");
    const onCanMove = (e: PointerEvent) => {
      const r = canWrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      canSvg.style.transform = `rotateY(${px * 28}deg) rotateX(${-py * 22}deg)`;
    };
    const onCanLeave = () => {
      canSvg.style.transform = "";
    };
    if (fine && !reduce) canWrap.addEventListener("pointermove", onCanMove);
    canWrap.addEventListener("pointerleave", onCanLeave);
    cleanups.push(() => {
      canWrap.removeEventListener("pointermove", onCanMove);
      canWrap.removeEventListener("pointerleave", onCanLeave);
    });

    return () => {
      ctx.revert();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div ref={rootRef} className={`ig ${archivo.variable} ${instrument.variable}`}>
      <canvas id="gl" aria-hidden="true" />

      <header className="nav" id="nav">
        <a className="logo" href="#top" aria-label="Invergrasas, inicio">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 3c5 7 9 11.5 9 17a9 9 0 0 1-18 0c0-5.5 4-10 9-17z" fill="#f2b632" />
            <path d="M12 21a4 4 0 0 0 4 4" stroke="#0c2117" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </svg>
          Invergrasas
        </a>
        <nav aria-label="Principal">
          <a href="#proceso">Proceso</a>
          <a href="#oleina">Oleína</a>
          <a href="#rbd">Palma RBD</a>
          <a href="#contacto">Contacto</a>
        </nav>
        <div className="nav-actions">
          <Link className="btn ghost" href="/login">Ingresar</Link>
          <a className="btn cotizar" href="#contacto">Cotizar</a>
        </div>
      </header>

      <section className="band hero" id="top">
        <div className="wrap" style={{ width: "100%" }}>
          <h1 id="heroTitle">
            <span className="split l1">Oleína</span>
            <span className="split l2 hollow">&amp; palma RBD</span>
          </h1>
          <div className="hero-foot">
            <div>
              <p>
                <b>Invergrasas S.A.S.</b> lleva aceite de palma refinado, blanqueado y desodorizado desde el fruto hasta tu cocina o tu planta, empacado en canecas listas para trabajar.
              </p>
              <div className="hero-cta">
                <a className="btn" href="#contacto">Cotizar</a>
                <Link className="btn ghost" href="/login">Ingresar</Link>
              </div>
            </div>
            <div className="scroll-hint"><i />Baja para ver la transformación</div>
          </div>
        </div>
      </section>

      <section className="band statement" data-state="crude">
        <div className="wrap" style={{ width: "100%" }}>
          <p>
            <span className="fill" id="fillA">
              Cada gota empieza roja, en el fruto de la palma, y termina <em>dorada</em> y limpia en tu freidora.
            </span>
          </p>
        </div>
      </section>

      <section className="band proc" id="proceso" aria-label="Proceso">
        <div className="proc-head">
          <h2 className="split rv">Del fruto a la caneca</h2>
          <span>Desliza: el proceso avanza con tu scroll</span>
        </div>
        <div className="track" id="track">
          <article className="step"><span className="tag" style={{ background: "#e4532a", color: "#1d0700" }}>Origen</span><h3 style={{ color: "#ff7a45" }}>Fruto</h3><p>Racimos de palma de aceite cosechados en plantaciones colombianas. De la pulpa naranja sale el aceite crudo.</p></article>
          <article className="step"><span className="tag" style={{ background: "#b8400f", color: "#fff3e8" }}>Materia prima</span><h3 style={{ color: "#e8702c" }}>Crudo</h3><p>Aceite de palma crudo, rico en carotenos: por eso su color rojo intenso. Invergrasas lo compra directamente.</p></article>
          <article className="step"><span className="tag" style={{ background: "#f2b632", color: "#1d1404" }}>Transformación</span><h3 style={{ color: "#f2b632" }}>RBD</h3><p>Refinado, blanqueado y desodorizado: sin olor, sin sabor fuerte y con color claro. Luego se fracciona en oleína líquida y en grasa sólida.</p></article>
          <article className="step"><span className="tag" style={{ background: "#fff6df", color: "#1d1404" }}>Entrega</span><h3 style={{ color: "#fff6df" }}>Caneca</h3><p>Recibimos el aceite a granel y lo empacamos en canecas selladas, listas para tu cocina, panadería o planta.</p></article>
        </div>
        <div className="bar"><i id="bar" /></div>
      </section>

      <section className="band prod" id="oleina" data-state="olein">
        <div className="wrap">
          <div className="txt">
            <span className="kicker">Líquida a temperatura ambiente</span>
            <h2 className="split rv">Oleína</h2>
            <p className="brand">Savory · oleína de palma alto oleico</p>
            <p className="lead">La fracción líquida del aceite de palma. Aguanta frituras largas y repetidas, no deja sabor y se ve clara en la caneca, incluso en clima frío.</p>
            <div className="specs">
              <div className="spec"><b>≤ 0,1 %</b><span>Ácidos grasos libres</span></div>
              <div className="spec"><b>≤ 10 °C</b><span>Punto de nube</span></div>
              <div className="spec"><b>20 L</b><span>Caneca sellada</span></div>
            </div>
            <ul className="uses"><li>Fritura profunda</li><li>Restaurantes</li><li>Comidas rápidas</li><li>Industria de snacks</li></ul>
            <p className="note">Valores de referencia de la industria; reemplazar por la ficha técnica de Invergrasas.</p>
          </div>
        </div>
      </section>

      <section className="marq" aria-label="Usos" data-state="olein2">
        <div className="row" id="r1" />
        <div className="row" id="r2" />
      </section>

      <section className="band prod right" id="rbd" data-state="solid">
        <div className="wrap">
          <div className="txt">
            <span className="kicker" style={{ color: "#fff6df" }}>Sólida, cremosa, estable</span>
            <h2 className="split rv">Palma RBD</h2>
            <p className="brand">Palmaterra · aceite sólido de palma RBD</p>
            <p className="lead">Grasa de palma refinada, de textura sólida y color marfil. Da estructura y crocancia a masas, hojaldres y productos de panadería, y no se enrancia fácilmente.</p>
            <div className="specs">
              <div className="spec"><b>≤ 0,1 %</b><span>Ácidos grasos libres</span></div>
              <div className="spec"><b>33–39 °C</b><span>Punto de fusión</span></div>
              <div className="spec"><b>50–55</b><span>Índice de yodo</span></div>
            </div>
            <ul className="uses"><li>Panadería</li><li>Galletería</li><li>Repostería</li><li>Fritura industrial</li></ul>
            <p className="note">Valores de referencia de la industria; reemplazar por la ficha técnica de Invergrasas.</p>
          </div>
        </div>
      </section>

      <section className="band pack" data-state="pack">
        <div className="wrap">
          <div className="can" id="can">
            <svg viewBox="0 0 360 440" role="img" aria-label="Caneca de 20 litros de Invergrasas llenándose de aceite">
              <defs>
                <clipPath id="body"><path d="M40 92q0-22 22-22h236q22 0 22 22v300q0 26-26 26H66q-26 0-26-26z" /></clipPath>
                <linearGradient id="oil" x1="0" x2="1"><stop offset="0" stopColor="#c47a06" /><stop offset=".45" stopColor="#ffd25e" /><stop offset="1" stopColor="#d88f0c" /></linearGradient>
                <linearGradient id="hdpe" x1="0" x2="1"><stop offset="0" stopColor="#e8e2d2" /><stop offset=".4" stopColor="#fffdf6" /><stop offset="1" stopColor="#d7d0bd" /></linearGradient>
              </defs>
              <path d="M232 70V30q0-14 14-14h40q14 0 14 14v40h-22V40h-24v30z" fill="#e2dccb" />
              <rect x="70" y="40" width="64" height="34" rx="8" fill="#f2b632" />
              <path d="M40 92q0-22 22-22h236q22 0 22 22v300q0 26-26 26H66q-26 0-26-26z" fill="url(#hdpe)" opacity=".55" />
              <g clipPath="url(#body)">
                <rect id="liq" x="30" y="420" width="300" height="360" fill="url(#oil)" />
                <path id="wave" d="M30 420q37-12 75 0t75 0 75 0 75 0v20H30z" fill="#ffe08a" />
              </g>
              <path d="M40 92q0-22 22-22h236q22 0 22 22v300q0 26-26 26H66q-26 0-26-26z" fill="none" stroke="#fffaf0" strokeWidth="3" opacity=".8" />
              <rect x="76" y="196" width="208" height="118" rx="14" fill="#0c2117" />
              <text x="180" y="244" textAnchor="middle" fill="#f6efdc" fontFamily="Archivo" fontWeight="800" fontSize="26" style={{ fontVariationSettings: "'wdth' 125" }}>INVERGRASAS</text>
              <text x="180" y="284" textAnchor="middle" fill="#f2b632" fontFamily="Archivo" fontWeight="700" fontSize="30">20 L</text>
              <path d="M70 100v270" stroke="#fff" strokeWidth="10" strokeLinecap="round" opacity=".35" />
            </svg>
          </div>
          <div>
            <h2 className="split rv">Empacado para trabajar</h2>
            <p>Llenamos cada caneca en nuestra planta a partir de aceite refinado a granel. Mueve el mouse sobre la caneca y sigue bajando para llenarla.</p>
            <ul className="ticks">
              {["Canecas selladas de 20 L", "Despachos a restaurantes, panaderías y distribuidores", "Factura electrónica con IVA"].map((t) => (
                <li key={t}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f2b632" strokeWidth="2.4" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="band cta" id="contacto" data-state="final">
        <div className="wrap" style={{ width: "100%" }}>
          <h2 className="split rv">Hablemos de tu pedido</h2>
          <p>Cuéntanos qué producto necesitas y cuántas canecas al mes, y te enviamos una cotización.</p>
          <div className="cta-btns">
            <a className="btn" href="mailto:comercial@invergrasas.com">
              Pedir cotización
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
            <Link className="btn ghost" href="/login">Ingresar</Link>
          </div>
          <div className="contact">
            <div><span>Teléfono</span><b>+57 300 000 0000</b></div>
            <div><span>Correo</span><b>comercial@invergrasas.com</b></div>
            <div><span>Ciudad</span><b>Bogotá, Colombia</b></div>
          </div>
        </div>
      </section>
      <footer className="ig-footer">
        <span>© {new Date().getFullYear()} Invergrasas S.A.S.</span>
        <span>Oleína y aceite de palma RBD · Colombia</span>
      </footer>
    </div>
  );
}

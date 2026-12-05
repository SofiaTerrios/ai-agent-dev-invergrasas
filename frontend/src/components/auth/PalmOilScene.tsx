"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Radianes por segundo: una vuelta completa cada 24 s
const VELOCIDAD = (Math.PI * 2) / 24;

// Perfil de revolución (radio, altura) suavizado
const perfil = (puntos: [number, number][]) =>
  new THREE.SplineCurve(puntos.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(48);

function crearBorde(radio: number, grosor: number, altura: number) {
  const borde = new THREE.Mesh(
    new THREE.TorusGeometry(radio, grosor, 16, 128),
    new THREE.MeshPhysicalMaterial({ color: 0xfff6dd, roughness: 0.05, transparent: true, opacity: 0.65, clearcoat: 1, envMapIntensity: 2 }),
  );
  borde.rotation.x = Math.PI / 2;
  borde.position.y = altura;
  borde.renderOrder = 3;
  return borde;
}

function crearTazon() {
  const g = new THREE.Group();
  const vidrio = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.03,
    metalness: 0,
    transparent: true,
    opacity: 0.2,
    clearcoat: 1,
    envMapIntensity: 2.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const pared = new THREE.Mesh(
    new THREE.LatheGeometry(perfil([[0.01, 0], [0.75, 0.02], [1.18, 0.22], [1.45, 0.55], [1.56, 0.98]]), 96),
    vidrio,
  );
  pared.renderOrder = 2;
  const borde = crearBorde(1.56, 0.035, 0.98);

  const aceite = new THREE.MeshPhysicalMaterial({
    color: 0x2a1a00,
    emissive: 0xe89400,
    emissiveIntensity: 0.8,
    envMapIntensity: 0.25,
    roughness: 0.08,
    clearcoat: 1,
    transparent: true,
    opacity: 0.9,
  });
  const cuerpo = new THREE.Mesh(
    new THREE.LatheGeometry(perfil([[0.01, 0.06], [0.72, 0.08], [1.12, 0.26], [1.35, 0.52], [1.42, 0.7]]), 96),
    aceite,
  );
  const superficie = new THREE.Mesh(
    new THREE.CircleGeometry(1.42, 96),
    new THREE.MeshPhysicalMaterial({ color: 0x000000, emissive: 0xffbc0a, emissiveIntensity: 0.92, roughness: 0.08, envMapIntensity: 0.25, specularIntensity: 0.5 }),
  );
  superficie.rotation.x = -Math.PI / 2;
  superficie.position.y = 0.7;

  g.add(cuerpo, superficie, pared, borde);
  return g;
}

// Fruto de palma: casi negro en la punta y rojo anaranjado en la base
function crearFruto(largo: number, grosor: number) {
  const geo = new THREE.SphereGeometry(1, 48, 32);
  const pos = geo.attributes.position;
  const colores = new Float32Array(pos.count * 3);
  const oscuro = new THREE.Color(0x24070c);
  const rojo = new THREE.Color(0x9e1d12);
  const naranja = new THREE.Color(0xe0521a);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const afinado = 1 - 0.18 * Math.max(0, y);
    pos.setXYZ(i, pos.getX(i) * grosor * afinado, y * largo, pos.getZ(i) * grosor * afinado);
    const t = THREE.MathUtils.clamp((y + 1) / 2 + Math.sin(pos.getX(i) * 9) * 0.04, 0, 1);
    if (t < 0.4) c.lerpColors(naranja, rojo, t / 0.4);
    else c.lerpColors(rojo, oscuro, THREE.MathUtils.smoothstep(t, 0.45, 0.85));
    colores.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  const fruto = new THREE.Group();
  const piel = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 }));
  const corona = new THREE.Mesh(
    new THREE.CylinderGeometry(grosor * 0.24, grosor * 0.34, 0.09, 9),
    new THREE.MeshStandardMaterial({ color: 0x8a4f22, roughness: 0.95, flatShading: true }),
  );
  corona.position.y = -largo - 0.01;
  fruto.add(piel, corona);
  return fruto;
}

function crearHoja() {
  const g = new THREE.Group();
  const tallo = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.9, 0.5, -0.9),
    new THREE.Vector3(0.9, 1.05, -1.55),
    new THREE.Vector3(-0.1, 1.45, -1.75),
    new THREE.Vector3(-1.15, 1.55, -1.7),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(tallo, 48, 0.028, 8), new THREE.MeshStandardMaterial({ color: 0x9a8a3a, roughness: 0.6 })));

  const forma = new THREE.Shape();
  forma.moveTo(0, 0);
  forma.quadraticCurveTo(0.1, 0.45, 0, 1.4);
  forma.quadraticCurveTo(-0.1, 0.45, 0, 0);
  const lamina = new THREE.ShapeGeometry(forma, 16);
  const tonos = [0x3f7d2c, 0x55953a, 0x2f6624];
  for (let i = 0; i < 13; i++) {
    const t = 0.08 + (i / 12) * 0.9;
    const punto = tallo.getPointAt(t);
    for (const lado of [1, -1]) {
      const hoja = new THREE.Mesh(lamina, new THREE.MeshStandardMaterial({ color: tonos[(i + (lado > 0 ? 0 : 1)) % 3], roughness: 0.5, side: THREE.DoubleSide }));
      hoja.position.copy(punto);
      const escala = 0.55 + Math.sin(t * Math.PI) * 0.65;
      hoja.scale.set(1, lado > 0 ? escala : escala * 0.6, 1);
      hoja.rotation.set(lado > 0 ? -0.25 : 0.5, 0, lado > 0 ? 0.15 + t * 0.75 : 2.2 + t * 0.55);
      g.add(hoja);
    }
  }
  return g;
}

// Sombra suave bajo la composición, con un reflejo dorado
function crearSombra() {
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 256;
  const ctx = lienzo.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
  grad.addColorStop(0, "rgba(255,180,30,0.34)");
  grad.addColorStop(0.5, "rgba(0,0,0,0.22)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -0.02;
  return sombra;
}

// x, y, z, giro en y, inclinación, largo
const FRUTOS: [number, number, number, number, number, number][] = [
  [-1.75, 0.27, 0.65, 0.5, 1.45, 0.42],
  [-1.2, 0.27, 1.25, -0.4, 1.55, 0.43],
  [-0.45, 0.27, 1.68, 1.1, 1.6, 0.41],
  [0.4, 0.26, 1.82, -1.3, 1.5, 0.4],
  [-1.85, 0.27, -0.15, 0.15, 1.6, 0.4],
  [-1.28, 0.68, 0.82, 0.9, 1.0, 0.4],
  [-0.72, 0.66, 1.4, -0.9, 1.15, 0.39],
  [-1.7, 0.66, 0.32, -0.2, 1.3, 0.37],
];

// Modelo hecho en Blender. Se escala para que el tazón mida lo mismo que el de código
const MODELO = "/models/aceite_palma.glb";
const ESCALA_MODELO = 1.56 / 0.1015;

async function cargarModelo() {
  const { scene } = await new GLTFLoader().loadAsync(MODELO);
  scene.scale.setScalar(ESCALA_MODELO);
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = o.material as THREE.MeshPhysicalMaterial;
    // con transmisión, el aceite no se vería a través del vidrio: se usa transparencia simple
    if (m.name === "Vidrio") {
      Object.assign(m, { transmission: 0, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.FrontSide, clearcoat: 1, envMapIntensity: 1.4 });
      o.renderOrder = 2;
    }
    if (m.name === "Aceite_palma") {
      Object.assign(m, { transmission: 0, transparent: false, opacity: 1, side: THREE.FrontSide, clearcoat: 0.2, envMapIntensity: 0.15, emissiveIntensity: 0.8, specularIntensity: 0.3 });
      m.color.set(0x1a0f00);
      m.emissive.set(0xe88c00);
    }
  });
  // el borde se mide sobre el tazón del archivo, que no está en el origen
  scene.updateMatrixWorld(true);
  const tazon = scene.getObjectByName("Tazon_vidrio");
  if (tazon) {
    const limites = new THREE.Box3().setFromObject(tazon);
    const centro = limites.getCenter(new THREE.Vector3());
    const radio = (limites.max.x - limites.min.x) / 2;
    const borde = crearBorde(radio - 0.012, 0.035, limites.max.y);
    borde.position.x = centro.x;
    borde.position.z = centro.z;
    scene.attach(borde); // pasa de unidades de la escena a las del modelo
  }
  return scene;
}

function crearComposicion() {
  const g = new THREE.Group();
  g.add(crearTazon(), crearHoja());
  for (const [x, y, z, giro, inclinacion, largo] of FRUTOS) {
    const fruto = crearFruto(largo, largo * 0.66);
    fruto.position.set(x, y, z);
    fruto.rotation.set(0, giro, inclinacion, "YXZ");
    g.add(fruto);
  }
  return g;
}

export default function PalmOilScene({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const caja = ref.current;
    if (!caja) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // sin WebGL el formulario funciona igual
    }
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y";
    caja.appendChild(renderer.domElement);

    const escena = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const entorno = pmrem.fromScene(new RoomEnvironment(), 0.04);
    escena.environment = entorno.texture;
    escena.environmentIntensity = 0.7;
    const sol = new THREE.DirectionalLight(0xfff0cc, 1.5);
    sol.position.set(3, 5, 4);
    const contra = new THREE.DirectionalLight(0xffa640, 1.2);
    contra.position.set(-4, 2, -3);
    escena.add(sol, contra);

    const composicion = new THREE.Group();
    composicion.add(crearSombra());
    escena.add(composicion);

    const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    const mira = new THREE.Vector3(0, 0.8, 0);
    // medio alto y medio ancho que deben caber en la caja
    const encuadre = { alto: 2.3, ancho: 2.75 };
    const ajustar = () => {
      const w = caja.clientWidth || 1;
      const h = caja.clientHeight || 1;
      renderer.setSize(w, h, false);
      camara.aspect = w / h;
      // distancia para que la composición quepa al girar, sea ancha o alta la caja
      const mitad = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
      const d = Math.max(encuadre.alto / mitad, encuadre.ancho / (mitad * camara.aspect));
      camara.position.set(0, mira.y + d * 0.4, d * 0.92);
      camara.lookAt(mira);
      camara.updateProjectionMatrix();
      renderer.render(escena, camara);
    };
    const observador = new ResizeObserver(ajustar);
    observador.observe(caja);
    ajustar();

    // /login?escena=codigo muestra la versión anterior, para comparar
    let desmontado = false;
    const usarCodigo = () => {
      composicion.add(crearComposicion());
      renderer.render(escena, camara);
    };
    if (new URLSearchParams(location.search).get("escena") === "codigo") usarCodigo();
    else {
      cargarModelo()
        .then((modelo) => {
          if (desmontado) return;
          composicion.add(modelo);
          const caja3 = new THREE.Box3().setFromObject(modelo);
          mira.y = caja3.max.y * 0.42;
          encuadre.alto = caja3.max.y * 0.72;
          ajustar();
        })
        .catch(() => {
          if (!desmontado) usarCodigo(); // si el archivo falla, queda la escena de código
        });
    }

    // se puede arrastrar para girarla; al soltar sigue sola
    let arrastre: number | null = null;
    const lienzo = renderer.domElement;
    const bajar = (e: PointerEvent) => {
      arrastre = e.clientX;
      lienzo.setPointerCapture(e.pointerId);
    };
    const mover = (e: PointerEvent) => {
      if (arrastre === null) return;
      composicion.rotation.y += (e.clientX - arrastre) * 0.01;
      arrastre = e.clientX;
      if (quieto) renderer.render(escena, camara);
    };
    const soltar = () => {
      arrastre = null;
    };
    lienzo.addEventListener("pointerdown", bajar);
    lienzo.addEventListener("pointermove", mover);
    lienzo.addEventListener("pointerup", soltar);
    lienzo.addEventListener("pointercancel", soltar);

    let antes = performance.now();
    if (!quieto) {
      renderer.setAnimationLoop((ahora: number) => {
        const dt = Math.min((ahora - antes) / 1000, 0.05);
        antes = ahora;
        if (arrastre === null) composicion.rotation.y += dt * VELOCIDAD;
        composicion.position.y = Math.sin(ahora / 1600) * 0.05;
        renderer.render(escena, camara);
      });
    }

    return () => {
      desmontado = true;
      renderer.setAnimationLoop(null);
      observador.disconnect();
      escena.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        const material = o.material as THREE.Material & { map?: THREE.Texture | null };
        material.map?.dispose();
        material.dispose();
      });
      entorno.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      lienzo.remove();
    };
  }, []);

  return <div ref={ref} className={className} role="img" aria-label="Tazón de aceite de palma con frutos y una hoja, girando" />;
}

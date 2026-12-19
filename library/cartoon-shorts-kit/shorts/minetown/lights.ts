// Pirate ship example · THE THREE LIGHTS of the set: afternoon, night and dawn, plus the sea colours and what the characters read.
// One set, three lights; a light change in the script is a blend between two of them.
//   const L = mountLights(scene, gl);  await L.load(urls)  (inside delayRender);  every frame:  const e = L.blend("afternoon", "night", k)
//   e.character = { key: { dir, color, strength }, lamps, ... } → what the character system reads (applySiteLight)
// SCALE: characters are measured in D (head width). 1 D = D_SCALE m (layout.ts).
import * as THREE from "three";
import { palette, mountLight, skyBlend, paintedSky, type Light, type SkyBlend, type Preset } from "../../kit/light";
import type { SeaColors } from "../../kit/sea";

export type Mood = "gray" | "dusk" | "fog" | "gold" | "bright";
export type Hour = Mood;
export type ShipPreset = Preset & { skyTint: string; skyCol: string; groundCol: string; sea: SeaColors; expo: number; night: number;
  /** PAINTED sky (kit/light paintedSky: gradient + sun halo + golden clouds) over the HDRI background; the HDRI still gives the environment light. paint 0-1 = how much */
  painted: { top: string; hor: string; paint: number; halo: number };
  /** what the character reads: contact shadow colour, strength and length; colour of the lit side and of the shaded side (applySiteLight) */
  character: { shadow: string; strength: number; length: number; color: string; ambient: string } };

/** HDRI files (Poly Haven, CC0) expected in public/sky/ — scripts/fetch_assets.mjs downloads them */
export const PRESETS: Record<Hour, ShipPreset> = {
  /** the gray village: soft high overcast light, steel-blue shade, so only the pink house has a colour */
  gray: { hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: { sun: [-0.5, 0.74, 0.62], strength: 2.3, fill: 1.75, warm: "#eef2fb", soft: 2.4 },
    env: 0.3, bg: 1.0, blur: 0, fog: [60, 520], fogColor: "#b9c5d0", shadow: "#3a4a78", satur: 0.1, skyTint: "#ffffff", skyCol: "#cfdbea", groundCol: "#c4c2c4", expo: 1.0, night: 1,
    sea: { near: "#4b6a80", far: "#7c96a6", crest: "#a8c0cc", sky: "#9db2c2", horizon: "#c2ced8", foam: "#f2f6fa", stroke: 0.35, sunGlint: 0.25, fog: "#b9c5d0", fogD: [90, 700], warm: 0 },
    character: { shadow: "#2e3a60", strength: 0.5, length: 1.2, color: "#f7f7fb", ambient: "#b2bfd8" }, painted: { top: "#8296ab", hor: "#c3ced8", paint: 1, halo: 0.1 } },
  /** evening at sea: violet-blue sky, a peach band low down */
  dusk: { hdr: "sky/spruit_sunrise_2k.hdr", light: { sun: [-0.75, 0.3, 0.6], strength: 2.5, fill: 1.35, warm: "#ffb48c", soft: 2.0 },
    env: 0.22, bg: 0.8, blur: 0, fog: [50, 420], fogColor: "#8d86b8", shadow: "#262a66", satur: 0.2, skyTint: "#ffffff", skyCol: "#8e96e0", groundCol: "#6a5f9a", expo: 1.0, night: 1,
    sea: { near: "#23508c", far: "#5b6db4", crest: "#8fa0e0", sky: "#7a7cc4", horizon: "#e0a0a4", foam: "#f0e6f6", stroke: 0.25, sunGlint: 0.9, fog: "#9088b8", fogD: [70, 520], warm: 0.5 },
    character: { shadow: "#1a1e4a", strength: 0.5, length: 1.6, color: "#ffdcc8", ambient: "#8d8fd0" }, painted: { top: "#4a55a8", hor: "#f0a48c", paint: 1, halo: 0.5 } },
  /** the thick fog: one saturated blue everywhere, never black */
  fog: { hdr: "sky/rogland_moonlit_night_2k.hdr", light: { sun: [-0.5, 0.75, 0.4], strength: 1.0, fill: 1.75, warm: "#b4c6ff", soft: 3.0 },
    env: 0.2, bg: 0.6, blur: 0, fog: [3, 46], fogColor: "#6f8cc4", shadow: "#22346c", satur: 0.1, skyTint: "#cfdcff", skyCol: "#86a4ee", groundCol: "#4a64a8", expo: 1.0, night: 1,
    sea: { near: "#2c5896", far: "#5878b4", crest: "#7fa0d8", sky: "#6a88c4", horizon: "#7f9ace", foam: "#dce8ff", stroke: 0.4, sunGlint: 0.1, fog: "#6f8cc4", fogD: [4, 46], warm: 0 },
    character: { shadow: "#16224a", strength: 0.45, length: 1.0, color: "#d4def8", ambient: "#8298d4" }, painted: { top: "#6f8cc4", hor: "#6f8cc4", paint: 1, halo: 0 } },
  /** next morning: low golden sun from the left */
  gold: { hdr: "sky/spruit_sunrise_2k.hdr", light: { sun: [-0.72, 0.42, 0.62], strength: 3.5, fill: 1.2, warm: "#ffd9a4", soft: 1.7 },
    env: 0.25, bg: 1.0, blur: 0, fog: [90, 900], fogColor: "#f2dcc4", shadow: "#4a3e8a", satur: 0.28, skyTint: "#ffffff", skyCol: "#d8d2f4", groundCol: "#f2cfa8", expo: 1.0, night: 0,
    sea: { near: "#1f8ea4", far: "#62bcc0", crest: "#a4ece0", sky: "#78b8dc", horizon: "#f6dcc0", foam: "#fffaf0", stroke: 0.35, sunGlint: 0.9, fog: "#f0dcc8", fogD: [160, 1100], warm: 0.4 },
    character: { shadow: "#3a2e60", strength: 0.5, length: 1.8, color: "#ffeed6", ambient: "#b8b0dc" }, painted: { top: "#5a9ce4", hor: "#ffd2a4", paint: 1, halo: 0.9 } },
  /** the painted village: clean bright noon */
  bright: { hdr: "sky/kloppenheim_06_puresky_2k.hdr", light: { sun: [-0.5, 0.66, 0.66], strength: 3.7, fill: 1.4, warm: "#fff2dc", soft: 1.5 },
    env: 0.3, bg: 1.0, blur: 0, fog: [140, 1500], fogColor: "#cfe6f6", shadow: "#3a4aa0", satur: 0.22, skyTint: "#ffffff", skyCol: "#dbe6fa", groundCol: "#f3dcbc", expo: 1.0, night: 0,
    sea: { near: "#0a93ac", far: "#22bcc6", crest: "#5fe6e0", sky: "#3aa4e4", horizon: "#a6e6ea", foam: "#ffffff", stroke: 0.3, sunGlint: 0.6, fog: "#c4e6ee", fogD: [320, 2200], warm: 0 },
    character: { shadow: "#2e3a78", strength: 0.5, length: 1.3, color: "#fff6ea", ambient: "#b4c2e2" }, painted: { top: "#2f86e4", hor: "#dff0fb", paint: 1, halo: 0.6 } },
};

export type PointLamp = { pos: [number, number, number]; color: string; strength: number; reach: number };
/** what the set exposes to the characters every frame */
export type CharacterLight = { key: { dir: [number, number, number]; color: string; strength: number }; lamps: PointLamp[]; shadow: string; shadowStrength: number; shadowLength: number;
  /** for applySiteLight: colour of the lit side and of the shaded side */ color: string; ambient: string };

/** soft radial gradient for halos (sun, lanterns): white in the centre, long tail */
export const haloTex = (() => { let t: THREE.CanvasTexture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.1, "rgba(255,255,255,0.62)"); gr.addColorStop(0.3, "rgba(255,255,255,0.26)"); gr.addColorStop(0.6, "rgba(255,255,255,0.08)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
const mixC = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

export type Lights = { light: Light; sky: SkyBlend | null; /** sun halo (follows scene.userData.camera) */ halo: THREE.Sprite; load: (url: (h: Hour) => string) => Promise<void>;
  blend: (a: Hour, b: Hour, k: number) => { sea: SeaColors; sun: THREE.Vector3; sunCol: THREE.Color; character: CharacterLight; expo: number } };

export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const P = palette("#efe2c4", "#1fb3bd", "#ffb050"), A0 = PRESETS.gray;
  const light = mountLight(scene, gl, P, { ...A0.light, map: 4096, skyCol: A0.skyCol, groundCol: A0.groundCol });
  scene.fog = new THREE.Fog(new THREE.Color(A0.fogColor), A0.fog[0], A0.fog[1]);
  let urlOf: (h: Hour) => string = () => "";
  const PP = palette("#efe2c4", "#1fb3bd", "#ffb050"); PP.skyTop = new THREE.Color(A0.painted.top); PP.horizon = new THREE.Color(A0.painted.hor);
  const paint = paintedSky(scene, PP, light.sunDir, { halo: A0.painted.halo }); paint.renderOrder = -9;
  const pm = paint.material as THREE.ShaderMaterial; pm.transparent = true;
  pm.fragmentShader = pm.fragmentShader.replace("gl_FragColor = vec4(c, 1.0); }", "gl_FragColor = vec4(c, uPaint); }")
    // three-step gradient (horizon → golden cream → light blue → top blue): a direct orange-blue mix came out pinkish grey
    .replace("vec3 c = mix(uH, uA, pow(h, 0.45));", "vec3 cr = mix(vec3(1.0, 0.95, 0.84), uH * 1.1, uNight), az = mix(vec3(0.50, 0.77, 0.99), mix(uH, uA, 0.5), uNight); vec3 c = h < 0.03 ? mix(uH, cr, h / 0.03) : (h < 0.13 ? mix(cr, az, smoothstep(0.03, 0.13, h)) : mix(az, uA, pow((h - 0.13) / 0.87, 0.75)));")
    // clean pink-gold clouds (not bluish grey)
    .replace("vec3(0.62, 0.68, 0.82)", "vec3(0.98, 0.82, 0.72)").replace("vec3(1.05, 1.02, 0.98)", "vec3(1.0, 0.99, 0.96)").replace("uniform float uK;", "uniform float uK; uniform float uPaint; uniform float uNight;")
    // at night: thin dark blue clouds (no pink-gold)
    .replace("c = mix(c, cloud, m * 0.9);", "c = mix(c, mix(cloud, uA * 2.2 + 0.02, uNight), m * 0.9 * (1.0 - 0.45 * uNight));")
    // a tighter, more orange sun halo (the wide one whitened half the sky against the light)
    .replace("vec3(1.0, 0.85, 0.6) * (0.45 * pow(s, 6.0) + 0.9 * pow(s, 48.0))", "vec3(1.0, 0.72, 0.42) * (0.2 * pow(s, 12.0) + 0.55 * pow(s, 120.0))"); pm.uniforms.uPaint = { value: 1 }; pm.uniforms.uNight = { value: 0 }; pm.needsUpdate = true;
  const envs: Partial<Record<Hour, { env: THREE.Texture; az: number }>> = {};
  // sun halo: an additive sprite with no tone mapping or fog
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: "#ffb060", blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, transparent: true }));
  halo.renderOrder = -8; halo.frustumCulled = false; scene.add(halo);
  const L: Lights = { light, sky: null, halo,
    load: async (url) => { urlOf = url; const hs = ["gray", "dusk", "fog"] as Hour[];
      L.sky = await skyBlend(scene, gl, hs.map(url), { envCap: 3 });
      // each hour has its OWN environment light: one PMREM per sky, without the sun disc
      const { RGBELoader } = await import("three/examples/jsm/loaders/RGBELoader.js");
      for (const h of hs) { const t = await new RGBELoader().setDataType(THREE.FloatType).loadAsync(url(h)); const img = t.image as unknown as { data: Float32Array; width: number; height: number };
        let best = -1, bi = 0; for (let i = 0; i < img.width * img.height; i++) { const l = img.data[i * 4] + img.data[i * 4 + 1] + img.data[i * 4 + 2]; if (l > best) { best = l; bi = i; } }
        const d2 = new Float32Array(img.data.length); for (let i = 0; i < d2.length; i++) d2[i] = Math.min(img.data[i], 3);
        const noSun = new THREE.DataTexture(d2, img.width, img.height, THREE.RGBAFormat, THREE.FloatType); noSun.mapping = THREE.EquirectangularReflectionMapping; noSun.flipY = t.flipY; noSun.minFilter = noSun.magFilter = THREE.LinearFilter; noSun.needsUpdate = true;
        const pm = new THREE.PMREMGenerator(gl); envs[h] = { env: pm.fromEquirectangular(noSun).texture, az: (((bi % img.width) + 0.5) / img.width - 0.5) * 2 * Math.PI }; pm.dispose(); noSun.dispose(); t.dispose(); } },
    blend: (a, b, k) => {
      const A = PRESETS[a], B = PRESETS[b];
      const sun = new THREE.Vector3(...A.light.sun).normalize().lerp(new THREE.Vector3(...B.light.sun).normalize(), k).normalize();
      // the harbour films are lit from behind the camera; a camera that looks out to sea (+z) gets the sun mirrored behind it too, so faces stay white, never backlit
      { const c = scene.userData.camera as THREE.Camera | undefined; if (c) { const f = new THREE.Vector3(); c.getWorldDirection(f); if (f.z > 0.2) sun.z = -Math.abs(sun.z); } }
      light.move(sun); light.sun.color.set(mixC(A.light.warm, B.light.warm, k)); light.sun.intensity = mixN(A.light.strength, B.light.strength, k);
      light.sky.color.set(mixC(A.skyCol, B.skyCol, k)); light.sky.groundColor.set(mixC(A.groundCol, B.groundCol, k)); light.sky.intensity = mixN(A.light.fill, B.light.fill, k);
      scene.environmentIntensity = mixN(A.env, B.env, k);
      const f = scene.fog as THREE.Fog; f.color.set(mixC(A.fogColor, B.fogColor, k)); f.near = mixN(A.fog[0], B.fog[0], k); f.far = mixN(A.fog[1], B.fog[1], k);
      if (L.sky) {
        L.sky.set({ url: urlOf(a), sunDir: new THREE.Vector3(...A.light.sun), bg: A.bg, tint: new THREE.Color(A.skyTint) },
          { url: urlOf(b), sunDir: new THREE.Vector3(...B.light.sun), bg: B.bg, tint: new THREE.Color(B.skyTint) }, k); }
      { const h0 = k < 0.5 ? a : b, h: Hour = h0 === "bright" ? "gray" : h0 === "gold" ? "dusk" : h0, E = envs[h]; if (E) { scene.environment = E.env; const Ps = PRESETS[h].light.sun; scene.environmentRotation.set(0, E.az - Math.atan2(Ps[2], Ps[0]), 0); } }
      { const cam = scene.userData.camera as THREE.Camera | undefined, hk = mixN(A.painted.halo, B.painted.halo, k), lo = 1 - Math.min(1, Math.max(0, (sun.y - 0.12) / 0.4));
        halo.visible = !!cam && hk > 0.05; if (cam) { halo.position.copy(cam.position).addScaledVector(sun, 700); halo.scale.setScalar(700 * 0.22); }
        (halo.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.3 * hk * (0.5 + 0.5 * lo)); (halo.material as THREE.SpriteMaterial).color.set(mixC(A.light.warm, B.light.warm, k)); }
      PP.skyTop.set(mixC(A.painted.top, B.painted.top, k)); PP.horizon.set(mixC(A.painted.hor, B.painted.hor, k)); pm.uniforms.uK.value = mixN(A.painted.halo, B.painted.halo, k);
      pm.uniforms.uPaint.value = mixN(A.painted.paint, B.painted.paint, k); pm.uniforms.uNight.value = mixN(A.night, B.night, k); paint.visible = pm.uniforms.uPaint.value > 0.01;
      const ma = A.sea, mb = B.sea;
      const sea: SeaColors = { near: mixC(ma.near, mb.near, k), far: mixC(ma.far, mb.far, k), crest: mixC(ma.crest, mb.crest, k), sky: mixC(ma.sky, mb.sky, k), horizon: mixC(ma.horizon, mb.horizon, k),
        foam: mixC(ma.foam, mb.foam, k), stroke: mixN(ma.stroke, mb.stroke, k), sunGlint: mixN(ma.sunGlint, mb.sunGlint, k), fog: mixC(ma.fog, mb.fog, k), fogD: [mixN(ma.fogD[0], mb.fogD[0], k), mixN(ma.fogD[1], mb.fogD[1], k)], warm: mixN(ma.warm ?? 0, mb.warm ?? 0, k) };
      const sunCol = light.sun.color.clone();
      const character: CharacterLight = { key: { dir: [sun.x, sun.y, sun.z], color: `#${sunCol.getHexString()}`, strength: light.sun.intensity }, lamps: [],
        shadow: mixC(A.character.shadow, B.character.shadow, k), shadowStrength: mixN(A.character.strength, B.character.strength, k), shadowLength: mixN(A.character.length, B.character.length, k), color: mixC(A.character.color, B.character.color, k), ambient: mixC(A.character.ambient, B.character.ambient, k) };
      return { sea, sun, sunCol, character, expo: mixN(A.expo, B.expo, k) };
    } };
  return L;
};
/** the urls of the three skies (staticFile) for L.load, so the dome knows which is which */
export const skyUrls = (sf: (p: string) => string) => (h: Hour) => sf(PRESETS[h].hdr);

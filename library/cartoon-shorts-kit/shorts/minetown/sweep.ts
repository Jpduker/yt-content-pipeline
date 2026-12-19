// A wall whose new paint ends exactly where the roller is, and houses that melt into the fog one by one.
import * as THREE from "three";
export type HouseU = Record<"uPaint" | "uW" | "uGray" | "uCol" | "uGone" | "uKeep", THREE.IUniform>;
export const houseU = (w: number, gray: string): HouseU => ({ uPaint: { value: 0 }, uW: { value: w }, uGray: { value: new THREE.Color(gray) }, uCol: { value: new THREE.Color("#fff") }, uGone: { value: 0 }, uKeep: { value: 0 } });
const FOG = `
#ifdef USE_FOG
  { float ff = smoothstep(fogNear, fogFar, vFogDepth); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, max(uGone, ff * (1.0 - uKeep))); }
#endif`;
/** everything on a house (trim, roof, shutters, ink) fades with it */
export const fade = <M extends THREE.Material>(m: M, u: HouseU, key = ""): M => {
  if ((m as unknown as THREE.ShaderMaterial).isShaderMaterial) { // the ink line: a raw shader material
    const s = m as unknown as THREE.ShaderMaterial; Object.assign(s.uniforms, u);
    if (!s.fragmentShader.includes("uGone")) s.fragmentShader = "uniform float uGone, uKeep;\n" + s.fragmentShader.replace("#include <fog_fragment>", FOG);
    return m;
  }
  const prev = m.onBeforeCompile.bind(m), pk = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { prev(sh, r); Object.assign(sh.uniforms, u); sh.fragmentShader = "uniform float uGone, uKeep;\n" + sh.fragmentShader.replace("#include <fog_fragment>", FOG); };
  m.customProgramCacheKey = () => pk() + "|fade" + key;
  return m;
};
/** plaster: gray until the roller has passed, then the family's colour, a wet edge right at the roller. Geometry in house space (x = 0 in the middle) */
export const plaster = <M extends THREE.MeshStandardMaterial>(m: M, u: HouseU): M => {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = "varying vec3 vPL;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vPL = position;");
    sh.fragmentShader = "varying vec3 vPL; uniform float uPaint, uW; uniform vec3 uGray, uCol;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      { float e = vPL.x + uW * 0.5, edge = uPaint * uW + 0.10 * sin(vPL.y * 7.0) + 0.05 * sin(vPL.y * 17.0 + 1.3);
        float k = uPaint <= 0.0 ? 0.0 : uPaint >= 1.0 ? 1.0 : 1.0 - smoothstep(edge - 0.04, edge + 0.04, e);
        float wet = uPaint > 0.0 && uPaint < 1.0 ? smoothstep(edge - 0.5, edge, e) * k : 0.0;
        diffuseColor.rgb *= mix(uGray, uCol * (1.0 + 0.12 * wet), k); }`);
  };
  m.customProgramCacheKey = () => "plaster";
  return fade(m, u, "p");
};

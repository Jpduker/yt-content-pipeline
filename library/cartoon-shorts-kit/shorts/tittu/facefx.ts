// Extra feelings drawn on the kit's face canvas: tears, blush, sweat, a head red with rage.
import * as THREE from "three";
export const faceFx = (g: THREE.Group, f: Record<string, unknown>) => {
  const face = g.children.find((q) => (q as THREE.Mesh).renderOrder === 5) as THREE.Mesh | undefined; if (!face) return;
  const tex = (face.material as THREE.MeshBasicMaterial).map as THREE.CanvasTexture, cv = tex.image as HTMLCanvasElement, x = cv.getContext("2d")!, k = cv.width / 1.05, { dx, ey, comp } = g.userData.faceAt as { dx: number; ey: number; comp: number }, sep = 0.285 * comp;
  x.save(); x.setTransform(k, 0, 0, k, cv.width / 2, cv.height / 2); x.beginPath(); x.ellipse(0, 0, 0.488, 0.454, 0, 0, 7); x.clip();
  if (f.blush) { x.globalAlpha = 0.5; x.fillStyle = "#ff7a86"; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(dx + s * sep * 0.95, ey + 0.13, 0.08, 0.045, 0, 0, 7); x.fill(); } x.globalAlpha = 1; }
  // the tears run past the outside of the mouth, and the mouth is drawn over them
  if (f.tears) for (const s of [-1, 1]) { const X = dx + s * (sep / 2 + 0.018); x.fillStyle = "#7cc8f4"; x.strokeStyle = "#2f6ea8"; x.lineWidth = 0.009; x.beginPath(); x.moveTo(X - 0.028, ey + 0.045); x.quadraticCurveTo(X - 0.05 + s * 0.075, ey + 0.2, X - 0.035 + s * 0.085, ey + 0.31); x.arc(X + s * 0.085, ey + 0.315, 0.036, Math.PI, 0, true); x.quadraticCurveTo(X + 0.05 + s * 0.05, ey + 0.18, X + 0.028, ey + 0.045); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#ffffff"; x.beginPath(); x.ellipse(X + s * 0.085 - 0.012, ey + 0.3, 0.009, 0.02, 0, 0, 7); x.fill(); }
  if (f.weep !== undefined) { // the crying mouth: corners pulled DOWN, never up. weep = how far it is open (0 pressed and trembling .. 1 wailing), shake = the tremble
    const q = (typeof f.weep === "number" ? { open: f.weep, shake: 0 } : f.weep) as { open: number; shake: number; w?: number }, o = Math.max(0, Math.min(1.2, q.open)), w = (q.w ?? 0.2) * (0.92 + 0.16 * o), top = -0.035 - 0.05 * o, dn = 0.03 + 0.125 * o; x.save(); x.translate(1.43 * dx, 0.185 + 1.1 * (g.userData.faceAt as { dy: number }).dy + 0.004 * q.shake); x.scale(comp, 1); x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#1c1620"; x.lineWidth = 0.026;
    if (o < 0.12) { x.beginPath(); x.moveTo(-w / 2, 0.035); x.bezierCurveTo(-w * 0.3, -0.03 + 0.006 * q.shake, -w * 0.12, -0.038, 0, -0.026 - 0.006 * q.shake); x.bezierCurveTo(w * 0.12, -0.038, w * 0.3, -0.03 - 0.006 * q.shake, w / 2, 0.035); x.stroke(); x.lineWidth = 0.014; x.beginPath(); x.moveTo(-0.03, 0.055); x.quadraticCurveTo(0, 0.045, 0.03, 0.055); x.stroke(); }
    else { const shape = () => { x.beginPath(); x.moveTo(-w / 2, dn * 0.86); x.bezierCurveTo(-w * 0.46, dn * 0.1, -w * 0.3, top, 0, top); x.bezierCurveTo(w * 0.3, top, w * 0.46, dn * 0.1, w / 2, dn * 0.86); x.bezierCurveTo(w * 0.34, dn * 0.66 + 0.004 * q.shake, w * 0.2, dn * 0.7, 0, dn * 0.72 - 0.004 * q.shake); x.bezierCurveTo(-w * 0.2, dn * 0.7, -w * 0.34, dn * 0.66, -w / 2, dn * 0.86); x.closePath(); };
      shape(); x.fillStyle = "#5C2027"; x.fill(); x.save(); x.clip(); x.fillStyle = "#E69A9C"; x.beginPath(); x.ellipse(0, dn * 0.86, w * 0.26, dn * 0.42, 0, 0, 7); x.fill(); x.restore(); shape(); x.stroke(); }
    x.restore(); }
  if (f.sweat) { x.fillStyle = "#8fd0f8"; x.strokeStyle = "#2f6ea8"; x.lineWidth = 0.009; for (const [a, b] of [[0.33, -0.14], [-0.36, -0.02]]) { x.beginPath(); x.moveTo(a, b - 0.075); x.quadraticCurveTo(a + 0.05, b, a, b + 0.03); x.quadraticCurveTo(a - 0.05, b, a, b - 0.075); x.fill(); x.stroke(); } }
  x.restore(); tex.needsUpdate = true;
};

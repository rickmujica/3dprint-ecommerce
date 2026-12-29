// Genera dos modelos multicolor más (diseño propio) para mostrar la edición de colores por parte:
// un cupcake y un hongo kawaii, cada uno en 4 partes (una por color, el máximo de la impresora).
//
//   public/demo/<slug>.glb      → catálogo demo (metros, Y arriba)
//   <out>/<slug>.glb            → para subir en /admin/modelos/nuevo (milímetros, Y arriba)
//   <out>/<slug>-<parte>.stl    → una STL por color para el slicer (mm, Z arriba)
//
// Uso: node scripts/make-multicolor-extra.mjs [--out out/multicolor]
import { mkdirSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import * as THREE from "three";
import { STLExporter } from "three/examples/jsm/exporters/STLExporter.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { partsToGlb } from "./lib/glb.mjs";

const { values: opts } = parseArgs({ options: { out: { type: "string", default: "out/multicolor" } } });

/** Esfera escalada y ubicada (en mm). */
function blob(sx, sy, sz, x, y, z, seg = 40) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75));
  g.scale(sx, sy, sz);
  g.translate(x, y, z);
  return g;
}

/** Une geometrías conservando solo posiciones (las normales se recalculan). */
function merge(...geos) {
  const clean = geos.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) if (k !== "position") n.deleteAttribute(k);
    return n;
  });
  const m = mergeVertices(mergeGeometries(clean), 1e-4);
  m.computeVertexNormals();
  return m;
}

/** Orienta una geometría (modelada mirando a +Z) según una normal y la ubica en un punto. */
function place(g, normal, point) {
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal.clone().normalize()));
  g.translate(point.x, point.y, point.z);
  return g;
}

// Pseudoaleatorio fijo, para que el modelo salga igual cada vez.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// ---------- Cupcake (≈ 46 × 46 × 63 mm) ----------
function cupcake() {
  // Pirotín: tronco de cono con pliegues.
  const cup = new THREE.CylinderGeometry(21, 16, 22, 96, 4);
  const p = cup.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const k = 1 + 0.045 * Math.cos(18 * Math.atan2(z, x));
    p.setXYZ(i, x * k, p.getY(i), z * k);
  }
  cup.translate(0, 11, 0);

  // Crema: tres roscas que se achican y una punta.
  const rings = [
    { R: 16, r: 7.5, y: 25 },
    { R: 11.5, r: 6.5, y: 35 },
    { R: 6.5, r: 5.5, y: 43 },
  ];
  const frosting = rings.map(({ R, r, y }) => {
    const g = new THREE.TorusGeometry(R, r, 24, 72);
    g.rotateX(Math.PI / 2);
    g.translate(0, y, 0);
    return g;
  });
  frosting.push(blob(13, 7, 13, 0, 24, 0), blob(5, 7, 5, 0, 48, 0));

  // Cereza con cabito.
  const stem = new THREE.CylinderGeometry(0.9, 0.9, 7, 12);
  stem.rotateZ(-0.35);
  stem.translate(1.5, 60.5, 0);
  const cherry = merge(blob(5.2, 5, 5.2, 0, 55.5, 0, 32), stem);

  // Chispas: palitos apoyados sobre las dos roscas de abajo.
  const sprinkles = [];
  for (const [ring, n] of [[rings[0], 14], [rings[1], 10]]) {
    for (let i = 0; i < n; i++) {
      const phi = (i / n) * Math.PI * 2 + rand() * 0.3;
      const alpha = 0.5 + rand() * 0.6; // ángulo sobre el tubo (0 = afuera, π/2 = arriba)
      const dir = new THREE.Vector3(Math.cos(phi), 0, Math.sin(phi));
      const normal = dir.clone().multiplyScalar(Math.cos(alpha)).add(new THREE.Vector3(0, Math.sin(alpha), 0));
      const point = dir.clone().multiplyScalar(ring.R).add(new THREE.Vector3(0, ring.y, 0)).addScaledVector(normal, ring.r * 0.97);
      const g = new THREE.CapsuleGeometry(0.85, 3.2, 4, 10);
      g.rotateZ(rand() * Math.PI); // la cápsula queda acostada, girada al azar
      g.rotateX(Math.PI / 2);
      g.rotateZ(rand() * Math.PI);
      sprinkles.push(place(g, normal, point));
    }
  }

  return {
    slug: "cupcake-chispas",
    parts: [
      { name: "Pirotín", color: "#ec4899", geometry: merge(cup) },
      { name: "Crema", color: "#f5f5f5", geometry: merge(...frosting) },
      { name: "Cereza", color: "#dc2626", geometry: cherry },
      { name: "Chispas", color: "#facc15", geometry: merge(...sprinkles) },
    ],
  };
}

// ---------- Hongo kawaii (≈ 50 × 50 × 49 mm) ----------
function hongo() {
  const cap = { a: 25, b: 15, y: 34 };
  const sombrero = blob(cap.a, cap.b, cap.a, 0, cap.y, 0, 64);

  // Lunares: discos chatos apoyados sobre el sombrero.
  const dots = [];
  const spots = [
    [0, 0.15], [0.7, 0.75], [2.3, 0.8], [3.9, 0.7], [5.4, 0.8], [1.5, 1.15], [3.1, 1.2], [4.7, 1.15], [0.2, 1.25], [6.0, 1.2],
  ];
  for (const [phi, theta] of spots) {
    const s = new THREE.Vector3(Math.sin(theta) * Math.cos(phi), Math.cos(theta), Math.sin(theta) * Math.sin(phi));
    const point = new THREE.Vector3(s.x * cap.a, s.y * cap.b + cap.y, s.z * cap.a);
    const normal = new THREE.Vector3(s.x / cap.a, s.y / cap.b, s.z / cap.a).normalize();
    const size = theta < 0.3 ? 5.5 : 3.6 + rand() * 1.4;
    dots.push(place(blob(size, size, 1.4, 0, 0, 0, 28), normal, point));
  }

  // Tallo: cilindro un poco más ancho abajo, apoyado en y = 0.
  const tallo = new THREE.CylinderGeometry(11, 13, 27, 64, 4);
  tallo.translate(0, 13.5, 0);

  // Carita en el frente del tallo (+Z).
  const eyeY = 15, eyeX = 4.6, faceZ = 11.9;
  const smile = new THREE.TorusGeometry(2.4, 0.7, 10, 24, Math.PI);
  smile.rotateZ(Math.PI); // arco hacia abajo
  smile.translate(0, 11.6, faceZ + 0.3);
  const carita = merge(
    blob(1.7, 2.3, 1.4, -eyeX, eyeY, faceZ, 24),
    blob(1.7, 2.3, 1.4, eyeX, eyeY, faceZ, 24),
    smile,
  );

  return {
    slug: "hongo-kawaii",
    parts: [
      { name: "Sombrero", color: "#dc2626", geometry: merge(sombrero) },
      { name: "Lunares", color: "#f5f5f5", geometry: merge(...dots) },
      { name: "Tallo", color: "#f2c9a0", geometry: merge(tallo) },
      { name: "Carita", color: "#111111", geometry: carita },
    ],
  };
}

const generator = "3dprint-ecommerce multicolor demo";
const exporter = new STLExporter();
mkdirSync(opts.out, { recursive: true });
mkdirSync(new URL("../public/demo/", import.meta.url), { recursive: true });

for (const { slug, parts } of [cupcake(), hongo()]) {
  // Apoya el conjunto en y = 0 y lo centra en x/z.
  const box = new THREE.Box3();
  for (const p of parts) box.union(new THREE.Box3().setFromBufferAttribute(p.geometry.attributes.position));
  const shift = new THREE.Vector3(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
  for (const p of parts) p.geometry.translate(shift.x, shift.y, shift.z);
  const size = box.getSize(new THREE.Vector3());
  console.log(`${slug}: ${size.x.toFixed(1)} × ${size.z.toFixed(1)} × ${size.y.toFixed(1)} mm (ancho × prof. × alto)`);

  writeFileSync(`${opts.out}/${slug}.glb`, partsToGlb(parts, { generator }));
  for (const p of parts) {
    const g = p.geometry.clone();
    g.rotateX(Math.PI / 2); // Y arriba → Z arriba
    const stl = exporter.parse(new THREE.Mesh(g), { binary: true });
    const part = p.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-");
    writeFileSync(`${opts.out}/${slug}-${part}.stl`, Buffer.from(stl.buffer));
  }

  const demo = parts.map((p) => ({ ...p, geometry: p.geometry.clone().scale(0.001, 0.001, 0.001) }));
  writeFileSync(new URL(`../public/demo/${slug}.glb`, import.meta.url), partsToGlb(demo, { generator }));
  console.log(`  public/demo/${slug}.glb + ${parts.length} STL en ${opts.out}/`);
}

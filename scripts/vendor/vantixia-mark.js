// Copied unmodified from the owner's design lab: vantixia-design-lab/lab3d/dist/vantixia-mark.js
// (procedural model of the Vantixia V by the site owner). Used only at build time by
// scripts/build-logo-mesh.mjs; never published. Do not edit here, copy a new build instead.

/**
 * Vantixia "V" mark: procedural Three.js model, code only (no textures, no imports).
 *
 * GENERATED FILE: built by lab3d/tools/build_dist.mjs from lab3d/object-sculpt-spec.json and
 * lab3d/src/vantixia-mark.template.js. Edit those, not this file.
 *
 * Usage:
 *   import * as THREE from './vendor/three.module.min.js';
 *   import { createVantixiaMarkModel } from './dist/vantixia-mark.js';
 *   scene.add(createVantixiaMarkModel(THREE));
 *
 * The group is centred on the origin, 2 units tall, 2.654 wide, about 0.245 deep, front on +Z.
 * Children: one pivot Group per facet (name = facet id) holding one Mesh (name = `${id}-mesh`).
 *
 * What is measured and what is inferred: the front outline of every facet and its colour ramp
 * are traced from the 180 px logo. Thickness, the roof-ridge tilt of the faces, the chamfers, the
 * side walls and the back do not exist in a flat logo and are design decisions.
 */

const MARK = {"id":"vantixia-mark","version":"1.0.0","chamfer":0.02,"size":{"width":2.6537,"height":2,"depth":0.24},"material":{"metalness":0,"roughness":0.5,"specularIntensity":0.02,"clearcoat":1,"clearcoatRoughness":0.0525,"accentRoughness":0.25},"inferred":["INFERRED: emblem thickness 0.24 model units (12% of height). The source is a flat logo with no depth.","INFERRED: roof-ridge cross-section per stroke. Outer bands fall 0.09 per unit away from the ridge (about 5 degrees), inner strips 0.25 (about 14 degrees), ridge height z = 0.125 over the channel / slot centre line. Front XY footprint is unchanged by the tilt.","INFERRED: fold facet is a tilted triangle whose seam-top corner sits 0.06 below the red band, so the blue stroke reads as folding under the red.","INFERRED: 0.02 chamfer on every free rim, flat back cap at z = -0.12 coloured like the front, side walls at 0.55 of the facet colour.","INFERRED: glossy painted-metal finish class (metalness 0, roughness 0.5, clearcoat 1, clearcoatRoughness 0.0525) from the finish classifier; flat artwork carries no reflectance evidence."],"facets":[{"id":"blue-tab","name":"Blue tab (upper-left band)","level":"macro","stroke":"blue-stroke","material":"blue-enamel","position":[-0.93955,0.66014,-0.12],"profile":{"points":[[0.05697,-0.33986],[0.3873,-0.33986],[-0.06366,0.33986],[-0.3873,0.33986]],"frontPlane":[0.228187,0.075099,0.0496],"chamfer":0.02,"flushEdges":[],"gradient":{"axis":[0.92748,-0.37388],"t0":-0.48628,"t1":0.48628,"stops":[[0,"#026CD4"],[0.1464,"#0267D0"],[0.3071,"#0261CC"],[0.5005,"#0151C0"],[0.6924,"#0143AF"],[0.8545,"#01379B"],[1,"#012C89"]]},"edgeHighlights":[{"edge":0,"color":"#3571BE"}]},"socket":{"id":"blue-tab-face","position":[-0.0009,-0.0012,0.2381]},"collider":{"type":"box","offset":[0,0,0.12],"scale":[0.7746,0.6797,0.24],"isTrigger":false,"notes":"Bounding-box proxy; use the visual mesh for pointer picking so the gaps stay unpickable."}},{"id":"blue-blade","name":"Blue blade (lower-left band)","level":"macro","stroke":"blue-stroke","material":"blue-enamel","position":[-0.40066,-0.39588,-0.12],"profile":{"points":[[-0.09294,0.12094],[0.40007,-0.60412],[0.40869,-0.12833],[-0.07726,0.60412],[-0.40869,0.60412]],"frontPlane":[0.216279,0.075099,0.0496],"chamfer":0.02,"flushEdges":[1],"gradient":{"axis":[0.64022,-0.76819],"t0":-0.72573,"t1":0.72021,"stops":[[0,"#0347CA"],[0.1193,"#023BBE"],[0.2494,"#012EB1"],[0.4163,"#0121A2"],[0.5833,"#011A92"],[0.7429,"#011585"],[0.8766,"#02147E"],[1,"#031378"]]},"edgeHighlights":[{"edge":3,"color":"#175EB9"}]},"socket":{"id":"blue-blade-face","position":[0.0713,0.1095,0.2371]},"collider":{"type":"box","offset":[0,0,0.12],"scale":[0.8174,1.2082,0.24],"isTrigger":false,"notes":"Bounding-box proxy; use the visual mesh for pointer picking so the gaps stay unpickable."}},{"id":"red-outer","name":"Red outer band with slot bridge","level":"macro","stroke":"red-stroke","material":"red-enamel","position":[0.66313,0,-0.12],"profile":{"points":[[0.11959,0.74399],[0.17533,0.74399],[-0.47613,-0.25079],[-0.66372,-1],[-0.22392,-0.35227],[0.66372,1],[0.28712,1]],"frontPlane":[0.217343,-0.075309,0.04928],"chamfer":0.02,"flushEdges":[2,6],"gradient":{"axis":[-0.59725,-0.80206],"t0":-1.19846,"t1":1.19846,"stops":[[0,"#EB0F1E"],[0.0957,"#E70D1E"],[0.2107,"#E20B1E"],[0.3568,"#D10819"],[0.4999,"#B50517"],[0.6425,"#8A0414"],[0.776,"#5F0415"],[0.8893,"#3E0318"],[1,"#1D021B"]]},"edgeHighlights":[]},"socket":{"id":"red-outer-face","position":[-0.0208,0.1915,0.2383]},"collider":{"type":"box","offset":[0,0,0.12],"scale":[1.3274,2,0.24],"isTrigger":false,"notes":"Bounding-box proxy; use the visual mesh for pointer picking so the gaps stay unpickable."}},{"id":"navy-strip","name":"Navy inner strip","level":"meso","stroke":"blue-stroke","material":"blue-enamel","position":[-0.34811,0.32628,-0.12],"profile":{"points":[[0.35702,-0.67372],[0.52896,-0.41346],[-0.06621,0.5123],[-0.08666,0.54085],[-0.10984,0.56723],[-0.13555,0.59115],[-0.16351,0.61239],[-0.19345,0.63074],[-0.22508,0.646],[-0.25807,0.65804],[-0.29209,0.66672],[-0.32681,0.67196],[-0.36189,0.67372],[-0.52896,0.67372]],"frontPlane":[0.214321,-0.208608,-0.137778],"chamfer":0.02,"flushEdges":[],"gradient":{"axis":[0.7317,-0.68162],"t0":-0.84627,"t1":0.72046,"stops":[[0,"#034CCD"],[0.1175,"#0248C5"],[0.253,"#0143BC"],[0.4162,"#013AA7"],[0.5832,"#01308C"],[0.7496,"#01246D"],[0.9011,"#011B54"],[1,"#011544"]]},"edgeHighlights":[]},"socket":{"id":"navy-strip-face","position":[0.0417,0.0599,0.2074]},"collider":{"type":"box","offset":[0,0,0.12],"scale":[1.0579,1.3474,0.24],"isTrigger":false,"notes":"Bounding-box proxy; use the visual mesh for pointer picking so the gaps stay unpickable."}},{"id":"red-inner","name":"Red inner strip","level":"meso","stroke":"red-stroke","material":"red-enamel","position":[0.51934,0.50035,-0.12],"profile":{"points":[[-0.27829,-0.49965],[0.1968,0.22706],[0.20497,0.23592],[0.21556,0.24165],[0.22745,0.24364],[0.26338,0.24364],[0.43091,0.49965],[0.27657,0.49965],[0.23736,0.4977],[0.19854,0.49188],[0.16049,0.48223],[0.12358,0.46886],[0.08818,0.45189],[0.05463,0.4315],[0.02328,0.40788],[-0.00558,0.38127],[-0.03167,0.35193],[-0.05471,0.32015],[-0.43091,-0.25696]],"frontPlane":[0.223255,0.209192,-0.136889],"chamfer":0.02,"flushEdges":[5],"gradient":{"axis":[-0.69908,-0.71504],"t0":-0.65851,"t1":0.55182,"stops":[[0,"#E70D1E"],[0.1198,"#E00C1D"],[0.2511,"#D80B1C"],[0.4165,"#C60819"],[0.5829,"#AD0516"],[0.7495,"#8E0313"],[0.8954,"#6B0312"],[1,"#520311"]]},"edgeHighlights":[]},"socket":{"id":"red-inner-face","position":[-0.0466,0.0639,0.2148]},"collider":{"type":"box","offset":[0,0,0.12],"scale":[0.8618,0.9993,0.24],"isTrigger":false,"notes":"Bounding-box proxy; use the visual mesh for pointer picking so the gaps stay unpickable."}},{"id":"fold-facet","name":"Fold facet at the base","level":"meso","stroke":"blue-stroke","material":"blue-enamel","position":[0.09321,-0.62539,-0.12],"profile":{"points":[[-0.09379,-0.37461],[0.09379,0.37461],[-0.08518,0.10118]],"frontPlane":[0.1986,-0.423516,0.058631],"chamfer":0.02,"flushEdges":[0,2],"gradient":{"axis":[0.99034,-0.13866],"t0":-0.09839,"t1":0.04094,"stops":[[0,"#024CBF"],[0.3772,"#024CB6"],[0.587,"#024CB1"],[1,"#024CA7"]]},"edgeHighlights":[]},"socket":{"id":"fold-facet-face","position":[-0.0284,0.0337,0.2226]},"collider":{"type":"box","offset":[0,0,0.12],"scale":[0.1876,0.7492,0.24],"isTrigger":false,"notes":"Bounding-box proxy; use the visual mesh for pointer picking so the gaps stay unpickable."}}]};

// <prism-builder>
/**
 * Build one facet as a closed, flat-shaded prism.
 *
 * profile.points       CCW outline in facet-local XY (z = 0 is the back plane)
 * profile.frontPlane   [a, b, c]: front height z = a + b*x + c*y
 * profile.chamfer      rim chamfer size; profile.flushEdges are butt joints and get none
 * profile.gradient     { axis:[x,y], t0, t1, stops:[[offset, '#rrggbb'], ...] } sRGB ramp
 * profile.edgeHighlights [{ edge, color }] recolours the front chamfer of one outline edge
 *
 * Returns a non-indexed BufferGeometry with position, normal and color. When a highlight exists
 * the highlighted triangles are draw group 1 (everything else group 0).
 */
function buildFacetPrismGeometry(THREE, profile, settings) {
  const cfg = settings || {};
  // A hairline minimum keeps ramp stop lines off the outline corners, which would otherwise
  // produce sliver triangles at the tips.
  const chamfer = Math.max(0.002, cfg.chamfer !== undefined ? cfg.chamfer : profile.chamfer || 0);
  const wallShade = cfg.wallShade !== undefined ? cfg.wallShade : 0.55;
  const backShade = cfg.backShade !== undefined ? cfg.backShade : 1;
  const plane = profile.frontPlane;
  const depthScale = cfg.depthScale !== undefined ? cfg.depthScale : 1;
  const zFront = (x, y) => (plane[0] + plane[1] * x + plane[2] * y) * depthScale;
  const zBack = 0;
  const gradient = profile.gradient;
  const axis = gradient.axis;
  const span = gradient.t1 - gradient.t0 || 1;
  const stops = gradient.stops.map((stop) => {
    const color = new THREE.Color(stop[1]); // hex string is read as sRGB, stored linear
    const srgb = color.clone().convertLinearToSRGB();
    return { t: gradient.t0 + stop[0] * span, rgb: [srgb.r, srgb.g, srgb.b] };
  });
  const scratch = new THREE.Color();
  const EPS = 1e-9;

  // The ramp is piecewise linear in sRGB (how the artwork was sampled); vertices carry linear.
  function rampColor(x, y, shade) {
    const t = x * axis[0] + y * axis[1];
    let i = 0;
    while (i < stops.length - 2 && t > stops[i + 1].t) i += 1;
    const lo = stops[i];
    const hi = stops[i + 1];
    const w = Math.min(1, Math.max(0, (t - lo.t) / (hi.t - lo.t || 1)));
    scratch.setRGB(
      lo.rgb[0] + (hi.rgb[0] - lo.rgb[0]) * w,
      lo.rgb[1] + (hi.rgb[1] - lo.rgb[1]) * w,
      lo.rgb[2] + (hi.rgb[2] - lo.rgb[2]) * w,
      THREE.SRGBColorSpace,
    );
    return [scratch.r * shade, scratch.g * shade, scratch.b * shade];
  }

  // 1. Inset outline: every chamfered edge moves inward by the chamfer, flush edges stay put.
  const flushSet = new Set(profile.flushEdges || []);
  const highlightByEdge = new Map((profile.edgeHighlights || []).map((h) => [h.edge, h.color]));
  const P0 = profile.points;
  const n0 = P0.length;
  const inset0 = P0.map((_, i) => (flushSet.has(i) ? 0 : chamfer));
  const dir0 = [];
  const inward0 = [];
  for (let i = 0; i < n0; i += 1) {
    const a = P0[i];
    const b = P0[(i + 1) % n0];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    dir0.push([(b[0] - a[0]) / len, (b[1] - a[1]) / len]);
    inward0.push([-(b[1] - a[1]) / len, (b[0] - a[0]) / len]);
  }
  const Q0 = [];
  for (let i = 0; i < n0; i += 1) {
    const e0 = (i + n0 - 1) % n0;
    const e1 = i;
    const p0 = [P0[i][0] + inward0[e0][0] * inset0[e0], P0[i][1] + inward0[e0][1] * inset0[e0]];
    const p1 = [P0[i][0] + inward0[e1][0] * inset0[e1], P0[i][1] + inward0[e1][1] * inset0[e1]];
    const det = dir0[e0][0] * dir0[e1][1] - dir0[e0][1] * dir0[e1][0];
    if (Math.abs(det) < 1e-7) {
      Q0.push([(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]);
    } else {
      const s = ((p1[0] - p0[0]) * dir0[e1][1] - (p1[1] - p0[1]) * dir0[e1][0]) / det;
      Q0.push([p0[0] + dir0[e0][0] * s, p0[1] + dir0[e0][1] * s]);
    }
  }

  // 2. Insert a vertex wherever a ramp stop line crosses an INSET edge, and the matching vertex
  //    on the outline, so the cap, the chamfers and the walls share vertices (no T-junctions)
  //    and the cap colour is exactly piecewise linear.
  const P = [];
  const Q = [];
  const sourceEdge = [];
  for (let i = 0; i < n0; i += 1) {
    const j = (i + 1) % n0;
    const qa = Q0[i];
    const qb = Q0[j];
    const ta = qa[0] * axis[0] + qa[1] * axis[1];
    const tb = qb[0] * axis[0] + qb[1] * axis[1];
    const cuts = [];
    for (const stop of stops) {
      const w = (stop.t - ta) / (tb - ta);
      if (Number.isFinite(w) && w > 1e-4 && w < 1 - 1e-4) cuts.push(w);
    }
    cuts.sort((p, q) => p - q);
    P.push([P0[i][0], P0[i][1]]);
    Q.push([qa[0], qa[1]]);
    sourceEdge.push(i);
    for (const w of cuts) {
      const q = [qa[0] + (qb[0] - qa[0]) * w, qa[1] + (qb[1] - qa[1]) * w];
      Q.push(q);
      // on a flush edge the inset edge lies on the outline, so the outline vertex is the same point
      P.push(inset0[i] > 0 ? [P0[i][0] + (P0[j][0] - P0[i][0]) * w, P0[i][1] + (P0[j][1] - P0[i][1]) * w] : [q[0], q[1]]);
      sourceEdge.push(i);
    }
  }
  const n = P.length;
  const inset = sourceEdge.map((e) => inset0[e]);
  const inward = sourceEdge.map((e) => inward0[e]);

  const base = { position: [], normal: [], color: [] };
  const accent = { position: [], normal: [], color: [] };

  // Emit one flat triangle, wound so its normal agrees with `facing`.
  function tri(target, a, b, c, facing, ca, cb, cc) {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-12) return;
    nx /= len;
    ny /= len;
    nz /= len;
    const flip = nx * facing[0] + ny * facing[1] + nz * facing[2] < 0;
    if (flip) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }
    const order = flip ? [a, c, b] : [a, b, c];
    const colors = flip ? [ca, cc, cb] : [ca, cb, cc];
    for (let k = 0; k < 3; k += 1) {
      target.position.push(order[k][0], order[k][1], order[k][2]);
      target.normal.push(nx, ny, nz);
      target.color.push(colors[k][0], colors[k][1], colors[k][2]);
    }
  }

  function fan(target, ring, facing, colorOf) {
    const clean = [];
    for (const v of ring) {
      const last = clean[clean.length - 1];
      if (!last || Math.hypot(v[0] - last[0], v[1] - last[1], v[2] - last[2]) > 1e-7) clean.push(v);
    }
    if (clean.length > 2) {
      const first = clean[0];
      const last = clean[clean.length - 1];
      if (Math.hypot(first[0] - last[0], first[1] - last[1], first[2] - last[2]) <= 1e-7) clean.pop();
    }
    for (let k = 1; k + 1 < clean.length; k += 1) {
      tri(target, clean[0], clean[k], clean[k + 1], facing, colorOf(clean[0]), colorOf(clean[k]), colorOf(clean[k + 1]));
    }
  }

  // Clip a convex 2D polygon to lo <= t <= hi along the ramp axis (Sutherland-Hodgman).
  function clipSlab(poly, lo, hi) {
    let out = poly;
    for (const [limit, sign] of [[lo, 1], [hi, -1]]) {
      const input = out;
      out = [];
      for (let k = 0; k < input.length; k += 1) {
        const a = input[k];
        const b = input[(k + 1) % input.length];
        const da = sign * (a[0] * axis[0] + a[1] * axis[1] - limit);
        const db = sign * (b[0] * axis[0] + b[1] * axis[1] - limit);
        if (da >= -EPS) out.push(a);
        if ((da > EPS && db < -EPS) || (da < -EPS && db > EPS)) {
          const w = da / (da - db);
          out.push([a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]);
        }
      }
      if (out.length < 3) return [];
    }
    return out;
  }

  // 3. Front and back caps: triangulate Q, then cut every triangle at the ramp stops so the
  //    colour is exactly piecewise linear along the axis whatever the triangulation is.
  const faces = THREE.ShapeUtils.triangulateShape(Q.map((q) => new THREE.Vector2(q[0], q[1])), []);
  const frontFacing = [-plane[1] * depthScale, -plane[2] * depthScale, 1];
  const slabs = [[-Infinity, stops[0].t]];
  for (let k = 0; k + 1 < stops.length; k += 1) slabs.push([stops[k].t, stops[k + 1].t]);
  slabs.push([stops[stops.length - 1].t, Infinity]);
  for (const face of faces) {
    const triangle = [Q[face[0]], Q[face[1]], Q[face[2]]];
    for (const [lo, hi] of slabs) {
      const piece = clipSlab(triangle, lo, hi);
      if (piece.length < 3) continue;
      fan(base, piece.map((p) => [p[0], p[1], zFront(p[0], p[1])]), frontFacing, (v) => rampColor(v[0], v[1], 1));
      fan(base, piece.map((p) => [p[0], p[1], zBack]), [0, 0, -1], (v) => rampColor(v[0], v[1], backShade));
    }
  }

  // 4. Rim: front chamfer, wall, back chamfer per outline edge. A flush edge is one planar wall
  //    whose top follows the neighbouring chamfers, so it mates exactly with the next facet.
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    const prev = (i + n - 1) % n;
    const outward = [-inward[i][0], -inward[i][1], 0];
    const wallColor = (v) => rampColor(v[0], v[1], wallShade);
    if (inset[i] > 0) {
      const d = inset[i];
      const top = [
        [Q[i][0], Q[i][1], zFront(Q[i][0], Q[i][1])],
        [Q[j][0], Q[j][1], zFront(Q[j][0], Q[j][1])],
        [P[j][0], P[j][1], zFront(P[j][0], P[j][1]) - d],
        [P[i][0], P[i][1], zFront(P[i][0], P[i][1]) - d],
      ];
      const highlight = highlightByEdge.get(sourceEdge[i]);
      if (highlight) {
        scratch.set(highlight);
        const rgb = [scratch.r, scratch.g, scratch.b];
        fan(accent, top, [outward[0], outward[1], 1], () => rgb);
      } else {
        fan(base, top, [outward[0], outward[1], 1], (v) => rampColor(v[0], v[1], 1));
      }
      fan(
        base,
        [
          [P[i][0], P[i][1], zFront(P[i][0], P[i][1]) - d],
          [P[j][0], P[j][1], zFront(P[j][0], P[j][1]) - d],
          [P[j][0], P[j][1], zBack + d],
          [P[i][0], P[i][1], zBack + d],
        ],
        outward,
        wallColor,
      );
      fan(
        base,
        [
          [P[i][0], P[i][1], zBack + d],
          [P[j][0], P[j][1], zBack + d],
          [Q[j][0], Q[j][1], zBack],
          [Q[i][0], Q[i][1], zBack],
        ],
        [outward[0], outward[1], -1],
        wallColor,
      );
    } else {
      const dPrev = inset[prev];
      const dNext = inset[j];
      fan(
        base,
        [
          [P[i][0], P[i][1], zFront(P[i][0], P[i][1]) - dPrev],
          [Q[i][0], Q[i][1], zFront(Q[i][0], Q[i][1])],
          [Q[j][0], Q[j][1], zFront(Q[j][0], Q[j][1])],
          [P[j][0], P[j][1], zFront(P[j][0], P[j][1]) - dNext],
          [P[j][0], P[j][1], zBack + dNext],
          [Q[j][0], Q[j][1], zBack],
          [Q[i][0], Q[i][1], zBack],
          [P[i][0], P[i][1], zBack + dPrev],
        ],
        outward,
        wallColor,
      );
    }
  }

  const geometry = new THREE.BufferGeometry();
  const join = (key) => new THREE.Float32BufferAttribute(base[key].concat(accent[key]), 3);
  geometry.setAttribute('position', join('position'));
  geometry.setAttribute('normal', join('normal'));
  geometry.setAttribute('color', join('color'));
  const baseCount = base.position.length / 3;
  const accentCount = accent.position.length / 3;
  if (accentCount > 0) {
    geometry.addGroup(0, baseCount, 0);
    geometry.addGroup(baseCount, accentCount, 1);
  }
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}
// </prism-builder>

const DEFAULTS = {
  chamfer: MARK.chamfer, // rim chamfer in model units; clamped to >= 0.002 (visually sharp)
  depthScale: 1, // multiplies the front heights (1 = 0.245 deep)
  wallShade: 0.55, // side walls are this fraction of the facet colour
  backShade: 1, // back caps use the front ramp
  metalness: MARK.material.metalness,
  roughness: MARK.material.roughness,
  specularIntensity: MARK.material.specularIntensity, // base-layer specular; low keeps dark hues saturated
  clearcoat: MARK.material.clearcoat,
  clearcoatRoughness: MARK.material.clearcoatRoughness,
  accentRoughness: MARK.material.accentRoughness, // gloss streak on the two slit edges
  castShadow: false,
  receiveShadow: false,
};

/**
 * @param {object} THREE  the three.js namespace (r150 or newer)
 * @param {Partial<typeof DEFAULTS>} [options]
 * @returns {THREE.Group} group named "vantixia-mark" with one named pivot Group per facet
 */
export function createVantixiaMarkModel(THREE, options) {
  const o = Object.assign({}, DEFAULTS, options || {});
  const root = new THREE.Group();
  root.name = MARK.id;

  const makeMaterial = (roughness) =>
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      metalness: o.metalness,
      roughness,
      specularIntensity: o.specularIntensity,
      clearcoat: o.clearcoat,
      clearcoatRoughness: o.clearcoatRoughness,
    });

  const runtime = { nodes: { root }, meshes: {}, sockets: {}, colliders: {}, destructionGroups: {} };
  let triangles = 0;
  for (const facet of MARK.facets) {
    const pivot = new THREE.Group();
    pivot.name = facet.id;
    pivot.position.set(facet.position[0], facet.position[1], facet.position[2]);

    const geometry = buildFacetPrismGeometry(THREE, facet.profile, o);
    const material = makeMaterial(o.roughness);
    material.name = `${facet.id}-${facet.material}`;
    let meshMaterial = material;
    if (geometry.groups.length > 0) {
      const accent = makeMaterial(o.accentRoughness);
      accent.name = `${facet.id}-${facet.material}-gloss`;
      meshMaterial = [material, accent];
    }
    const mesh = new THREE.Mesh(geometry, meshMaterial);
    mesh.name = `${facet.id}-mesh`;
    mesh.castShadow = o.castShadow;
    mesh.receiveShadow = o.receiveShadow;
    mesh.userData.facet = facet.id;
    pivot.add(mesh);

    const socket = new THREE.Object3D();
    socket.name = facet.socket.id;
    socket.position.set(facet.socket.position[0], facet.socket.position[1], facet.socket.position[2] * o.depthScale);
    pivot.add(socket);

    pivot.userData = {
      facet: facet.id,
      label: facet.name,
      stroke: facet.stroke,
      level: facet.level,
      material: facet.material,
      home: facet.position.slice(),
      triangles: geometry.attributes.position.count / 3,
    };
    triangles += pivot.userData.triangles;
    root.add(pivot);
    runtime.nodes[facet.id] = pivot;
    runtime.meshes[facet.id] = mesh;
    runtime.sockets[facet.socket.id] = socket;
    runtime.colliders[facet.id] = facet.collider;
    (runtime.destructionGroups[facet.stroke] = runtime.destructionGroups[facet.stroke] || []).push(pivot);
  }

  /**
   * Spread the facets apart (0 = assembled). The layout is scaled about the model centre, so
   * neighbouring facets actually separate, and each facet steps along Z so stacked edges clear.
   */
  function setExplode(amount) {
    const k = Math.max(0, amount || 0);
    MARK.facets.forEach((facet, index) => {
      const pivot = runtime.nodes[facet.id];
      const home = pivot.userData.home;
      const step = (index % 2 === 0 ? 1 : -1) * Math.ceil((index + 1) / 2) * 0.12;
      pivot.position.set(home[0] * (1 + 0.55 * k), home[1] * (1 + 0.55 * k), home[2] + step * k);
    });
  }

  root.userData.sculptRuntime = runtime;
  root.userData.vantixiaMark = {
    version: MARK.version,
    facets: MARK.facets.map((facet) => facet.id),
    triangles,
    size: MARK.size,
    setExplode,
    inferred: MARK.inferred,
  };
  return root;
}

/** Facet ids in build order, for callers that want to address children by name. */
export const VANTIXIA_MARK_FACETS = MARK.facets.map((facet) => facet.id);

export default createVantixiaMarkModel;

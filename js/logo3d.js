/*
  Vantixia Technologies: the interactive 3D V in the Home hero.

  Loaded only by js/motion.js (initLogo3d), with import(), a few seconds after load once the page is idle,
  and never under reduced motion, Save-Data, low memory or without
  WebGL. motion.js creates the canvas and its WebGL context first, so a browser without
  WebGL never downloads this file. The 2D trace in index.html stays the accessible,
  no-JS and fallback version; this canvas is decorative (aria-hidden on .hero__mark).

  Geometry: js/logo-mesh.js, baked by scripts/build-logo-mesh.mjs from the owner's
  procedural model of the mark. Renderer: OGL 1.0.11 (js/vendor/ogl, Unlicense), used
  for its context, program and buffer handling only; the matrices are written here.

  Sequence: the 2D line draw plays, then the slabs rise out of it (depth grows from 0)
  while the canvas fades in and the trace's lines and fills fade out (the guides stay).
  Then: pointer tilt (mouse and pen, up to about 15 degrees), horizontal drag to spin
  with inertia and a spring back to the front, a slow breathing turn, and the red family
  of facets lifting away as the hero scrolls off ("Built, Then Broken").

  Docking (Phase 4): the same canvas, and so the same single WebGL context, moves between two
  hosts: the hero figure and the dock inside the pinned "Built, Then Broken" figure. The
  host changes only while the other one is off screen, so nothing ever jumps. In the dock a
  stage drives it: sketch (wireframe feature edges), build (blue slabs solid), test (a scan
  line crosses them), attack (the red family solid and split away), release (all solid and
  locked back). setStage(name, t) is the API; update() feeds it from the pinned sequence.
  Parked behind the chapter, nothing renders.
*/
import { Renderer } from "./vendor/ogl/core/Renderer.js";
import { Program } from "./vendor/ogl/core/Program.js";
import { Geometry } from "./vendor/ogl/core/Geometry.js";
import { POSITION_SCALE, NORMAL_SCALE, POSITION, NORMAL, COLOR, TAG, INDEX } from "./logo-mesh.js";

// The trace's viewBox is 157 by 120; the model is 2 units tall. Model units per SVG unit
// and the SVG point the model's centre sits on, so the front face lies on the drawing.
var SVG_HEIGHT = 120;
var SVG_UNITS_PER_MODEL = 57.75;
var MODEL_CENTRE_SVG = [78, 60.75];
var SVG_CENTRE = [78.5, 60];
// The canvas overhangs the trace box by this fraction on every side (see .hero__canvas)
var OVERHANG = 0.2;
var FOV = (22 * Math.PI) / 180;

var DEG = Math.PI / 180;
var REST_X = 4 * DEG; // a slight three quarter turn, so the depth reads at rest
var REST_Y = -9 * DEG; // and the mark faces the headline
var TILT_MAX = 15 * DEG;
var BREATH_Y = 3 * DEG;
var BREATH_X = 1.5 * DEG;
var SPRING = 16; // spin spring back to the front pose
var DAMPING = 3.6; // under damped: one soft overshoot
var RISE_MS = 1100;
var FADE_MS = 500;

var VERTEX = [
  "precision highp float;",
  "attribute vec3 position;",
  "attribute vec3 normal;",
  "attribute vec3 color;",
  "attribute float tag;",
  "uniform mat4 uProj;",
  "uniform mat3 uRot;",
  "uniform mat3 uSplitRot;",
  "uniform vec3 uSplitPivot;",
  "uniform vec3 uSplitMove;",
  "uniform vec3 uOffset;",
  "uniform float uRise;",
  "uniform float uDist;",
  "uniform float uBias;",
  "varying vec3 vNormal;",
  "varying vec3 vView;",
  "varying vec3 vColor;",
  "varying float vGloss;",
  "varying float vFamily;",
  "varying float vModelY;",
  "void main() {",
  "  vec3 p = vec3(position.xy, position.z * uRise);",
  "  vec3 n = normal;",
  "  if (mod(tag, 2.0) > 0.5) {",
  "    p = uSplitRot * (p - uSplitPivot) + uSplitPivot + uSplitMove;",
  "    n = uSplitRot * n;",
  "  }",
  "  vModelY = p.y;",
  "  vFamily = mod(tag, 2.0);",
  "  vec3 eye = uRot * p + uOffset - vec3(0.0, 0.0, uDist - uBias);",
  "  vNormal = uRot * n;",
  "  vView = -eye;",
  // The model's ramps are sRGB; light in linear and encode again at the end
  "  vColor = pow(color, vec3(2.2));",
  "  vGloss = step(1.5, tag);",
  "  gl_Position = uProj * vec4(eye, 1.0);",
  "}"
].join("\n");

// Lambert from the design lab's key (upper left, front) and cool fill (right) directions,
// a sky weighted ambient, a sharp clearcoat style highlight and a faint cool rim. The
// terms add up to 1 for a face square to the viewer, so at rest the faces show the
// model's own colours; only turned faces brighten, darken or glint.
var FRAGMENT = [
  "precision mediump float;",
  "uniform vec3 uKey;",
  "uniform vec3 uFill;",
  "uniform vec2 uSolid;",
  "uniform vec2 uScan;",
  "varying vec3 vNormal;",
  "varying vec3 vView;",
  "varying vec3 vColor;",
  "varying float vGloss;",
  "varying float vFamily;",
  "varying float vModelY;",
  "void main() {",
  "  float alpha = mix(uSolid.x, uSolid.y, vFamily);",
  "  if (alpha < 0.004) discard;",
  "  vec3 N = normalize(vNormal);",
  "  vec3 V = normalize(vView);",
  "  float key = max(dot(N, uKey), 0.0);",
  "  float fill = max(dot(N, uFill), 0.0);",
  "  vec3 light = vec3(0.3 + 0.06 * N.y) + 0.72 * key + 0.2 * fill * vec3(0.86, 0.9, 1.0);",
  "  vec3 col = vColor * light;",
  "  float nh = max(dot(N, normalize(uKey + V)), 0.0);",
  "  float coat = pow(nh, 500.0) * (0.6 + 0.6 * vGloss);",
  "  float rim = pow(1.0 - max(dot(N, V), 0.0), 5.0);",
  "  col += vec3(coat) + rim * vec3(0.08, 0.1, 0.14);",
  // The test stage: a soft band of light crosses the slabs (uScan: model height, half width)
  "  float band = 1.0 - smoothstep(0.0, uScan.y, abs(vModelY - uScan.x));",
  "  col += vec3(0.28, 0.5, 1.0) * band * 0.9;",
  "  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)) * alpha, alpha);",
  "}"
].join("\n");

// Feature edges of the mesh as hairlines, in the mark's own two hues (sRGB, lifted for the ink ground)
var LINE_FRAGMENT = [
  "precision mediump float;",
  "uniform vec2 uLine;",
  "varying float vFamily;",
  "void main() {",
  "  vec3 col = mix(vec3(0.43, 0.62, 1.0), vec3(1.0, 0.43, 0.46), vFamily);",
  "  float alpha = mix(uLine.x, uLine.y, vFamily);",
  "  if (alpha < 0.004) discard;",
  "  gl_FragColor = vec4(col * alpha, alpha);",
  "}"
].join("\n");

// Stage targets: solid (blue, red), lines (blue, red), the red family's split, and whether the
// scan crosses. The hero rests on "release" (everything solid, nothing drawn as lines).
var STAGES = {
  sketch: { solid: [0, 0], line: [1, 1], split: 0, scan: false },
  build: { solid: [1, 0], line: [0, 0.9], split: 0, scan: false },
  test: { solid: [1, 0], line: [0, 0.9], split: 0, scan: true },
  attack: { solid: [1, 1], line: [0, 0], split: 1, scan: false },
  release: { solid: [1, 1], line: [0, 0], split: 0, scan: false }
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function smoothstep(a, b, x) {
  var t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

// Column major 3 by 3 rotation: Rx(x) then Ry(y) then Rz(z), applied as Rx * Ry * Rz
function rotation(out, x, y, z) {
  var cx = Math.cos(x), sx = Math.sin(x);
  var cy = Math.cos(y), sy = Math.sin(y);
  var cz = Math.cos(z), sz = Math.sin(z);
  // Ry * Rz
  var a00 = cy * cz, a01 = -cy * sz, a02 = sy;
  var a10 = sz, a11 = cz, a12 = 0;
  var a20 = -sy * cz, a21 = sy * sz, a22 = cy;
  // Rx * (Ry * Rz), rows r0..r2
  var r00 = a00, r01 = a01, r02 = a02;
  var r10 = cx * a10 - sx * a20, r11 = cx * a11 - sx * a21, r12 = cx * a12 - sx * a22;
  var r20 = sx * a10 + cx * a20, r21 = sx * a11 + cx * a21, r22 = sx * a12 + cx * a22;
  out[0] = r00; out[1] = r10; out[2] = r20;
  out[3] = r01; out[4] = r11; out[5] = r21;
  out[6] = r02; out[7] = r12; out[8] = r22;
  return out;
}

function perspective(out, fovy, aspect, near, far) {
  var f = 1 / Math.tan(fovy / 2);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

// Edges worth drawing: those on a boundary or where two faces meet at more than about 20 degrees.
// Edges are matched by position, because the mesh repeats vertices per facet.
function featureEdges(position, index) {
  var seen = {};
  var order = [];
  var i, k;
  for (i = 0; i < index.length; i += 3) {
    var a = index[i], b = index[i + 1], c = index[i + 2];
    var ux = position[b * 3] - position[a * 3], uy = position[b * 3 + 1] - position[a * 3 + 1], uz = position[b * 3 + 2] - position[a * 3 + 2];
    var vx = position[c * 3] - position[a * 3], vy = position[c * 3 + 1] - position[a * 3 + 1], vz = position[c * 3 + 2] - position[a * 3 + 2];
    var n = normalise([uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]);
    var corners = [a, b, c];
    for (k = 0; k < 3; k++) {
      var p = corners[k], q = corners[(k + 1) % 3];
      var kp = Math.round(position[p * 3] * 1000) + "," + Math.round(position[p * 3 + 1] * 1000) + "," + Math.round(position[p * 3 + 2] * 1000);
      var kq = Math.round(position[q * 3] * 1000) + "," + Math.round(position[q * 3 + 1] * 1000) + "," + Math.round(position[q * 3 + 2] * 1000);
      var key = kp < kq ? kp + "|" + kq : kq + "|" + kp;
      if (!seen[key]) {
        seen[key] = { a: p, b: q, normals: [n] };
        order.push(key);
      } else {
        seen[key].normals.push(n);
      }
    }
  }
  var out = [];
  for (i = 0; i < order.length; i++) {
    var edge = seen[order[i]];
    var sharp = edge.normals.length < 2;
    for (k = 1; k < edge.normals.length && !sharp; k++) {
      var d = edge.normals[0][0] * edge.normals[k][0] + edge.normals[0][1] * edge.normals[k][1] + edge.normals[0][2] * edge.normals[k][2];
      if (d < 0.94) sharp = true;
    }
    if (sharp) out.push(edge.a, edge.b);
  }
  return new Uint16Array(out);
}

function normalise(v) {
  var l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}

/*
  mount({ mark, canvas, still }) puts the canvas in the hero figure and starts the handover.
  still (QA only): square to the viewer, no breathing, full depth at once.
  Returns { update(state), destroy() }. js/motion.js calls update from its scroll task
  with { visible, split, box } (box: the trace's client rect) and destroy when motion
  is reduced mid-visit. A lost WebGL context also destroys it; the 2D trace remains.
*/
export function mount(options) {
  var mark = options.mark;
  var canvas = options.canvas;
  var inner = mark.querySelector(".hero__mark-inner") || mark;
  var hero = mark.closest(".hero") || mark;
  var section = document.querySelector("[data-sequence]");
  var dockHost = section && section.querySelector(".sequence__dock");
  var figure = dockHost && dockHost.closest(".sequence__figure");
  var docked = "hero";
  var faded = [inner.querySelector(".v-trace--hero"), inner.querySelector(".v-trace__layer--fills")].filter(Boolean);
  var fades = [];
  var destroyed = false;
  var still = !!options.still;
  var restX = still ? 0 : REST_X;
  var restY = still ? 0 : REST_Y;
  var breath = still ? 0 : 1;

  var renderer = new Renderer({
    canvas: canvas,
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
    depth: true,
    powerPreference: "low-power"
  });
  var gl = renderer.gl;
  // Renderer sizes the canvas with px styles on creation; the CSS class sizes it instead
  canvas.style.removeProperty("width");
  canvas.style.removeProperty("height");

  var count = POSITION.length / 3;
  var position = new Float32Array(POSITION.length);
  var normal = new Float32Array(NORMAL.length);
  var color = new Float32Array(COLOR.length);
  var i;
  for (i = 0; i < POSITION.length; i++) {
    position[i] = POSITION[i] / POSITION_SCALE;
    normal[i] = NORMAL[i] / NORMAL_SCALE;
    color[i] = COLOR[i] / 255;
  }

  // Pivot of the red family: the centre of its vertices
  var pivot = [0, 0, 0];
  var reds = 0;
  for (i = 0; i < count; i++) {
    if (TAG[i] % 2) {
      pivot[0] += position[i * 3];
      pivot[1] += position[i * 3 + 1];
      reds++;
    }
  }
  pivot[0] /= reds || 1;
  pivot[1] /= reds || 1;

  var geometry = new Geometry(gl, {
    position: { size: 3, data: position },
    normal: { size: 3, data: normal },
    color: { size: 3, data: color },
    tag: { size: 1, data: new Float32Array(TAG) },
    index: { data: new Uint16Array(INDEX) }
  });
  var lineGeometry = new Geometry(gl, {
    position: { size: 3, data: position },
    normal: { size: 3, data: normal },
    color: { size: 3, data: color },
    tag: { size: 1, data: new Float32Array(TAG) },
    index: { data: featureEdges(position, INDEX) }
  });

  var uniforms = {
    uProj: { value: new Float32Array(16) },
    uRot: { value: new Float32Array(9) },
    uSplitRot: { value: new Float32Array(9) },
    uSplitPivot: { value: pivot },
    uSplitMove: { value: [0, 0, 0] },
    uOffset: {
      value: [
        (MODEL_CENTRE_SVG[0] - SVG_CENTRE[0]) / SVG_UNITS_PER_MODEL,
        -(MODEL_CENTRE_SVG[1] - SVG_CENTRE[1]) / SVG_UNITS_PER_MODEL,
        0
      ]
    },
    uRise: { value: 0 },
    uDist: { value: 7 },
    uBias: { value: 0 },
    uSolid: { value: [1, 1] },
    uScan: { value: [9, 0.16] },
    uKey: { value: normalise([-2.4, 3.2, 4.6]) },
    uFill: { value: normalise([3, 0.6, 3.6]) }
  };
  var program = new Program(gl, { vertex: VERTEX, fragment: FRAGMENT, uniforms: uniforms, transparent: true });
  // Lines share the vertex stage and its uniforms; a small bias toward the viewer keeps them
  // from fighting the faces they outline
  var lineUniforms = {};
  Object.keys(uniforms).forEach(function (key) {
    lineUniforms[key] = uniforms[key];
  });
  lineUniforms.uLine = { value: [0, 0] };
  var lineProgram = new Program(gl, {
    vertex: VERTEX,
    fragment: LINE_FRAGMENT,
    uniforms: lineUniforms,
    transparent: true,
    cullFace: null,
    depthWrite: false
  });
  lineProgram.uniforms.uBias = { value: 0.012 };

  // Distance at which the z = 0 plane fills the canvas exactly as the trace fills its box
  var visibleHeight = ((1 + 2 * OVERHANG) * SVG_HEIGHT) / SVG_UNITS_PER_MODEL;
  uniforms.uDist.value = visibleHeight / 2 / Math.tan(FOV / 2);

  /* ---------- State ---------- */
  var visible = true;
  var split = 0;
  var splitTarget = 0;
  var box = null; // the trace's client rect, measured by motion.js in its read phase
  var pointer = null; // last mouse or pen position over the hero
  var tiltX = 0;
  var tiltY = 0;
  var spin = 0;
  var spinVelocity = 0;
  var drag = null;
  var clock = 0;
  var last = 0;
  var raf = 0;
  var riseStart = 0;
  var live = false; // set when the 2D draw has finished and the rise begins
  var rise = 0;
  var size = { width: 0, height: 0 };
  // Stage: current values ease toward the targets; "release" is the hero's own look
  var stage = { solid: [1, 1], line: [0, 0], scan: 9 };
  var stageName = "";
  var stageT = 0;
  var stageSnap = false;
  var heroSplit = 0;

  function resize(width, height) {
    if (!width || !height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    size.width = width;
    size.height = height;
    renderer.dpr = dpr;
    renderer.width = width;
    renderer.height = height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    perspective(uniforms.uProj.value, FOV, width / height, 1, 20);
    if (!raf) draw();
  }

  var resizeObserver = new ResizeObserver(function (entries) {
    var rect = entries[entries.length - 1].contentRect;
    resize(rect.width, rect.height);
  });
  resizeObserver.observe(canvas);

  function draw() {
    if (destroyed || !size.width) return;
    renderer.bindFramebuffer();
    renderer.setViewport(canvas.width, canvas.height);
    renderer.enable(gl.DEPTH_TEST);
    renderer.setDepthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (uniforms.uSolid.value[0] > 0.004 || uniforms.uSolid.value[1] > 0.004) {
      program.use();
      geometry.draw({ program: program });
    }
    if (lineUniforms.uLine.value[0] > 0.004 || lineUniforms.uLine.value[1] > 0.004) {
      lineProgram.use();
      lineGeometry.draw({ program: lineProgram, mode: gl.LINES });
    }
  }

  function step(dt) {
    clock += dt;
    var follow = 1 - Math.exp(-dt * 6);

    // Tilt toward the pointer, back to rest when it leaves the hero
    var wantX = 0;
    var wantY = 0;
    if (pointer && box && !drag) {
      var tb = docked === "seq" && dockHost ? dockHost.getBoundingClientRect() : box;
      var nx = clamp((pointer.x - (tb.left + tb.width / 2)) / Math.max(tb.width, 1), -1, 1);
      var ny = clamp((pointer.y - (tb.top + tb.height / 2)) / Math.max(tb.height, 1), -1, 1);
      wantY = nx * TILT_MAX;
      wantX = ny * TILT_MAX;
    }
    tiltX += (wantX - tiltX) * follow;
    tiltY += (wantY - tiltY) * follow;

    // Spin: free while dragged; otherwise inertia under a spring toward the nearest front
    if (!drag) {
      var front = Math.round(spin / (2 * Math.PI)) * 2 * Math.PI;
      spinVelocity += (-SPRING * (spin - front) - DAMPING * spinVelocity) * dt;
      spin += spinVelocity * dt;
      if (Math.abs(spin - front) < 1e-4 && Math.abs(spinVelocity) < 1e-3) {
        spin = 0;
        spinVelocity = 0;
      }
    }

    split += (splitTarget - split) * (1 - Math.exp(-dt * 8));

    // Stage values ease toward the chosen stage (or jump when the canvas has just docked)
    var goal = STAGES[stageName] || STAGES.release;
    var ease = stageSnap ? 1 : 1 - Math.exp(-dt * 7);
    for (i = 0; i < 2; i++) {
      stage.solid[i] += (goal.solid[i] - stage.solid[i]) * ease;
      stage.line[i] += (goal.line[i] - stage.line[i]) * ease;
    }
    stageSnap = false;
    // Scan: the band travels from above the mark to below it over the stage's own progress
    stage.scan = goal.scan ? 1.15 - 2.3 * stageT : 9;
    uniforms.uSolid.value[0] = stage.solid[0];
    uniforms.uSolid.value[1] = stage.solid[1];
    uniforms.uScan.value[0] = stage.scan;
    lineUniforms.uLine.value[0] = stage.line[0];
    lineUniforms.uLine.value[1] = stage.line[1];

    if (live) rise = easeOutCubic(clamp((performance.now() - riseStart) / RISE_MS, 0, 1));
    var settle = rise; // the rest pose and breathing grow in as the slabs rise

    var rx = settle * (restX + breath * Math.sin(clock * 0.37 + 1) * BREATH_X) + tiltX;
    var ry = settle * (restY + breath * Math.sin(clock * 0.5) * BREATH_Y) + tiltY + spin;
    rotation(uniforms.uRot.value, rx, ry, 0);
    rotation(uniforms.uSplitRot.value, 0, 12 * DEG * split, -8 * DEG * split);
    uniforms.uSplitMove.value[0] = 0.18 * split;
    uniforms.uSplitMove.value[1] = 0.1 * split;
    uniforms.uSplitMove.value[2] = 0.22 * split;
    uniforms.uRise.value = rise;
  }

  function frame(now) {
    raf = 0;
    var dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    step(dt);
    draw();
    schedule();
  }

  function schedule() {
    if (destroyed || raf || !visible || document.hidden || !live) return;
    raf = window.requestAnimationFrame(frame);
  }

  function pause() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }

  /* ---------- Input ---------- */
  function onHeroMove(event) {
    if (event.pointerType === "touch") return;
    pointer = { x: event.clientX, y: event.clientY };
  }

  function onHeroLeave() {
    pointer = null;
  }

  function onDown(event) {
    if (drag || (event.pointerType === "mouse" && event.button !== 0)) return;
    drag = { id: event.pointerId, x: event.clientX, t: event.timeStamp };
    spinVelocity = 0;
    canvas.classList.add("is-dragging");
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  }

  function onMove(event) {
    if (!drag || event.pointerId !== drag.id) return;
    // A drag across the canvas turns the mark about half a revolution
    var radiansPerPixel = Math.PI / Math.max(size.width, 1);
    var delta = (event.clientX - drag.x) * radiansPerPixel;
    var dt = Math.max((event.timeStamp - drag.t) / 1000, 1 / 240);
    spin += delta;
    spinVelocity = spinVelocity * 0.6 + (delta / dt) * 0.4;
    drag.x = event.clientX;
    drag.t = event.timeStamp;
  }

  function onUp(event) {
    if (!drag || event.pointerId !== drag.id) return;
    // A pointer that stopped before letting go keeps no throw
    if (event.timeStamp - drag.t > 80) spinVelocity = 0;
    spinVelocity = clamp(spinVelocity, -18, 18);
    drag = null;
    canvas.classList.remove("is-dragging");
  }

  function onVisibility() {
    if (document.hidden) pause();
    else schedule();
  }

  function onContextLost(event) {
    event.preventDefault();
    destroy();
  }

  hero.addEventListener("pointermove", onHeroMove, { passive: true });
  hero.addEventListener("pointerleave", onHeroLeave, { passive: true });
  if (section) {
    section.addEventListener("pointermove", onHeroMove, { passive: true });
    section.addEventListener("pointerleave", onHeroLeave, { passive: true });
  }
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove, { passive: true });
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("lostpointercapture", onUp);
  canvas.addEventListener("webglcontextlost", onContextLost);
  document.addEventListener("visibilitychange", onVisibility);

  /* ---------- Handover from the 2D draw ---------- */
  inner.appendChild(canvas);

  function drawFinished() {
    var lines = faded.length ? faded[0].querySelectorAll(".v-trace__line") : [];
    var running = [];
    Array.prototype.forEach.call(lines, function (line) {
      if (line.getAnimations) running = running.concat(line.getAnimations());
    });
    if (!running.length) return Promise.resolve();
    return Promise.all(
      running.map(function (animation) {
        return animation.finished;
      })
    );
  }

  drawFinished()
    .catch(function () {
      // A cancelled draw (the page changed it) still hands over
    })
    .then(function () {
      if (destroyed) return;
      live = true;
      riseStart = still ? performance.now() - RISE_MS : performance.now();
      canvas.classList.add("is-live");
      if (figure) figure.classList.toggle("is-3d", docked === "seq");
      faded.forEach(function (el) {
        if (!el.animate) return;
        fades.push(
          el.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: FADE_MS,
            delay: 120,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "forwards"
          })
        );
      });
      schedule();
    });

  // Moves the one canvas to the other host. Only called while that host is the one in view
  // and the old one is not, so the swap is never seen; the canvas fades in again on arrival.
  function dockTo(name) {
    var target = name === "seq" ? dockHost : inner;
    if (!target || docked === name) return;
    docked = name;
    canvas.classList.remove("is-live");
    target.appendChild(canvas);
    canvas.dataset.dock = name;
    stageSnap = true;
    if (!live) return;
    if (figure) figure.classList.toggle("is-3d", name === "seq");
    void canvas.offsetWidth;
    canvas.classList.add("is-live");
  }

  // The stage for the dock: name is one of sketch, build, test, attack, release (anything else is
  // the hero's own look); t runs 0 to 1 across that stage.
  function setStage(name, t) {
    stageName = STAGES[name] ? name : "";
    stageT = clamp(t || 0, 0, 1);
    canvas.dataset.stage = stageName;
    splitTarget = STAGES[stageName] ? STAGES[stageName].split : heroSplit;
  }

  // state: { visible, split, box, hero, seq: { step, p, top, bottom, vh } }; hero says the hero is
  // on screen, seq describes the pinned sequence (step 0 when it is not pinned)
  function update(state) {
    if (destroyed) return;
    if (state.box) box = state.box;
    heroSplit = smoothstep(0.05, 0.5, state.split || 0);
    var seq = state.seq;
    var names = Object.keys(STAGES);
    var near = seq.step && seq.top < seq.vh * 1.5 && seq.bottom > -seq.vh * 0.5;
    if (state.hero && docked !== "hero") dockTo("hero");
    else if (!state.hero && near && docked !== "seq") dockTo("seq");
    if (docked === "seq" && seq.step) setStage(names[seq.step - 1], seq.p * names.length - seq.step + 1);
    else setStage("", 0);
    var show = docked === "seq" ? seq.top < seq.vh && seq.bottom > 0 : state.hero;
    if (show !== visible) {
      visible = show;
      if (visible) schedule();
      else pause();
    }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    pause();
    resizeObserver.disconnect();
    hero.removeEventListener("pointermove", onHeroMove);
    hero.removeEventListener("pointerleave", onHeroLeave);
    document.removeEventListener("visibilitychange", onVisibility);
    if (section) section.removeEventListener("pointermove", onHeroMove);
    if (section) section.removeEventListener("pointerleave", onHeroLeave);
    if (figure) figure.classList.remove("is-3d");
    // The 2D trace comes back as it was
    fades.forEach(function (animation) {
      animation.cancel();
    });
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    var lose = gl.getExtension("WEBGL_lose_context");
    if (lose && !gl.isContextLost()) lose.loseContext();
  }

  return { update: update, destroy: destroy };
}

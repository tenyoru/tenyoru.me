// Blender's default scene, a cube on a grid, standing in for a figure of the author.
const CAPTION = [
  "A figure of me belongs here.",
  "I'm still learning Blender, so here's the default cube.",
];
const NO_WEBGL_CAPTION = "I'm still learning Blender.";

const FACE_VERTEX = `#version 300 es
uniform mat4 view;
in vec3 position, normal;
out vec3 facing;
void main() {
  facing = normal;
  gl_Position = view * vec4(position, 1);
}`;

const FACE_FRAGMENT = `#version 300 es
precision mediump float;
uniform vec3 light, dark, bright;
in vec3 facing;
out vec4 color;
void main() {
  color = vec4(mix(dark, bright, max(dot(normalize(facing), light), 0.)), 1);
}`;

// A line is a quad between its two ends, widened on screen, since WebGL draws lines 1px wide.
const LINE_VERTEX = `#version 300 es
uniform mat4 view;
uniform vec2 size;
uniform float width;
in vec3 a, b;
in vec2 corner;
out vec3 world;
void main() {
  float near = 0.1, wa = (view * vec4(a, 1)).w, wb = (view * vec4(b, 1)).w;
  if (wa < near && wb < near) { gl_Position = vec4(2, 2, 2, 1); return; }
  // An end behind the camera would project inside out: cut the line at the near plane.
  vec3 p = wa < near ? mix(a, b, (near - wa) / (wb - wa)) : a;
  vec3 q = wb < near ? mix(b, a, (near - wb) / (wa - wb)) : b;
  vec4 from = view * vec4(p, 1), to = view * vec4(q, 1);
  vec2 along = normalize((to.xy / to.w - from.xy / from.w) * size + 1e-6);
  world = mix(p, q, corner.x);
  gl_Position = mix(from, to, corner.x);
  gl_Position.xy += vec2(-along.y, along.x) * corner.y * width / size * gl_Position.w;
}`;

const LINE_FRAGMENT = `#version 300 es
precision mediump float;
uniform vec4 tint;
uniform float reach;
in vec3 world;
out vec4 color;
void main() {
  float alpha = tint.a;
  if (reach > 0.) alpha *= 1. - smoothstep(reach * 0.2, reach, length(world.xz));
  color = vec4(tint.rgb * alpha, alpha);
}`;

const GRID_REACH = 7;
const IDLE_SPIN = 0.15;
const MAX_SPIN = 8;
// The cube spans -1 to 1 and stands on the grid.
const FLOOR = -1;

function cubeFaces() {
  const vertices = [];
  for (let axis = 0; axis < 3; axis++) {
    for (const sign of [-1, 1]) {
      const corner = (u, v) => {
        const point = [0, 0, 0];
        point[axis] = sign;
        point[(axis + 1) % 3] = u;
        point[(axis + 2) % 3] = v;
        const normal = [0, 0, 0];
        normal[axis] = sign;
        vertices.push(...point, ...normal);
      };
      for (
        const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]
      ) {
        corner(u, v);
      }
    }
  }
  return vertices;
}

function cubeEdges() {
  const segments = [];
  for (let axis = 0; axis < 3; axis++) {
    for (const u of [-1, 1]) {
      for (const v of [-1, 1]) {
        const from = [0, 0, 0];
        from[(axis + 1) % 3] = u;
        from[(axis + 2) % 3] = v;
        const to = [...from];
        from[axis] = -1;
        to[axis] = 1;
        segments.push(...from, ...to);
      }
    }
  }
  return segments;
}

function gridLines(isAxis) {
  const segments = [];
  for (let i = -GRID_REACH; i <= GRID_REACH; i++) {
    if ((i === 0) !== isAxis) continue;
    segments.push(i, FLOOR, -GRID_REACH, i, FLOOR, GRID_REACH);
    segments.push(-GRID_REACH, FLOOR, i, GRID_REACH, FLOOR, i);
  }
  return segments;
}

const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const normalize = (a) => a.map((value) => value / Math.hypot(...a));
const blend = (a, b, amount) =>
  a.map((value, i) => value + (b[i] - value) * amount);

// The camera's matrix, column by column, with the picture moved up by `lift` of its height.
function camera(eye, aspect, lift) {
  const back = normalize(eye);
  const right = normalize(cross([0, 1, 0], back));
  const up = cross(back, right);
  const focal = 1 / Math.tan(Math.PI / 12);
  const near = 0.1, far = 200;
  const depth = (far + near) / (near - far);
  const matrix = new Float32Array(16);
  for (let column = 0; column < 4; column++) {
    const [x, y, z] = column < 3
      ? [right[column], up[column], back[column]]
      : [-dot(right, eye), -dot(up, eye), -dot(back, eye)];
    matrix[column * 4] = x * focal / aspect;
    matrix[column * 4 + 1] = y * focal - z * lift * 2;
    matrix[column * 4 + 2] = z * depth +
      (column < 3 ? 0 : 2 * far * near / (near - far));
    matrix[column * 4 + 3] = -z;
  }
  return { matrix, right, up, back };
}

function program(gl, vertex, fragment) {
  const linked = gl.createProgram();
  for (
    const [type, source] of [[gl.VERTEX_SHADER, vertex], [
      gl.FRAGMENT_SHADER,
      fragment,
    ]]
  ) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(linked, shader);
  }
  gl.linkProgram(linked);
  if (!gl.getProgramParameter(linked, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(linked));
  }
  const uniform = (name) => gl.getUniformLocation(linked, name);
  return { linked, uniform };
}

// The site's colours, whatever notation the theme writes them in.
function tokens(...names) {
  const probe = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  });
  const style = getComputedStyle(document.documentElement);
  return names.map((name) => {
    probe.fillStyle = style.getPropertyValue(name);
    probe.fillRect(0, 0, 1, 1);
    return [...probe.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((value) =>
      value / 255
    );
  });
}

function caption(panel, signal) {
  const text = document.createElement("p");
  text.style.cssText =
    "position:absolute;inset:auto 0 13%;margin:0;padding-inline:2em;text-align:center;" +
    "font:clamp(11px,1.05vw,17px)/1.5 ui-monospace,monospace;color:var(--code-punctuation);" +
    "overflow-wrap:normal;pointer-events:none;-webkit-user-select:none;user-select:none";
  const lines = CAPTION.map((line) => {
    const span = document.createElement("span");
    span.style.cssText = "display:block;text-wrap:balance";
    span.textContent = line;
    return span;
  });
  text.append(...lines);
  panel.append(text);
  // The width bar can leave the panel a strip, where the text would stack up letter by letter.
  const narrowed = new ResizeObserver(() => {
    const roomy =
      panel.clientWidth >= parseFloat(getComputedStyle(text).fontSize) * 20;
    text.style.visibility = roomy ? "" : "hidden";
  });
  narrowed.observe(panel);
  signal.addEventListener("abort", () => narrowed.disconnect());
  return lines;
}

export default (panel, signal) => {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute(
    "aria-label",
    "A cube turning slowly on a grid: Blender's default scene",
  );
  canvas.style.cssText = "cursor:grab;touch-action:pan-y";
  panel.append(canvas);
  const lines = caption(panel, signal);
  const gl = canvas.getContext("webgl2", { antialias: true });
  if (!gl) {
    canvas.remove();
    lines[1].textContent = NO_WEBGL_CAPTION;
    return;
  }

  const [background, text, muted, accent] = tokens(
    "--bg",
    "--text",
    "--muted",
    "--accent",
  );
  const faces = program(gl, FACE_VERTEX, FACE_FRAGMENT);
  const line = program(gl, LINE_VERTEX, LINE_FRAGMENT);

  const faceShape = gl.createVertexArray();
  gl.bindVertexArray(faceShape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cubeFaces()), gl.STATIC_DRAW);
  for (const [name, offset] of [["position", 0], ["normal", 12]]) {
    const at = gl.getAttribLocation(faces.linked, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 24, offset);
  }

  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  // One quad per line: its corners come from `corners`, its two ends once per quad.
  const lineShape = (segments) => {
    const shape = gl.createVertexArray();
    gl.bindVertexArray(shape);
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    const corner = gl.getAttribLocation(line.linked, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(segments), gl.STATIC_DRAW);
    for (const [name, offset] of [["a", 0], ["b", 12]]) {
      const at = gl.getAttribLocation(line.linked, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 24, offset);
      gl.vertexAttribDivisor(at, 1);
    }
    return { shape, count: segments.length / 6 };
  };
  const grid = lineShape(gridLines(false));
  const axes = lineShape(gridLines(true));
  const edges = lineShape(cubeEdges());

  let turn = 0.7, tilt = 0.45, spin = 0, pixels = 1;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // The cube turns only under the pointer; a touch screen has none to wait for, so it always turns.
  const hovers = matchMedia("(hover: hover)");
  let over = panel.matches(":hover");
  panel.addEventListener("pointerenter", () => over = true, { signal });
  panel.addEventListener("pointerleave", () => over = false, { signal });

  function draw() {
    const aspect = canvas.width / canvas.height;
    // A narrow panel steps back, so the cube keeps its share of the width.
    const distance = 17 / Math.min(1, aspect * 1.15);
    const eye = [
      Math.cos(tilt) * Math.sin(turn),
      Math.sin(tilt),
      Math.cos(tilt) * Math.cos(turn),
    ].map((value) => value * distance);
    const { matrix, right, up, back } = camera(eye, aspect, 0.1);
    const light = normalize(
      right.map((value, i) => -0.5 * value + 0.8 * up[i] + 0.6 * back[i]),
    );

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    // The faces sit a little deeper than they are, so the edges drawn on them win.
    gl.disable(gl.BLEND);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1, 1);
    gl.useProgram(faces.linked);
    gl.uniformMatrix4fv(faces.uniform("view"), false, matrix);
    gl.uniform3fv(faces.uniform("light"), light);
    gl.uniform3fv(faces.uniform("dark"), blend(background, text, 0.07));
    gl.uniform3fv(faces.uniform("bright"), blend(background, text, 0.3));
    gl.bindVertexArray(faceShape);
    gl.drawArrays(gl.TRIANGLES, 0, 36);
    gl.disable(gl.POLYGON_OFFSET_FILL);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(line.linked);
    gl.uniformMatrix4fv(line.uniform("view"), false, matrix);
    gl.uniform2f(line.uniform("size"), canvas.width, canvas.height);
    const lines = (group, tint, width, reach) => {
      gl.uniform4f(line.uniform("tint"), ...tint);
      gl.uniform1f(line.uniform("width"), width * pixels);
      gl.uniform1f(line.uniform("reach"), reach);
      gl.bindVertexArray(group.shape);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, group.count);
    };
    lines(grid, [...muted, 0.7], 1, GRID_REACH);
    lines(axes, [...accent, 1], 1.25, GRID_REACH);
    lines(edges, [...text, 1], 1.5, 0);
    gl.depthMask(true);
  }

  let changed = true, seen = true, frame = 0, last = 0;
  function animate(now) {
    const elapsed = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!held) {
      const rest = still.matches || (hovers.matches && !over) ? 0 : IDLE_SPIN;
      spin += (rest - spin) * (1 - Math.exp(-elapsed * 2));
      turn += spin * elapsed;
      if (Math.abs(spin) > 1e-3) changed = true;
    }
    if (changed) draw();
    changed = false;
    frame = seen ? requestAnimationFrame(animate) : 0;
  }

  function fit() {
    pixels = Math.min(devicePixelRatio, 2);
    const width = Math.round(panel.clientWidth * pixels);
    const height = Math.round(panel.clientHeight * pixels);
    if (!width || !height) return;
    canvas.width = width;
    canvas.height = height;
    // Resizing clears the canvas: redraw now, or the panel flickers until the next frame.
    draw();
  }
  const resized = new ResizeObserver(fit);
  resized.observe(panel);
  const watched = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(animate);
    }
  });
  watched.observe(panel);

  let held = false, grabbed = [0, 0, 0];
  canvas.addEventListener("pointerdown", (event) => {
    held = true;
    spin = 0;
    grabbed = [event.clientX, event.clientY, performance.now()];
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
  }, { signal });
  canvas.addEventListener("pointermove", (event) => {
    if (!held) return;
    const now = performance.now();
    const moved = (grabbed[0] - event.clientX) * 0.008;
    turn += moved;
    tilt = Math.min(
      1.4,
      Math.max(0.08, tilt + (event.clientY - grabbed[1]) * 0.006),
    );
    // The speed of the last move carries on once the pointer lets go.
    const speed = moved / Math.max((now - grabbed[2]) / 1000, 0.008);
    spin = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, speed));
    grabbed = [event.clientX, event.clientY, now];
    changed = true;
  }, { signal });
  for (const type of ["pointerup", "pointercancel"]) {
    canvas.addEventListener(type, (event) => {
      held = false;
      canvas.style.cursor = "grab";
      // A drag that ends outside the panel sends no pointerleave until the pointer moves again.
      const box = panel.getBoundingClientRect();
      over = event.clientX >= box.left && event.clientX < box.right &&
        event.clientY >= box.top && event.clientY < box.bottom;
    }, { signal });
  }

  signal.addEventListener("abort", () => {
    cancelAnimationFrame(frame);
    resized.disconnect();
    watched.disconnect();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  });

  fit();
  last = performance.now();
  frame = requestAnimationFrame(animate);
};

/* ════════════════════════════════════════
   CURSOR
════════════════════════════════════════ */
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
(function animCursor() {
  rx += (mx - rx) * 0.18;
  ry += (my - ry) * 0.18;
  cursor.style.left = mx + 'px';
  cursor.style.top = my + 'px';
  cursorRing.style.left = rx + 'px';
  cursorRing.style.top = ry + 'px';
  requestAnimationFrame(animCursor);
})();
 
/* ════════════════════════════════════════
   MARQUEE
════════════════════════════════════════ */
const marqueeItems = ['WebGL', 'GLSL Shaders', 'Creative Code', 'Three.js', 'React', 'Motion Design', 'TypeScript', 'Node.js', 'Generative Art'];
const mi = document.getElementById('marqueeInner');
const full = [...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems];
mi.innerHTML = full.map(t => `<span class="marquee-item">${t}<span class="dot"></span></span>`).join('');
 
/* ════════════════════════════════════════
   SKILLS DATA
════════════════════════════════════════ */
const skills = [
  { icon: '⬡', name: 'WebGL / GLSL', desc: 'Custom fragment & vertex shaders, post-processing, FBO ping-pong.', pct: 0.94 },
  { icon: '◈', name: 'Three.js', desc: 'Scene graphs, custom materials, shadows, environment maps.', pct: 0.90 },
  { icon: '◉', name: 'Canvas API', desc: '2D physics, fluid simulations, particle systems from scratch.', pct: 0.87 },
  { icon: '▣', name: 'React / Next.js', desc: 'Server components, streaming, complex state, performance tuning.', pct: 0.88 },
  { icon: '⬟', name: 'Motion Design', desc: 'GSAP, Framer Motion, CSS keyframes, scroll-driven animations.', pct: 0.92 },
  { icon: '◫', name: 'TypeScript', desc: 'Strict typing, generics, advanced patterns, library authoring.', pct: 0.85 },
];
const sg = document.getElementById('skillsGrid');
sg.innerHTML = skills.map((s,i) => `
  <div class="skill-cell reveal" style="transition-delay:${i*0.07}s">
    <span class="skill-icon">${s.icon}</span>
    <div class="skill-name">${s.name}</div>
    <div class="skill-desc">${s.desc}</div>
    <div class="skill-bar-track"><div class="skill-bar" style="width:${s.pct*100}%"></div></div>
  </div>
`).join('');
 
/* ════════════════════════════════════════
   INTERSECTION OBSERVER
════════════════════════════════════════ */
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
document.querySelectorAll('.skill-cell').forEach(el => observer.observe(el));
 
/* ════════════════════════════════════════
   COUNTER ANIMATION
════════════════════════════════════════ */
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = parseInt(el.dataset.count);
    let start = 0;
    const dur = 1400;
    const startTime = performance.now();
    const tick = now => {
      const t = Math.min((now - startTime) / dur, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(ease * target);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObs.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-count]').forEach(el => counterObs.observe(el));
 
/* ════════════════════════════════════════
   WEBGL AURORA — MAIN BACKGROUND
════════════════════════════════════════ */
(function initAurora() {
  const canvas = document.getElementById('glCanvas');
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) return;
 
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();
  window.addEventListener('resize', resize);
 
  const vert = `
    attribute vec2 a_pos;
    void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
  `;
 
  const frag = `
    precision highp float;
    uniform float u_time;
    uniform vec2  u_res;
    uniform vec2  u_mouse;
 
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      vec2 u = f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
                 mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
    }
    float fbm(vec2 p) {
      float v=0.0,a=0.5;
      for(int i=0;i<6;i++){v+=a*noise(p);p=p*2.0+vec2(1.7,9.2);a*=0.5;}
      return v;
    }
 
    vec3 aurora(vec2 uv, float t) {
      float mx = u_mouse.x / u_res.x * 2.0 - 1.0;
      float my = 1.0 - u_mouse.y / u_res.y * 2.0;
 
      vec2 q = vec2(fbm(uv + t*0.07 + vec2(mx*0.3, my*0.2)),
                    fbm(uv + t*0.05));
      vec2 r = vec2(fbm(uv + 1.7*q + vec2(1.7, 9.2) + t*0.06 + mx*0.15),
                    fbm(uv + 1.7*q + vec2(8.3, 2.8) + t*0.05));
 
      float f = fbm(uv + 1.7*r + t*0.04);
      f = 0.5 + 0.5*f;
      f = pow(f, 2.5);
 
      // Aurora color palette: deep teal, violet, green
      vec3 col = mix(
        mix(vec3(0.02, 0.02, 0.06), vec3(0.0, 0.18, 0.22), clamp(f*2.5, 0.0, 1.0)),
        mix(vec3(0.0, 0.35, 0.28), vec3(0.38, 0.12, 0.55), clamp(f*f*1.8, 0.0, 1.0)),
        f
      );
 
      // Vertical band mask — aurora stays in upper two-thirds
      float band = smoothstep(0.0, 0.5, uv.y) * (1.0 - smoothstep(0.6, 1.0, uv.y));
      float curtain = fbm(vec2(uv.x*2.2 + mx*0.5, t*0.04)) * band;
      curtain = pow(curtain, 1.6) * 2.0;
 
      col *= curtain;
 
      // Stars
      float stars = pow(hash(floor(uv * 220.0 + 0.5)), 24.0) * 0.7;
      stars *= smoothstep(0.6, 0.2, fbm(uv*3.0 + t*0.01));
      col += stars * vec3(0.85, 0.95, 1.0);
 
      return col;
    }
 
    void main() {
      vec2 uv = gl_FragCoord.xy / u_res;
      vec3 col = aurora(uv * 2.0 - 0.5, u_time);
      col = pow(col, vec3(0.82)); // gamma
      gl_FragColor = vec4(col, 1.0);
    }
  `;
 
  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog); gl.useProgram(prog);
 
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
 
  const uTime  = gl.getUniformLocation(prog, 'u_time');
  const uRes   = gl.getUniformLocation(prog, 'u_res');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');
 
  let mouse = [window.innerWidth/2, window.innerHeight/2];
  let smoothMouse = [...mouse];
  document.addEventListener('mousemove', e => { mouse = [e.clientX, e.clientY]; });
 
  let t0 = null;
  function frame(ts) {
    if (!t0) t0 = ts;
    const t = (ts - t0) * 0.001;
    smoothMouse[0] += (mouse[0] - smoothMouse[0]) * 0.04;
    smoothMouse[1] += (mouse[1] - smoothMouse[1]) * 0.04;
    gl.uniform1f(uTime, t);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, smoothMouse[0], smoothMouse[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
 
/* ════════════════════════════════════════
   CARD MINI-SHADERS (canvas 2D fallback art)
════════════════════════════════════════ */
function initCardCanvas(id, palette, style) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let t = 0;
  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
 
  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
 
    if (style === 'plasma') {
      const img = ctx.createImageData(w >> 2, h >> 2);
      for (let y = 0; y < img.height; y++) {
        for (let x = 0; x < img.width; x++) {
          const nx = x / img.width, ny = y / img.height;
          const v = Math.sin(nx * 8 + t) + Math.sin(ny * 8 + t * 0.7) + Math.sin((nx + ny) * 5 + t * 1.2);
          const c = (v + 3) / 6;
          const r = palette[0][0] * (1 - c) + palette[1][0] * c;
          const g = palette[0][1] * (1 - c) + palette[1][1] * c;
          const b = palette[0][2] * (1 - c) + palette[1][2] * c;
          const i = (y * img.width + x) * 4;
          img.data[i] = r; img.data[i+1] = g; img.data[i+2] = b; img.data[i+3] = 255;
        }
      }
      const tmp = document.createElement('canvas');
      tmp.width = img.width; tmp.height = img.height;
      tmp.getContext('2d').putImageData(img, 0, 0);
      ctx.drawImage(tmp, 0, 0, w, h);
    } else if (style === 'lines') {
      ctx.fillStyle = '#040408';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        const y = h * (i / 18) + Math.sin(t * 0.8 + i * 0.4) * 12;
        const alpha = 0.15 + 0.15 * Math.sin(t + i * 0.7);
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= w; x += 4) {
          ctx.lineTo(x, y + Math.sin(x * 0.015 + t * 0.6 + i * 0.5) * 20);
        }
        ctx.strokeStyle = `rgba(${palette[0][0]},${palette[0][1]},${palette[0][2]},${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    } else if (style === 'grid') {
      ctx.fillStyle = '#06060c';
      ctx.fillRect(0, 0, w, h);
      const sz = 32;
      for (let x = 0; x < w; x += sz) {
        for (let y = 0; y < h; y += sz) {
          const d = Math.hypot(x - w / 2, y - h / 2);
          const pulse = Math.sin(d * 0.04 - t * 2) * 0.5 + 0.5;
          ctx.fillStyle = `rgba(${palette[0][0]},${palette[0][1]},${palette[0][2]},${pulse * 0.35})`;
          ctx.fillRect(x + sz * 0.3, y + sz * 0.3, sz * 0.4, sz * 0.4);
        }
      }
    }
    t += 0.016;
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
 
initCardCanvas('card0', [[80, 220, 180], [120, 60, 200]], 'plasma');
initCardCanvas('card1', [[0, 200, 240], [20, 120, 180]], 'lines');
initCardCanvas('card2', [[180, 120, 255], [60, 200, 180]], 'grid');
 
/* ════════════════════════════════════════
   HERO TEXT ENTRANCE
════════════════════════════════════════ */
window.addEventListener('load', () => {
  document.querySelectorAll('.reveal').forEach((el, i) => {
    if (el.closest('#hero')) {
      setTimeout(() => el.classList.add('visible'), 200 + i * 120);
    }
  });
});

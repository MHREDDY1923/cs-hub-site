window.FX = (() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let on = !reduce;
  try { if (localStorage.getItem("cshub-fx") === "off") on = false; } catch {}
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, seen: false };
  const DPR = Math.min(devicePixelRatio || 1, 2);

  // ---------- WebGL aurora background ----------
  const gl_c = document.getElementById("bg-gl");
  const gl = gl_c.getContext("webgl");
  let glProg, uR, uT, uM;
  if (gl) {
    const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.;a*=.5;}return v;}
    void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv;p.x*=r.x/r.y;float s=t*.05;
      vec2 q=vec2(fb(p*1.4+s),fb(p*1.4-s+5.2));float f=fb(p*2.+q*2.2+vec2(s*2.,-s));
      vec3 c=vec3(.024,.035,.075);
      c=mix(c,vec3(.18,.36,.9),smoothstep(.4,.95,f)*.6);
      c=mix(c,vec3(.15,.7,.85),smoothstep(.55,1.,q.x)*.35);
      c=mix(c,vec3(.95,.3,.45),smoothstep(.62,1.,q.y*f*1.5)*.35);
      vec2 mm=m;mm.x*=r.x/r.y;float d=distance(p,mm);c+=vec3(.2,.6,.9)*.22*exp(-d*d*7.);
      c*=1.-.6*pow(distance(uv,vec2(.5)),1.5);gl_FragColor=vec4(c,1.);}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    glProg = gl.createProgram();
    gl.attachShader(glProg, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(glProg, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(glProg);
    gl.useProgram(glProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(glProg, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uR = gl.getUniformLocation(glProg, "r"); uT = gl.getUniformLocation(glProg, "t"); uM = gl.getUniformLocation(glProg, "m");
  }

  // ---------- particle network ----------
  const net = document.getElementById("bg-net");
  const nx = net.getContext("2d");
  let nodes = [];
  // ---------- top FX layer (trail, bursts, confetti) ----------
  const top = document.getElementById("fx-top");
  const tx = top.getContext("2d");
  let parts = [], trail = [];

  function resize() {
    const w = innerWidth, h = innerHeight;
    gl_c.width = Math.round(w * 0.4); gl_c.height = Math.round(h * 0.4);
    for (const c of [net, top]) { c.width = w * DPR; c.height = h * DPR; }
    nx.setTransform(DPR, 0, 0, DPR, 0, 0); tx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.max(28, Math.min(90, Math.round((w * h) / 16000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35
    }));
  }
  resize();
  addEventListener("resize", resize);

  const GLYPHS = "01{}<>/;=λ#&*";
  function spawn(x, y, n, opts = {}) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (opts.speed || 4) * (0.4 + Math.random());
      parts.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opts.up || 0),
        life: 1, decay: 0.012 + Math.random() * 0.02, g: opts.g ?? 0.08,
        kind: opts.kind || (Math.random() < 0.4 ? "glyph" : "spark"),
        ch: GLYPHS[(Math.random() * GLYPHS.length) | 0],
        col: (opts.colors || ["#4fe3ff", "#4d8dff", "#ff5c7a", "#eaf0ff"])[(Math.random() * 4) | 0],
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, size: 2 + Math.random() * 3
      });
    }
  }
  function ring(x, y, col = "#4fe3ff") { parts.push({ kind: "ring", x, y, r: 4, life: 1, decay: 0.035, col }); }

  let t0 = performance.now(), lastGlyph = { x: 0, y: 0 };
  function frame(now) {
    const t = (now - t0) / 1000, w = innerWidth, h = innerHeight;
    if (on && gl) {
      gl.viewport(0, 0, gl_c.width, gl_c.height);
      gl.uniform2f(uR, gl_c.width, gl_c.height); gl.uniform1f(uT, t);
      gl.uniform2f(uM, mouse.x / w, 1 - mouse.y / h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (on) {
      nx.clearRect(0, 0, w, h);
      for (const p of nodes) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (mouse.seen && d < 120 && d > 0) { p.x += (dx / d) * 1.2; p.y += (dy / d) * 1.2; }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) { nx.strokeStyle = `rgba(110,160,255,${(1 - d / 130) * 0.35})`; nx.lineWidth = 1; nx.beginPath(); nx.moveTo(a.x, a.y); nx.lineTo(b.x, b.y); nx.stroke(); }
        }
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (mouse.seen && dm < 200) { nx.strokeStyle = `rgba(79,227,255,${(1 - dm / 200) * 0.7})`; nx.beginPath(); nx.moveTo(a.x, a.y); nx.lineTo(mouse.x, mouse.y); nx.stroke(); }
        nx.fillStyle = "rgba(160,215,255,.8)"; nx.beginPath(); nx.arc(a.x, a.y, 1.6, 0, 7); nx.fill();
      }
    }
    // top layer
    tx.clearRect(0, 0, w, h);
    if (on && fine && trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const k = i / trail.length;
        tx.strokeStyle = `rgba(79,227,255,${k * 0.6})`; tx.lineWidth = k * 6; tx.lineCap = "round";
        tx.beginPath(); tx.moveTo(trail[i - 1].x, trail[i - 1].y); tx.lineTo(trail[i].x, trail[i].y); tx.stroke();
      }
    }
    trail = trail.filter((p) => now - p.t < 180);
    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) {
      p.life -= p.decay;
      tx.globalAlpha = Math.max(0, p.life);
      if (p.kind === "ring") {
        p.r += 4; tx.strokeStyle = p.col; tx.lineWidth = 2; tx.beginPath(); tx.arc(p.x, p.y, p.r, 0, 7); tx.stroke();
        continue;
      }
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      tx.fillStyle = p.col;
      if (p.kind === "glyph") { tx.font = "600 14px JetBrains Mono, monospace"; tx.fillText(p.ch, p.x, p.y); }
      else if (p.kind === "conf") { tx.save(); tx.translate(p.x, p.y); tx.rotate(p.rot); tx.fillRect(-4, -2, 8, 4); tx.restore(); }
      else { tx.shadowBlur = 12; tx.shadowColor = p.col; tx.beginPath(); tx.arc(p.x, p.y, p.size, 0, 7); tx.fill(); tx.shadowBlur = 0; }
    }
    tx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- custom cursor ----------
  const dot = document.getElementById("cursor-dot"), ringEl = document.getElementById("cursor-ring");
  let rx = mouse.x, ry = mouse.y, down = false;
  if (fine) {
    document.documentElement.classList.add("has-cursor");
    addEventListener("pointermove", (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      if (!mouse.seen) { mouse.seen = true; rx = mouse.x; ry = mouse.y; }
      document.documentElement.classList.remove("cursor-out");
      trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (on && Math.hypot(e.clientX - lastGlyph.x, e.clientY - lastGlyph.y) > 70) {
        lastGlyph = { x: e.clientX, y: e.clientY };
        spawn(e.clientX, e.clientY, 1, { kind: "glyph", speed: 0.6, g: -0.02 });
      }
    });
    document.addEventListener("mouseleave", () => document.documentElement.classList.add("cursor-out"));
    addEventListener("pointerdown", (e) => {
      down = true;
      if (on) { spawn(e.clientX, e.clientY, 14, { speed: 3.5 }); ring(e.clientX, e.clientY); }
    });
    addEventListener("pointerup", () => (down = false));
    document.addEventListener("pointerover", (e) => {
      const el = e.target.closest("a,button,label,[data-cursor],input,textarea,select");
      ringEl.className = "cursor-ring";
      ringEl.firstChild.textContent = "";
      if (!el) return;
      if (el.matches("input[type=search],input[type=text],textarea")) ringEl.classList.add("is-text");
      else if (el.dataset.cursor) { ringEl.classList.add("is-label"); ringEl.firstChild.textContent = el.dataset.cursor; }
      else ringEl.classList.add("is-link");
    });
    (function loop() {
      rx += (mouse.x - rx) * 0.18; ry += (mouse.y - ry) * 0.18;
      dot.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
      ringEl.style.transform = `translate3d(${rx}px,${ry}px,0) scale(${down ? 0.75 : 1})`;
      requestAnimationFrame(loop);
    })();
  }

  // ---------- interactions ----------
  function bind(root = document) {
    if (reduce) return;
    root.querySelectorAll("[data-tilt]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", px * 100 + "%"); el.style.setProperty("--my", py * 100 + "%");
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 10}deg) rotateY(${(px - 0.5) * 12}deg) translateY(-4px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
    root.querySelectorAll("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px,${(e.clientY - r.top - r.height / 2) * 0.4}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" }) : null;
  function reveal(root = document) {
    root.querySelectorAll(".reveal").forEach((el) => (io && !reduce ? io.observe(el) : el.classList.add("in")));
  }

  const CH = "!<>-_\\/[]{}=+*^?#01";
  function scramble(el, text = el.textContent) {
    if (reduce) { el.textContent = text; return; }
    let f = 0; const total = 22;
    const id = setInterval(() => {
      el.textContent = [...text].map((c, i) => (c === " " || i < (f / total) * text.length ? c : CH[(Math.random() * CH.length) | 0])).join("");
      if (++f > total) { clearInterval(id); el.textContent = text; }
    }, 30);
  }

  function burst(el) {
    const r = el.getBoundingClientRect();
    spawn(r.left + r.width / 2, r.top + r.height / 2, 30, { speed: 5, colors: ["#4fe3ff", "#7dffb2", "#eaf0ff", "#4d8dff"] });
    ring(r.left + r.width / 2, r.top + r.height / 2, "#7dffb2");
  }
  function confetti() {
    if (reduce) return;
    for (const x of [0, innerWidth]) {
      for (let i = 0; i < 80; i++) {
        parts.push({ kind: "conf", x, y: innerHeight * 0.7, vx: (x ? -1 : 1) * (4 + Math.random() * 8), vy: -8 - Math.random() * 9,
          g: 0.25, life: 1, decay: 0.006 + Math.random() * 0.006, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
          col: ["#4fe3ff", "#4d8dff", "#ff5c7a", "#eaf0ff", "#7dffb2"][(Math.random() * 5) | 0] });
      }
    }
  }

  function setOn(v) {
    on = v;
    document.documentElement.classList.toggle("fx-off", !on);
    if (!on) nx.clearRect(0, 0, innerWidth, innerHeight);
    try { localStorage.setItem("cshub-fx", on ? "on" : "off"); } catch {}
  }
  document.documentElement.classList.toggle("fx-off", !on);

  // scroll progress
  addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    document.getElementById("scroll-progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    document.getElementById("header").classList.toggle("scrolled", scrollY > 10);
  }, { passive: true });

  return { bind, reveal, scramble, burst, confetti, setOn, get on() { return on; }, reduce };
})();

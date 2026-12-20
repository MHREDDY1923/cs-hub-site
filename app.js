{
  const topics = window.CS_TOPICS, glossary = window.CS_GLOSSARY, FX = window.FX;
  const app = document.getElementById("app");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const KEY = "cshub-progress";
  const getP = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const setP = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {} };
  const words = (t) => t.split(" ").map((w, i) => `<span class="w"><span style="--d:${i}">${esc(w)}</span></span>`).join(" ");
  const cats = [...new Set(topics.map((t) => t.category))];

  function toast(msg) {
    const el = document.createElement("div");
    el.className = "toast"; el.textContent = msg;
    document.getElementById("toasts").append(el);
    setTimeout(() => el.classList.add("out"), 2400);
    setTimeout(() => el.remove(), 2900);
  }

  const card = (t, p, i) => `
    <a class="card reveal" style="--d:${i}" href="#${t.id}" data-tilt data-cursor="Open">
      <div class="card-top"><span class="badge">${esc(t.category)}</span>${p[t.id]?.passed ? '<span class="badge ok">Passed</span>' : ""}</div>
      <h3>${esc(t.title)}</h3>
      <p>${esc(t.summary)}</p>
      <span class="card-go">${esc(t.level)} · ${t.quiz.length} questions <b>→</b></span>
    </a>`;

  // ---------- views ----------
  function home() {
    const p = getP(), done = topics.filter((t) => p[t.id]?.passed).length;
    const next = topics.find((t) => !p[t.id]?.passed) || topics[0];
    const terms = ["Algorithms", "Recursion", "Hash tables", "TCP/IP", "Virtual memory", "Big-O", "Binary", "Threads", "SQL", "Caches", "Graphs", "Compilers"];
    const row = terms.map((t) => `<span>${t}</span><i>✦</i>`).join("");
    return `
    <section class="hero band">
      <div class="hero-text">
        <h1 class="split">${words("Learn how computers really think.")}</h1>
        <p class="lead reveal">Short lessons on the ideas behind software, from bits to databases. Each one ends with a quiz that reacts to every answer.</p>
        <div class="hero-actions reveal">
          <a class="btn primary" href="#${next.id}" data-magnetic>${done ? "Continue" : "Start"}: ${esc(next.title)}</a>
          <a class="btn" href="#topics" data-magnetic>All topics</a>
        </div>
        <div class="ring-stat reveal">
          <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="ring-fill" cx="22" cy="22" r="19" style="--p:${done / topics.length}"/></svg>
          <span><b>${done} of ${topics.length}</b> topics passed</span>
        </div>
      </div>
      <div class="terminal reveal" data-tilt>
        <div class="term-bar"><i></i><i></i><i></i><span id="term-file">search.js</span></div>
        <pre id="term-body"></pre>
      </div>
    </section>
    <div class="marquee" aria-hidden="true"><div>${row}${row}</div><div class="rev">${row}${row}</div></div>
    <section class="band">
      <h2 class="split">${words("Pick a topic")}</h2>
      <div class="grid">${topics.map((t, i) => card(t, p, i)).join("")}</div>
    </section>`;
  }

  function topicsView(cat) {
    const p = getP(), list = cat ? topics.filter((t) => slug(t.category) === cat) : topics;
    return `
    <section class="band">
      <h1 class="split">${words(cat ? list[0]?.category || "Topics" : "All topics")}</h1>
      <div class="chips reveal">
        <a href="#topics" class="${cat ? "" : "on"}">All</a>
        ${cats.map((c) => `<a href="#cat-${slug(c)}" class="${slug(c) === cat ? "on" : ""}">${esc(c)}</a>`).join("")}
      </div>
      <div class="grid" id="topic-grid">${list.map((t, i) => card(t, p, i)).join("")}</div>
    </section>`;
  }

  function lesson(t) {
    const i = topics.indexOf(t), prev = topics[i - 1], next = topics[i + 1];
    return `
    <article class="band lesson">
      <p class="crumbs reveal"><a href="#topics">Topics</a> / <a href="#cat-${slug(t.category)}">${esc(t.category)}</a></p>
      <h1 class="split">${words(t.title)}</h1>
      <p class="lead reveal">${esc(t.summary)}</p>
      <div class="lesson-body">${t.body}</div>
      <section class="quiz reveal" id="quiz"></section>
      <nav class="pager">
        ${prev ? `<a href="#${prev.id}" data-tilt><small>Previous</small>${esc(prev.title)}</a>` : "<span></span>"}
        ${next ? `<a href="#${next.id}" class="nx" data-tilt><small>Next</small>${esc(next.title)}</a>` : "<span></span>"}
      </nav>
    </article>`;
  }

  function glossaryView() {
    return `
    <section class="band">
      <h1 class="split">${words("Glossary")}</h1>
      <div class="gl-tools reveal">
        <input id="gl-search" type="search" placeholder="Filter terms…" aria-label="Filter terms" />
        <button id="gl-flip" class="btn" type="button" aria-pressed="false">Flashcards</button>
      </div>
      <div class="gl-grid" id="gl-grid">
        ${[...glossary].sort((a, b) => a.term.localeCompare(b.term)).map((g, i) => `
          <div class="gl-card reveal" style="--d:${i}" data-text="${esc((g.term + " " + g.def).toLowerCase())}" data-cursor="Flip">
            <div class="gl-in"><div class="gl-front"><h3>${esc(g.term)}</h3><p>${esc(g.def)}</p></div>
            <div class="gl-back"><p>${esc(g.def)}</p></div></div>
          </div>`).join("")}
      </div>
    </section>`;
  }

  const about = () => `
    <article class="band lesson">
      <h1 class="split">${words("About CS Hub")}</h1>
      <div class="lesson-body reveal">
        <p>CS Hub is a small learning site written in plain HTML, CSS and JavaScript, with no build step and no libraries. Lessons live in <code>content.js</code>, so adding a topic means adding one object to that file.</p>
        <p>The background is a WebGL shader with a particle network on top. The cursor, trail and click bursts are drawn on a canvas. Use the Effects button in the header to turn them off. They are off automatically if your system asks for reduced motion.</p>
        <p>Quiz scores are kept in this browser only. Press <kbd>Ctrl K</kbd> to search.</p>
      </div>
    </article>`;

  const notFound = () => `<section class="band nf"><h1 class="glitch big" data-text="404">404</h1><p>That page doesn't exist. <a href="#">Go home</a></p></section>`;

  // ---------- quiz ----------
  let quiz = null;
  function renderQuiz(t) {
    const box = document.getElementById("quiz");
    if (!quiz || quiz.id !== t.id) quiz = { id: t.id, i: 0, score: 0, picked: null };
    if (quiz.i >= t.quiz.length) return renderResult(t, box);
    const q = t.quiz[quiz.i];
    box.innerHTML = `
      <div class="q-head"><h2>Quick check</h2><div class="q-dots">${t.quiz.map((_, k) => `<i class="${k < quiz.i ? "done" : k === quiz.i ? "now" : ""}"></i>`).join("")}</div></div>
      <div class="q-card">
        <p class="q-text">${esc(q.q)}</p>
        <div class="q-opts">${q.options.map((o, j) => `<button class="q-opt" data-j="${j}" type="button"><kbd>${j + 1}</kbd>${esc(o)}</button>`).join("")}</div>
        <p class="q-explain" hidden></p>
        <button class="btn primary q-next" type="button" hidden>${quiz.i === t.quiz.length - 1 ? "See result" : "Next question"} →</button>
      </div>`;
    const opts = box.querySelectorAll(".q-opt");
    const pick = (j) => {
      if (quiz.picked !== null) return;
      quiz.picked = j;
      const ok = j === q.answer;
      if (ok) quiz.score++;
      opts.forEach((b, k) => { b.disabled = true; b.classList.toggle("right", k === q.answer); b.classList.toggle("wrong", k === j && !ok); });
      if (ok) FX.burst(opts[j]); else box.querySelector(".q-card").classList.add("shake");
      const ex = box.querySelector(".q-explain"); ex.hidden = false; ex.textContent = (ok ? "Correct. " : "Not quite. ") + q.explain;
      const nb = box.querySelector(".q-next"); nb.hidden = false; nb.focus({ preventScroll: true });
    };
    opts.forEach((b) => b.addEventListener("click", () => pick(Number(b.dataset.j))));
    box.querySelector(".q-next").addEventListener("click", () => { quiz.i++; quiz.picked = null; renderQuiz(t); });
    box.onkeydown = (e) => { const n = Number(e.key); if (n >= 1 && n <= q.options.length) pick(n - 1); };
  }
  function renderResult(t, box) {
    const n = t.quiz.length, s = quiz.score, perfect = s === n;
    const p = getP(), best = Math.max(s, p[t.id]?.score || 0);
    const newlyPassed = best === n && !p[t.id]?.passed;
    p[t.id] = { score: best, passed: best === n }; setP(p);
    box.innerHTML = `
      <div class="result">
        <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/><circle class="ring-fill" cx="22" cy="22" r="19" style="--p:${s / n}"/></svg>
        <div><p class="score"><b>${s}</b> / ${n}</p>
        <p>${perfect ? "Perfect score. Topic passed." : "Review the lesson and try again to pass."}</p>
        <div class="hero-actions"><button class="btn" type="button" id="q-retry">Try again</button>
        ${topics[topics.indexOf(t) + 1] ? `<a class="btn primary" href="#${topics[topics.indexOf(t) + 1].id}">Next lesson →</a>` : ""}</div></div>
      </div>`;
    box.querySelector("#q-retry").addEventListener("click", () => { quiz = null; renderQuiz(t); });
    if (perfect) FX.confetti();
    if (newlyPassed) toast(`${t.title} passed`);
  }

  // ---------- code blocks ----------
  const KW = { js: "const|let|var|function|return|if|else|while|for|new|true|false|null", sql: "SELECT|FROM|JOIN|ON|WHERE|AND|OR|ORDER|BY|AS" };
  function hl(src, lang) {
    const cm = lang === "sql" ? "--.*" : "\\/\\/.*";
    const re = new RegExp(`(${cm})|("[^"]*"|'[^']*'|\`[^\`]*\`)|\\b(${KW[lang] || KW.js})\\b|\\b(\\d+)\\b|([A-Za-z_$][\\w$]*)(?=\\()`, "g");
    let out = "", last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      out += `<span class="t-${m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "n" : "f"}">${esc(m[0])}</span>`;
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }
  function enhance(root) {
    root.querySelectorAll(".lesson-body > *").forEach((el, i) => { el.classList.add("reveal"); el.style.setProperty("--d", i % 4); });
    root.querySelectorAll(".lesson-body pre").forEach((pre) => {
      const code = pre.querySelector("code"), lang = (code.className.match(/lang-(\w+)/) || [])[1];
      if (lang) code.innerHTML = hl(code.textContent, lang);
      const wrap = document.createElement("div");
      wrap.className = "code-card reveal in";
      wrap.innerHTML = `<div class="term-bar"><i></i><i></i><i></i><span>${lang || "text"}</span><button type="button" class="copy">Copy</button></div>`;
      pre.replaceWith(wrap); wrap.append(pre); pre.classList.remove("reveal");
      wrap.querySelector(".copy").addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(code.textContent); toast("Copied"); } catch { toast("Copy blocked here — select the code instead"); }
      });
    });
    root.querySelectorAll(".lesson-body table").forEach((tb) => { const w = document.createElement("div"); w.className = "scroll"; tb.replaceWith(w); w.append(tb); });
  }

  // ---------- hero terminal ----------
  let termTimer = null;
  const SNIPS = [
    { f: "search.js", l: "js", lines: [["c", "const nums = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];"], ["c", "binarySearch(nums, 23);"], ["o", "→ 5   // found in 3 steps, not 6"]] },
    { f: "query.sql", l: "sql", lines: [["c", "SELECT name FROM students"], ["c", "WHERE level = 'Beginner';"], ["o", "→ Ada, Alan, Grace   (sample data)"]] },
    { f: "bits.js", l: "js", lines: [["c", "(42).toString(2);"], ["o", "→ '101010'"], ["c", "(255).toString(16);"], ["o", "→ 'ff'"]] }
  ];
  function terminal() {
    const body = document.getElementById("term-body"), file = document.getElementById("term-file");
    if (!body) return;
    let s = 0;
    const run = () => {
      const sn = SNIPS[s++ % SNIPS.length]; file.textContent = sn.f; body.innerHTML = "";
      let li = 0, ci = 0, line = null;
      const step = () => {
        if (!document.body.contains(body)) return;
        if (li >= sn.lines.length) { termTimer = setTimeout(run, 2600); return; }
        const [k, txt] = sn.lines[li];
        if (!line) { line = document.createElement("div"); line.className = "tl " + k; body.append(line); }
        if (k === "o" || FX.reduce) { line.textContent = txt; ci = txt.length; }
        else line.textContent = txt.slice(0, ++ci);
        if (ci >= txt.length) { if (k === "c") line.innerHTML = hl(txt, sn.l); li++; ci = 0; line = null; termTimer = setTimeout(step, 380); }
        else termTimer = setTimeout(step, 28);
      };
      step();
    };
    run();
  }

  // ---------- glossary ----------
  function glossaryWire() {
    const inp = document.getElementById("gl-search"), grid = document.getElementById("gl-grid"), flip = document.getElementById("gl-flip");
    inp.addEventListener("input", () => {
      const q = inp.value.trim().toLowerCase();
      grid.querySelectorAll(".gl-card").forEach((c) => c.classList.toggle("hide", !!q && !c.dataset.text.includes(q)));
    });
    flip.addEventListener("click", () => {
      const v = grid.classList.toggle("flash"); flip.setAttribute("aria-pressed", v);
      grid.querySelectorAll(".gl-card").forEach((c) => c.classList.remove("flipped"));
    });
    grid.addEventListener("click", (e) => { const c = e.target.closest(".gl-card"); if (c && grid.classList.contains("flash")) c.classList.toggle("flipped"); });
  }

  // ---------- router ----------
  let first = true;
  function route() {
    let h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith("/")) { // links from the old version
      const parts = h.split(/[/?=&]/).filter(Boolean);
      h = parts[0] === "topic" ? parts[1] : parts[0] === "topics" && parts[2] ? "cat-" + slug(parts[2]) : parts[0] || "";
      history.replaceState(null, "", "#" + h);
    }
    const render = () => {
      clearTimeout(termTimer);
      const t = topics.find((x) => x.id === h);
      document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === h || (h === "topics" && a.dataset.nav === "topics")));
      app.innerHTML = !h ? home() : h === "topics" ? topicsView() : h.startsWith("cat-") ? topicsView(h.slice(4))
        : t ? lesson(t) : h === "glossary" ? glossaryView() : h === "about" ? about() : notFound();
      document.title = t ? `${t.title} · CS Hub` : "Computer Science Hub";
      if (t) { enhance(app); renderQuiz(t); }
      if (!h) terminal();
      if (h === "glossary") glossaryWire();
      scrollTo(0, 0);
      FX.bind(app); FX.reveal(app);
      app.querySelectorAll(".split").forEach((el) => requestAnimationFrame(() => el.classList.add("in")));
    };
    if (first || !FX.on) { first = false; render(); return; }
    const wipe = document.getElementById("wipe");
    wipe.classList.remove("run"); void wipe.offsetWidth; wipe.classList.add("run");
    setTimeout(render, 380);
  }

  // ---------- search palette ----------
  const pal = document.getElementById("palette"), pin = document.getElementById("palette-input"), pres = document.getElementById("palette-results");
  let sel = 0, hits = [];
  const items = [
    ...topics.map((t) => ({ label: t.title, sub: t.category, href: "#" + t.id, text: (t.title + " " + t.summary + " " + t.category).toLowerCase() })),
    ...glossary.map((g) => ({ label: g.term, sub: "Glossary", href: "#glossary", text: (g.term + " " + g.def).toLowerCase() })),
    { label: "All topics", sub: "Page", href: "#topics", text: "all topics" }, { label: "About", sub: "Page", href: "#about", text: "about" }
  ];
  function drawPal() {
    const q = pin.value.trim().toLowerCase();
    hits = (q ? items.filter((i) => i.text.includes(q)) : items.slice(0, 7)).slice(0, 8);
    sel = Math.min(sel, Math.max(0, hits.length - 1));
    pres.innerHTML = hits.length ? hits.map((x, i) => `<a href="${x.href}" class="${i === sel ? "sel" : ""}" role="option" style="--d:${i}"><b>${esc(x.label)}</b><span>${esc(x.sub)}</span></a>`).join("")
      : `<p class="empty">Nothing matches "${esc(q)}".</p>`;
  }
  function openPal() { pal.hidden = false; pin.value = ""; sel = 0; drawPal(); requestAnimationFrame(() => { pal.classList.add("open"); pin.focus(); }); }
  function closePal() { pal.classList.remove("open"); setTimeout(() => (pal.hidden = true), 200); }
  document.getElementById("search-open").addEventListener("click", openPal);
  pin.addEventListener("input", () => { sel = 0; drawPal(); });
  pal.addEventListener("click", (e) => { if (e.target.closest("[data-close]") || e.target.closest("a")) closePal(); });
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.hidden ? openPal() : closePal(); return; }
    if (pal.hidden) return;
    if (e.key === "Escape") closePal();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % Math.max(1, hits.length); drawPal(); }
    if (e.key === "Enter" && hits[sel]) { location.hash = hits[sel].href; closePal(); }
  });

  // ---------- FX toggle ----------
  const fxb = document.getElementById("fx-toggle");
  const syncFx = () => { fxb.textContent = FX.on ? "Effects on" : "Effects off"; fxb.setAttribute("aria-pressed", FX.on); };
  fxb.addEventListener("click", () => { FX.setOn(!FX.on); syncFx(); });
  syncFx();

  // ---------- export: hand over every row ----------
  addEventListener("claude:export", (e) => {
    if (document.getElementById("gl-grid")) e.detail.setRows("#gl-grid", glossary.map((g) => ({ Term: g.term, Definition: g.def })));
  });

  // ---------- boot ----------
  function boot() {
    const el = document.getElementById("boot");
    let seen = false;
    try { seen = sessionStorage.getItem("cshub-boot") === "1"; sessionStorage.setItem("cshub-boot", "1"); } catch {}
    if (seen || FX.reduce) { el.remove(); return; }
    const log = document.getElementById("boot-log"), fill = document.getElementById("boot-fill"), pct = document.getElementById("boot-pct");
    const lines = ["> mounting lessons", "> compiling shaders", "> linking particles", "> ready"];
    let k = 0;
    const tick = setInterval(() => {
      k += 4; const v = Math.min(100, k);
      fill.style.transform = `scaleX(${v / 100})`; pct.textContent = v + "%";
      log.textContent = lines.slice(0, Math.ceil((v / 100) * lines.length)).join("\n");
      if (v >= 100) { clearInterval(tick); el.classList.add("done"); setTimeout(() => el.remove(), 900); }
    }, 30);
    el.addEventListener("click", () => { clearInterval(tick); el.classList.add("done"); setTimeout(() => el.remove(), 900); });
  }

  // brand scramble on hover
  document.querySelectorAll(".site-nav a").forEach((a) => a.addEventListener("pointerenter", () => FX.scramble(a, a.dataset.label ||= a.textContent)));
  FX.bind(document.querySelector(".site-header"));
  addEventListener("hashchange", route);
  boot();
  route();
}

/* Faction structure chart: a faction's institutions as a hierarchy, drawn only as far as it is known.
   Data (per institution in data.json): parent, link ("indirect" | "suspected"), kind, unknown, ranks[], relations[].
   The editor sets MAP.orgChart.edit = { add, reparent, cycle } to make the chart editable. */
(() => {
  const MAP = window.MAP;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NS = "http://www.w3.org/2000/svg";
  const GAP_X = 34, GAP_Y = 74, ROOT_GAP = 96, PAD = 40;

  const css = document.createElement("style");
  css.textContent = `
  #org { position: fixed; inset: 0; z-index: 8; display: none; flex-direction: column; background: rgba(6,8,16,.93); backdrop-filter: blur(6px); }
  #org.open { display: flex; }
  #org .org-head { display: flex; align-items: center; gap: 18px; padding: 18px 26px 12px; flex-wrap: wrap; }
  #org .org-head .kicker { font-size: 10.5px; letter-spacing: .18em; text-transform: uppercase; font-weight: 600; }
  #org .org-head h2 { margin: 2px 0 0; font: 400 26px/1.1 var(--serif); color: var(--ink); }
  #org .keys { display: flex; gap: 16px; flex-wrap: wrap; font-size: 11.5px; color: var(--muted); margin-left: auto; align-items: center; }
  #org .keys span { display: inline-flex; align-items: center; gap: 6px; }
  #org .tools { display: flex; gap: 6px; }
  #org .tools button { font: 600 13px var(--sans); color: var(--ink); background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.12); border-radius: 8px; padding: 6px 11px; cursor: pointer; }
  #org .tools button:hover { background: rgba(255,255,255,.14); }
  #org .scroll { flex: 1; overflow: auto; touch-action: pan-x pan-y; }
  #org .sizer { position: relative; margin: 0 auto; }
  #org .canvas { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  #org svg.edges { position: absolute; left: 0; top: 0; overflow: visible; }
  #org .empty { color: var(--muted); padding: 40px 26px; font-size: 14px; max-width: 520px; line-height: 1.6; }
  .org-node { position: absolute; width: 190px; padding: 10px 12px; border-radius: 10px; background: #141a2b; border: 1.5px solid var(--c); color: var(--ink);
              cursor: pointer; box-shadow: 0 6px 20px rgba(0,0,0,.35); transition: box-shadow .15s, transform .15s; user-select: none; }
  .org-node:hover, .org-node.hi { box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 45%, transparent), 0 6px 20px rgba(0,0,0,.35); }
  .org-node .nm { font: 600 14px/1.25 var(--serif); }
  .org-node .kd { margin-top: 3px; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--c); }
  .org-node.ghost { background: transparent; border-style: dashed; border-color: color-mix(in srgb, var(--c) 60%, #6b7390); box-shadow: none; }
  .org-node.ghost .nm { color: #aeb5c9; font-style: italic; }
  .org-node.doc { border-radius: 16px; border-color: #6fbf73; --c: #6fbf73; }
  .org-node.box { width: 236px; padding: 10px 12px 12px; background: rgba(20,26,43,.55); }
  .org-node.box > .nm { margin-bottom: 2px; }
  .org-rank { position: relative; margin-top: 26px; padding: 7px 10px; border-radius: 7px; background: #141a2b; border: 1px solid rgba(255,255,255,.18); cursor: pointer; }
  .org-node.box > .kd + .org-rank { margin-top: 12px; }
  .org-rank + .org-rank::before { content: ""; position: absolute; left: 50%; top: -24px; height: 20px; border-left: 1.5px solid #8d96b3; }
  .org-rank + .org-rank::after { content: ""; position: absolute; left: calc(50% - 4.5px); top: -8px; border: 4.5px solid transparent; border-top: 6px solid #8d96b3; border-bottom: 0; }
  .org-rank:hover, .org-rank.hi { border-color: var(--c); }
  .org-rank b { display: block; font: 600 13px/1.25 var(--sans); }
  .org-rank small { display: block; font-size: 10.5px; color: var(--muted); margin-top: 2px; line-height: 1.3; }
  .org-rank.ghost { background: transparent; border-style: dashed; }
  .org-rank.ghost b { font-weight: 500; font-style: italic; color: #aeb5c9; }
  .org-add { position: absolute; left: 50%; bottom: -13px; transform: translateX(-50%); width: 24px; height: 24px; border-radius: 50%; border: 1px solid var(--c);
             background: #0d1120; color: var(--ink); font: 600 15px/20px var(--sans); text-align: center; cursor: pointer; display: none; padding: 0; }
  #org.editing .org-node:hover > .org-add, #org.editing .org-node.hi > .org-add { display: block; }
  #org.editing .org-node { cursor: grab; }
  #org.editing .org-head { padding-top: 92px; }
  body.inspecting #org .scroll { margin-right: 384px; }
  @media (max-width: 760px) { body.inspecting #org .scroll { margin-right: 0; } }
  #org .drag-ghost { position: fixed; pointer-events: none; opacity: .8; z-index: 60; transform: rotate(-2deg); }
  #org .drop { box-shadow: 0 0 0 3px #4f8cff !important; }
  #org.dropping-top .scroll { outline: 2px dashed #4f8cff; outline-offset: -8px; }
  #org svg .hit { stroke: transparent; stroke-width: 14; fill: none; }
  #org.editing svg .hit { cursor: pointer; pointer-events: stroke; }
  #org svg .ln { pointer-events: none; }
  #org.editing svg .hit:hover + .ln { stroke: #fff; }
  #org svg .tie-label { font: 600 11.5px var(--sans); fill: #ff8a80; paint-order: stroke; stroke: #070910; stroke-width: 4px; }
  #org svg .q { font: 700 13px var(--sans); fill: #d6c27a; paint-order: stroke; stroke: #070910; stroke-width: 4px; }
  @media (max-width: 760px) { #org .org-head { padding: 12px 14px 8px; gap: 10px; } #org .org-head h2 { font-size: 21px; } #org .keys { margin-left: 0; gap: 10px; } }
  `;
  document.head.appendChild(css);

  const el = document.createElement("div");
  el.id = "org";
  el.innerHTML = `<div class="org-head"><div><div class="kicker">Structure</div><h2></h2></div>
    <div class="keys">
      <span><svg width="28" height="8"><line x1="0" y1="4" x2="28" y2="4" stroke="#8d96b3" stroke-width="1.5"/></svg>Answers to</span>
      <span><svg width="28" height="8"><line x1="1" y1="4" x2="28" y2="4" stroke="#8d96b3" stroke-width="2" stroke-dasharray="0.1 5" stroke-linecap="round"/></svg>Levels between unknown</span>
      <span><svg width="28" height="8"><line x1="0" y1="4" x2="28" y2="4" stroke="#d6c27a" stroke-width="1.5" stroke-dasharray="6 4"/></svg>Suspected</span>
      <span><svg width="28" height="8"><line x1="0" y1="4" x2="28" y2="4" stroke="#e0605a" stroke-width="1.5" stroke-dasharray="5 4"/></svg>Other ties</span>
      <span><svg width="22" height="14"><rect x="1" y="1" width="20" height="12" rx="3" fill="none" stroke="#8d96b3" stroke-dasharray="3 3"/></svg>Known only to exist</span>
    </div>
    <div class="tools"><button data-z="-1" title="Smaller">−</button><button data-z="1" title="Larger">+</button><button class="add-top" hidden>+ Institution</button><button data-close title="Close (Esc)">✕</button></div></div>
    <div class="scroll"><div class="sizer"><div class="canvas"><svg class="edges"></svg></div></div></div>`;
  document.body.appendChild(el);
  const scroll = el.querySelector(".scroll"), sizer = el.querySelector(".sizer"), canvas = el.querySelector(".canvas"), svg = el.querySelector("svg.edges");

  let fid = null, focusId = null, scale = 1, fitScale = 1, userZoom = 0, size = [0, 0];
  const editable = () => MAP.editing && !MAP.previewing && MAP.orgChart.edit;

  function open(factionId, focus) {
    fid = factionId; focusId = focus || null; userZoom = 0;
    el.classList.add("open");
    draw();
    if (focusId) requestAnimationFrame(() => canvas.querySelector(`[data-id="${CSS.escape(focusId)}"]`)?.scrollIntoView({ block: "center", inline: "center" }));
    else scroll.scrollTo(0, 0);
  }
  function close() { el.classList.remove("open"); fid = null; MAP.hideToast?.(); }
  function refresh() { if (fid && el.classList.contains("open")) { if (!MAP.G.factions[fid]) return close(); const s = [scroll.scrollLeft, scroll.scrollTop]; draw(); scroll.scrollTo(...s); } }

  function draw() {
    const f = MAP.G.factions[fid], orgs = f.institutions || [];
    el.querySelector("h2").textContent = f.name;
    el.querySelector(".kicker").style.color = f.color;
    el.classList.toggle("editing", !!editable());
    el.querySelector(".add-top").hidden = !editable();
    canvas.querySelectorAll(".org-node, .empty").forEach(n => n.remove());
    svg.innerHTML = `<defs>${[["a", "#8d96b3"], ["s", "#d6c27a"], ["t", "#e0605a"]].map(([k, c]) =>
      `<marker id="org-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`).join("")}</defs>`;
    if (!orgs.length) {
      canvas.insertAdjacentHTML("beforeend", `<div class="empty">Nothing is known yet about how ${esc(f.name)} is organised.${editable() ? " Use <b>+ Institution</b> to start its chart." : ""}</div>`);
      sizer.style.width = "100%"; sizer.style.height = "200px"; canvas.style.transform = "none"; return;
    }

    // nodes, measured before layout
    const byId = {}, kids = {};
    for (const o of orgs) {
      const n = document.createElement("div");
      const ranks = o.ranks || [];
      n.className = "org-node" + (ranks.length ? " box" : "") + (o.unknown ? " ghost" : "") + (/law|charter|treaty|doctrine|accord/i.test(o.kind || "") ? " doc" : "");
      n.style.setProperty("--c", f.color);
      n.dataset.kind = "org"; n.dataset.id = o.id;
      n.innerHTML = `<div class="nm">${esc(o.name)}</div>${o.kind ? `<div class="kd">${esc(o.kind)}</div>` : ""}`
        + ranks.map(r => `<div class="org-rank${r.unknown ? " ghost" : ""}" data-kind="rank" data-id="${esc(r.id)}"><b>${esc(r.name)}</b>${r.unit ? `<small>${esc(r.unit)}</small>` : ""}</div>`).join("")
        + `<button class="org-add" title="Add a branch under this">+</button>`;
      canvas.appendChild(n);
      byId[o.id] = { o, n, w: n.offsetWidth, h: n.offsetHeight, kids: [] };
    }
    const roots = [];
    for (const o of orgs) (o.parent && byId[o.parent] && !cycles(o, byId) ? byId[o.parent].kids : roots).push(byId[o.id]);

    // tidy tree: each subtree as wide as its children, parents centred over them, rows by depth
    const rowH = [];
    const measure = (t, d) => { t.d = d; rowH[d] = Math.max(rowH[d] || 0, t.h); t.kids.forEach(k => measure(k, d + 1));
      t.span = Math.max(t.w, t.kids.reduce((s, k) => s + k.span, 0) + GAP_X * Math.max(0, t.kids.length - 1)); };
    roots.forEach(t => measure(t, 0));
    const rowY = rowH.reduce((ys, h, i) => (ys.push(i ? ys[i - 1] + rowH[i - 1] + GAP_Y : PAD), ys), []);
    const place = (t, left) => {
      t.y = rowY[t.d];
      const inner = t.kids.reduce((s, k) => s + k.span, 0) + GAP_X * Math.max(0, t.kids.length - 1);
      let x = left + (t.span - inner) / 2;
      t.kids.forEach(k => { place(k, x); x += k.span + GAP_X; });
      t.x = t.kids.length ? (t.kids[0].x + t.kids[0].w / 2 + t.kids.at(-1).x + t.kids.at(-1).w / 2) / 2 - t.w / 2 : left + (t.span - t.w) / 2;
    };
    let left = PAD; roots.forEach(t => { place(t, left); left += t.span + ROOT_GAP; });
    const all = Object.values(byId);
    const minX = Math.min(...all.map(t => t.x)); if (minX < PAD) all.forEach(t => t.x += PAD - minX);
    for (const t of all) { t.n.style.left = t.x + "px"; t.n.style.top = t.y + "px"; }
    const W = Math.max(...all.map(t => t.x + t.w)) + PAD + 120, H = Math.max(...all.map(t => t.y + t.h)) + PAD + 30;
    size = [W, H];

    // chain of command
    let edges = "";
    for (const t of all) for (const k of t.kids) {
      const x1 = t.x + t.w / 2, y1 = t.y + t.h, x2 = k.x + k.w / 2, y2 = k.y, my = y1 + (rowY[k.d] - y1) / 2;
      const d = `M${x1},${y1} V${my} H${x2} V${y2 - 2}`, link = k.o.link;
      const style = link === "indirect" ? `stroke="#8d96b3" stroke-width="2.2" stroke-dasharray="0.1 6" stroke-linecap="round" marker-end="url(#org-a)"`
        : link === "suspected" ? `stroke="#d6c27a" stroke-width="1.5" stroke-dasharray="6 4" marker-end="url(#org-s)"`
        : `stroke="#8d96b3" stroke-width="1.5" marker-end="url(#org-a)"`;
      edges += `<path class="hit" data-child="${esc(k.o.id)}" d="${d}"><title>${editable() ? "Click to change: answers to / levels between unknown / suspected" : ""}</title></path><path class="ln" d="${d}" fill="none" ${style}/>`;
      if (link === "suspected") edges += `<text class="q" x="${x2 + 6}" y="${(my + y2) / 2 + 4}">?</text>`;
    }

    // other ties (veto power, established by...), from an institution or one of its ranks
    const box = n => { const r = n.getBoundingClientRect(), c = canvas.getBoundingClientRect(), s = c.width / canvas.offsetWidth || 1;
      return { x: (r.left - c.left) / s, y: (r.top - c.top) / s, w: r.width / s, h: r.height / s }; };
    canvas.style.transform = "none";
    const ends = {};
    const ties = [];
    for (const o of orgs) {
      (o.relations || []).forEach(rel => ties.push([o.id, rel]));
      (o.ranks || []).forEach(r => (r.relations || []).forEach(rel => ties.push([r.id, rel])));
    }
    for (const [from, rel] of ties) {
      const a = canvas.querySelector(`[data-id="${CSS.escape(from)}"]`), b = canvas.querySelector(`[data-id="${CSS.escape(rel.to)}"]`);
      if (!a || !b) continue;
      const A = box(a), B = box(b), right = B.x + B.w / 2 > A.x + A.w / 2;
      const n = ends[rel.to] = (ends[rel.to] || 0) + 1, off = (n - 1) * 12;
      const x1 = right ? A.x + A.w : A.x, y1 = A.y + A.h / 2;
      const x2 = right ? B.x : B.x + B.w, y2 = B.y + Math.min(B.h / 2, 22) + off;
      const dx = Math.max(60, Math.abs(x2 - x1) * 0.45) * (right ? 1 : -1);
      const d = `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2 + (right ? -2 : 2)},${y2}`;
      const mx = (x1 + 3 * (x1 + dx) + 3 * (x2 - dx) + x2) / 8, my = (y1 + 3 * y1 + 3 * y2 + y2) / 8;
      edges += `<path d="${d}" fill="none" stroke="#e0605a" stroke-width="1.6" stroke-dasharray="6 4" marker-end="url(#org-t)"/>`
        + (rel.label ? `<text class="tie-label" x="${mx}" y="${my - 6}" text-anchor="middle">${esc(rel.label)}</text>` : "");
    }
    svg.insertAdjacentHTML("beforeend", edges);
    svg.setAttribute("width", W); svg.setAttribute("height", H);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    fitScale = Math.max(0.45, Math.min(1, (scroll.clientWidth - 8) / W));
    zoom();
  }
  function cycles(o, byId) { const seen = new Set([o.id]); let p = o.parent; while (p && byId[p]) { if (seen.has(p)) return true; seen.add(p); p = byId[p].o.parent; } return false; }
  function zoom() {
    scale = Math.max(0.3, Math.min(1.6, fitScale * 1.2 ** userZoom));
    canvas.style.transform = `scale(${scale})`;
    sizer.style.width = size[0] * scale + "px"; sizer.style.height = size[1] * scale + "px";
  }

  /* ---------------- interaction ---------------- */
  el.querySelector("[data-close]").onclick = close;
  el.querySelectorAll("[data-z]").forEach(b => b.onclick = () => { userZoom += +b.dataset.z; zoom(); });
  el.querySelector(".add-top").onclick = () => MAP.orgChart.edit?.add(fid, null);
  addEventListener("keydown", e => {
    if (e.key !== "Escape" || !el.classList.contains("open") || e.target.closest?.("input, textarea, select")) return;
    if (!document.getElementById("panel")?.classList.contains("open") && !document.body.classList.contains("inspecting") && !document.querySelector(".ed-modal")) close();
  }, true);
  scroll.addEventListener("pointermove", e => { if (!drag) MAP.hover?.(e); });
  scroll.addEventListener("pointerleave", () => MAP.hideToast?.());

  let drag = null;
  canvas.addEventListener("pointerdown", e => {
    const n = e.target.closest(".org-node");
    if (!n || !editable() || e.button || e.target.closest(".org-add")) return;
    drag = { id: n.dataset.id, n, x: e.clientX, y: e.clientY, on: false };
  });
  addEventListener("pointermove", e => {
    if (!drag) return;
    if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    if (!drag.on) { drag.on = true; drag.ghost = drag.n.cloneNode(true); drag.ghost.classList.add("drag-ghost"); drag.ghost.style.left = drag.ghost.style.top = ""; el.appendChild(drag.ghost); MAP.hideToast?.(); }
    drag.ghost.style.left = e.clientX + 8 + "px"; drag.ghost.style.top = e.clientY + 8 + "px";
    const t = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains("org-node") && !x.classList.contains("drag-ghost"));
    canvas.querySelectorAll(".drop").forEach(x => x.classList.remove("drop"));
    drag.target = t && t !== drag.n ? t.dataset.id : null;
    if (t && t !== drag.n) t.classList.add("drop");
    el.classList.toggle("dropping-top", !t);
  });
  addEventListener("pointerup", () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.on) return;
    d.ghost.remove(); el.classList.remove("dropping-top");
    canvas.querySelectorAll(".drop").forEach(x => x.classList.remove("drop"));
    d.moved = true; suppressClick = true; setTimeout(() => suppressClick = false, 0);
    if (d.target !== d.id) MAP.orgChart.edit.reparent(d.id, d.target);
  });
  let suppressClick = false;
  canvas.addEventListener("click", e => {
    if (suppressClick) return;
    const add = e.target.closest(".org-add");
    if (add) { MAP.orgChart.edit?.add(fid, add.parentNode.dataset.id); return; }
    const hit = e.target.closest(".hit");
    if (hit) { if (editable()) MAP.orgChart.edit.cycle(hit.dataset.child); return; }
    const t = e.target.closest("[data-kind]");
    if (!t) return;
    canvas.querySelectorAll(".hi").forEach(x => x.classList.remove("hi"));
    t.classList.add("hi");
    MAP.select(t.dataset.kind, t.dataset.id, false);
  });
  addEventListener("resize", () => { if (fid) { fitScale = Math.max(0.45, Math.min(1, (scroll.clientWidth - 8) / size[0])); zoom(); } });

  MAP.orgChart = Object.assign(MAP.orgChart || {}, { open, close, refresh });
  Object.defineProperty(MAP.orgChart, "factionId", { get: () => el.classList.contains("open") ? fid : null });
})();

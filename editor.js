/* ================================================================
   THE COLLISION — MAP EDITOR
   Loaded only at index.html#edit. Edits the map in place; Save commits data.json to the
   `draft` branch on GitHub, Publish moves `main` (what GitHub Pages serves) up to the draft.
   Visitors load data.json from main, so nothing changes for them until you publish.
   See EDITING.md for setup.
   ================================================================ */
(() => {
  "use strict";
  const MAP = window.MAP;
  const $ = id => document.getElementById(id);
  const esc = MAP.esc;
  const params = new URLSearchParams(location.search);
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const REPO = {
    owner: "legacy-vic", repo: "the-collision", file: "data.json",
    live: params.get("live") || "main", draft: params.get("draft") || "draft",
    api: (local && params.get("api")) || "https://api.github.com",  // a stand-in API, for testing on this PC only
  };
  const TOKEN_KEY = "collision-editor-key", BACKUP_KEY = `collision-editor-backup:${REPO.draft}`;
  const r1 = v => Math.round(v * 10) / 10;

  /* ---------------- data.json layout (matches tools/galaxydata.py) ---------------- */
  const WIDTH = 110;
  const cpLen = s => { let n = 0; for (const _ of s) n++; return n; };
  function clean(v) {  // drop undefined values, so the file never holds them
    if (Array.isArray(v)) return v.map(clean);
    if (v && typeof v === "object") { const o = {}; for (const [k, x] of Object.entries(v)) if (x !== undefined) o[k] = clean(x); return o; }
    return v;
  }
  function fmt(v, indent = "") {
    const one = JSON.stringify(v);
    const empty = Array.isArray(v) ? !v.length : v && typeof v === "object" ? !Object.keys(v).length : true;
    if (v === null || typeof v !== "object" || empty || indent.length + cpLen(one) <= WIDTH) return one;
    const inner = indent + "  ";
    if (Array.isArray(v)) return "[\n" + v.map(x => inner + fmt(x, inner)).join(",\n") + "\n" + indent + "]";
    return "{\n" + Object.entries(v).map(([k, x]) => inner + JSON.stringify(k) + ":" + fmt(x, inner)).join(",\n") + "\n" + indent + "}";
  }
  const formatData = d => fmt(clean(d)) + "\n";

  /* ---------------- GitHub ---------------- */
  const b64enc = s => { const b = new TextEncoder().encode(s); let bin = ""; for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(bin); };
  const b64dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0)));
  const gh = {
    async req(method, path, body) {
      const r = await fetch(`${REPO.api}/repos/${REPO.owner}/${REPO.repo}${path}`, {
        method, cache: "no-store",
        headers: { Authorization: "Bearer " + localStorage.getItem(TOKEN_KEY), Accept: "application/vnd.github+json",
                   ...(body ? { "Content-Type": "application/json" } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = r.status === 204 ? null : await r.json().catch(() => null);
      if (!r.ok) { const e = new Error(data?.message || "GitHub answered " + r.status); e.status = r.status; throw e; }
      return { status: r.status, data };
    },
    repo: () => gh.req("GET", ""),
    headSha: async br => (await gh.req("GET", `/git/ref/heads/${br}`)).data.object.sha,
    compare: async () => (await gh.req("GET", `/compare/${REPO.live}...${REPO.draft}`)).data,  // status: identical | ahead | behind | diverged
    setRef: (br, sha, force = false) => gh.req("PATCH", `/git/refs/heads/${br}`, { sha, force }),
    merge: (base, head, msg) => gh.req("POST", "/merges", { base, head, commit_message: msg }),
    async getFile(ref) {
      const { data } = await gh.req("GET", `/contents/${REPO.file}?ref=${encodeURIComponent(ref)}`);
      const content = data.content ? data.content : (await gh.req("GET", `/git/blobs/${data.sha}`)).data.content;  // files over 1 MB come as a blob
      return { sha: data.sha, text: b64dec(content) };
    },
    putFile: (text, sha, message) => gh.req("PUT", `/contents/${REPO.file}`, { message, content: b64enc(text), sha, branch: REPO.draft }),
    async ensureDraft() {
      try { await gh.req("GET", `/branches/${REPO.draft}`); return false; }
      catch (e) { if (e.status !== 404) throw e; }
      await gh.req("POST", "/git/refs", { ref: `refs/heads/${REPO.draft}`, sha: await gh.headSha(REPO.live) });
      return true;
    },
    // bring anything published since (for example, lore added by Claude) into the draft
    async syncDraft() {
      const c = await gh.compare();
      if (c.status === "behind") await gh.setRef(REPO.draft, await gh.headSha(REPO.live));
      else if (c.status === "diverged") await gh.merge(REPO.draft, REPO.live, "Bring the live site's latest changes into the draft");
      return c.status;
    },
  };

  /* ---------------- state ---------------- */
  let doc = null;              // the map data being edited
  let savedText = "";          // data.json as last loaded or saved, in the editor's layout
  let fileSha = null;          // its blob sha on the draft branch (GitHub refuses a save based on an older one)
  let undoStack = [], redoStack = [], tx = null, labels = [];
  let unpublished = 0;         // commits on the draft that are not live yet
  let busy = false;

  const snapshot = () => JSON.stringify(doc);
  function begin(label) { if (!tx) tx = { before: snapshot(), label }; }
  function end(opts = {}) {
    if (!tx) return;
    const t = tx; tx = null;
    if (snapshot() !== t.before) { undoStack.push(t); redoStack = []; if (undoStack.length > 300) undoStack.shift(); if (!labels.includes(t.label) && !t.quiet) labels.push(t.label); }
    render(); status(); backupSoon();
    if (opts.inspect) inspect();
  }
  function act(label, fn, opts = { inspect: true }) { begin(label); fn(); end(opts); }
  function undo() {
    end(); const t = undoStack.pop(); if (!t) return;
    redoStack.push({ before: snapshot(), label: t.label }); doc = JSON.parse(t.before); afterHistory();
  }
  function redo() {
    end(); const t = redoStack.pop(); if (!t) return;
    undoStack.push({ before: snapshot(), label: t.label }); doc = JSON.parse(t.before); afterHistory();
  }
  function afterHistory() {
    if (sel && !findSel()) sel = null;
    node = null; render(); inspect(); status(); backupSoon();
  }
  const dirty = () => !!doc && formatData(doc) !== savedText;

  let renderQueued = false;
  function render(now) {
    if (now) { renderQueued = false; MAP.load(doc); return; }
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => { if (renderQueued) { renderQueued = false; MAP.load(doc); } });
  }

  let backupTimer;
  function backupSoon() {
    clearTimeout(backupTimer);
    backupTimer = setTimeout(() => {
      if (!doc) return;
      if (dirty()) localStorage.setItem(BACKUP_KEY, JSON.stringify({ sha: fileSha, text: formatData(doc), time: Date.now() }));
      else localStorage.removeItem(BACKUP_KEY);
    }, 800);
  }
  addEventListener("beforeunload", e => { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------------- lookups ---------------- */
  const allBodies = () => doc.systems.flatMap(s => (s.bodies || []).map(b => [b, s]));
  const allTies = () => allOrgs().flatMap(([o]) => [...(o.relations || []), ...(o.ranks || []).flatMap(r => r.relations || [])]);
  const allOrgs = () => Object.entries(doc.factions).flatMap(([fid, f]) => (f.institutions || []).map(o => [o, fid]));
  const allMarks = () => allBodies().flatMap(([b]) => (b.landmarks || []).map(m => [m, b]));
  const sysOf = id => doc.systems.find(s => s.id === id);
  const bodyOf = id => allBodies().find(([b]) => b.id === id);
  const slug = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
  function usedIds() {
    const ids = new Set([...doc.systems.map(s => s.id), ...allBodies().map(([b]) => b.id), ...allOrgs().map(([o]) => o.id), ...allOrgs().flatMap(([o]) => (o.ranks || []).map(r => r.id)), ...allMarks().map(([m]) => m.id),
      ...doc.sectors.map(s => s.id), ...(doc.species || []).map(s => s.id), ...doc.phenomena.map(p => p.id), ...doc.lanes.map(l => l.id), ...doc.labels.map(l => l.id),
      ...Object.keys(doc.factions)]);
    ids.delete(undefined); return ids;
  }
  function uniqueId(base) { const used = usedIds(); let id = slug(base), n = 2; while (used.has(id)) id = `${slug(base)}-${n++}`; return id; }
  const fresh = new Set();  // items made in this session whose id still follows their name

  // change an id and every reference to it
  function renameId(kind, from, to) {
    if (!to || from === to) return;
    const fix = (o, k) => { if (o && o[k] === from) o[k] = to; };
    if (kind === "system") { sysOf(from).id = to; doc.lanes.forEach(l => { fix(l, "a"); fix(l, "b"); }); }
    if (kind === "body") {
      bodyOf(from)[0].id = to;
      allBodies().forEach(([b]) => fix(b, "orbits"));
      (doc.species || []).forEach(sp => sp.homeworlds = (sp.homeworlds || []).map(h => h === from ? to : h));
      allOrgs().forEach(([o]) => fix(o, "seat"));
    }
    if (kind === "sector") { doc.sectors.find(s => s.id === from).id = to; doc.systems.forEach(s => fix(s, "sector")); }
    if (kind === "faction") {
      doc.factions = Object.fromEntries(Object.entries(doc.factions).map(([k, v]) => [k === from ? to : k, v]));
      doc.systems.forEach(s => { fix(s, "faction"); (s.bodies || []).forEach(b => fix(b, "faction")); });
      doc.sectors.forEach(s => fix(s, "faction"));
    }
    if (kind === "org") { allOrgs().find(([o]) => o.id === from)[0].id = to; allOrgs().forEach(([o]) => fix(o, "parent")); allMarks().forEach(([m]) => fix(m, "org")); allTies().forEach(t => fix(t, "to")); }
    if (kind === "landmark") allMarks().find(([m]) => m.id === from)[0].id = to;
    if (kind === "species") doc.species.find(s => s.id === from).id = to;
    if (kind === "phen") doc.phenomena.find(p => p.id === from).id = to;
    if (sel && sel.kind === kind && sel.id === from) sel.id = to;
  }

  /* ---------------- selection & shapes ---------------- */
  let sel = null;     // { kind, id, part, body }
  let node = null;    // index of the selected node of the shape being edited
  function findSel() {
    if (!sel) return null;
    const { kind, id } = sel;
    if (kind === "system") return sysOf(id);
    if (kind === "faction") return doc.factions[id];
    if (kind === "sector") return doc.sectors.find(s => s.id === id);
    if (kind === "galaxy") return doc.galaxy;
    if (kind === "lane") return doc.lanes.find(l => l.id === id);
    if (kind === "phen") return doc.phenomena.find(p => p.id === id);
    if (kind === "label") return doc.labels.find(l => l.id === id);
    if (kind === "species") return (doc.species || []).find(s => s.id === id);
    if (kind === "home") return doc;
  }
  // the shape the selection can edit with nodes: get() returns it, set() stores it, pinned nodes can't move
  function binding() {
    const o = findSel(); if (!o) return null;
    const norm = (holder, key, closed = true) => { if (Array.isArray(holder[key])) holder[key] = MAP.toShape(holder[key], closed); return holder[key]; };
    if (sel.kind === "galaxy" && o.border) return { get: () => norm(o, "border"), set: s => o.border = s };
    if (sel.kind === "faction") {
      if (!o.territory) return null;
      if (o.territory.nodes || (o.territory.length && typeof o.territory[0][0] === "number")) o.territory = [MAP.toShape(o.territory)];
      o.territory = o.territory.map(t => MAP.toShape(t));
      const i = Math.min(sel.part || 0, o.territory.length - 1);
      return o.territory[i] ? { get: () => o.territory[i], set: s => o.territory[i] = s } : null;
    }
    if (sel.kind === "sector") { if (o.polygon) { o.shape = MAP.toShape(o.polygon); delete o.polygon; } return o.shape ? { get: () => o.shape, set: s => o.shape = s } : null; }
    if (sel.kind === "phen") {
      if (o.path) { o.shape = pathToShape(o.path); delete o.path; }
      return o.shape ? { get: () => o.shape, set: s => o.shape = s } : null;
    }
    if (sel.kind === "lane") {
      const A = sysOf(o.a), B = sysOf(o.b); if (!A || !B) return null;
      return {
        get: () => MAP.laneShape(o, A, B), pinned: i => i === 0 || i === (o.nodes || []).length + 1,
        set: s => { const n = s.nodes; o.ah = nz(n[0].out); o.bh = nz(n[n.length - 1].in); const mid = n.slice(1, -1); o.nodes = mid.length ? mid : undefined; },
      };
    }
    return null;
  }
  const nz = h => h && (h[0] || h[1]) ? h : undefined;
  function pathToShape(pts) {  // the Catmull-Rom curve the map used to draw through a point list, as Bézier nodes
    return { closed: false, nodes: pts.map((q, i) => {
      const a = pts[i - 1] || q, c = pts[i + 1] || q, d = [r1((c[0] - a[0]) / 6), r1((c[1] - a[1]) / 6)];
      return { x: q[0], y: q[1], in: i ? [-d[0], -d[1]] : undefined, out: i < pts.length - 1 ? d : undefined };
    }) };
  }
  function smoothAll(shape) {
    const n = shape.nodes, L = n.length;
    n.forEach((p, i) => {
      if (p.corner) return;
      const prev = shape.closed ? n[(i - 1 + L) % L] : n[i - 1], next = shape.closed ? n[(i + 1) % L] : n[i + 1];
      Object.assign(p, MAP.autoHandles(prev, p, next));
    });
    return shape;
  }

  /* ---------------- overlay: nodes and handles of the shape being edited ---------------- */
  const NS = "http://www.w3.org/2000/svg";
  const overlay = MAP.el("g", { id: "l-edit" }, MAP.world);
  const coarse = matchMedia("(pointer: coarse)").matches;
  let drawing = null;     // { tool, nodes: [...], cursor: [x, y], faction }
  let laneStart = null;   // first system picked with the lane tool
  function drawOverlay() {
    overlay.replaceChildren();
    if (MAP.previewing) return;
    const k = MAP.view.k, px = v => v / k, R = coarse ? 9 : 5.5;
    const g = (attrs, parent = overlay) => MAP.el("g", attrs, parent);
    if (drawing) {
      const shape = { closed: false, nodes: drawing.nodes.map(n => ({ ...n })) };
      if (drawing.cursor) shape.nodes.push({ x: drawing.cursor[0], y: drawing.cursor[1] });
      smoothAll(shape);
      MAP.el("path", { class: "ed-path ed-ghost", d: MAP.shapePath(shape) }, overlay);
      drawing.nodes.forEach((n, i) => MAP.el("rect", { class: "ed-node" + (i === 0 && drawing.nodes.length > 2 && drawing.tool !== "pass" ? " ed-first" : ""),
        x: n.x - px(R), y: n.y - px(R), width: px(2 * R), height: px(2 * R) }, overlay));
      return;
    }
    if (laneStart) { const s = sysOf(laneStart); if (s) MAP.el("circle", { class: "ed-pick", cx: s.x, cy: s.y, r: px(16) }, overlay); }
    const b = binding(); if (!b) return;
    const shape = b.get(); if (!shape?.nodes?.length) return;
    MAP.el("path", { class: "ed-path", d: MAP.shapePath(shape) }, overlay);
    const segs = g({ class: "ed-segs" });
    MAP.segments(shape).forEach((s, i) => MAP.el("path", { class: "ed-seg", "data-ed": "seg", "data-i": i,
      d: `M${s[0]} C${s[1]} ${s[2]} ${s[3]}`, "stroke-width": px(coarse ? 22 : 12) }, segs));
    shape.nodes.forEach((n, i) => {
      const pinned = b.pinned?.(i);
      const show = i === node || pinned || !coarse;  // on touch screens, only the selected node shows its handles
      for (const side of ["in", "out"]) {
        const h = n[side]; if (!h || (!h[0] && !h[1]) || !show) continue;
        if (pinned && ((i === 0 && side === "in") || (i > 0 && side === "out"))) continue;
        MAP.el("line", { class: "ed-hline", x1: n.x, y1: n.y, x2: n.x + h[0], y2: n.y + h[1] }, overlay);
        MAP.el("circle", { class: "ed-handle", "data-ed": "handle", "data-i": i, "data-side": side, cx: n.x + h[0], cy: n.y + h[1], r: px(R * 0.75) }, overlay);
      }
    });
    shape.nodes.forEach((n, i) => {
      const pinned = b.pinned?.(i);
      if (pinned) { MAP.el("circle", { class: "ed-pin", cx: n.x, cy: n.y, r: px(R * 0.8) }, overlay); return; }
      const attrs = { class: "ed-node" + (i === node ? " on" : "") + (n.corner ? " corner" : ""), "data-ed": "node", "data-i": i };
      if (n.corner) MAP.el("rect", { ...attrs, x: n.x - px(R), y: n.y - px(R), width: px(2 * R), height: px(2 * R) }, overlay);
      else MAP.el("circle", { ...attrs, cx: n.x, cy: n.y, r: px(R * 1.1) }, overlay);
    });
  }
  MAP.hooks.afterApply = drawOverlay;
  MAP.hooks.afterBuild = () => {
    document.querySelectorAll("#l-systems .sys.ed-sel, #l-labels .ed-sel, #l-sectors .ed-sel, #l-lanes .ed-sel, #l-phen .ed-sel").forEach(n => n.classList.remove("ed-sel"));
    if (!sel || MAP.previewing) return;
    const n = document.querySelector(`[data-kind="${sel.kind}"][data-id="${CSS.escape(sel.id || "")}"]`);
    n?.classList.add("ed-sel");
  };

  /* ---------------- pointer: dragging systems, labels, nodes and handles ---------------- */
  let lastNodeClick = { i: -1, t: 0 };
  MAP.hooks.pointerdown = e => {
    if (MAP.previewing || !doc) return false;
    const t = e.target;
    const ed = t.closest?.("[data-ed]");
    const start = MAP.toWorld(e.clientX, e.clientY);
    if (ed) {
      const b = binding(); if (!b) return false;
      const i = +ed.dataset.i, kind = ed.dataset.ed;
      if (kind === "seg") {  // insert a node where the segment was clicked, without changing the curve
        act("Add a node", () => { const s = b.get(), at = splitAt(s, i, start); b.set(s); node = at; }, {});
        drawOverlay(); return true;
      }
      if (kind === "node") {
        const now = performance.now();
        if (lastNodeClick.i === i && now - lastNodeClick.t < 380) {  // double-click: smooth ⇄ sharp corner
          lastNodeClick = { i: -1, t: 0 };
          act("Change a node", () => toggleCorner(b, i), {}); node = i; drawOverlay(); return true;
        }
        lastNodeClick = { i, t: now };
        node = i; drawOverlay();
      }
      const side = ed.dataset.side;
      let st;
      dragWith(e, start, (dx, dy, ev) => {
        const s = b.get(), n = s.nodes[i];
        if (kind === "node") { n.x = r1(st.x + dx); n.y = r1(st.y + dy); }
        else {
          const other = side === "in" ? "out" : "in";
          const h = [r1(st.h[0] + dx), r1(st.h[1] + dy)];
          if (ev.altKey) n.corner = true;
          n[side] = h;
          if (!n.corner) {  // smooth: the other handle stays in line, keeping its own length
            const L = Math.hypot(...(n[other] || h)), d = Math.hypot(...h) || 1;
            n[other] = [r1(-h[0] / d * L), r1(-h[1] / d * L)];
          }
        }
        b.set(s);
      }, () => { const n = b.get().nodes[i]; st = { x: n.x, y: n.y, h: [...(n[side] || [0, 0])] }; },
      () => {}, kind === "node" ? "Move a node" : "Bend a curve");
      return true;
    }
    if (tool !== "select") return false;
    const it = t.closest?.("[data-kind]");
    if (!it) return false;
    const kind = it.dataset.kind, id = it.dataset.id;
    if (kind === "system" || kind === "label") {
      const o = kind === "system" ? sysOf(id) : doc.labels.find(l => l.id === id);
      if (!o) return false;
      let st;
      dragWith(e, start, (dx, dy) => { o.x = r1(st[0] + dx); o.y = r1(st[1] + dy); },
        () => { st = [o.x, o.y]; }, () => {},
        kind === "system" ? `Move ${o.name}` : "Move a label",
        () => pick(kind, id));
      return true;
    }
    return false;
  };
  // follow the pointer; `onStart` runs once it has really moved, `onClick` if it never did
  function dragWith(e, start, move, onStart, onEnd, label, onClick) {
    const id = e.pointerId, x0 = e.clientX, y0 = e.clientY;
    let moved = false;
    MAP.busy = true; MAP.hideToast();
    const mv = ev => {
      if (ev.pointerId !== id) return;
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return;
      if (!moved) { moved = true; begin(label); onStart(); }
      const [wx, wy] = MAP.toWorld(ev.clientX, ev.clientY);
      move(wx - start[0], wy - start[1], ev);
      render(); drawOverlaySoon();
    };
    const up = ev => {
      if (ev.pointerId !== id) return;
      removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      MAP.busy = false;
      if (moved) { onEnd(); end({ inspect: true }); }
      else onClick?.();
    };
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  }
  let ovQueued = false;
  const drawOverlaySoon = () => { if (!ovQueued) { ovQueued = true; requestAnimationFrame(() => { ovQueued = false; drawOverlay(); }); } };

  const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // split segment i at the point nearest `at` (de Casteljau), returning the new node's index
  function splitAt(shape, i, at) {
    const seg = MAP.segments(shape)[i];
    let best = 0.5, bd = Infinity;
    for (let k = 1; k < 100; k++) { const p = MAP.bez(seg, k / 100), d = Math.hypot(p[0] - at[0], p[1] - at[1]); if (d < bd) { bd = d; best = k / 100; } }
    const [p0, c1, c2, p3] = seg, t = best;
    const a = lerp2(p0, c1, t), b = lerp2(c1, c2, t), c = lerp2(c2, p3, t), d = lerp2(a, b, t), e2 = lerp2(b, c, t), m = lerp2(d, e2, t);
    const n0 = shape.nodes[i], j = (i + 1) % shape.nodes.length, n1 = shape.nodes[j];
    const curved = (n0.out && (n0.out[0] || n0.out[1])) || (n1.in && (n1.in[0] || n1.in[1]));
    const nn = { x: r1(m[0]), y: r1(m[1]) };
    if (curved) {
      n0.out = [r1(a[0] - p0[0]), r1(a[1] - p0[1])];
      n1.in = [r1(c[0] - p3[0]), r1(c[1] - p3[1])];
      nn.in = [r1(d[0] - m[0]), r1(d[1] - m[1])]; nn.out = [r1(e2[0] - m[0]), r1(e2[1] - m[1])];
    } else if (shape.closed) nn.corner = true;  // a straight border edge stays straight
    shape.nodes.splice(i + 1, 0, nn);
    if (!curved && !shape.closed) Object.assign(nn, MAP.autoHandles(n0, nn, n1));  // lanes and passes bend smoothly
    return i + 1;
  }
  function toggleCorner(b, i) {
    const s = b.get(), n = s.nodes[i], L = s.nodes.length;
    const hasHandles = (n.in && (n.in[0] || n.in[1])) || (n.out && (n.out[0] || n.out[1]));
    if (n.corner || !hasHandles) {
      delete n.corner;
      const prev = s.closed ? s.nodes[(i - 1 + L) % L] : s.nodes[i - 1], next = s.closed ? s.nodes[(i + 1) % L] : s.nodes[i + 1];
      Object.assign(n, MAP.autoHandles(prev, n, next));
    } else { n.corner = true; delete n.in; delete n.out; }
    b.set(s);
  }
  function deleteNode() {
    const b = binding(); if (!b || node == null || b.pinned?.(node)) return;
    const s = b.get(), min = sel.kind === "lane" ? 2 : s.closed ? 3 : 2;
    if (s.nodes.length <= min) { note("A shape needs at least " + min + " nodes. Delete the whole thing from its panel instead."); return; }
    act("Delete a node", () => { s.nodes.splice(node, 1); b.set(s); }, {});
    node = null; drawOverlay();
  }

  /* ---------------- tools ---------------- */
  let tool = "select";
  const TOOLS = [
    ["select", "Select", "V", "Click anything to edit it. Drag systems, labels and the nodes of a selected border to move them."],
    ["system", "System", "S", "Click the map to place a new star system."],
    ["lone", "Lone world", "W", "Click the map to place a world with no known system (a single dot)."],
    ["sector", "Sector", "R", "Click to drop the corners of a new sector. Click the first node to close it. Esc cancels."],
    ["lane", "Lane", "L", "Click one system, then another, to join them with a hyperlane. Zoom in until systems show."],
    ["pass", "Pass", "P", "Click to lay out a winding pass. Click the last node again (or press Enter) to finish."],
    ["label", "Label", "T", "Click the map to place a label."],
  ];
  function setTool(t, extra) {
    if (drawing && t !== "draw-territory") drawing = null;
    tool = t; laneStart = null;
    if (t === "sector" || t === "pass") drawing = { tool: t, nodes: [] };
    if (t === "draw-territory") drawing = { tool: t, nodes: [], faction: extra };
    document.querySelectorAll("#ed-tools button").forEach(b => b.classList.toggle("on", b.dataset.tool === t || (t === "draw-territory" && b.dataset.tool === "sector")));
    const info = TOOLS.find(x => x[0] === t);
    hint(t === "draw-territory" ? `Click to drop the corners of a new area of ${doc.factions[extra].name}. Click the first node to close it. Esc cancels.` : info?.[3] || "");
    MAP.svg.classList.toggle("ed-placing", t !== "select");
    drawOverlay();
  }

  MAP.hooks.click = (kind, id, e) => {
    if (MAP.previewing || !doc) return false;
    const [x, y] = MAP.toWorld(e.clientX, e.clientY).map(r1);
    if (drawing) { addDrawNode(x, y); return true; }
    if (tool === "system" || tool === "lone") {
      const lone = tool === "lone", name = lone ? "New world" : "New system";
      act(lone ? "Add a world" : "Add a system", () => {
        const sys = { id: uniqueId(lone ? name + " sys" : name), name, x, y, bodies: [] };
        doc.systems.push(sys);
        sys.bodies.push(lone ? { id: uniqueId(name), name, type: "planet" } : { id: uniqueId(name + " star"), name: "New star", type: "sun" }); fresh.add(sys.id); sys.bodies.forEach(b => fresh.add(b.id));
        sel = { kind: "system", id: sys.id, body: lone ? sys.bodies[0].id : null, focusName: true };
      });
      setTool("select"); return true;
    }
    if (tool === "label") {
      act("Add a label", () => {
        const L = { id: uniqueId("label"), text: "New label", x, y, size: 14, color: "#dfe4f2" };
        doc.labels.push(L); sel = { kind: "label", id: L.id, focusName: true };
      });
      setTool("select"); return true;
    }
    if (tool === "lane") {
      if (kind !== "system") { hint("Click a system (zoom in until the system dots show)."); return true; }
      if (!laneStart) { laneStart = id; hint(`From ${sysOf(id).name}: now click the system to join it to.`); drawOverlay(); return true; }
      if (laneStart === id) return true;
      const a = laneStart, b = id;
      act("Add a lane", () => {
        const types = Object.keys(doc.laneTypes || {});
        const l = { id: uniqueId(`lane-${a}-${b}`), a, b, type: types.includes("minor") ? "minor" : types[0] };
        doc.lanes.push(l); sel = { kind: "lane", id: l.id };
      });
      setTool("select"); hint("Lane added. Click the lane to add bend nodes; drag them to curve it.");
      return true;
    }
    // select tool
    if (!kind) { if (sel || node != null) { sel = null; node = null; inspect(); MAP.hooks.afterBuild(); drawOverlay(); } return true; }
    // The galaxy and territories fill the background, so (as on the live map) clicking them while
    // something is selected just clears the selection; with nothing selected, it selects them.
    if (["galaxy", "faction", "sector"].includes(kind)) {
      let part;
      if (kind === "faction") { const shapes = MAP.asShapes(doc.factions[id]?.territory); part = Math.max(0, shapes.findIndex(s => MAP.inPoly(x, y, MAP.flatten(s)))); }
      if (sel?.kind === kind && sel.id === id) {  // keep editing the same border (or switch to the area clicked)
        if (kind === "faction" && part !== (sel.part || 0)) { sel.part = part; node = null; inspect(); drawOverlay(); }
        return true;
      }
      if (sel) { sel = null; node = null; inspect(); MAP.hooks.afterBuild(); drawOverlay(); return true; }
      pick(kind, id, kind === "faction" ? { part } : {}); return true;
    }
    pick(kind, id);
    return true;
  };
  MAP.hooks.select = (kind, id, fly) => {
    if (MAP.previewing) return false;
    pick(kind, id);
    if (fly) { try { const d = MAP.info(kind, id); if (d?.focus) MAP.focusPoint(d.focus[0], d.focus[1], Math.max(MAP.view.k, d.focus[2])); } catch { } }
    return true;
  };
  function pick(kind, id, extra = {}) {
    node = null;
    if (kind === "body") { const f = bodyOf(id); if (!f) return; sel = { kind: "system", id: f[1].id, body: id }; }
    else if (kind === "landmark") { const m = allMarks().find(([m]) => m.id === id); if (!m) return; const s = allBodies().find(([b]) => b === m[1])[1]; sel = { kind: "system", id: s.id, body: m[1].id }; }
    else if (kind === "org") { const o = allOrgs().find(([o]) => o.id === id); if (!o) return; sel = { kind: "faction", id: o[1], org: id }; }
    else if (kind === "rank") { const o = allOrgs().find(([o]) => (o.ranks || []).some(r => r.id === id)); if (!o) return; sel = { kind: "faction", id: o[1], org: o[0].id, rank: id }; }
    else sel = { kind, id, ...extra };
    MAP.hooks.afterBuild(); inspect(); drawOverlay();
  }

  function addDrawNode(x, y) {
    const d = drawing, n = d.nodes, R = (coarse ? 14 : 9) / MAP.view.k;
    const near = p => p && Math.hypot(p.x - x, p.y - y) < R;
    if (d.tool !== "pass" && n.length > 2 && near(n[0])) return finishDrawing(true);
    if (d.tool === "pass" && n.length > 1 && near(n[n.length - 1])) return finishDrawing(false);
    n.push({ x, y }); drawOverlay();
  }
  function finishDrawing() {
    const d = drawing; if (!d) return;
    const closed = d.tool !== "pass", min = closed ? 3 : 2;
    if (d.nodes.length < min) { note(`Place at least ${min} nodes first.`); return; }
    const shape = smoothAll({ closed, nodes: d.nodes.map(n => ({ ...n })) });
    drawing = null;
    if (d.tool === "sector" && d.redraw) {
      act("Draw a sector's shape", () => { const s = doc.sectors.find(x => x.id === d.redraw); if (s) { s.shape = shape; sel = { kind: "sector", id: s.id }; } });
    } else if (d.tool === "sector") {
      act("Draw a sector", () => {
        const c = shape.nodes.reduce(([x, y], p) => [x + p.x / shape.nodes.length, y + p.y / shape.nodes.length], [0, 0]);
        const faction = Object.keys(doc.factions).find(fid => MAP.asShapes(doc.factions[fid].territory).some(s => MAP.inPoly(c[0], c[1], MAP.flatten(s))));
        const s = { id: uniqueId("new-sector"), name: "New sector", faction, shape };
        doc.sectors.push(s); fresh.add(s.id); sel = { kind: "sector", id: s.id, focusName: true };
      });
    } else if (d.tool === "draw-territory") {
      act(`Draw ${doc.factions[d.faction].name} territory`, () => {
        const f = doc.factions[d.faction];
        f.territory = [...MAP.asShapes(f.territory), shape];
        sel = { kind: "faction", id: d.faction, part: f.territory.length - 1 };
      });
    } else {
      act("Draw a pass", () => {
        const p = { id: uniqueId("new-pass"), name: "New pass", kind: "Passage", color: "#9fe3ff", width: 3, shape };
        doc.phenomena.push(p); fresh.add(p.id); sel = { kind: "phen", id: p.id, focusName: true };
      });
    }
    setTool("select");
  }
  MAP.svg.addEventListener("pointermove", e => { if (drawing) { drawing.cursor = MAP.toWorld(e.clientX, e.clientY); drawOverlaySoon(); } });

  addEventListener("keydown", e => {
    if (!doc || MAP.previewing) return;
    const typing = e.target.closest?.("input, textarea, select, [contenteditable]");
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); typing?.blur(); save(); return; }
    if (typing) { if (e.key === "Escape") { typing.blur(); e.stopPropagation(); } return; }  // Esc leaves the field; the next Esc deselects
    if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
    if (mod || e.altKey) return;
    if (e.key === "Escape") {
      if (drawing || tool !== "select") { setTool("select"); e.stopPropagation(); }
      else if (node != null) { node = null; drawOverlay(); }
      else if (sel) { sel = null; inspect(); MAP.hooks.afterBuild(); drawOverlay(); }
      return;
    }
    if (e.key === "Enter" && drawing) { finishDrawing(); return; }
    if ((e.key === "Delete" || e.key === "Backspace") && node != null) { e.preventDefault(); deleteNode(); return; }
    const t = TOOLS.find(x => x[2].toLowerCase() === e.key.toLowerCase());
    if (t) setTool(t[0]);
  }, true);

  /* ---------------- chrome: toolbar, notices, dialogs ---------------- */
  const h = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "class") n.className = v;
      else if (k === "html") n.innerHTML = v;
      else if (k in n && k !== "list" && k !== "style") n[k] = v;
      else n.setAttribute(k, v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : String(c));
    return n;
  };
  document.body.classList.add("editing");
  const bar = h("div", { id: "ed-bar", class: "card" },
    h("div", { id: "ed-tools" }, TOOLS.map(([t, name, key, tip]) => h("button", { "data-tool": t, title: `${name} (${key}) — ${tip}`, onclick: () => setTool(t) }, name))),
    h("span", { class: "ed-sep" }),
    h("button", { id: "ed-undo", title: "Undo (Ctrl+Z)", onclick: undo }, "↶"),
    h("button", { id: "ed-redo", title: "Redo (Ctrl+Shift+Z)", onclick: redo }, "↷"),
    h("span", { class: "ed-sep" }),
    h("span", { id: "ed-status" }, "Loading…"),
    h("button", { id: "ed-save", class: "primary", title: "Save to the draft (Ctrl+S). Visitors don't see it yet.", onclick: () => save() }, "Save"),
    h("button", { id: "ed-publish", title: "Make the draft live for everyone", onclick: () => publish() }, "Publish"),
    h("button", { id: "ed-more", title: "More", onclick: e => menu(e) }, "⋯"));
  const hintEl = h("div", { id: "ed-hint" });
  const noteEl = h("div", { id: "ed-note", class: "card" });
  const back = h("button", { id: "ed-back", class: "card", onclick: () => preview(false) }, "← Back to editing");
  const insp = h("aside", { id: "inspector", class: "card" });
  document.body.append(bar, hintEl, noteEl, back, insp);
  const hint = t => { hintEl.textContent = t; hintEl.classList.toggle("show", !!t); };
  let noteTimer;
  function note(msg, buttons = [], sticky = false) {
    clearTimeout(noteTimer);
    noteEl.replaceChildren(h("span", {}, msg), ...buttons.map(([label, fn]) => h("button", { onclick: () => { noteEl.classList.remove("show"); fn(); } }, label)),
      h("button", { class: "x", title: "Dismiss", onclick: () => noteEl.classList.remove("show") }, "×"));
    noteEl.classList.add("show");
    if (!sticky && !buttons.length) noteTimer = setTimeout(() => noteEl.classList.remove("show"), 6000);
  }
  function modal(title, body, buttons) {
    return new Promise(resolve => {
      const wrap = h("div", { class: "ed-modal" });
      const close = v => { wrap.remove(); resolve(v); };
      wrap.append(h("div", { class: "card ed-dialog" }, h("h2", {}, title), body,
        h("div", { class: "ed-actions" }, buttons.map(([label, value, cls]) => h("button", { class: cls || "", onclick: () => close(value) }, label)))));
      wrap.addEventListener("pointerdown", e => { if (e.target === wrap) close(null); });
      document.body.append(wrap);
      wrap.querySelector("input, button.primary")?.focus();
    });
  }
  function status() {
    const d = dirty();
    $("ed-status").textContent = busy ? busy : d ? "Unsaved changes" : unpublished ? "Saved · not published yet" : "Saved · same as live";
    $("ed-status").className = d ? "dirty" : unpublished ? "draft" : "";
    $("ed-save").disabled = !d || !!busy;
    $("ed-publish").disabled = !!busy || (!d && !unpublished);
    $("ed-undo").disabled = !undoStack.length; $("ed-redo").disabled = !redoStack.length;
  }
  function menu(e) {
    document.querySelector(".ed-menu")?.remove();
    const r = e.target.getBoundingClientRect();
    const m = h("div", { class: "card ed-menu", style: `top:${r.bottom + 6}px;left:${Math.min(r.left, innerWidth - 250)}px` },
      ...[["Preview as a visitor", () => preview(true)],
          ["Everything on the map…", () => pick("home", "home")],
          ["Reload the draft from GitHub", () => reload()],
          ["Throw away the draft (start over from live)…", () => resetDraft()],
          ["Forget the access key on this browser", () => { localStorage.removeItem(TOKEN_KEY); location.reload(); }],
          ["Leave the editor", () => { location.href = location.pathname; }]]
        .map(([label, fn]) => h("button", { onclick: () => { m.remove(); fn(); } }, label)));
    document.body.append(m);
    setTimeout(() => addEventListener("pointerdown", function off(ev) { if (!m.contains(ev.target)) { m.remove(); removeEventListener("pointerdown", off); } }), 0);
  }
  function preview(on) {
    MAP.previewing = on;
    document.body.classList.toggle("previewing", on);
    if (on) { setTool("select"); MAP.svg.classList.remove("ed-placing"); }
    render(true); MAP.hooks.afterBuild(); drawOverlay(); hint(on ? "" : TOOLS[0][3]);
  }

  /* ---------------- loading, saving, publishing ---------------- */
  function keyDialog(msg) {
    const input = h("input", { type: "password", placeholder: "github_pat_…", autocomplete: "off", spellcheck: false });
    const body = h("div", {},
      msg ? h("p", { class: "ed-err" }, msg) : null,
      h("p", {}, "The editor saves to GitHub, so it needs a key that can write to the map's repository. You make the key yourself; it stays in this browser only."),
      h("ol", {},
        h("li", {}, "Open ", h("a", { href: "https://github.com/settings/personal-access-tokens/new", target: "_blank", rel: "noopener" }, "GitHub → new fine-grained token"), "."),
        h("li", {}, "Name it “Collision map editor”, and set an expiration (90 days is a good choice)."),
        h("li", {}, "Repository access: ", h("b", {}, "Only select repositories"), " → ", h("b", {}, `${REPO.owner}/${REPO.repo}`), "."),
        h("li", {}, "Permissions → Repository permissions → ", h("b", {}, "Contents: Read and write"), ". Nothing else is needed."),
        h("li", {}, "Generate the token, copy it, and paste it below.")),
      input,
      h("p", { class: "ed-small" }, "Anyone with this key can change the map, so only use it on your own devices. ⋯ → “Forget the access key” removes it from a browser."));
    return modal("Unlock the map editor", body, [["Open the live map instead", "live"], ["Unlock", "ok", "primary"]]).then(v => {
      if (v === "ok" && input.value.trim()) { localStorage.setItem(TOKEN_KEY, input.value.trim()); return true; }
      if (v === "live") location.href = location.pathname;
      return false;
    });
  }
  const CLASH = "the live site was changed in the same places as your draft, so GitHub can't combine them. Ask Claude to merge the draft branch into main, or use ⋯ → Throw away the draft.";
  async function open() {
    while (!localStorage.getItem(TOKEN_KEY)) if (!(await keyDialog())) return MAP.fail("The editor needs an access key. Reload to try again.");
    try {
      busy = "Connecting…"; MAP.fail("Opening the draft…"); $("loading").classList.remove("err");
      const repo = (await gh.repo()).data;
      if (repo.permissions && !repo.permissions.push) throw Object.assign(new Error("This key can read the repository but can't save to it. Give it Contents: Read and write."), { status: 403 });
      const made = await gh.ensureDraft();
      let st = "identical";
      if (!made) try { st = await gh.syncDraft(); } catch (e) { if (e.status !== 409) throw e; note("Note: " + CLASH, [], true); }
      await loadDraft();
      if (st === "behind" || st === "diverged") note("The draft now includes the latest changes from the live site.");
      busy = false; status(); setTool("select");
      const bk = JSON.parse(localStorage.getItem(BACKUP_KEY) || "null");
      if (bk && bk.text !== savedText) {
        const when = new Date(bk.time).toLocaleString();
        const same = bk.sha === fileSha;
        const v = await modal("Restore unsaved changes?", h("p", {}, `This browser kept changes you hadn't saved (${when}).`
          + (same ? "" : " The draft has been saved from somewhere else since then, so restoring them would replace those newer edits.")),
          [["Discard them", "no"], ["Restore", "yes", "primary"]]);
        if (v === "yes") { begin("Restore unsaved changes"); tx.quiet = true; labels.push("Edit the map"); doc = JSON.parse(bk.text); end(); render(true); inspect(); }
        else localStorage.removeItem(BACKUP_KEY);
      }
    } catch (e) {
      busy = false;
      if (e.status === 401 || e.status === 403 || e.status === 404) {
        const ok = await keyDialog(e.status === 401 ? "GitHub didn't accept that key (it may have expired). Make a new one." : e.message.includes("save") ? e.message
          : "That key can't reach the map's repository. Check that it has access to " + `${REPO.owner}/${REPO.repo}` + " with Contents: Read and write.");
        if (ok) return open();
        return;
      }
      MAP.fail("Couldn't open the draft: " + e.message);
    }
  }
  async function loadDraft() {
    const f = await gh.getFile(REPO.draft);
    fileSha = f.sha; doc = JSON.parse(f.text); savedText = formatData(doc);
    for (const k of ["systems", "sectors", "lanes", "phenomena", "labels", "species"]) doc[k] = doc[k] || [];
    doc.factions = doc.factions || {};
    undoStack = []; redoStack = []; labels = []; sel = null; node = null;
    MAP.load(doc); inspect();
    await countUnpublished();
  }
  async function countUnpublished() {
    try { const c = await gh.compare(); unpublished = c.status === "ahead" || c.status === "diverged" ? c.ahead_by || 1 : 0; } catch { }
    status();
  }
  async function reload() {
    if (dirty() && (await modal("Reload the draft?", h("p", {}, "Your unsaved changes here will be lost."), [["Cancel", null], ["Reload", "y", "primary"]])) !== "y") return;
    busy = "Loading…"; status();
    try { await gh.syncDraft(); await loadDraft(); note("Reloaded the draft."); } catch (e) { note("Couldn't reload: " + e.message); }
    busy = false; status();
  }
  function commitMessage() {
    const l = labels.length ? labels : ["Edit the map"];
    return "Map editor: " + l.slice(0, 6).join("; ") + (l.length > 6 ? `; and ${l.length - 6} more` : "");
  }
  async function save(quiet) {
    end();
    if (!doc || busy) return false;
    if (!dirty()) { if (!quiet) note("Nothing new to save."); return true; }
    const text = formatData(doc);
    busy = "Saving…"; status();
    try {
      const r = await gh.putFile(text, fileSha, commitMessage());
      fileSha = r.data.content.sha; savedText = text; labels = [];
      localStorage.removeItem(BACKUP_KEY);
      busy = false; await countUnpublished();
      if (!quiet) note("Saved to the draft. Visitors won't see it until you publish.");
      return true;
    } catch (e) {
      busy = false; status();
      if (e.status === 409 || e.status === 422 || /does not match|sha/i.test(e.message)) {
        const v = await modal("The draft changed somewhere else", h("p", {},
          "Since you opened it, the draft was saved from another browser or updated by someone else. Saving now would replace those changes."),
          [["Cancel", null], ["Load the newer draft (lose my changes)", "load"], ["Save mine over it", "mine", "danger"]]);
        if (v === "load") { busy = "Loading…"; status(); await loadDraft(); busy = false; status(); }
        if (v === "mine") { const f = await gh.getFile(REPO.draft); fileSha = f.sha; return save(quiet); }
        return false;
      }
      note("Couldn't save: " + e.message, [["Try again", () => save()]], true);
      return false;
    }
  }
  async function publish() {
    end();
    if (busy) return;
    if (dirty() && !(await save(true))) return;
    busy = "Checking…"; status();
    let live;
    try { live = JSON.parse((await gh.getFile(REPO.live)).text); }
    catch (e) { busy = false; status(); note("Couldn't reach GitHub: " + e.message); return; }
    busy = false; status();
    const changes = summarize(live, doc);
    if (!changes.length && !unpublished) { note("The live site already matches the draft."); return; }
    const v = await modal("Publish to the live site?", h("div", {},
      h("p", {}, "Everyone visiting the map will see these changes within a minute or two."),
      changes.length ? h("ul", { class: "ed-changes" }, changes.slice(0, 40).map(c => h("li", {}, c)), changes.length > 40 ? h("li", {}, `…and ${changes.length - 40} more`) : null)
        : h("p", { class: "ed-small" }, "(Only formatting differs from the live data.)")),
      [["Cancel", null], ["Publish", "go", "primary"]]);
    if (v !== "go") return;
    busy = "Publishing…"; status();
    try {
      let c = await gh.compare();
      if (c.status === "diverged") {
        try { await gh.merge(REPO.draft, REPO.live, "Bring the live site's latest changes into the draft"); }
        catch (e) { if (e.status === 409) throw new Error(CLASH); throw e; }
        c = await gh.compare();
      }
      if (c.status === "ahead") await gh.setRef(REPO.live, await gh.headSha(REPO.draft));
      const f = await gh.getFile(REPO.draft); fileSha = f.sha;
      if (formatData(JSON.parse(f.text)) !== savedText) { doc = JSON.parse(f.text); savedText = formatData(doc); render(true); inspect(); }
      busy = false; await countUnpublished();
      note("Published. The live map updates in a minute or two.", [["Open the live map", () => window.open(location.pathname, "_blank")]], true);
    } catch (e) { busy = false; status(); note("Couldn't publish: " + e.message, [["Try again", () => publish()]], true); }
  }
  async function resetDraft() {
    const v = await modal("Throw away the draft?", h("p", {}, "Every saved and unsaved change that isn't live yet will be lost, and the draft starts over from the live site. This can't be undone here."),
      [["Cancel", null], ["Throw it away", "y", "danger"]]);
    if (v !== "y") return;
    busy = "Resetting…"; status();
    try { await gh.setRef(REPO.draft, await gh.headSha(REPO.live), true); localStorage.removeItem(BACKUP_KEY); await loadDraft(); note("The draft now matches the live site."); }
    catch (e) { note("Couldn't reset the draft: " + e.message); }
    busy = false; status();
  }

  // a readable list of what publishing would change
  function summarize(a, b) {
    const out = [], same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    const name = x => x.name || x.text || x.route || x.id;
    const coll = (what, la = [], lb = [], key = x => x.id, extra) => {
      const A = new Map(la.map(x => [key(x), x])), B = new Map(lb.map(x => [key(x), x]));
      for (const [k, x] of B) if (!A.has(k)) out.push(`Added ${what}: ${name(x)}`);
      for (const [k, x] of A) if (!B.has(k)) out.push(`Removed ${what}: ${name(x)}`);
      for (const [k, x] of B) if (A.has(k) && !same(A.get(k), x)) out.push(extra?.(A.get(k), x) || `Changed ${what}: ${name(x)}`);
    };
    if (!same(a.galaxy, b.galaxy)) out.push(`Changed the galaxy${same(a.galaxy?.border, b.galaxy?.border) ? "" : " border"}`);
    coll("faction", Object.entries(a.factions || {}).map(([id, f]) => ({ ...f, id })), Object.entries(b.factions || {}).map(([id, f]) => ({ ...f, id })), x => x.id,
      (x, y) => same({ ...x, territory: 0 }, { ...y, territory: 0 }) ? `Reshaped ${name(y)} territory` : `Changed faction: ${name(y)}`);
    coll("sector", a.sectors, b.sectors);
    coll("system", a.systems, b.systems, x => x.id, (x, y) => same({ ...x, x: 0, y: 0 }, { ...y, x: 0, y: 0 }) ? `Moved ${name(y)}` : `Changed system: ${name(y)}`);
    const sysName = id => (b.systems.find(s => s.id === id) || a.systems.find(s => s.id === id))?.name || id;
    const laneName = l => l.route || `${sysName(l.a)} — ${sysName(l.b)}`;
    const la = (a.lanes || []).map(l => ({ ...l, name: laneName(l) })), lb = (b.lanes || []).map(l => ({ ...l, name: laneName(l) }));
    coll("lane", la, lb, x => x.id || `${x.a}-${x.b}`);
    coll("phenomenon", a.phenomena, b.phenomena);
    coll("label", a.labels, b.labels);
    coll("species", a.species, b.species);
    for (const k of ["name", "subtitle", "bodyTypes", "laneTypes", "lightYearsPerUnit"]) if (!same(a[k], b[k])) out.push(`Changed ${k}`);
    return out;
  }

  /* ---------------- inspector: forms ---------------- */
  const openParts = new Set();  // which collapsible items stay open between redraws
  let curLabel = "Edit";
  const strOrUndef = v => v === "" || v == null ? undefined : v;
  function setVal(obj, key, v) { if (v === undefined) delete obj[key]; else obj[key] = v; }
  // one form field bound to obj[key]
  function field(obj, key, label, o = {}) {
    const type = o.type || "text", id = "f" + Math.random().toString(36).slice(2);
    const read = () => o.get ? o.get(obj) : obj[key];
    const write = v => o.set ? o.set(obj, v) : setVal(obj, key, v);
    let input;
    const live = () => { begin(o.label || curLabel); write(parse()); o.after?.(); render(); };
    const done = () => { end(o.rebuild ? { inspect: true } : {}); };
    const parse = () => {
      if (type === "checkbox") return input.checked || undefined;
      if (type === "number") { const v = input.value.trim(); return v === "" ? undefined : +v; }
      if (type === "list") { const v = input.value.split(",").map(s => s.trim()).filter(Boolean); return v.length ? v : undefined; }
      if (type === "select") return strOrUndef(input.value);
      return strOrUndef(type === "textarea" ? input.value.replace(/\r/g, "") : input.value);
    };
    const v = read();
    if (type === "textarea") { input = h("textarea", { id, rows: o.rows || 4, placeholder: o.placeholder || "" }); input.value = v ?? ""; input.oninput = live; input.onchange = done; }
    else if (type === "select") {
      input = h("select", { id }, (typeof o.options === "function" ? o.options() : o.options).map(([val, lab]) => h("option", { value: val ?? "" }, lab)));
      input.value = v ?? ""; input.onchange = () => { live(); done(); };
    } else if (type === "checkbox") { input = h("input", { id, type: "checkbox" }); input.checked = !!v; input.onchange = () => { live(); done(); }; }
    else if (type === "color") {
      input = h("input", { id, type: "text", placeholder: o.placeholder || "#rrggbb" }); input.value = v ?? "";
      const pick = h("input", { type: "color", value: /^#[0-9a-f]{6}$/i.test(v || "") ? v : (o.fallback || "#ffffff") });
      pick.oninput = () => { input.value = pick.value; live(); }; pick.onchange = done;
      input.oninput = () => { if (/^#[0-9a-f]{6}$/i.test(input.value)) pick.value = input.value; live(); }; input.onchange = done;
      return h("label", { class: "ed-f ed-color" }, h("span", {}, label), h("div", { class: "ed-row" }, pick, input));
    } else {
      input = h("input", { id, type: type === "number" ? "number" : "text", step: o.step || "any", placeholder: o.placeholder || "" });
      input.value = type === "list" ? (v || []).join(", ") : v ?? ""; input.oninput = live; input.onchange = done;
    }
    if (o.focus) requestAnimationFrame(() => { input.focus(); input.select?.(); });
    if (type === "checkbox") return h("label", { class: "ed-f ed-check", for: id }, input, h("span", {}, label), o.hint ? h("small", {}, o.hint) : null);
    return h("label", { class: "ed-f", for: id }, h("span", {}, label), input, o.hint ? h("small", {}, o.hint) : null);
  }
  // a name field that also keeps a fresh item's id in step with its name
  function nameField(obj, kind, label = "Name", o = {}) {
    return field(obj, o.key || "name", label, { ...o, after: () => {
      o.also?.();
      if (kind === "faction" && fresh.has(sel.id) && obj.name) {
        const old = sel.id, nid = (() => { const used = usedIds(); used.delete(old); let id = slug(obj.name), n = 2; while (used.has(id)) id = `${slug(obj.name)}-${n++}`; return id; })();
        if (nid !== old) { renameId("faction", old, nid); fresh.delete(old); fresh.add(nid); idSpans.forEach(s => s.dataset.for === old && (s.textContent = nid, s.dataset.for = nid)); }
        return;
      }
      if (fresh.has(obj.id) && obj[o.key || "name"]) {
        const old = obj.id; obj.id = "\u0000"; const nid = uniqueId(obj[o.key || "name"]); obj.id = old;
        if (nid !== old) { renameId(kind, old, nid); fresh.delete(old); fresh.add(nid); idSpans.forEach(s => s.dataset.for === old && (s.textContent = nid, s.dataset.for = nid)); }
      }
    } });
  }
  const idSpans = new Set();
  function idRow(obj, kind, where) {
    const span = h("code", { "data-for": obj.id }, obj.id); idSpans.add(span);
    return h("div", { class: "ed-id" }, h("span", {}, "id "), span,
      h("button", { class: "link", onclick: async () => {
        const input = h("input", { type: "text", value: obj.id });
        const v = await modal("Change id", h("div", {}, h("p", {}, "The id is used in links to this item" + (where ? ` (${where})` : "") + ". Everything on the map that refers to it is updated."), input), [["Cancel", null], ["Change", "ok", "primary"]]);
        const nid = slug(input.value);
        if (v !== "ok" || nid === obj.id) return;
        if (usedIds().has(nid)) { note("That id is already in use."); return; }
        act("Change an id", () => { renameId(kind, obj.id, nid); fresh.delete(obj.id); });
      } }, "change"));
  }
  // structure chart helpers
  const isUnder = (y, x, orgs) => { const seen = new Set(); let p = y.parent; while (p && !seen.has(p)) { if (p === x.id) return true; seen.add(p); p = orgs.find(o => o.id === p)?.parent; } return false; };
  function dropTies(id) { allOrgs().forEach(([o]) => [o, ...(o.ranks || [])].forEach(t => { if (t.relations) { t.relations = t.relations.filter(r => r.to !== id); if (!t.relations.length) delete t.relations; } })); }
  function removeOrg(x, orgs) {
    orgs.forEach(y => { if (y.parent === x.id) { if (x.parent) y.parent = x.parent; else delete y.parent; } });
    allMarks().forEach(([m]) => { if (m.org === x.id) delete m.org; });
    [x.id, ...(x.ranks || []).map(r => r.id)].forEach(dropTies);
  }
  function tiesList(holder, orgs, key) {
    const targets = () => [["", "—"], ...orgs.flatMap(o => [[o.id, o.name], ...(o.ranks || []).map(r => [r.id, `${o.name} › ${r.name}`])]).filter(([id]) => id !== holder.id)];
    const nameOf = id => targets().find(t => t[0] === id)?.[1] || "?";
    return objList(holder, "relations", "tie", { key, label: r => `${r.label || "Tie"} → ${nameOf(r.to)}`,
      make: () => ({ to: "", label: "" }),
      body: (r, b) => b.append(field(r, "label", "Label", { placeholder: "e.g. Veto power" }), field(r, "to", "To", { type: "select", options: targets })) });
  }
  MAP.orgChart = Object.assign(MAP.orgChart || {}, { edit: {
    add(fid, parentId) {
      const f = doc.factions[fid]; let id;
      act("Add an institution", () => { id = uniqueId("new-institution"); fresh.add(id); (f.institutions = f.institutions || []).push({ id, name: "New institution", ...(parentId ? { parent: parentId } : {}) }); }, {});
      pick("org", id);
    },
    reparent(id, parentId) {
      const hit = allOrgs().find(([o]) => o.id === id); if (!hit) return;
      const [o, fid] = hit, orgs = doc.factions[fid].institutions;
      if ((o.parent || null) === (parentId || null)) return;
      const target = orgs.find(y => y.id === parentId);
      if (target && (target === o || isUnder(target, o, orgs))) { note(`${target.name} is already under ${o.name}.`); return; }
      act(target ? `Move ${o.name} under ${target.name}` : `Move ${o.name} to the top`, () => { if (target) o.parent = target.id; else { delete o.parent; delete o.link; } });
    },
    cycle(id) {
      const o = allOrgs().find(([o]) => o.id === id)?.[0]; if (!o) return;
      const next = { undefined: "indirect", indirect: "suspected", suspected: undefined }[o.link];
      act(`${o.name}: ${next === "indirect" ? "levels between unknown" : next === "suspected" ? "suspected link" : "direct link"}`, () => { if (next) o.link = next; else delete o.link; });
    },
  } });
  const group = (title, ...kids) => h("div", { class: "ed-group" }, title ? h("h4", {}, title) : null, ...kids);
  const btn = (label, fn, cls = "") => h("button", { class: "ed-btn " + cls, onclick: fn }, label);
  const sourceField = obj => field(obj, "source", "Source", { hint: "Shown above the lore, e.g. Nexton survey" });
  // a list of objects, each in its own collapsible box
  let scrollPart = null;  // the part of the form to bring into view once it is built
  function objList(holder, field_, title, { label, body, make, key, removeLabel = "Remove", onRemove, min = 0 }) {
    const arr = holder[field_] || [];
    const tidy = () => { if (!holder[field_]?.length && field_ !== "bodies") delete holder[field_]; };
    const wrap = h("div", { class: "ed-list" });
    arr.forEach((it, i) => {
      const k = `${key}:${i}`;
      const det = h("details", { open: openParts.has(k) });
      if (k === scrollPart) { scrollPart = null; requestAnimationFrame(() => det.scrollIntoView({ block: "start", behavior: "smooth" })); }
      det.addEventListener("toggle", () => det.open ? openParts.add(k) : openParts.delete(k));
      const tools = h("span", { class: "ed-itools" },
        i > 0 ? h("button", { title: "Move up", onclick: e => { e.preventDefault(); act(`Reorder ${title}`, () => { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); }); } }, "↑") : null,
        i < arr.length - 1 ? h("button", { title: "Move down", onclick: e => { e.preventDefault(); act(`Reorder ${title}`, () => { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); }); } }, "↓") : null,
        arr.length > min ? h("button", { title: removeLabel, class: "danger", onclick: async e => {
          e.preventDefault();
          if ((await modal(`${removeLabel}?`, h("p", {}, `“${label(it)}” will be removed. You can undo this until you save.`), [["Cancel", null], [removeLabel, "y", "danger"]])) !== "y") return;
          act(`${removeLabel}: ${label(it)}`, () => { onRemove?.(it); arr.splice(i, 1); tidy(); });
        } }, "×") : null);
      det.append(h("summary", {}, h("span", {}, label(it) || "(unnamed)"), tools));
      const inner = h("div", { class: "ed-inner" }); body(it, inner, i); det.append(inner);
      wrap.append(det);
    });
    if (make) wrap.append(btn("+ Add " + title, () => act(`Add ${title}`, () => { const it = make(); const a = holder[field_] = holder[field_] || []; a.push(it); openParts.add(`${key}:${a.length - 1}`); })));
    return wrap;
  }
  // labelled facts: { "Population": "…", … }
  function factsEditor(obj, key = "details") {
    const rows = Object.entries(obj[key] || {});
    const wrap = h("div", { class: "ed-facts" });
    const write = () => {
      const entries = [...wrap.querySelectorAll(".ed-fact")].map(r => [r.children[0].value.trim(), r.children[1].value]).filter(([k]) => k);
      setVal(obj, key, entries.length ? Object.fromEntries(entries) : undefined);
    };
    const row = ([k, v]) => {
      const a = h("input", { type: "text", value: k, placeholder: "Fact" }), b = h("input", { type: "text", value: v, placeholder: "Value" });
      for (const x of [a, b]) { x.oninput = () => { begin(curLabel); write(); render(); }; x.onchange = () => end(); }
      return h("div", { class: "ed-fact" }, a, b, h("button", { class: "danger", title: "Remove", onclick: () => act(curLabel, () => { const o = { ...obj[key] }; delete o[k]; setVal(obj, key, Object.keys(o).length ? o : undefined); }) }, "×"));
    };
    rows.forEach(r => wrap.append(row(r)));
    wrap.append(btn("+ Add a fact", () => act(curLabel, () => { obj[key] = { ...(obj[key] || {}), [uniqueKey(obj[key] || {}, "New fact")]: "" }; })));
    return group("Facts", wrap);
  }
  const uniqueKey = (o, base) => { let k = base, n = 2; while (k in o) k = `${base} ${n++}`; return k; };
  function sectionsEditor(obj, key) {
    const list = objList(obj, "sections", "section", { key: key + ":sections", label: s => s.title,
      make: () => ({ title: "New section", text: "" }),
      body: (s, box) => box.append(field(s, "title", "Title"), sourceField(s), field(s, "text", "Text", { type: "textarea", rows: 8, hint: "Separate paragraphs with a blank line. Lines starting with \"- \" make a bullet list." })) });
    return group("Extra sections", list);
  }
  const loreFields = (obj, o = {}) => [
    field(obj, "desc", "Hover line", { type: "textarea", rows: 2, hint: "The short line in the hover card." }),
    sourceField(obj),
    field(obj, "lore", "Lore", { type: "textarea", rows: o.rows || 8, hint: "Shown when clicked. Separate paragraphs with a blank line." }),
  ];
  const authorNote = obj => field(obj, "authorNote", "Author's note", { type: "textarea", rows: 2, hint: "Only visible here, never on the map." });
  const factionOptions = auto => [["", auto], ...Object.entries(doc.factions).map(([id, f]) => [id, f.name])];
  const xy = (obj, label = "Position") => h("div", { class: "ed-row2" }, field(obj, "x", label + " x", { type: "number" }), field(obj, "y", "y", { type: "number" }));
  const pairField = (obj, key, label, hint) => field(obj, key, label, { placeholder: "x, y", hint,
    get: o => o[key]?.join(", ") ?? "", set: (o, v) => { const p = String(v || "").split(",").map(Number); setVal(o, key, p.length === 2 && p.every(n => !isNaN(n)) && v ? p : undefined); } });

  function inspect() {
    idSpans.clear();
    const o = findSel();
    document.body.classList.toggle("inspecting", !!o);
    insp.replaceChildren();
    if (!o) return;
    const kind = sel.kind;
    const head = (kicker, title, color) => h("div", { class: "ed-head" },
      h("div", { class: "kicker", style: color ? `color:${color}` : "" }, kicker), h("div", { class: "t-title" }, title || "(unnamed)"),
      h("button", { class: "x", title: "Close (Esc)", onclick: () => { sel = null; inspect(); MAP.hooks.afterBuild(); drawOverlay(); } }, "×"));
    const focusName = sel.focusName; sel.focusName = false;
    const del = (what, fn) => btn(`Delete ${what}`, async () => {
      if ((await modal(`Delete ${what}?`, h("p", {}, "You can undo this until you save."), [["Cancel", null], ["Delete", "y", "danger"]])) !== "y") return;
      act(`Delete ${what}`, () => { fn(); sel = null; });
    }, "danger wide");
    const shapeTip = h("p", { class: "ed-tip" }, "Drag the round nodes to reshape. Drag a handle to bend the curve (Alt-drag bends one side only). Click the line to add a node. Double-click a node to switch smooth ⇄ sharp. Select a node and press Delete to remove it.");

    if (kind === "home") {
      curLabel = "Edit the map";
      const list = (title, items, add) => group(title, h("ul", { class: "ed-links" }, items.map(([k, id, n, color]) => h("li", {}, h("a", { onclick: () => MAP.hooks.select(k, id, true) },
        h("span", { class: "sw", style: `background:${color || "#8a93a6"};color:${color || "#8a93a6"}` }), n)))), add || null);
      insp.append(head("Everything", "On the map"),
        group("Map", field(doc, "name", "Title"), field(doc, "subtitle", "Subtitle"), field(doc, "lightYearsPerUnit", "Light years per map unit", { type: "number" })),
        list("Galaxy", [["galaxy", "galaxy", doc.galaxy?.name || "Galaxy", "#f3f5fb"]]),
        list("Factions", Object.entries(doc.factions).map(([id, f]) => ["faction", id, f.name, f.color]),
          btn("+ Add a faction", () => act("Add a faction", () => { const id = uniqueId("new-faction"); doc.factions[id] = { name: "New faction", color: "#9fd3ff", pending: true }; fresh.add(id); sel = { kind: "faction", id, focusName: true }; }))),
        list("Sectors", doc.sectors.map(s => ["sector", s.id, s.name, doc.factions[s.faction]?.color])),
        list("Species", (doc.species || []).map(s => ["species", s.id, s.name]),
          btn("+ Add a species", () => act("Add a species", () => { doc.species = doc.species || []; const s = { id: uniqueId("new-species"), name: "New species" }; doc.species.push(s); fresh.add(s.id); sel = { kind: "species", id: s.id, focusName: true }; }))),
        list("Lanes", doc.lanes.map(l => ["lane", l.id, l.route || `${sysOf(l.a)?.name} — ${sysOf(l.b)?.name}`, doc.laneTypes?.[l.type]?.color])),
        list("Phenomena & passes", doc.phenomena.map(p => ["phen", p.id, p.name, p.color])),
        list("Labels", doc.labels.map(l => ["label", l.id, l.text, l.color])),
      );
      insp.append(group("Lane styles", ...Object.entries(doc.laneTypes || {}).map(([id, t]) => h("details", {}, h("summary", {}, t.label || id), h("div", { class: "ed-inner" },
        field(t, "label", "Name"), field(t, "color", "Color", { type: "color" }), field(t, "width", "Width", { type: "number" }), field(t, "dash", "Dashes", { hint: "e.g. 10 6; blank for a solid line" }))))));
      insp.append(group("World types", ...Object.entries(doc.bodyTypes || {}).map(([id, t]) => h("details", {}, h("summary", {}, t.label || id), h("div", { class: "ed-inner" },
        field(t, "label", "Name"), field(t, "color", "Default color", { type: "color" }), field(t, "r", "Size in the system view", { type: "number" }))))));
      return;
    }

    if (kind === "system") {
      curLabel = `Edit ${o.name}`;
      const bodies = o.bodies = o.bodies || [];
      const lone = !bodies.some(b => b.type === "sun") && bodies.length === 1;
      if (sel.body) { const i = bodies.findIndex(b => b.id === sel.body); if (i >= 0) openParts.add(`sys:${o.id}:bodies:${i}`); sel.body = null; }
      const typeOpts = () => Object.entries(doc.bodyTypes || {}).map(([id, t]) => [id, t.label || id]);
      insp.append(
        head(lone ? "Lone world" : "Star system", o.name, doc.factions[o.faction]?.color),
        lone ? h("p", { class: "ed-tip" }, "A world with no known system: it shows as a single dot named after the world. Add a star or more worlds below to make it a full system.") : null,
        group(null, nameField(o, "system", lone ? "Name on the map" : "System name", { focus: focusName && !lone, also: () => {
            const star = bodies.find(b => b.type === "sun");
            if (star && fresh.has(star.id) && o.name) {
              star.name = o.name.replace(/\s+system$/i, "");
              const old = star.id; star.id = "\u0000"; const nid = uniqueId(star.name + " star"); star.id = old;
              if (nid !== old) { renameId("body", old, nid); fresh.delete(old); fresh.add(nid); }
            }
          } }), idRow(o, "system", "links like #system:" + o.id),
          field(o, "faction", "Faction", { type: "select", options: () => factionOptions("Automatic (from the borders)"), rebuild: true }),
          field(o, "sector", "Sector", { type: "select", options: () => [["", "Automatic (from sector shapes)"], ...doc.sectors.map(s => [s.id, `${s.name} · ${doc.factions[s.faction]?.short || doc.factions[s.faction]?.name || "—"}`])] }),
          xy(o)),
        lone ? null : group("System lore", ...loreFields(o)),
        group(lone ? "The world" : "Star and worlds", h("p", { class: "ed-tip" }, lone ? "" : "Listed from the star outward. The first star is the system's sun."),
          objList(o, "bodies", "world", { key: `sys:${o.id}:bodies`, label: b => `${b.name || "(unnamed)"} · ${(doc.bodyTypes?.[b.type] || {}).label || b.type || "?"}`,
            make: () => { const b = { id: uniqueId(o.name + " world"), name: "New world", type: "planet" }; fresh.add(b.id); return b; },
            onRemove: b => { allBodies().forEach(([x]) => { if (x.orbits === b.id) delete x.orbits; }); (doc.species || []).forEach(sp => sp.homeworlds = (sp.homeworlds || []).filter(id => id !== b.id)); },
            body: (b, box) => bodyForm(b, o, box, typeOpts, focusName && lone) })),
        authorNote(o),
        del(lone ? "this world" : "this system", () => { doc.systems.splice(doc.systems.indexOf(o), 1); doc.lanes = doc.lanes.filter(l => l.a !== o.id && l.b !== o.id); }));
      return;
    }
    if (kind === "faction") {
      curLabel = `Edit ${o.name}`;
      const shapes = MAP.asShapes(o.territory);
      if (sel.org) { const i = (o.institutions || []).findIndex(x => x.id === sel.org); if (i >= 0) { openParts.add(scrollPart = `fac:${sel.id}:orgs:${i}`);
        const j = sel.rank ? (o.institutions[i].ranks || []).findIndex(r => r.id === sel.rank) : -1; if (j >= 0) openParts.add(scrollPart = `fac:${sel.id}:orgs:${i}:ranks:${j}`); } sel.org = sel.rank = null; }
      const orgs = o.institutions || [];
      const bodyOpts = () => [["", "—"], ...allBodies().map(([b, s]) => [b.id, `${b.name} · ${s.name}`])];
      insp.append(head("Faction", o.name, o.color),
        group(null, nameField(o, "faction", "Name", { focus: focusName, get: undefined }), idRow({ id: sel.id }, "faction", "links like #faction:" + sel.id),
          field(o, "short", "Short name", { hint: "Used as the label on the map, e.g. FAS" }), field(o, "aka", "Also known as", { type: "list", hint: "Separate with commas" }),
          field(o, "color", "Color", { type: "color" }), field(o, "pending", "Lore still to come", { type: "checkbox" })),
        group("Territory",
          shapes.length ? h("p", { class: "ed-tip" }, `${shapes.length} area${shapes.length > 1 ? "s" : ""}. Click an area on the map to edit its border.`) : h("p", { class: "ed-tip" }, "No border drawn yet."),
          shapes.length > 1 ? h("div", { class: "ed-row" }, shapes.map((s, i) => btn(`Area ${i + 1}${(sel.part || 0) === i ? " ✓" : ""}`, () => { sel.part = i; node = null; inspect(); drawOverlay(); }))) : null,
          shapes.length ? shapeTip : null,
          h("div", { class: "ed-row" }, btn("+ Draw a new area", () => setTool("draw-territory", sel.id)),
            shapes.length ? btn("Delete this area", () => act(`Delete ${o.name} area`, () => { o.territory = shapes.filter((_, i) => i !== (sel.part || 0)); if (!o.territory.length) delete o.territory; sel.part = 0; node = null; }), "danger") : null),
          pairField(o, "labelOffset", "Label nudge (screen px)", "Moves the name: e.g. 0, -24 lifts it 24 pixels"),
          pairField(o, "labelAt", "Label position (map x, y)", "Blank = the centre of the territory")),
        group("Lore", ...loreFields(o)),
        sectionsEditor(o, `fac:${sel.id}`),
        group("Institutions", h("p", { class: "ed-tip" }, "The structure chart shows these as a hierarchy. Drag boxes there to move them under another; click a line to change how certain it is."),
          h("div", { class: "ed-row" }, btn("Open the structure chart", () => MAP.orgChart.open(sel.id))),
          objList(o, "institutions", "institution", { key: `fac:${sel.id}:orgs`, label: x => x.name + (x.kind ? ` · ${x.kind}` : ""),
          make: () => { const x = { id: uniqueId("new-institution"), name: "New institution" }; fresh.add(x.id); return x; },
          onRemove: x => removeOrg(x, orgs),
          body: (x, box, i) => box.append(nameField(x, "org"), idRow(x, "org"),
            field(x, "kind", "Kind", { hint: "Shown on its box, e.g. Military, Science, Legislature. A kind like Law or Charter draws it as a document." }),
            field(x, "aka", "Also known as", { type: "list" }),
            field(x, "unknown", "Known only to exist", { type: "checkbox", hint: "Drawn as a dashed box: a placeholder to fill in later." }),
            h("div", { class: "ed-row2" },
              field(x, "parent", "Answers to", { type: "select", options: () => [["", "— (top level)"], ...orgs.filter(y => y !== x && !isUnder(y, x, orgs)).map(y => [y.id, y.name])] }),
              field(x, "link", "How sure", { type: "select", options: [["", "Directly"], ["indirect", "Levels between unknown"], ["suspected", "Suspected"]] })),
            field(x, "seat", "Seat (world)", { type: "select", options: bodyOpts }), ...loreFields(x),
            sectionsEditor(x, `fac:${sel.id}:orgs:${i}`),
            h("h5", {}, "Ranks"), h("p", { class: "ed-tip" }, "A chain of command inside it, top to bottom. Add an unknown rank where the record stops."),
            objList(x, "ranks", "rank", { key: `fac:${sel.id}:orgs:${i}:ranks`, label: r => r.name + (r.unknown ? " (unknown)" : ""),
              make: () => ({ id: uniqueId(`${x.id}-rank`), name: "New rank" }),
              onRemove: r => dropTies(r.id),
              body: (r, b2, j) => b2.append(field(r, "name", "Name"), field(r, "unit", "Commands", { hint: "e.g. Brigade · 4 per division" }),
                field(r, "unknown", "Not on record (placeholder)", { type: "checkbox" }),
                field(r, "desc", "Description", { type: "textarea", rows: 4 }), sourceField(r),
                h("h5", {}, "Other ties"), tiesList(r, orgs, `fac:${sel.id}:orgs:${i}:ranks:${j}:ties`)) }),
            h("h5", {}, "Other ties"), h("p", { class: "ed-tip" }, "Links that aren't chain of command, e.g. Veto power, Established. Drawn as red dashed arrows."),
            tiesList(x, orgs, `fac:${sel.id}:orgs:${i}:ties`)) })),
        authorNote(o),
        del("this faction", () => { delete doc.factions[sel.id]; }));
      return;
    }
    if (kind === "sector") {
      curLabel = `Edit ${o.name}`;
      insp.append(head("Sector", o.name, doc.factions[o.faction]?.color),
        group(null, nameField(o, "sector", "Name", { focus: focusName }), idRow(o, "sector"),
          field(o, "faction", "Faction", { type: "select", options: () => factionOptions("—"), rebuild: true }),
          o.shape || o.polygon ? null : h("p", { class: "ed-tip" }, "No shape yet: it's listed but not drawn."),
          o.shape || o.polygon ? shapeTip : btn("Draw its shape", () => { setTool("sector"); drawing.redraw = o.id; }),
          pairField(o, "labelOffset", "Label nudge (screen px)")),
        group("Lore", ...loreFields(o)), authorNote(o),
        del("this sector", () => { doc.sectors.splice(doc.sectors.indexOf(o), 1); doc.systems.forEach(s => { if (s.sector === o.id) delete s.sector; }); }));
      if (fresh.has(o.id) && o.faction) { /* drawn inside a faction: fine */ }
      warnOutside(o);
      return;
    }
    if (kind === "galaxy") {
      curLabel = "Edit the galaxy";
      insp.append(head("Galaxy", o.name, "#f3f5fb"), group(null, field(o, "name", "Name"), pairField(o, "labelAt", "Label position (map x, y)"), shapeTip), group("Lore", ...loreFields(o)));
      return;
    }
    if (kind === "lane") {
      const A = sysOf(o.a), B = sysOf(o.b);
      curLabel = "Edit a lane";
      const sysOpts = () => doc.systems.map(s => [s.id, s.name]);
      insp.append(head((doc.laneTypes?.[o.type] || {}).label || "Lane", o.route || `${A?.name} — ${B?.name}`, doc.laneTypes?.[o.type]?.color),
        group(null, field(o, "type", "Kind", { type: "select", options: () => Object.entries(doc.laneTypes || {}).map(([id, t]) => [id, t.label || id]) }),
          field(o, "route", "Route name", { hint: "Lanes with the same route name light up together" }),
          field(o, "a", "From", { type: "select", options: sysOpts }), field(o, "b", "To", { type: "select", options: sysOpts }),
          field(o, "desc", "Hover line", { type: "textarea", rows: 2 }),
          h("p", { class: "ed-tip" }, "Click the lane to add a bend node; drag nodes and handles to curve it. The ends stay on their systems."),
          o.nodes?.length || o.ah || o.bh ? btn("Straighten", () => act("Straighten a lane", () => { delete o.nodes; delete o.ah; delete o.bh; node = null; })) : null),
        del("this lane", () => doc.lanes.splice(doc.lanes.indexOf(o), 1)));
      return;
    }
    if (kind === "phen") {
      curLabel = `Edit ${o.name}`;
      const path = !!(o.shape || o.path);
      insp.append(head(o.kind || "Phenomenon", o.name, o.color),
        group(null, nameField(o, "phen", "Name", { focus: focusName }), idRow(o, "phen"), field(o, "kind", "Kind", { hint: "e.g. Passage, Nebula" }),
          field(o, "color", "Color", { type: "color" }),
          path ? field(o, "width", "Width", { type: "number" }) : h("div", {}, xy(o, "Centre"), h("div", { class: "ed-row2" }, field(o, "rx", "Width", { type: "number" }), field(o, "ry", "Height", { type: "number" })), field(o, "rot", "Rotation°", { type: "number" })),
          path ? shapeTip : null),
        group("Lore", ...loreFields(o)), authorNote(o),
        del("this " + (path ? "pass" : "phenomenon"), () => doc.phenomena.splice(doc.phenomena.indexOf(o), 1)));
      return;
    }
    if (kind === "label") {
      curLabel = "Edit a label";
      const stepNow = () => Math.max(0, Math.round(MAP.zoomStep() * 2) / 2);
      insp.append(head("Label", o.text, o.color),
        group(null, field(o, "text", "Text", { type: "textarea", rows: 2, focus: focusName, hint: "A new line starts a second line." }),
          h("div", { class: "ed-row2" }, field(o, "size", "Size (px)", { type: "number" }), field(o, "rotate", "Angle°", { type: "number" })),
          field(o, "color", "Color", { type: "color" }),
          h("div", { class: "ed-checks" }, field(o, "serif", "Serif", { type: "checkbox" }), field(o, "bold", "Bold", { type: "checkbox" }), field(o, "italic", "Italic", { type: "checkbox" }), field(o, "caps", "Capitals", { type: "checkbox" })),
          field(o, "spacing", "Letter spacing (em)", { type: "number", step: "0.02" }),
          field(o, "grow", "Grows when you zoom in", { type: "checkbox", get: x => !!x.grow, set: (x, v) => setVal(x, "grow", v ? 1 : undefined), hint: "Off: stays the same size on screen." }),
          xy(o)),
        group("When it shows", h("p", { class: "ed-tip" }, `Zoom steps are presses of the + button from the full view. You're at step ${stepNow()} now.`),
          h("div", { class: "ed-row2" }, field(o, "minStep", "From step", { type: "number", placeholder: "always" }), field(o, "maxStep", "Until step", { type: "number", placeholder: "always" })),
          h("div", { class: "ed-row" }, btn("From here", () => act("Edit a label", () => { o.minStep = stepNow(); })), btn("Until here", () => act("Edit a label", () => { o.maxStep = stepNow(); })))),
        del("this label", () => doc.labels.splice(doc.labels.indexOf(o), 1)));
      return;
    }
    if (kind === "species") {
      curLabel = `Edit ${o.name}`;
      const hw = o.homeworlds || [];
      const worlds = allBodies().filter(([b]) => b.type !== "sun");
      insp.append(head("Sentient species", o.name),
        group(null, nameField(o, "species", "Name", { focus: focusName }), idRow(o, "species"), field(o, "classification", "Classification"), field(o, "aka", "Also known as", { type: "list" }),
          field(o, "desc", "Hover line", { type: "textarea", rows: 2 }), sourceField(o)),
        group("Homeworlds", ...hw.map((id, i) => h("div", { class: "ed-row" },
          field({ v: id }, "v", "", { type: "select", options: () => worlds.map(([b, s]) => [b.id, `${b.name} · ${s.name}`]), set: (_, v) => { if (v) o.homeworlds[i] = v; } }),
          h("button", { class: "danger", title: "Remove", onclick: () => act(curLabel, () => { o.homeworlds.splice(i, 1); if (!o.homeworlds.length) delete o.homeworlds; }) }, "×"))),
          btn("+ Add a homeworld", () => act(curLabel, () => (o.homeworlds = o.homeworlds || []).push(worlds[0][0].id)))),
        sectionsEditor(o, `sp:${o.id}`), authorNote(o),
        del("this species", () => doc.species.splice(doc.species.indexOf(o), 1)));
    }
  }
  function bodyForm(b, sys, box, typeOpts, focus) {
    const others = () => [["", "— (circles the star)"], ...sys.bodies.filter(x => x !== b && x.type !== "sun").map(x => [x.id, x.name])];
    const lone = !sys.bodies.some(x => x.type === "sun") && sys.bodies.length === 1;
    box.append(
      nameField(b, "body", "Name", { focus, also: lone ? () => {  // a lone world's system carries the world's name
        sys.name = b.name;
        if (fresh.has(sys.id) && b.name) { const old = sys.id; sys.id = "\u0000"; const nid = uniqueId(b.name + " sys"); sys.id = old; if (nid !== old) { renameId("system", old, nid); fresh.delete(old); fresh.add(nid); } }
      } : null }), idRow(b, "body", "links like #body:" + b.id),
      h("div", { class: "ed-row2" }, field(b, "type", "Type", { type: "select", options: typeOpts }), field(b, "color", "Color", { type: "color", placeholder: "type's default", fallback: (doc.bodyTypes?.[b.type] || {}).color })),
      b.type === "sun" ? null : field(b, "orbits", "Orbits", { type: "select", options: others, hint: "Pick a planet to make this a moon." }),
      h("div", { class: "ed-checks" },
        field(b, "capital", "Faction capital", { type: "checkbox" }), field(b, "primary", "Primary world", { type: "checkbox" }), field(b, "unnamed", "Name not known", { type: "checkbox" })),
      field(b, "notable", "Shown at the closest zoom", { type: "select", options: [["", "Automatic (if it has lore)"], ["yes", "Always"], ["no", "Never"]],
        get: x => x.notable === true ? "yes" : x.notable === false ? "no" : "", set: (x, v) => setVal(x, "notable", v === "yes" ? true : v === "no" ? false : undefined) }),
      field(b, "aka", "Also called", { type: "list", hint: "Separate with commas; search finds these too" }),
      ...loreFields(b),
      factsEditor(b),
      sectionsEditor(b, `body:${b.id}`),
      group("Landmarks", objList(b, "landmarks", "landmark", { key: `body:${b.id}:marks`, label: m => m.name,
        make: () => { const m = { id: uniqueId("new-landmark"), name: "New landmark" }; fresh.add(m.id); return m; },
        body: (m, mb) => mb.append(nameField(m, "landmark"), idRow(m, "landmark"), field(m, "kind", "Kind", { hint: "e.g. City, Outpost, Prison" }),
          field(m, "location", "Location"), field(m, "aka", "Also known as", { type: "list" }),
          field(m, "org", "Institution", { type: "select", options: () => [["", "—"], ...allOrgs().map(([o]) => [o.id, o.name])] }), ...loreFields(m)) })),
      group("Own website", field(b, "site", "Address", { placeholder: "https://…",
        get: x => x.site?.url ?? "", set: (x, v) => { if (!v) delete x.site; else x.site = { label: "Visit", ...(x.site || {}), url: v }; }, rebuild: true }),
        b.site ? field(b.site, "label", "Button text") : null, b.site ? field(b.site, "note", "Button subtitle") : null, b.site ? field(b.site, "kind", "Kind", { hint: "e.g. wiki: the hover card says “has its own wiki”" }) : null),
      authorNote(b));
  }
  function warnOutside(s) {
    const f = doc.factions[s.faction]; const shape = s.shape || (s.polygon && MAP.toShape(s.polygon));
    if (!f || !shape) return;
    const areas = MAP.asShapes(f.territory).map(t => MAP.flatten(t));
    const outside = MAP.flatten(shape).filter(p => !areas.some(a => MAP.inPoly(p[0], p[1], a)));
    if (outside.length > 2) insp.querySelector(".ed-group")?.append(h("p", { class: "ed-warn" }, `Part of this sector lies outside ${f.name} territory.`));
  }

  /* ---------------- start ---------------- */
  busy = "Loading…"; hint(""); status();
  open();
  MAP.editor = { formatData, summarize, get doc() { return doc; }, gh, REPO };  // for debugging in the console
})();

import { G, GameDef, btn, h, range, refill, row, shuffle } from "./shared.ts";

const SUIT = ["♠", "♥", "♣", "♦"], SN = ["spades", "hearts", "clubs", "diamonds"], RANK = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"], RN = ["", "Ace", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Jack", "Queen", "King"];
interface Card { id: number; r: number; s: number; up: boolean }
const red = (c: Card) => c.s % 2 === 1;
const deck = (suits = [0, 1, 2, 3], copies = 1): Card[] => shuffle(range(copies).flatMap(() => suits.flatMap((s) => range(13).map((r) => ({ id: 0, r: r + 1, s, up: false }))))).map((c, id) => ({ ...c, id }));
const name = (c: Card) => (c.up ? `${RN[c.r]} of ${SN[c.s]}` : "Face down card");
const paintCard = (e: HTMLElement, c: Card) => { e.classList.toggle("up", c.up); e.classList.toggle("red", red(c)); e.setAttribute("aria-label", name(c)); e.innerHTML = c.up ? `<b>${RANK[c.r]}<i>${SUIT[c.s]}\uFE0E</i></b><em>${c.r > 10 ? RANK[c.r] : SUIT[c.s] + "\uFE0E"}</em>` : ""; };

// Card table: piles hold cards, cards glide to their pile. Click plays the best legal move, drag chooses one.
interface Pile { id: string; x: number; y: number; cards: Card[]; fan?: number; fanX?: number; show?: number; label?: string }
interface Rules {
  cols: number; height: number; // tallest the table may get, in card heights
  take: (p: Pile, i: number) => boolean; // may pick up card i and everything above it
  drop: (cards: Card[], from: Pile, to: Pile) => boolean;
  prefer: (cards: Card[], from: Pile) => Pile[]; // click targets, best first
  tap?: (p: Pile, i: number) => boolean; // return true when handled
  after?: () => void;
}
function table(g: G, piles: Pile[], R: Rules) {
  const el = h("div.gx-felt", { style: { "--cols": R.cols } }), all = piles.flatMap((p) => p.cards), W = 100 / R.cols, Y = (y: number) => `${(y * 140) / R.cols}cqw`; let tall = 0;
  const slots = piles.map((p) => h("button.slot", { "aria-label": p.label || "Empty pile", style: { left: `${p.x * W}%`, top: Y(p.y) }, onclick: () => { if (!g.ended) act(p, -1); } }, p.label && p.label.length < 3 ? p.label : ""));
  const els = new Map(all.map((c) => [c.id, h("button.card")]));
  el.append(...slots, ...els.values()); g.el.append(el);
  const past: string[] = [];
  const save = () => { past.push(JSON.stringify([g.points, piles.map((p) => p.cards)])); if (past.length > 300) past.shift(); };
  const undo = () => { const s = past.pop(); if (!s || g.ended) return; const [pt, cs] = JSON.parse(s); piles.forEach((p, i) => (p.cards = cs[i])); g.score(pt); draw(); };
  const offs = (p: Pile) => { const o: number[] = []; let y = 0, n = p.cards.length; const room = R.height - p.y - 1, need = p.cards.reduce((a, c, i) => a + (i < n - 1 ? (c.up ? p.fan ?? 0 : (p.fan ?? 0) * 0.45) : 0), 0), k = need > room ? room / need : 1; for (const c of p.cards) { o.push(y); y += (c.up ? p.fan ?? 0 : (p.fan ?? 0) * 0.45) * k; } return o; };
  function draw() {
    // As tall as the deal needs, and it only ever grows, so the buttons below do not jump about.
    tall = Math.max(tall, Math.min(R.height, Math.max(...piles.map((p) => p.y + 1 + (offs(p).pop() ?? 0) + (p.fan ? 0.35 : 0)))));
    if (!el.style.getPropertyValue("--fit")) el.style.setProperty("--fit", String((R.cols * 10) / ((tall + (tall < R.height ? 0.5 : 0)) * 14)));
    el.style.setProperty("--ar", String((R.cols * 10) / (tall * 14)));
    piles.forEach((p) => { const o = offs(p), show = p.show ?? 99; p.cards.forEach((c, i) => { const e = els.get(c.id)!, fx = p.fanX ? Math.max(0, i - Math.max(0, p.cards.length - show)) * p.fanX : 0; e.style.left = `${(p.x + fx) * W}%`; e.style.top = Y(p.y + o[i]); e.style.zIndex = String(i + 1); e.style.transform = ""; const key = `${c.r}${c.s}${c.up}`; if (e.dataset.k !== key) { e.dataset.k = key; paintCard(e, c); } e.tabIndex = c.up && R.take(p, i) ? 0 : i === p.cards.length - 1 ? 0 : -1; e.style.visibility = i < p.cards.length - 3 && !p.fan && !p.fanX ? "hidden" : ""; }); });
  }
  const find = (id: number): [Pile, number] => { for (const p of piles) { const i = p.cards.findIndex((c) => c.id === id); if (i >= 0) return [p, i]; } throw new Error("card"); };
  function move(from: Pile, i: number, to: Pile) { save(); to.cards.push(...from.cards.splice(i)); g.sfx("move"); draw(); R.after?.(); draw(); }
  function act(p: Pile, i: number) {
    if (R.tap?.(p, i)) return draw();
    if (i < 0 || !R.take(p, i)) return;
    const cs = p.cards.slice(i), to = R.prefer(cs, p).find((q) => q !== p && R.drop(cs, p, q));
    if (to) move(p, i, to); else { const e = els.get(cs[0].id)!; e.classList.remove("nope"); void e.offsetWidth; e.classList.add("nope"); }
  }
  let drag: { p: Pile; i: number; x: number; y: number; on: boolean; id: number } | null = null, justDragged = false;
  g.on(el, "pointerdown", (e: PointerEvent) => { justDragged = false; const b = (e.target as HTMLElement).closest(".card") as HTMLElement | null; if (!b || g.ended || e.button) return; const id = [...els].find(([, v]) => v === b)![0], [p, i] = find(id); if (R.take(p, i)) drag = { p, i, x: e.clientX, y: e.clientY, on: false, id: e.pointerId }; });
  g.on(window, "pointermove", (e: PointerEvent) => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on && Math.hypot(dx, dy) < 7) return; drag.on = true; el.classList.add("dragging"); drag.p.cards.slice(drag.i).forEach((c, k) => { const s = els.get(c.id)!; s.style.transform = `translate(${dx}px,${dy}px)`; s.style.zIndex = String(500 + k); s.classList.add("held"); }); });
  for (const t of ["pointerup", "pointercancel"]) g.on(window, t, (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return; const { p, i, on } = drag; drag = null; el.classList.remove("dragging"); if (!on) return; justDragged = true;
    const cs = p.cards.slice(i), lead = els.get(cs[0].id)!.getBoundingClientRect(); cs.forEach((c) => els.get(c.id)!.classList.remove("held"));
    let best: Pile | null = null, area = 0;
    piles.forEach((q, k) => { if (q === p || t === "pointercancel") return; const top = q.cards.length ? els.get(q.cards[q.cards.length - 1].id)!.getBoundingClientRect() : slots[k].getBoundingClientRect(), a = Math.max(0, Math.min(lead.right, top.right) - Math.max(lead.left, top.left)) * Math.max(0, Math.min(lead.bottom, top.bottom + lead.height * 0.6) - Math.max(lead.top, top.top - lead.height * 0.2)); if (a > area && R.drop(cs, p, q)) { area = a; best = q; } });
    if (best) move(p, i, best); else draw();
  });
  g.on(el, "click", (e: MouseEvent) => { if (justDragged) { justDragged = false; return; } const b = (e.target as HTMLElement).closest(".card"); if (!b || g.ended) return; const id = [...els].find(([, v]) => v === b)![0]; act(...find(id)); });
  draw();
  return { el, els, draw, save, undo, move };
}
const last = <T,>(a: T[]) => a[a.length - 1];
const seq = (cs: Card[], ok: (a: Card, b: Card) => boolean) => cs.every((c, i) => c.up && (!i || ok(cs[i - 1], c)));
const alt = (a: Card, b: Card) => a.r === b.r + 1 && red(a) !== red(b);
const toHome = (cs: Card[], q: Pile) => cs.length === 1 && (q.cards.length ? last(q.cards).s === cs[0].s && last(q.cards).r === cs[0].r - 1 : cs[0].r === 1);

const klondike: GameDef = {
  modes: ["Draw 1", "Draw 3"], timed: true,
  run(g) {
    const d = deck(), n = +g.mode.slice(-1);
    const tab: Pile[] = range(7).map((i) => ({ id: "t", x: i, y: 1.2, cards: d.splice(0, i + 1), fan: 0.24, label: "K" })); tab.forEach((p) => (last(p.cards).up = true));
    const stock: Pile = { id: "s", x: 0, y: 0, cards: d, label: "↻" }, waste: Pile = { id: "w", x: 1, y: 0, cards: [], fanX: 0.24, show: 3 }, home: Pile[] = range(4).map((i) => ({ id: "h", x: 3 + i, y: 0, cards: [], label: "A" })), piles = [stock, waste, ...home, ...tab];
    const t = table(g, piles, {
      cols: 7, height: 4.3,
      take: (p, i) => (p.id === "t" ? p.cards[i].up : (p.id === "w" || p.id === "h") && i === p.cards.length - 1),
      drop: (cs, _, q) => (q.id === "h" ? toHome(cs, q) : q.id === "t" && (q.cards.length ? last(q.cards).up && alt(last(q.cards), cs[0]) : cs[0].r === 13)),
      prefer: (cs, from) => (cs.length === 1 && from.id !== "h" ? home : ([] as Pile[])).concat(tab.filter((q) => q.cards.length), tab.filter((q) => !q.cards.length && !(from.id === "t" && from.cards[0] === cs[0]))),
      tap: (p) => { if (p.id !== "s") return false; t.save(); if (stock.cards.length) for (let k = 0; k < n && stock.cards.length; k++) { const c = stock.cards.pop()!; c.up = true; waste.cards.push(c); } else { stock.cards = waste.cards.reverse(); stock.cards.forEach((c) => (c.up = false)); waste.cards = []; } g.sfx("tap"); return true; },
      after: () => { tab.forEach((p) => { const c = last(p.cards); if (c && !c.up) c.up = true; }); if (home.every((q) => q.cards.length === 13)) g.over({ won: true, title: "Solitaire finished" }); },
    });
    const finish = async () => { for (let go = true; go && !g.ended; ) { go = false; for (const p of [waste, ...tab]) { const c = last(p.cards), q = c && home.find((x) => toHome([c], x)); if (q) { t.move(p, p.cards.length - 1, q); go = true; await g.wait(70); } } } };
    g.el.append(row(btn("Undo", t.undo), btn("Send to foundations", () => void finish())));
    g.msg("Click a card to play it, or drag it. Build down in alternating colours.");
  },
};

const freecell: GameDef = {
  timed: true,
  run(g) {
    const d = deck().map((c) => ({ ...c, up: true }));
    const tab: Pile[] = range(8).map((i) => ({ id: "t", x: i, y: 1.2, cards: d.splice(0, i < 4 ? 7 : 6), fan: 0.26 })), free: Pile[] = range(4).map((i) => ({ id: "f", x: i, y: 0, cards: [] })), home: Pile[] = range(4).map((i) => ({ id: "h", x: 4 + i, y: 0, cards: [], label: "A" }));
    const cap = (to: Pile) => (1 + free.filter((f) => !f.cards.length).length) * 2 ** tab.filter((q) => !q.cards.length && q !== to).length;
    const t = table(g, [...free, ...home, ...tab], {
      cols: 8, height: 4.4,
      take: (p, i) => p.id === "f" || (p.id === "t" && seq(p.cards.slice(i), alt)),
      drop: (cs, _, q) => (q.id === "h" ? toHome(cs, q) : q.id === "f" ? cs.length === 1 && !q.cards.length : cs.length <= cap(q) && (!q.cards.length || alt(last(q.cards), cs[0]))),
      prefer: (cs, from) => (cs.length === 1 ? home : ([] as Pile[])).concat(tab.filter((q) => q.cards.length), from.cards[0] === cs[0] && from.id === "t" ? [] : tab.filter((q) => !q.cards.length), from.id === "f" ? [] : free),
      after: () => { if (home.every((q) => q.cards.length === 13)) g.over({ won: true, title: "FreeCell cleared" }); else if (!tab.concat(free).some((p) => p.cards.length && [...home, ...tab, ...free].some((q) => { const c = [last(p.cards)]; return q !== p && (q.id === "h" ? toHome(c, q) : q.id === "f" ? !q.cards.length : !q.cards.length || alt(last(q.cards), c[0])); }))) g.msg("No moves left. Undo to try another line."); },
    });
    g.el.append(row(btn("Undo", t.undo), btn("Send to foundations", () => { for (let go = true; go && !g.ended; ) { go = false; for (const p of [...free, ...tab]) { const c = last(p.cards), q = c && home.find((x) => toHome([c], x)); if (q) { t.move(p, p.cards.length - 1, q); go = true; } } } })));
    g.msg("Four free cells on the left, four foundations on the right.");
  },
};

const spider: GameDef = {
  modes: ["1 suit", "2 suits", "4 suits"], best: "high",
  run(g) {
    const k = +g.mode[0], d = deck(k === 1 ? [0] : k === 2 ? [0, 1] : [0, 1, 2, 3], 8 / k);
    const tab: Pile[] = range(10).map((i) => ({ id: "t", x: i, y: 1.15, cards: d.splice(0, i < 4 ? 6 : 5), fan: 0.27 })), stock: Pile = { id: "s", x: 9, y: 0, cards: d, label: "" }, done: Pile = { id: "d", x: 0, y: 0, cards: [], fanX: 0.02, label: "Finished runs" };
    tab.forEach((p) => (last(p.cards).up = true));
    const same = (a: Card, b: Card) => a.r === b.r + 1 && a.s === b.s;
    const after = () => { for (const p of tab) { const run = p.cards.slice(-13); if (run.length === 13 && run[0].r === 13 && seq(run, same)) { done.cards.push(...p.cards.splice(-13).reverse()); g.add(100); g.sfx("good"); } const c = last(p.cards); if (c && !c.up) c.up = true; } if (done.cards.length === 104) g.over({ won: true, title: "All eight runs built" }); };
    const t = table(g, [...tab, stock, done], {
      cols: 10, height: 5, take: (p, i) => p.id === "t" && seq(p.cards.slice(i), same), drop: (cs, _, q) => q.id === "t" && (!q.cards.length || last(q.cards).r === cs[0].r + 1),
      prefer: (cs, from) => [...tab.filter((q) => q.cards.length && last(q.cards).s === cs[0].s), ...tab.filter((q) => q.cards.length), ...tab.filter((q) => !q.cards.length && from.cards[0] !== cs[0])],
      tap: (p) => { if (p !== stock) return false; if (!stock.cards.length) return true; if (tab.some((q) => !q.cards.length)) { g.msg("Fill every empty column before dealing."); return true; } t.save(); tab.forEach((q) => { const c = stock.cards.pop(); if (c) { c.up = true; q.cards.push(c); } }); g.add(-1); g.sfx("tap"); after(); return true; },
      after: () => { g.add(-1); after(); },
    });
    g.score(500); t.draw();
    g.el.append(row(btn("Undo", t.undo)));
    g.msg("Build King to Ace in one suit. Tap the stock, top right, to deal.");
  },
};

const pyramid: GameDef = {
  best: "high",
  run(g) {
    const d = deck(), pos: [number, number][] = range(7).flatMap((r) => range(r + 1).map((c): [number, number] => [r, c]));
    const pyr: Pile[] = pos.map(([r, c]) => ({ id: `p${r}`, x: 3 - r / 2 + c, y: r * 0.42, cards: [{ ...d.pop()!, up: true }] })), stock: Pile = { id: "s", x: 0, y: 3.55, cards: d, label: "↻" }, waste: Pile = { id: "w", x: 1.1, y: 3.55, cards: [] }, out: Pile = { id: "o", x: 6, y: 3.55, cards: [] };
    let sel: Pile | null = null, passes = 2;
    const open = (p: Pile) => { const i = pyr.indexOf(p); if (i < 0) return true; const [r, c] = pos[i]; return r === 6 || ![[r + 1, c], [r + 1, c + 1]].some(([a, b]) => pyr[pos.findIndex((q) => q[0] === a && q[1] === b)].cards.length); };
    const mark = () => { t.els.forEach((e) => e.classList.remove("pick", "dim")); if (sel) t.els.get(last(sel.cards).id)!.classList.add("pick"); pyr.forEach((p) => p.cards.length && t.els.get(p.cards[0].id)!.classList.toggle("dim", !open(p))); };
    const t = table(g, [...pyr, stock, waste, out], {
      cols: 7, height: 4.6, take: () => false, drop: () => false, prefer: () => [],
      tap: (p, i) => {
        if (p === out) return true;
        if (p === stock) { t.save(); sel = null; if (stock.cards.length) { const c = stock.cards.pop()!; c.up = true; waste.cards.push(c); } else if (passes > 0) { passes--; stock.cards = waste.cards.reverse(); stock.cards.forEach((c) => (c.up = false)); waste.cards = []; g.msg(passes ? "One more pass after this one." : "This is the last pass."); } else g.msg("The stock is used up."); g.sfx("tap"); mark(); return true; }
        if (i < 0 || !open(p)) return true;
        const c = last(p.cards), send = (...ps: Pile[]) => { t.save(); ps.forEach((q) => out.cards.push(q.cards.pop()!)); g.add(ps.length * 5); g.sfx("good"); sel = null; };
        if (c.r === 13) send(p); else if (sel && sel !== p && sel.cards.length && last(sel.cards).r + c.r === 13) send(sel, p); else sel = sel === p ? null : p;
        mark(); if (pyr.every((q) => !q.cards.length)) g.over({ won: true, title: "Pyramid cleared" }); return true;
      },
    });
    g.el.append(row(btn("Undo", () => { const fresh = !waste.cards.length; t.undo(); if (fresh && waste.cards.length && !stock.cards.length) passes++; sel = null; mark(); }), btn("Finish here", () => g.over({ won: false, title: "Pyramid stands", detail: `${pyr.filter((p) => p.cards.length).length} cards left` }))));
    g.score(0); mark(); g.msg("Remove pairs that add to 13. Kings go alone. J = 11, Q = 12.");
  },
};

const tripeaks: GameDef = {
  best: "high",
  run(g) {
    const d = deck(), pos: [number, number, number[]][] = [[1.5, 0, [3, 4]], [4.5, 0, [5, 6]], [7.5, 0, [7, 8]], ...[1, 2, 4, 5, 7, 8].map((x, i): [number, number, number[]] => [x, 1, [9 + i + (i >> 1), 10 + i + (i >> 1)]]), ...range(9).map((i): [number, number, number[]] => [0.5 + i, 2, [18 + i, 19 + i]]), ...range(10).map((i): [number, number, number[]] => [i, 3, []])];
    const pk: Pile[] = pos.map(([x, r]) => ({ id: "p", x, y: r * 0.5, cards: [{ ...d.pop()!, up: r === 3 }] })), waste: Pile = { id: "w", x: 5, y: 3, cards: [{ ...d.pop()!, up: true }] }, stock: Pile = { id: "s", x: 3.6, y: 3, cards: d, label: "" };
    let run = 0;
    const open = (i: number) => pos[i][2].every((j) => !pk[j].cards.length), can = (c: Card) => { const q = Math.abs(c.r - last(waste.cards).r); return q === 1 || q === 12; };
    const check = () => { pk.forEach((p, i) => { if (p.cards[0] && !p.cards[0].up && open(i)) p.cards[0].up = true; }); if (pk.every((p) => !p.cards.length)) g.over({ won: true, title: "Three peaks cleared", detail: `${stock.cards.length} cards left in the stock` }); else if (!stock.cards.length && !pk.some((p, i) => p.cards.length && open(i) && can(p.cards[0]))) g.over({ won: false, title: "No plays left", detail: `${pk.filter((p) => p.cards.length).length} cards on the peaks` }); };
    const t = table(g, [...pk, stock, waste], { cols: 10, height: 4.1, take: () => false, drop: () => false, prefer: () => [], tap: (p, i) => {
      if (p === stock) { if (!stock.cards.length) return true; t.save(); run = 0; const c = stock.cards.pop()!; c.up = true; waste.cards.push(c); g.sfx("tap"); check(); return true; }
      const k = pk.indexOf(p); if (k < 0 || i < 0 || !open(k)) return true;
      if (!can(p.cards[0])) { g.sfx("bad"); return true; }
      t.save(); waste.cards.push(p.cards.pop()!); run++; g.add(run * 10); g.sfx("good"); g.msg(run > 1 ? `Run of ${run}` : "Keep the run going for more points."); check(); return true;
    } });
    g.el.append(row(btn("Undo", () => { run = 0; t.undo(); })));
    g.score(0); g.msg("Play any open card one higher or lower than the waste card.");
  },
};

const face = (c: Card, cls = "", click?: () => void) => { const e = h(click ? "button.card.flat" : "div.card.flat", { class: cls, onclick: click }); paintCard(e, c); if (!click) e.setAttribute("role", "img"); return e; };

const blackjack: GameDef = {
  best: "high", unit: "wins in a row",
  run(g) {
    let d: Card[] = [], me: Card[] = [], ai: Card[] = [], live = false, w = 0, l = 0, p = 0;
    const val = (cs: Card[]) => { let s = cs.reduce((a, c) => a + Math.min(c.r, 10), 0); if (s < 12 && cs.some((c) => c.r === 1)) s += 10; return s; };
    const a = h("div.hand"), b = h("div.hand"), at = h("p.gx-lbl"), bt = h("p.gx-lbl"), rec = h("p.gx-lbl");
    const hit = btn("Hit", () => void draw1()), stand = btn("Stand", () => void finish()), deal = btn("Deal next hand", start, "main");
    g.el.append(h("div.gx-felt.gx-hands", {}, at, a, bt, b, rec), row(hit, stand, deal));
    const take = (up = true) => { if (d.length < 12) d = deck(undefined, 2); return { ...d.pop()!, up }; };
    function draw() { a.replaceChildren(...ai.map((c) => face(c))); b.replaceChildren(...me.map((c) => face(c))); at.textContent = `Dealer: ${ai.every((c) => c.up) ? val(ai) : `${val(ai.filter((c) => c.up))} showing`}`; bt.textContent = `You: ${val(me)}`; rec.textContent = `Won ${w}, lost ${l}, drawn ${p}`; hit.toggleAttribute("disabled", !live); stand.toggleAttribute("disabled", !live); deal.toggleAttribute("disabled", live); }
    function start() { me = [take(), take()]; ai = [take(), take(false)]; live = true; g.sfx("move"); g.msg("Get closer to 21 than the dealer without going over."); draw(); if (val(me) === 21) void finish(); }
    async function draw1() { if (!live) return; me.push(take()); g.sfx("move"); draw(); if (val(me) > 21) end(-1, "You went over 21."); else if (val(me) === 21) await finish(); }
    async function finish() { if (!live) return; live = false; ai[1].up = true; draw(); deal.setAttribute("disabled", ""); while (val(ai) < 17) { await g.wait(500); if (g.dead) return; ai.push(take()); g.sfx("move"); draw(); deal.setAttribute("disabled", ""); } const x = val(me), y = val(ai); y > 21 ? end(1, "Dealer goes over. You win.") : x > y ? end(1, `${x} beats ${y}. You win.`) : x < y ? end(-1, `Dealer's ${y} beats ${x}.`) : end(0, `Both on ${x}. A draw.`); }
    function end(r: number, m: string) { live = false; ai.forEach((c) => (c.up = true)); if (r > 0) { w++; g.add(1); g.sfx("good"); draw(); } else if (r < 0) { l++; g.sfx("bad"); draw(); const s = g.points; g.over({ won: false, title: m, detail: `Winning streak: ${s}` }); } else { p++; draw(); } g.msg(m); }
    g.onKey((k) => { if (k === "h") hit.click(); if (k === "s") stand.click(); if (k === "space") deal.click(); });
    g.score(0); start();
  },
};

const eights: GameDef = {
  modes: ["2 players", "4 players"],
  run(g) {
    const n = +g.mode[0], d = deck(), hands = range(n).map(() => d.splice(0, n === 2 ? 7 : 5)); let pile = [d.splice(d.findIndex((c) => c.r !== 8), 1)[0]], suit = pile[0].s, turn = 0, busy = false, choose: Card | null = null, passes = 0;
    pile[0].up = true; hands[0].forEach((c) => (c.up = true));
    const opp = h("div.opps"), mid = h("div.mid"), me = h("div.hand.mine"), ask = h("div.gx-row"); g.el.append(h("div.gx-felt.gx-eights", {}, opp, mid, me), ask);
    const ok = (c: Card) => c.r === 8 || c.s === suit || c.r === last(pile).r;
    function draw() {
      opp.replaceChildren(...range(n - 1).map((i) => h("div", { class: `opp${turn === i + 1 ? " now" : ""}` }, h("div.fanback", {}, ...hands[i + 1].slice(0, 9).map(() => h("i"))), h("span", {}, `Player ${i + 2}: ${hands[i + 1].length}`))));
      refill(mid, [h("button.card.flat", { "aria-label": `Draw a card, ${d.length} left`, onclick: drawOne }), face(last(pile)), h("span.suit", { class: suit % 2 ? "red" : "" }, `${SUIT[suit]}\uFE0E`)]);
      refill(me, hands[0].sort((a, b) => a.s - b.s || a.r - b.r).map((c) => face(c, turn === 0 && !busy && ok(c) ? "" : "dim", () => mine(c))));
      ask.replaceChildren(...(choose ? [h("span.gx-lbl", {}, "Pick a suit:"), ...range(4).map((s) => btn(`${SUIT[s]}\uFE0E ${SN[s]}`, () => { const c = choose!; choose = null; lay(0, c, s); }))] : []));
    }
    const restock = () => { if (!d.length && pile.length > 1) { const t = pile.pop()!; d.push(...shuffle(pile.map((c) => ({ ...c, up: false })))); pile = [t]; } };
    function lay(p: number, c: Card, s = c.s) { hands[p].splice(hands[p].indexOf(c), 1); c.up = true; pile.push(c); suit = s; passes = 0; g.sfx("move"); if (!hands[p].length) { draw(); return g.over({ won: !p, title: p ? `Player ${p + 1} is out of cards` : "You are out of cards first" }); } next(); }
    function mine(c: Card) { if (turn || busy || g.ended || choose) return; if (!ok(c)) { g.sfx("bad"); return g.msg(`Play ${SN[suit]}, another ${RN[last(pile).r]} or an 8.`); } if (c.r === 8 && hands[0].length > 1) { choose = c; return draw(); } lay(0, c); }
    function drawOne() { if (turn || busy || g.ended || choose) return; restock(); const c = d.pop(); if (c) { c.up = true; hands[0].push(c); g.sfx("tap"); passes = 0; if (ok(c)) { g.msg("You can play that card."); return draw(); } } else passes++; next(); }
    function next() { if (passes >= n) return g.over({ won: hands[0].length === Math.min(...hands.map((x) => x.length)), title: "Nobody can play", detail: "Fewest cards wins." }); turn = (turn + 1) % n; draw(); if (!turn) return g.msg("Your turn. Match suit or rank, or draw."); busy = true; g.msg(`Player ${turn + 1} is thinking`); g.after(700, () => { busy = false; if (g.ended) return; const h0 = hands[turn], play = h0.filter(ok).sort((a, b) => +(a.r === 8) - +(b.r === 8)); if (play.length) { const c = play[0], cnt = range(4).map((s) => h0.filter((x) => x !== c && x.s === s).length); return lay(turn, c, c.r === 8 ? cnt.indexOf(Math.max(...cnt)) : c.s); } restock(); const c = d.pop(); if (c) { h0.push(c); passes = 0; } else passes++; next(); }); }
    draw(); g.msg("Match suit or rank. Eights are wild.");
  },
};

const higher: GameDef = {
  best: "high", unit: "in a row",
  run(g) {
    let d = deck(), cur = { ...d.pop()!, up: true };
    const seen: Card[] = [], trail = h("div.trail"), big = h("div.bigcard"), odds = h("p.gx-lbl");
    const val = (c: Card) => (c.r === 1 ? 14 : c.r);
    function draw() { big.replaceChildren(face(cur)); trail.replaceChildren(...seen.slice(-8).map((c) => face(c))); const hi = d.filter((c) => val(c) > val(cur)).length, lo = d.filter((c) => val(c) < val(cur)).length; odds.textContent = `${d.length} cards left: ${hi} higher, ${lo} lower`; }
    function go(up: boolean) { if (g.ended) return; const n = { ...d.pop()!, up: true }, q = val(n) - val(cur); seen.push(cur); cur = n; if (!d.length) d = deck(); if (q === 0) { g.sfx("tap"); g.msg("Same rank. That one is free."); } else if (q > 0 === up) { g.add(1); g.sfx("good"); g.msg("Correct."); } else { draw(); return g.over({ won: false, title: `${RN[n.r]} was ${q > 0 ? "higher" : "lower"}`, detail: `${g.points} in a row` }); } draw(); }
    g.el.append(h("div.gx-felt.gx-higher", {}, trail, big, odds), row(btn("Higher", () => go(true), "main"), btn("Lower", () => go(false), "main")));
    g.onKey((k) => { if (k === "up") go(true); if (k === "down") go(false); });
    g.score(0); draw(); g.msg("Will the next card be higher or lower? Aces are high.");
  },
};

// Tile faces drawn from plain text so no image files are needed.
const FACES: [string, string][] = [...range(9).map((i): [string, string] => [`${i + 1}`, "dot"]), ...range(9).map((i): [string, string] => [`${i + 1}`, "bam"]), ...range(9).map((i): [string, string] => ["一二三四五六七八九"[i], "chr"]), ["東", "wind"], ["南", "wind"], ["西", "wind"], ["北", "wind"], ["中", "drg r"], ["發", "drg g"], ["白", "drg b"]];
const mahjong: GameDef = {
  modes: ["Small", "Turtle"], timed: true,
  run(g) {
    const small = g.mode === "Small", at: [number, number, number][] = [];
    const block = (z: number, x0: number, y0: number, w: number, hh: number) => { for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) at.push([x0 + x * 2, y0 + y * 2, z]); };
    if (small) { block(0, 0, 0, 8, 6); block(1, 2, 2, 6, 4); block(2, 6, 4, 2, 2); } else { [12, 8, 10, 12, 12, 10, 8, 12].forEach((w, y) => { for (let x = 0; x < w; x++) at.push([(12 - w) + x * 2 + 2, y * 2, 0]); }); at.push([0, 7, 0], [26, 7, 0], [28, 7, 0]); block(1, 8, 2, 6, 6); block(2, 10, 4, 4, 4); block(3, 12, 6, 2, 2); at.push([13, 7, 4]); }
    const N = at.length, gone = Array(N).fill(false), kind: number[] = Array(N).fill(-1);
    const over = (a: number, b: number) => at[b][2] === at[a][2] + 1 && Math.abs(at[a][0] - at[b][0]) < 2 && Math.abs(at[a][1] - at[b][1]) < 2, side = (a: number, b: number, s: number) => at[a][2] === at[b][2] && at[b][0] - at[a][0] === 2 * s && Math.abs(at[a][1] - at[b][1]) < 2;
    const isFree = (i: number, out: boolean[]) => { let l = false, r = false; for (let j = 0; j < N; j++) if (!out[j] && j !== i) { if (over(i, j)) return false; l ||= side(i, j, -1); r ||= side(i, j, 1); } return !(l && r); };
    // Deal by taking free pairs off a full board, so every deal can be solved.
    function deal(ids: number[], pool: number[]) { for (let tries = 0; tries < 300; tries++) { const out = Array(N).fill(true); ids.forEach((i) => (out[i] = false)); const ks = shuffle([...pool]); let left = ids.length, ok = true; while (left) { const f = shuffle(ids.filter((i) => !out[i] && isFree(i, out))); if (f.length < 2) { ok = false; break; } const k = ks.pop()!; for (const i of f.slice(0, 2)) { kind[i] = k; } f.slice(0, 2).forEach((i) => (out[i] = true)); left -= 2; } if (ok) return true; } return false; }
    deal(range(N), range(N / 2).map((i) => (i >> 1) % FACES.length));
    const W = Math.max(...at.map((a) => a[0])) + 2, H = Math.max(...at.map((a) => a[1])) + 2, el = h("div.gx-mj", { style: { "--w": W, "--h": H } }), past: [number, number][] = []; let sel = -1;
    const ts = at.map(([x, y, z], i) => h("button.mt", { style: { left: `calc(var(--u) * ${x} - ${z * 4}px)`, top: `calc(var(--u) * ${y * 1.32} - ${z * 5}px)`, zIndex: z * 1000 + y * 20 + x }, onclick: () => tap(i) }));
    el.append(...ts); g.el.append(el);
    const pairs = () => { const f = range(N).filter((i) => !gone[i] && isFree(i, gone)); for (const a of f) for (const b of f) if (a < b && kind[a] === kind[b]) return [a, b]; return null; };
    function draw() { ts.forEach((t, i) => { const [f, c] = FACES[kind[i]], fr = !gone[i] && isFree(i, gone); t.className = `mt ${c}${gone[i] ? " gone" : ""}${i === sel ? " sel" : ""}${fr ? "" : " lock"}`; t.tabIndex = fr ? 0 : -1; if (t.dataset.k !== String(kind[i])) { t.dataset.k = String(kind[i]); t.replaceChildren(h("b", {}, f), ...(c === "dot" || c === "bam" || c === "chr" ? [h("i", {}, c === "dot" ? "●" : c === "bam" ? "❙❙" : "萬")] : [])); } t.setAttribute("aria-label", `${c.split(" ")[0]} ${f}`); }); }
    function tap(i: number) { if (gone[i] || g.ended) return; if (!isFree(i, gone)) { g.sfx("bad"); return g.msg("That tile is blocked. Its left or right side must be open."); } if (sel >= 0 && sel !== i && kind[sel] === kind[i]) { gone[sel] = gone[i] = true; past.push([sel, i]); sel = -1; g.sfx("good"); } else { sel = sel === i ? -1 : i; g.sfx("tap"); } draw(); const left = gone.filter((x) => !x).length; if (!left) return g.over({ won: true, title: "Every tile matched" }); g.msg(pairs() ? `${left} tiles left` : "No open pairs. Shuffle or undo."); }
    g.el.append(row(btn("Hint", () => { const p = pairs(); if (p) { sel = p[0]; draw(); ts[p[1]].classList.add("sel"); } }), btn("Shuffle", () => { const ids = range(N).filter((i) => !gone[i]); const old = [...kind]; if (!deal(ids, ids.map((i) => old[i]).sort((a, b) => a - b).filter((_, i) => i % 2))) { old.forEach((k, i) => (kind[i] = k)); return g.msg("These tiles are stacked too tightly. Undo a few pairs first."); } sel = -1; draw(); }), btn("Undo", () => { const p = past.pop(); if (p) { p.forEach((i) => (gone[i] = false)); draw(); } })));
    draw(); g.msg(`${N} tiles. Match two alike that are free on the left or right.`);
  },
};

export const games: Record<string, GameDef> = { "klondike-solitaire": klondike, freecell, "spider-solitaire": spider, "pyramid-solitaire": pyramid, "tripeaks-solitaire": tripeaks, blackjack, "crazy-eights": eights, "higher-or-lower": higher, "mahjong-solitaire": mahjong };

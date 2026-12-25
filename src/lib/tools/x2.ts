// Pure logic for the x2 tools. Checked by scripts/check-tools-x2.mjs.

// ---- Word lists ----
// Ethnic, homophobic and ableist slurs, hidden from every word tool. Exact words only, so "crackerjack" or "homonym" stay.
const SLURS = new RegExp("^(?:" + [
  "nigg(?:a|er|ah)(?:s|z)?", "niggard(?:s|ed|ing|ly|liness|linesses)?", "abos?", "blackamoors?", "bohunks?", "chinks?", "chinky", "coons?", "coolies?", "cooly", "cunts?", "cunty", "dagoe?s?",
  "dark(?:ey|ie|y)s?", "darkies", "bull(?:dyke|dike)s?", "dyk(?:e|es|ey)", "dikey", "fag(?:s|gy|gots?|goty|gotry|gotries|gotings?|goted)?", "gooks?", "greasers?", "gyp(?:s|ped|per|pers|ping)?", "hebes?", "heebs?",
  "homos?", "honk(?:ey|ie|y)s?", "jew(?:ed|ing)", "jigaboos?", "kaff?irs?", "kikes?", "lez(?:zes|zie|zies|zy)?", "lesbos?", "mongoloids?", "mulattoe?s?", "nance", "negr(?:oid|oids|oes|o|ophobes?|ophobias?)", "nancies", "octoroons?", "quadroons?",
  "ofays?", "papists?", "papist(?:ic|ry|ries)", "pick?aninn(?:y|ies)", "poof(?:s|y|ters?|tahs?)?", "redskins?", "retards?", "retardates?", "sambos?", "sheen(?:ie|ies|y|ier|iest)", "shick?sas?", "shiksas?", "shikses?", "spaz(?:zes|zed)?", "spics?", "spicks?",
  "squaws?", "trann(?:y|ies)", "wetbacks?", "whiteys?", "wogs?", "wops?", "yids?", "jap(?:s)?", "pakis?", "ragheads?", "injuns?", "redskinned", "shemales?", "towelheads?",
].join("|") + ")$", "i");
export const cleanWord = (w: string) => !w.split(/[\s-]+/).some((x) => SLURS.test(x));

export type Unscrambled = { word: string; blanks: number[] };
/** Words that can be made from the letters; "?" is a blank for any letter. blanks holds the positions a blank fills. */
export function unscramble(words: string[], letters: string, f: { starts?: string; ends?: string; has?: string } = {}): Unscrambled[] {
  const rack = letters.toLowerCase().replace(/[^a-z?]/g, ""), wild = rack.split("?").length - 1, have = new Array<number>(26).fill(0);
  for (const c of rack) if (c !== "?") have[c.charCodeAt(0) - 97]++;
  const norm = (s = "") => s.toLowerCase().replace(/[^a-z]/g, ""), starts = norm(f.starts), ends = norm(f.ends), has = norm(f.has);
  const out: Unscrambled[] = [];
  for (const word of words) {
    if (word.length > rack.length || word.length < 2) continue;
    if (!word.startsWith(starts) || !word.endsWith(ends) || !word.includes(has)) continue;
    const left = have.slice(), blanks: number[] = [];
    for (let i = 0; i < word.length && blanks.length <= wild; i++) if (--left[word.charCodeAt(i) - 97] < 0) blanks.push(i);
    if (blanks.length <= wild) out.push({ word, blanks });
  }
  return out;
}

/** Crossword input to a Datamuse pattern: letters stay, any gap mark becomes "?". */
export const crossPattern = (s: string) => s.toLowerCase().replace(/[_.\-*\s]/g, "?").replace(/[^a-z?]/g, "").slice(0, 25);

// ---- Syllables and readability ----
// Common words the rules get wrong, checked against the CMU Pronouncing Dictionary.
const SYL = new Map<string, number>();
const EXCEPTIONS = "1:isle aisle aisles priest belle drawer pier isles drawers grille;2:wednesday business people someone maybe diet naked diamond louis evening marriage genre premier catholic gateway opera giant cafe awesome elsewhere shareware chile fluid poems ion lion bracelet diamonds brilliant thereof soldier peoples rely poem genres chaos theorem argue hereby premiere lions duo livestock bracelets genius jesse giants wicked poet monte frontier widespread acne creatures flyer dryer surgeon cement creature choir surgeons spokesman traders joey argues carriage fuels poets maya diets colonel reuse diaper scoreboard sovereign playa rugged flyers conscience goa spacecraft fluids noel herpes sophomore wavelength ruins milestone averaged glacier farewell evenings ions ruin cashier dryers milestones cafes jukebox headaches pigeon dungeon kayak tele tyres billiards gateways shoreline barefoot catholics limestone luncheon timers aspirin skateboard dolce scion driveway leopard duel cyan scorecard acme thereon lakeside ante horseback persuade waveform clement dungeons ruined comeback naive;3:anyone everyone employees businesses museum recipes nuclear behavior anime equity adobe influence ratio recipe suppliers poetry linear settlement valuable apache familiar parliament sierra behaviour genuine convenient basically convenience moreover museums suicide payable carriers alien solely tuition oasis soviet reunion decorative barriers shareholders patio infrared conferencing civilian stakeholders somerset influenced beverages ambient watershed ratios beautifully homeowners behaviors imagery wastewater aliens shareholder forensic settlements mosaic fiesta averages whoever reinforced homeowner nucleus marriages visually civilians twentieth uniquely principe rosemary proactive issuer sesame sovereignty cereal sapiens ariel karate kayaking stakeholder heroin peculiar albeit sentiment magnolia increment reinforce averaging lineage copiers finale nausea intriguing hercules embryo messiah horsepower makeover posterior poetic pneumonia ammonia skateboarding concierge effluent vertically cavalier heroic takeover chaotic principally johannes fiery;4:associates associate specifically diabetes appreciate coalition petroleum nevertheless coordinate veterinary behavioral karaoke dietary coordinates influences polyester marijuana aluminium complementary reimbursement negotiate whatsoever sanctuary initiate coefficient amplifiers intuitive valencia coefficients nonlinear influenza enthusiast influential enthusiasts conveniently riviera realization incremental spontaneous continuum facsimile dynamically ethereal genetically constituents invaluable inconvenience entitlement dementia emotionally unreasonable constituent algebraic diarrhea reinforcement influencing oceanic genuinely arguably unfamiliar coincidence apprenticeship;5:association associated multimedia automatically miscellaneous coordinator memorabilia associations cooperative coordination genealogy physiology negotiations appreciated initiated sociology obituaries appreciation parliamentary negotiation coordinated judiciary alphabetically enthusiasm coordinating visualization negotiating economically negotiated initiation proliferation depreciation simultaneous radioactive enthusiastic etiology coordinators constituency obituary pronunciation identifiers systematically myocardial differentiate speciality homogeneous;6:simultaneously mediterranean beneficiaries differentiation beneficiary physiological nanotechnology gastrointestinal macroeconomic genealogical;7:confidentiality";
for (const g of EXCEPTIONS.split(";")) { const [n, w] = g.split(":"); w?.split(" ").forEach((x) => SYL.set(x, +n)); }

const count = (s: string, re: RegExp) => (s.match(re) || []).length;
export function syllables(raw: string): number {
  const w = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'").replace(/[^a-z'-]/g, "");
  if (w.includes("-")) return w.split("-").filter(Boolean).reduce((a, x) => a + syllables(x), 0);
  const base = w.replace(/'s$/, "").replace(/'/g, "");
  if (!base) return 0;
  const known = SYL.get(base);
  if (known) return known;
  if (/^[^aeiouy]+$/.test(base)) return 1;
  let s = base, n = 0;
  // Silent e inside compounds and before suffixes, then silent endings, then vowel groups, then vowels that split.
  s = s.replace(/^every/, "evry").replace(/(some|house|base|ware|note|life|side(?!n|r)|home|where|there|fore(?!st)|time|trade|frame|guide|pipe|whole|state|fire|like|care|safe|nine)(?=[bcdfghklmnprstw][a-z])/g, (x) => x.slice(0, -1));
  if (!/[peil]lement|tiful/.test(s)) s = s.replace(/([^aeiou])e(ly$|less|ness|ment|ful)/, "$1$2");
  if (/[^aeiouy]les?$|[bcdgkt]res?$/.test(s)) n = 1;
  if (!/(?:[td]|[^aeiouyl]l|[bcdgkt]r)ed$/.test(s) && /[aeiouy].*ed$/.test(s) && !/eed$/.test(s)) s = s.replace(/ed$/, "");
  if (/[gq]ues?$/.test(s)) s = s.replace(/ues?$/, "");
  else if (/es$/.test(s) && !/(?:[sxz]|[cs]h|[cg])es$/.test(s)) s = s.replace(/es$/, "s");
  else if (/[^aeiouy]e$/.test(s) && /[aeiouy].*e$/.test(s)) s = s.replace(/e$/, "");
  n += count(s, /[aeiouy]+/g);
  n += count(s, /[^cgst]ia|[^cgstxlnh]io(?!us)|[ln]io(?![nr]|us)|[^cgtx]ious|eo(?!u)|[^gq]ua(?!r)|[^aeiou]ier$|iest$|[aeiou]ing|iu|ying|uou|[ao]ity|eity|uity|sms?$|thms?$|creat|react|theat|reali|area|ideas?$|(?:[dlnpr]|sc)ien[tc]|quiet|[crpx]iet|[aeo]yo|[aou]ye[reu]|oya/g);
  return Math.max(1, n);
}

export const wordsOf = (t: string) => t.match(/[\p{L}\p{N}]+(?:[’'.-][\p{L}\p{N}]+)*/gu) || [];
const ABBR = /(?:^|[\s("“])(?:mr|mrs|ms|dr|prof|sr|jr|st|vs|etc|e\.g|i\.e|no|vol|fig|inc|ltd|dept|approx|[a-z])\.$/i;
/** Splits at . ! ? followed by a space and a capital or digit, and at blank lines. */
export function sentencesOf(t: string): string[] {
  const out: string[] = [];
  for (const para of t.split(/\n\s*\n/)) {
    let start = 0;
    for (const m of para.matchAll(/[.!?…]+["'”’)\]]*\s+(?=["'“‘([]?[\p{Lu}\p{N}])/gu)) {
      const end = m.index! + m[0].length;
      if (ABBR.test(para.slice(start, end).trimEnd()) && !/\betc\.\s*$/i.test(para.slice(start, end))) continue;
      out.push(para.slice(start, end)); start = end;
    }
    out.push(para.slice(start));
  }
  return out.filter((s) => wordsOf(s).length);
}

export function readability(t: string) {
  const sents = sentencesOf(t), words = wordsOf(t);
  if (!words.length) return null;
  const syl = words.map((w) => syllables(w) || 1), S = sents.length, W = words.length, Y = syl.reduce((a, b) => a + b, 0);
  const poly = syl.filter((n) => n >= 3).length;
  // Gunning Fog skips capitalised names and words that reach three syllables only through -es, -ed or -ing.
  const complex = words.filter((w, i) => syl[i] >= 3 && !/^\p{Lu}/u.test(w) && !w.includes("-") && !(syl[i] === 3 && /(?:es|ed|ing)$/i.test(w))).length;
  const ease = 206.835 - 1.015 * (W / S) - 84.6 * (Y / W);
  return {
    sentences: sents, words: W, syllables: Y, poly, complex, ease,
    grade: 0.39 * (W / S) + 11.8 * (Y / W) - 15.59,
    fog: 0.4 * (W / S + (100 * complex) / W),
    smog: 1.043 * Math.sqrt((poly * 30) / S) + 3.1291,
  };
}
export const easeBand = (e: number): [string, string] =>
  e >= 90 ? ["Very easy", "5th grade"] : e >= 80 ? ["Easy", "6th grade"] : e >= 70 ? ["Fairly easy", "7th grade"] : e >= 60 ? ["Plain English", "8th to 9th grade"]
    : e >= 50 ? ["Fairly difficult", "10th to 12th grade"] : e >= 30 ? ["Difficult", "College"] : e >= 10 ? ["Very difficult", "College graduate"] : ["Extremely difficult", "Professional"];

// ---- Citations ----
export type Author = { first: string; last: string }; // an organization has only `last`
export type Cite = {
  kind: "website" | "book" | "journal"; authors: Author[]; title: string; site: string; url: string; y: string; m: number; d: string; accessed: string;
  publisher: string; edition: string; journal: string; volume: string; issue: string; pages: string; doi: string;
};
export type Style = "apa" | "mla" | "chicago";
export type Seg = { t: string; i?: boolean };
const MONTHS = "January February March April May June July August September October November December".split(" ");
const MLA_M = "Jan. Feb. Mar. Apr. May June July Aug. Sept. Oct. Nov. Dec.".split(" ");

export const cleanDoi = (s: string) => (s.trim().match(/10\.\d{4,9}\/\S+/) || [""])[0].replace(/[.,;]+$/, "");
export function validIsbn(raw: string) {
  const s = raw.replace(/[\s-]/g, "").toUpperCase();
  if (/^\d{13}$/.test(s)) return [...s].reduce((a, c, i) => a + +c * (i % 2 ? 3 : 1), 0) % 10 === 0;
  return /^\d{9}[\dX]$/.test(s) && [...s].reduce((a, c, i) => a + (c === "X" ? 10 : +c) * (10 - i), 0) % 11 === 0;
}
/** "Ludwig van Beethoven" to first and last name, keeping particles with the last name. */
export function splitName(full: string): Author {
  const s = full.trim().replace(/\s+/g, " ");
  if (s.includes(",")) { const [last, ...r] = s.split(","); return { last: last.trim(), first: r.join(",").trim() }; }
  const m = s.match(/^(.*?)\s((?:(?:van|von|de|der|den|del|della|di|da|la|le|bin|ibn|al|ter|ten)\s)*\S+)$/);
  return m ? { first: m[1], last: m[2] } : { first: "", last: s };
}
const SMALL = /^(?:a|an|the|and|but|or|nor|for|as|at|by|from|in|into|of|off|on|onto|out|over|per|to|up|via|with|between|through|under|about|against|among|during|without|within)$/i;
const isAcronym = (w: string) => /\p{Lu}.*\p{Lu}|\p{Ll}\p{Lu}|\d.*\p{Lu}/u.test(w) || /^I(?:['’]\w+)?$/.test(w);
const up1 = (w: string) => w.replace(/\p{L}/u, (c) => c.toUpperCase());
/** APA: capital only at the start and after a colon. Words with inner capitals (NASA, iPhone) are kept. */
export const sentenceCase = (t: string) => t.split(/(\s+)/).map((w, i, a) =>
  !w.trim() ? w : i === 0 || /[:?!]$/.test(a[i - 2] || "") ? (isAcronym(w) ? w : up1(w.toLowerCase())) : isAcronym(w) ? w : w.toLowerCase()).join("");
export function titleCase(t: string) {
  const a = t.split(/(\s+)/), last = a.length - 1;
  return a.map((w, i) => !w.trim() ? w : i !== 0 && i !== last && !/[:?!]$/.test(a[i - 2] || "") && SMALL.test(w) ? w.toLowerCase()
    : isAcronym(w) ? w : w.split("-").map((p, k) => (k && SMALL.test(p) ? p : up1(p))).join("-")).join("");
}
export const styledTitle = (t: string, s: Style) => (s === "apa" ? sentenceCase(t) : titleCase(t));

const initials = (f: string) => f.trim().split(/\s+/).filter(Boolean).map((x) => x.split("-").filter(Boolean).map((p) => (/^(?:\p{Lu}\.)+$/u.test(p) ? p.replace(/\.(?=\p{Lu})/gu, ". ") : p[0].toUpperCase() + ".")).join("-")).join(" ");
const inverted = (a: Author) => (a.first ? `${a.last}, ${a.first}` : a.last);
const natural = (a: Author) => [a.first, a.last].filter(Boolean).join(" ");
const dot = (s: string) => (/[.?!]$/.test(s) ? s : s + ".");
const ord = (e: string) => { const n = parseInt(e, 10); return /^\d+$/.test(e.trim()) ? `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"} ed.` : /\bed(?:\.|ition)?$/i.test(e.trim()) ? e.trim().replace(/\bed(?:\.|ition)?$/i, "ed.") : `${e.trim()} ed.`; };
const dash = (p: string) => p.trim().replace(/\s*[-–—]+\s*/g, "–");
/** MLA page ranges: keep at least two digits of the second number (854-858 becomes 854-58). */
export const mlaPages = (p: string) => dash(p).replace(/^(\d{3,})–(\d{3,})$/, (_, a: string, b: string) => {
  if (a.length !== b.length) return `${a}–${b}`;
  let i = 0; while (i < b.length - 2 && a[i] === b[i]) i++;
  return `${a}–${b.slice(i)}`;
});
const urlOf = (c: Cite) => (cleanDoi(c.doi) ? `https://doi.org/${cleanDoi(c.doi)}` : c.url.trim());

/** `title` is already in the case the style wants. */
export function cite(c: Cite, style: Style, title: string): { full: Seg[]; short: Seg[]; shortLabel: string } {
  const A = c.authors.map((a) => ({ first: a.first.trim(), last: a.last.trim() })).filter((a) => a.last), n = A.length;
  const out: Seg[] = [], add = (t: string, i = false) => { if (t) out.push(i ? { t, i } : { t }); };
  const y = c.y.trim(), day = c.d.trim(), mon = c.m >= 1 && c.m <= 12 ? c.m : 0, link = urlOf(c), T = title.trim() || "Untitled", web = c.kind === "website", book = c.kind === "book";
  const edition = c.edition.trim() && c.edition.trim() !== "1" ? ord(c.edition) : "";

  if (style === "apa") {
    const nm = A.map((a) => (a.first ? `${a.last}, ${initials(a.first)}` : a.last));
    const who = n > 20 ? `${nm.slice(0, 19).join(", ")}, . . . ${nm[n - 1]}` : n > 1 ? `${nm.slice(0, -1).join(", ")}, & ${nm[n - 1]}` : nm[0] || "";
    const date = `(${y ? y + (web && mon ? `, ${MONTHS[mon - 1]}${day ? ` ${day}` : ""}` : "") : "n.d."}).`;
    const head = () => {
      add(book || web ? T : dot(T), book || web);
      if (book) add(edition ? ` (${edition}).` : /[.?!]$/.test(T) ? "" : ".");
      else if (web && !/[.?!]$/.test(T)) add(".");
    };
    if (who) { add(`${dot(who)} ${date} `); head(); } else { head(); add(` ${date}`); }
    const own = n === 1 && !A[0].first ? A[0].last.toLowerCase() : "";
    if (web && c.site.trim() && c.site.trim().toLowerCase() !== own) add(` ${dot(c.site.trim())}`);
    if (book && c.publisher.trim() && c.publisher.trim().toLowerCase() !== own) add(` ${dot(c.publisher.trim())}`);
    if (c.kind === "journal") {
      if (c.journal.trim()) { add(" "); add(c.journal.trim() + (c.volume.trim() ? `, ${c.volume.trim()}` : ""), true); }
      if (c.issue.trim()) add(`(${c.issue.trim()})`);
      const p = dash(c.pages);
      if (p) add(`, ${/^[a-z]+\d/i.test(p) ? "Article " : ""}${p}`);
      add(".");
    }
    if (link) add(` ${link}`);
    const s = n === 0 ? null : n === 1 ? A[0].last : n === 2 ? `${A[0].last} & ${A[1].last}` : `${A[0].last} et al.`;
    return { full: out, short: s ? [{ t: `(${s}, ${y || "n.d."})` }] : [{ t: book || web ? "(" : "(“" }, { t: T, i: book || web }, { t: `${book || web ? "," : ",”"} ${y || "n.d."})` }], shortLabel: "In-text citation" };
  }

  const quoted = (end: string) => `“${T}${/[?!]$/.test(T) ? "" : end}”`;
  if (style === "mla") {
    const own = n === 1 && !A[0].first ? A[0].last.toLowerCase() : "", same = !!own && [c.site, c.publisher].some((x) => x.trim().toLowerCase() === own);
    if (n && !same) add(dot(n === 1 ? inverted(A[0]) : n === 2 ? `${inverted(A[0])}, and ${natural(A[1])}` : `${inverted(A[0])}, et al.`) + " ");
    const date = [web && mon && day ? day : "", web && mon ? MLA_M[mon - 1] : "", y].filter(Boolean).join(" ");
    if (book) {
      add(T, true); add(/[.?!]$/.test(T) ? "" : ".");
      const r = [edition, c.publisher.trim(), y, link.replace(/^https?:\/\/(?!doi\.org)/, "")].filter(Boolean).join(", ");
      if (r) add(` ${dot(r)}`);
    } else {
      add(quoted("."));
      const box = web ? c.site.trim() : c.journal.trim(), p = mlaPages(c.pages);
      const r = [!web && c.volume.trim() && `vol. ${c.volume.trim()}`, !web && c.issue.trim() && `no. ${c.issue.trim()}`, date, !web && p && (/^[a-z]+\d/i.test(p) ? `article ${p}` : `${/[–,]/.test(p) ? "pp." : "p."} ${p}`), link.replace(/^https?:\/\/(?!doi\.org)/, "")].filter(Boolean).join(", ");
      if (box) { add(" "); add(box, true); }
      if (r) add(`${box ? ", " : " "}${dot(r)}`); else if (box) add(".");
      const [ay, am, ad] = c.accessed.split("-").map(Number);
      if (web && ay && am && ad) add(` Accessed ${ad} ${MLA_M[am - 1]} ${ay}.`);
    }
    const s = n === 0 || same ? null : n === 1 ? A[0].last : n === 2 ? `${A[0].last} and ${A[1].last}` : `${A[0].last} et al.`;
    return { full: out, short: s ? [{ t: `(${s}${c.kind === "website" ? "" : " page"})` }] : book ? [{ t: "(" }, { t: T, i: true }, { t: " page)" }] : [{ t: `(“${T}”${web ? "" : " page"})` }], shortLabel: "In-text citation" };
  }

  // Chicago, notes and bibliography, 18th edition: more than six authors are cut to three plus et al., and no place of publication.
  const list = n > 6 ? A.slice(0, 3) : A, nm = list.map((a, i) => (i ? natural(a) : inverted(a)));
  if (n) add(dot(n > 6 ? `${nm.join(", ")}, et al.` : n === 1 ? nm[0] : `${nm.slice(0, -1).join(", ")}, and ${nm[n - 1]}`) + " ");
  const date = y ? (web && mon ? `${MONTHS[mon - 1]} ${day ? `${day}, ` : ""}${y}` : y) : "";
  const [ay, am, ad] = c.accessed.split("-").map(Number), acc = web && !y && ay && am && ad ? `ccessed ${MONTHS[am - 1]} ${ad}, ${ay}` : "";
  const noteWho = n === 0 ? "" : n === 1 ? natural(A[0]) : n === 2 ? `${natural(A[0])} and ${natural(A[1])}` : `${natural(A[0])} et al.`;
  const note: Seg[] = [{ t: `1. ${noteWho ? noteWho + ", " : ""}` }];
  if (book) {
    add(T, true); add(/[.?!]$/.test(T) ? "" : ".");
    if (edition) add(` ${edition}`);
    const r = [c.publisher.trim(), y].filter(Boolean).join(", ");
    if (r) add(` ${dot(r)}`);
    if (link) add(` ${link}.`);
    note.push({ t: T, i: true }, { t: `${edition ? `, ${edition}` : ""}${r ? ` (${r})` : ""}, page${link ? `, ${link}` : ""}.` });
  } else if (web) {
    const site = c.site.trim(), site2 = site && site.toLowerCase() !== (n === 1 ? natural(A[0]).toLowerCase() : "") ? site : "";
    add(quoted("."));
    if (site2) add(` ${dot(site2)}`);
    if (date) add(` ${date}.`); else if (acc) add(` A${acc}.`);
    if (link) add(` ${link}.`);
    note.push({ t: `${quoted(",")} ${[site2, date || (acc && `a${acc}`), link].filter(Boolean).join(", ")}.` });
  } else {
    add(quoted("."));
    const p = dash(c.pages), rest = `${c.volume.trim() ? ` ${c.volume.trim()}` : ""}${c.issue.trim() ? `, no. ${c.issue.trim()}` : ""}${y ? ` (${y})` : ""}${p ? `: ${p}` : ""}`;
    if (c.journal.trim()) { add(" "); add(c.journal.trim(), true); }
    add(`${rest}.`);
    if (link) add(` ${link}.`);
    note.push({ t: `${quoted(",")} ` }, { t: c.journal.trim(), i: true }, { t: `${rest}${link ? `, ${link}` : ""}.` });
  }
  return { full: out, short: note.filter((s) => s.t), shortLabel: "Footnote" };
}
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const segHtml = (s: Seg[]) => s.map((x) => (x.i ? `<i>${esc(x.t)}</i>` : esc(x.t))).join("");
export const segText = (s: Seg[]) => s.map((x) => x.t).join("");

// ---- Links ----
export function youtubeId(raw: string): string | null {
  let s = raw.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try { s = decodeURIComponent(s); } catch { /* keep as typed */ }
  const m = s.match(/(?:youtu\.be\/|youtube(?:-nocookie|kids)?\.com\/(?:watch\/?\?(?:[^\s#]*?&(?:amp;)?)?v=|shorts\/|embed\/|live\/|v\/|e\/|watch\/)|(?:i\d?\.ytimg|img\.youtube)\.com\/(?:vi|vi_webp|an_webp)\/)([\w-]{11})(?![\w-])/i);
  return m ? m[1] : null;
}

/** Digits for a wa.me link, or why the number cannot work. */
export function waNumber(raw: string): { digits: string; error: string } {
  if (!raw.trim()) return { digits: "", error: "" };
  if (/[a-z]/i.test(raw)) return { digits: "", error: "Use digits only. Letters are not part of a phone number." };
  const digits = raw.replace(/\(0\)/, "").replace(/\D/g, "").replace(/^00/, "");
  if (digits.startsWith("0")) return { digits: "", error: "Start with the country code and drop the leading 0. For example 0812… in Indonesia becomes 62812…" };
  if (digits.length < 8) return { digits: "", error: "That number looks too short. Include the country code." };
  if (digits.length > 15) return { digits: "", error: "Phone numbers have at most 15 digits, country code included." };
  return { digits, error: "" };
}
export const waLink = (digits: string, msg: string) => `https://wa.me/${digits}${msg.trim() ? `?text=${encodeURIComponent(msg.trim())}` : ""}`;

// ---- Places ----
const R = Math.PI / 180;
/** Initial great-circle bearing in degrees from true north. */
export function bearing(lat1: number, lon1: number, lat2: number, lon2: number) {
  const d = (lon2 - lon1) * R;
  return (Math.atan2(Math.sin(d) * Math.cos(lat2 * R), Math.cos(lat1 * R) * Math.sin(lat2 * R) - Math.sin(lat1 * R) * Math.cos(lat2 * R) * Math.cos(d)) / R + 360) % 360;
}
const POINTS = ["north", "north-northeast", "northeast", "east-northeast", "east", "east-southeast", "southeast", "south-southeast", "south", "south-southwest", "southwest", "west-southwest", "west", "west-northwest", "northwest", "north-northwest"];
export const compassPoint = (deg: number) => POINTS[Math.round(deg / 22.5) % 16];

type V3 = [number, number, number];
export const toVec = (lat: number, lon: number): V3 => [Math.cos(lat * R) * Math.cos(lon * R), Math.cos(lat * R) * Math.sin(lon * R), Math.sin(lat * R)];
/** Points along the great circle, as [lat, lon]. */
export function arc(lat1: number, lon1: number, lat2: number, lon2: number, steps = 48): [number, number][] {
  const a = toVec(lat1, lon1), b = toVec(lat2, lon2), w = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  if (Math.sin(w) < 1e-9) return [[lat1, lon1], [lat2, lon2]];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const p = Math.sin((1 - i / steps) * w) / Math.sin(w), q = Math.sin((i / steps) * w) / Math.sin(w), v = a.map((x, k) => p * x + q * b[k]);
    return [Math.atan2(v[2], Math.hypot(v[0], v[1])) / R, Math.atan2(v[1], v[0]) / R];
  });
}
/** Rough airliner time in minutes: 850 km/h cruise plus 30 minutes for climb, descent and taxi. */
export const flightMinutes = (km: number) => (km < 1 ? 0 : (km / 850) * 60 + 30);

export const dms = (v: number, axis: "lat" | "lon") => {
  const t = Math.round(Math.abs(v) * 36000), d = Math.floor(t / 36000), m = Math.floor((t % 36000) / 600), s = (t % 600) / 10;
  return `${d}°${String(m).padStart(2, "0")}'${s.toFixed(1).padStart(4, "0")}"${axis === "lat" ? (v < 0 ? "S" : "N") : v < 0 ? "W" : "E"}`;
};
export const ddm = (v: number, axis: "lat" | "lon") => {
  const t = Math.round(Math.abs(v) * 600000), d = Math.floor(t / 600000);
  return `${d}° ${((t % 600000) / 10000).toFixed(4)}' ${axis === "lat" ? (v < 0 ? "S" : "N") : v < 0 ? "W" : "E"}`;
};
/** Reads "40.4461, -79.9489", "40°26'46"N 79°56'56"W", "N 40 26.77 W 79 56.93" and similar. */
export function parseCoords(raw: string): { lat: number; lon: number } | string {
  const bad = "Could not read that. Try 40.4461, -79.9489 or 40°26'46\"N 79°56'56\"W.";
  const s = raw.toUpperCase().replace(/[−–]/g, "-").replace(/LATITUDE|LONGITUDE|LAT|LONG|LON|DEGREES?|DEG|MINUTES?|MIN|SECONDS?|SEC/g, " ").replace(/NORTH/g, "N").replace(/SOUTH/g, "S").replace(/EAST/g, "E").replace(/WEST/g, "W");
  if (/[^\d\sNSEW.,;:+°º'"′″’‘“”()/-]/.test(s)) return bad;
  const letters = s.match(/[NSEW]/g) || [];
  let parts: string[];
  if (letters.length === 2) {
    const first = s.search(/[NSEW]/), lead = !/\d/.test(s.slice(0, first)), cut = lead ? s.search(/[NSEW][^NSEW]*$/) : first + 1;
    parts = [s.slice(0, cut), s.slice(cut)];
  } else if (letters.length) return bad;
  else {
    const byComma = s.split(/[,;]/).filter((x) => /\d/.test(x));
    const nums = s.match(/[+-]?\d+(?:\.\d+)?/g) || [];
    parts = byComma.length === 2 ? byComma : nums.length % 2 ? [] : [nums.slice(0, nums.length / 2).join(" "), nums.slice(nums.length / 2).join(" ")];
  }
  if (parts.length !== 2) return bad;
  const val: { v: number; L: string }[] = [];
  for (const p of parts) {
    const n = (p.match(/[+-]?\d+(?:\.\d+)?/g) || []).map((x, i) => (i ? Math.abs(+x) : +x)), L = (p.match(/[NSEW]/) || [""])[0];
    if (!n.length || n.length > 3) return bad;
    if (n.slice(1).some((x) => x >= 60)) return "Minutes and seconds must be below 60.";
    const neg = /^[^\d]*-/.test(p) || L === "S" || L === "W";
    val.push({ v: (neg ? -1 : 1) * (Math.abs(n[0]) + (n[1] || 0) / 60 + (n[2] || 0) / 3600), L });
  }
  if (/[EW]/.test(val[0].L)) val.reverse();
  if (/[EW]/.test(val[0].L) || /[NS]/.test(val[1].L)) return bad;
  const [lat, lon] = val.map((x) => x.v);
  if (Math.abs(lat) > 90) return "Latitude must be between -90 and 90. Is the order latitude, then longitude?";
  if (Math.abs(lon) > 180) return "Longitude must be between -180 and 180.";
  return { lat, lon };
}

// Postal codes as zippopotam.us expects them.
export const POSTAL: Record<string, { name: string; eg: string; fix: (s: string) => string }> = {
  us: { name: "United States", eg: "90210", fix: (s) => s.replace(/\D/g, "").slice(0, 5) },
  ca: { name: "Canada", eg: "M5V", fix: (s) => s.replace(/\s/g, "").toUpperCase().slice(0, 3) },
  gb: { name: "United Kingdom", eg: "SW1A", fix: (s) => s.replace(/\s/g, "").toUpperCase().replace(/^([A-Z]{1,2}\d[A-Z\d]?)\d[A-Z]{2}$/, "$1") },
  au: { name: "Australia", eg: "2000", fix: (s) => s.trim() },
  nz: { name: "New Zealand", eg: "6011", fix: (s) => s.trim() },
  in: { name: "India", eg: "110001", fix: (s) => s.replace(/\s/g, "") },
  de: { name: "Germany", eg: "10115", fix: (s) => s.trim() },
  fr: { name: "France", eg: "75001", fix: (s) => s.trim() },
  es: { name: "Spain", eg: "28001", fix: (s) => s.trim() },
  it: { name: "Italy", eg: "20121", fix: (s) => s.trim() },
  nl: { name: "Netherlands", eg: "1012", fix: (s) => s.trim().slice(0, 4) },
  be: { name: "Belgium", eg: "1000", fix: (s) => s.trim() },
  ch: { name: "Switzerland", eg: "8001", fix: (s) => s.trim() },
  at: { name: "Austria", eg: "1010", fix: (s) => s.trim() },
  pl: { name: "Poland", eg: "00-001", fix: (s) => s.replace(/\D/g, "").replace(/^(\d{2})(\d{3})$/, "$1-$2") },
  pt: { name: "Portugal", eg: "1000-001", fix: (s) => s.replace(/\D/g, "").replace(/^(\d{4})(\d{3})$/, "$1-$2") },
  dk: { name: "Denmark", eg: "1050", fix: (s) => s.trim() },
  no: { name: "Norway", eg: "0150", fix: (s) => s.trim() },
  fi: { name: "Finland", eg: "00100", fix: (s) => s.trim() },
  jp: { name: "Japan", eg: "100-0001", fix: (s) => s.replace(/\D/g, "").replace(/^(\d{3})(\d{4})$/, "$1-$2") },
  mx: { name: "Mexico", eg: "01000", fix: (s) => s.trim() },
  my: { name: "Malaysia", eg: "50000", fix: (s) => s.trim() },
  th: { name: "Thailand", eg: "10100", fix: (s) => s.trim() },
  za: { name: "South Africa", eg: "2000", fix: (s) => s.trim() },
};

// ---- Sun (NOAA solar equations) ----
const sin = (d: number) => Math.sin(d * R), cos = (d: number) => Math.cos(d * R), tan = (d: number) => Math.tan(d * R);
function sun(ms: number) {
  const T = (ms / 86400000 + 2440587.5 - 2451545) / 36525;
  const L = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360, M = 357.52911 + T * (35999.05029 - 0.0001537 * T), e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C = sin(M) * (1.914602 - T * (0.004817 + 0.000014 * T)) + sin(2 * M) * (0.019993 - 0.000101 * T) + sin(3 * M) * 0.000289;
  const om = 125.04 - 1934.136 * T, lam = L + C - 0.00569 - 0.00478 * sin(om);
  const ob = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60 + 0.00256 * cos(om);
  const y = tan(ob / 2) ** 2;
  return {
    decl: Math.asin(sin(ob) * sin(lam)) / R,
    eqt: (4 / R) * (y * sin(2 * L) - 2 * e * sin(M) + 4 * e * y * sin(M) * cos(2 * L) - 0.5 * y * y * sin(4 * L) - 1.25 * e * e * sin(2 * M)),
  };
}
/** Height of the sun above the horizon in degrees, without refraction. */
export function sunAltitude(ms: number, lat: number, lon: number) {
  const { decl, eqt } = sun(ms), ha = (((ms / 60000) % 1440) + eqt) / 4 + lon - 180;
  return Math.asin(sin(lat) * sin(decl) + cos(lat) * cos(decl) * cos(ha)) / R;
}
export const localDay = (ms: number, tz: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(ms);

export type SunPair = [number, number] | "above" | "below"; // instants, or the sun stays above or below that height all day
export const SUN_ALT = { golden: 6, day: -0.833, civil: -6, nautical: -12, astro: -18 } as const;
/** Solar events for one calendar day ("YYYY-MM-DD") in time zone tz, as UTC instants. */
export function sunDay(day: string, lat: number, lon: number, tz: string) {
  let base = Date.parse(day + "T00:00:00Z");
  const la = Math.max(-89.99, Math.min(89.99, lat));
  const noonAt = () => { let t = base + (720 - 4 * lon) * 60000; for (let i = 0; i < 2; i++) t = base + (720 - 4 * lon - sun(t).eqt) * 60000; return t; };
  // Far from Greenwich the solar noon found first can belong to the day before or after.
  const got = localDay(noonAt(), tz);
  base += Date.parse(day + "T00:00:00Z") - Date.parse(got + "T00:00:00Z");
  const noon = noonAt();
  const at = (alt: number): SunPair => {
    const res: number[] = [];
    for (const sgn of [1, -1]) {
      let t = noon;
      for (let i = 0; i < 4; i++) {
        const { decl, eqt } = sun(t), c = (sin(alt) - sin(la) * sin(decl)) / (cos(la) * cos(decl));
        if (c > 1) return "below";
        if (c < -1) return "above";
        t = base + (720 - 4 * (lon + (sgn * Math.acos(c)) / R) - eqt) * 60000;
      }
      res.push(t);
    }
    return res as [number, number];
  };
  const day0 = at(SUN_ALT.day);
  return {
    noon, noonAlt: 90 - Math.abs(la - sun(noon).decl), day: day0, golden: at(SUN_ALT.golden), blue: at(-4), civil: at(SUN_ALT.civil), nautical: at(SUN_ALT.nautical), astro: at(SUN_ALT.astro),
    hours: day0 === "above" ? 24 : day0 === "below" ? 0 : (day0[1] - day0[0]) / 3600000,
  };
}

// ---- Moon (Meeus, Astronomical Algorithms, chapters 48 and 49) ----
export const SYNODIC = 29.530588861;
const DELTA_T = 70 / 86400; // terrestrial time minus UTC, about 70 s in the 2020s
/** Time of a main phase in ms. q: 0 new, 1 first quarter, 2 full, 3 last quarter. n counts lunations from January 2000. */
export function phaseTime(n: number, q: 0 | 1 | 2 | 3) {
  const k = n + q / 4, T = k / 1236.85, E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const M = 2.5534 + 29.1053567 * k - 0.0000014 * T * T, m = 201.5643 + 385.81693528 * k + 0.0107582 * T * T + 0.00001238 * T ** 3, F = 160.7108 + 390.67050284 * k - 0.0016118 * T * T, O = 124.7746 - 1.56375588 * k + 0.0020672 * T * T;
  let jd = 2451550.09766 + SYNODIC * k + 0.00015437 * T * T - 0.00000015 * T ** 3;
  if (q % 2 === 0) {
    const c = q ? [-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209] : [-0.4072, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208];
    jd += c[0] * sin(m) + c[1] * E * sin(M) + c[2] * sin(2 * m) + c[3] * sin(2 * F) + c[4] * E * sin(m - M) + c[5] * E * sin(m + M) + c[6] * E * E * sin(2 * M)
      - 0.00111 * sin(m - 2 * F) - 0.00057 * sin(m + 2 * F) + 0.00056 * E * sin(2 * m + M) - 0.00042 * sin(3 * m) + 0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F) - 0.00024 * E * sin(2 * m - M) - 0.00017 * sin(O);
  } else {
    jd += -0.62801 * sin(m) + 0.17172 * E * sin(M) - 0.01183 * E * sin(m + M) + 0.00862 * sin(2 * m) + 0.00804 * sin(2 * F) + 0.00454 * E * sin(m - M) + 0.00204 * E * E * sin(2 * M)
      - 0.0018 * sin(m - 2 * F) - 0.0007 * sin(m + 2 * F) - 0.0004 * sin(3 * m) - 0.00034 * E * sin(2 * m - M) + 0.00032 * E * sin(M + 2 * F) + 0.00032 * E * sin(M - 2 * F) - 0.00028 * E * E * sin(m + 2 * M) + 0.00027 * E * sin(2 * m + M) - 0.00017 * sin(O);
    jd += (q === 1 ? 1 : -1) * (0.00306 - 0.00038 * E * cos(M) + 0.00026 * cos(m) - 0.00002 * cos(m - M) + 0.00002 * cos(m + M) + 0.00002 * cos(2 * F));
  }
  return (jd - DELTA_T - 2440587.5) * 86400000;
}
export const PHASES = ["New moon", "First quarter", "Full moon", "Last quarter"] as const;
/** Main phases between two instants, in order. */
export function phasesBetween(a: number, b: number) {
  const out: { t: number; q: 0 | 1 | 2 | 3 }[] = [];
  const n0 = Math.floor((a / 86400000 - 10962.6) / SYNODIC) - 1;
  for (let n = n0; ; n++) for (const q of [0, 1, 2, 3] as const) { const t = phaseTime(n, q); if (t >= b) return out; if (t >= a) out.push({ t, q }); }
}
export function moonAt(ms: number) {
  const T = (ms / 86400000 + 2440587.5 + DELTA_T - 2451545) / 36525;
  const D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, m = 134.9633964 + 477198.8675055 * T;
  // Angle between sun and moon seen from earth: 0 new, 90 first quarter, 180 full, 270 last quarter.
  const el = (((D + 6.289 * sin(m) - 2.1 * sin(M) + 1.274 * sin(2 * D - m) + 0.658 * sin(2 * D) + 0.214 * sin(2 * m) + 0.11 * sin(D)) % 360) + 360) % 360;
  const past = phasesBetween(ms - 31 * 86400000, ms + 1).filter((p) => p.q === 0);
  const names = ["Waxing crescent", "Waxing gibbous", "Waning gibbous", "Waning crescent"], near = Math.round(el / 90), off = Math.abs(el - near * 90);
  return { angle: el, lit: (1 - cos(el)) / 2, age: (ms - past[past.length - 1].t) / 86400000, name: off < 6.1 ? PHASES[near % 4] : names[Math.floor(el / 90)] };
}
/** SVG path of the lit part of a moon of radius r centred on 0,0. */
export function moonPath(angle: number, r: number, south = false) {
  const waxing = angle < 180 !== south, rx = Math.abs(cos(angle)) * r, crescent = cos(angle) > 0;
  const outer = waxing ? 1 : 0, inner = crescent ? 1 - outer : outer;
  return `M0 ${-r}A${r} ${r} 0 0 ${outer} 0 ${r}A${rx.toFixed(3)} ${r} 0 0 ${inner} 0 ${-r}Z`;
}

// ---- Find and replace ----
export type FindOpts = { regex: boolean; matchCase: boolean; whole: boolean };
export type Replaced = { out: string; hits: [number, number, string][] }; // start, end, new text
const WORD = "[\\p{L}\\p{N}_]";
export function findReplace(text: string, find: string, rep: string, o: FindOpts): Replaced {
  if (!find) return { out: text, hits: [] };
  const src = o.regex ? find : find.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  const re = o.regex ? new RegExp(o.whole ? `\\b(?:${src})\\b` : src, `gm${o.matchCase ? "" : "i"}`) : new RegExp(o.whole ? `(?<!${WORD})${src}(?!${WORD})` : src, `gu${o.matchCase ? "" : "i"}`);
  const tpl = o.regex ? rep.replace(/\\([nt\\])/g, (_, c: string) => (c === "n" ? "\n" : c === "t" ? "\t" : "\\")) : rep;
  const hits: Replaced["hits"] = []; let out = "", last = 0;
  for (const m of text.matchAll(re)) {
    const s = m.index!, e = s + m[0].length;
    const to = o.regex ? tpl.replace(/\$(\$|&|<([^>]+)>|\d{1,2})/g, (all, k: string, name?: string) =>
      k === "$" ? "$" : k === "&" ? m[0] : name ? m.groups?.[name] ?? "" : +k > 0 && +k < m.length ? m[+k] ?? "" : all) : rep;
    out += text.slice(last, s) + to; last = e; hits.push([s, e, to]);
  }
  return { out: out + text.slice(last), hits };
}

// ---- Reverse text ----
const pairs = (a: string, b: string) => { const A = [...a], B = [...b]; return Object.fromEntries(A.map((c, i) => [c, B[i]])); };
const FLIP = { ...pairs("abcdefghijklmnopqrstuvwxyz", "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz"), ...pairs("ABCDEFGHIJKLMNOPQRSTUVWXYZ", "∀ꓭƆᗡƎℲ⅁HIſꓘ⅂WNOԀტᴚS⊥∩ΛMX⅄Z"), ...pairs("1234567890", "ƖᄅƐㄣϛ9ㄥ860"), ...pairs(".,?!'\"()[]{}<>&_;‘’“”", "˙'¿¡,„)(][}{><⅋‾؛,‘„“") } as Record<string, string>;
const MIRROR = { ...pairs("abcdefghijklmnopqrstuvwxyz", "ɒdɔbɘʇϱʜiįʞlmnoqpɿƨƚυvwxγz"), ...pairs("ABCDEFGHIJKLMNOPQRSTUVWXYZ", "AᙠƆᗡƎꟻᎮHIႱꓘ⅃MͶOꟼỌЯƧTUVWXYZ"), ...pairs("1234567890", "߁ςƐμटმ٢8୧0"), ...pairs("?()[]{}<>/\\", "⸮)(][}{><\\/") } as Record<string, string>;
/** What a reader sees as one character: emoji with skin tone, flags and accented letters stay whole. */
export function graphemes(s: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) return [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(s)].map((x) => x.segment);
  return [...s.normalize("NFC")];
}
const rev = (s: string) => graphemes(s).reverse().join("");
const mapped = (s: string, table: Record<string, string>) => graphemes(s).map((g) => { const d = g.normalize("NFD"), base = [...d][0]; return table[g] ?? (table[base] ? table[base] + d.slice(base.length) : g); }).reverse().join("");
const eachLine = (s: string, f: (l: string) => string) => s.split("\n").map(f).join("\n");
export const REVERSERS: [string, string, (s: string) => string][] = [
  ["letters", "Reversed letters", (s) => eachLine(s, rev)],
  ["words", "Reversed word order", (s) => eachLine(s, (l) => l.split(/(\s+)/).reverse().join(""))],
  ["each", "Each word reversed, order kept", (s) => eachLine(s, (l) => l.split(/(\s+)/).map(rev).join(""))],
  ["lines", "Reversed line order", (s) => s.split("\n").reverse().join("\n")],
  ["flip", "Upside down", (s) => s.split("\n").reverse().map((l) => mapped(l, FLIP)).join("\n")],
  ["mirror", "Mirrored", (s) => eachLine(s, (l) => mapped(l, MIRROR))],
];

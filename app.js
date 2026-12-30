"use strict";
// ─────────────────────────────────────────────
// CATEGORIES
// ─────────────────────────────────────────────

// SVG icon paths (stroke-based, used in card icons and toggles)
const ICONS = {
  dagligvare: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" x2="21" y1="6" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  transport: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><path d="M8 15h.01"/><path d="M16 15h.01"/></svg>`,
  skole: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  helse: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0 2.82 2.82 0 0 1 0 3.98L12 19"/></svg>`,
  park: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 14c.83-1 1.5-2.34 1.5-3.5A3.5 3.5 0 0 0 15 7c-.55 0-1.08.14-1.54.4"/><path d="M7 14c-.83-1-1.5-2.34-1.5-3.5A3.5 3.5 0 0 1 9 7c1.93 0 3.5 1.57 3.5 3.5 0 1.16-.67 2.5-1.5 3.5"/><path d="M12 14c.83-1 1.5-2.34 1.5-3.5A1.5 1.5 0 0 0 12 9a1.5 1.5 0 0 0-1.5 1.5c0 1.16.67 2.5 1.5 3.5z"/><path d="M5 21h14"/><path d="M12 14v7"/></svg>`,
  restaurant: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/></svg>`,
};
const paths = {
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3",
  bookmark: "M6 3h12q1 0 1 1v17l-7-4.5L5 21V4q0-1 1-1Z",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  target:
      "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v4m0 14v4M1 12h4m14 0h4M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  back: "M20 12H4m7 7-7-7 7-7",
  right: "m9 6 6 6-6 6",
  close: "M6 6l12 12M6 18 18 6",
  up: "M6 18 18 6M6 6h12v12",
  park: "M8 17a5 5 0 0 1-2-9 6 6 0 0 1 12 0 5 5 0 0 1-2 9ZM12 22V9m0 5 3-3m-3 4-3-3",
  helse: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  home: "M3 11 12 3l9 8v10h-7v-7h-4v7H3z",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  compare: "M3 5h7v14H3zM14 5h7v14h-7z",
  check: "m4 13 5 5L20 6",
  share: "M12 15V2m-5 5 5-5 5 5M5 11H3v10h18V11h-2",
  adjust:
      "M3 7h6m5 0h7M3 17h10m5 0h3M14 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m4 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  map: "m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17",
  list: "M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6",
  nearby: "M21 3 3 11l8 2 2 8z",
};
function icon(id) {
  return paths[id]
      ? `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"><path d="${paths[id]}"/></svg>`
      : ICONS[id];
}
const categories = [
  [
    "dagligvare",
    "Dagligvare",
    "#235740",
    3,
    "supermarket convenience grocery food",
  ],
  [
    "transport",
    "Kollektivtransport",
    "#235740",
    5,
    "bus_stop tram_stop station bus_station",
  ],
  [
    "skole",
    "Skoler og barnehager",
    "#235740",
    2,
    "school kindergarten college",
  ],
  [
    "helse",
    "Helse og apotek",
    "#235740",
    2,
    "pharmacy hospital clinic doctors dentist",
  ],
  [
    "park",
    "Parker og fritid",
    "#235740",
    2,
    "park playground sports_centre pitch",
  ],
  ["restaurant", "Mat og kafé", "#235740", 5, "restaurant cafe fast_food bar"],
].map(([id, label, color, target, types], i) => ({
  id,
  label,
  color,
  target,
  types: types.split(" "),
  i,
}));
const types = Object.fromEntries(
    categories.flatMap((c) => c.types.map((t) => [t, c])),
);
const nouns =
    "Supermarked|Nærbutikk|Dagligvare|Matbutikk|Bussholdeplass|Trikkeholdeplass|Stasjon|Busstasjon|Skole|Barnehage|Høyskole|Apotek|Sykehus|Klinikk|Legekontor|Tannlege|Park|Lekeplass|Idrettssenter|Idrettsbane|Restaurant|Kafé|Hurtigmat|Bar".split(
        "|",
    );
const kind = Object.fromEntries(
    Object.keys(types).map((k, i) => [k, nouns[i]]),
);
const esc = (s) =>
    String(s ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
const norm = (s) =>
    s
        .toLowerCase()
        .replace(/ø/g, "o")
        .replace(/æ/g, "ae")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[, .-]+/g, " ")
        .trim();
const metres = (n) =>
    n < 1000 ? Math.round(n) + " m" : +(n / 1000).toFixed(2) + " km";
const dist = (n) => metres(n).replace(".", ",");
const presets = examples.map(([title, address, lat, lon]) => ({
  title,
  address,
  lat,
  lon,
  example: true,
}));
presets.push(...cities);
const neighbourhoods = districts
    .filter(([name]) => !presets.some((p) => p.title === name))
    .map(([title, lat, lon]) => ({
      title,
      address: title + ", Oslo",
      lat,
      lon,
      area: true,
    }));
const key = (g) => [g.lat.toFixed(6), g.lon.toFixed(6)].join(",");
const withinOslo = ({ lat, lon }, r) =>
    Math.min(
        (lat - 59.886) * 111000,
        (59.956 - lat) * 111000,
        (lon - 10.662) * 55500,
        (10.831 - lon) * 55500,
    ) >
    r + 10;
function distance(a, lat, lon) {
  // Local tangent-plane distance within the guide's search areas.
  const dy = lat - a.lat,
      dx = lon - a.lon;
  if (Math.abs(dy) < 0.15 && Math.abs(dx) < 0.5) {
    const { east, north } = metreScale(a.lat + dy / 2);
    return Math.hypot(east * dx, north * dy);
  }
  // Distant locations are only used for broad proximity checks.
  const rad = Math.PI / 180;
  const h =
      Math.sin(((lat - a.lat) * rad) / 2) ** 2 +
      Math.cos(lat * rad) *
      Math.cos(a.lat * rad) *
      Math.sin(((lon - a.lon) * rad) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}
function analyse(geo, rows, radius, local, tree = null) {
  const groups = categories.map((c) => ({ ...c, places: [] }));
  const all = [];
  for (const [lat, lon, type, name, address] of rows) {
    const d = distance(geo, lat, lon),
        c = types[type];
    if (!c || !(d <= radius)) continue;
    const route = tree?.route({ lat, lon });
    if (walkMode(radius) && (!route || route.length > radius)) continue;
    all.push({
      route,
      lat,
      lon,
      d: walkMode(radius) ? route.length : d,
      type,
      name: name || kind[type],
      named: !!name,
      address,
      c,
    });
  }
  all.sort((a, b) => a.d - b.d);
  // Merge nearby platforms of the same named stop and duplicate node/area entries.
  const seen = new Map(),
      places = [];
  for (const p of all) {
    if (p.named) {
      const id = p.c.i + ":" + norm(p.name),
          near = seen.get(id) || [];
      if (
          near.some((q) => distance(q, p.lat, p.lon) < (p.c.i === 1 ? 110 : 25))
      )
        continue;
      near.push(p);
      seen.set(id, near);
    }
    p.index = places.length;
    places.push(p);
    groups[p.c.i].places.push(p);
  }
  for (const g of groups) {
    const nearest = g.places[0]?.d ?? Infinity;
    const variety = g.places.reduce((s, p) => s + Math.exp(-p.d / 600), 0);
    g.score = Math.round(
        65 * Math.exp(-nearest / 550) + 35 * Math.min(1, variety / g.target),
    );
  }
  return {
    geo,
    groups,
    places,
    radius,
    local,
    outline: walkMode(radius) ? tree.area(radius) : null,
  };
}
function score(result, priorities) {
  let w = 0,
      sum = 0;
  for (const g of result.groups) {
    const weight = priorities.includes(g.i) ? 2 : 1;
    w += weight;
    sum += weight * g.score;
  }
  return Math.round(sum / w);
}
async function json(url, signal, ms = 8500) {
  const controller = new AbortController(),
      stop = () => controller.abort();
  if (signal.aborted) throw new DOMException("Avbrutt", "AbortError");
  signal.addEventListener("abort", stop);
  const timer = setTimeout(stop, ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      referrerPolicy: "origin",
    });
    if (!res.ok) throw new Error("Tjenesten svarer ikke.");
    return await res.json();
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}
function localSearch(q) {
  const s = norm(q);
  return [...presets, ...neighbourhoods]
      .filter((g) =>
          [
            g.title,
            cities.some((c) => c.title === g.title) ? g.title : g.title + " Oslo",
            g.address,
            g.address.replace(/, \d{4}/, ""),
          ].some((t) => norm(t).startsWith(s)),
      )
      .slice(0, 5);
}
// Cache successful lookups briefly in this tab only. Keep prefix and exact
// searches separate, and never substitute suggestions for an exact query.
const addressCache = new Map();
async function addresses(q, signal, partial = false) {
  let text = q.trim().replace(/[,\s]+/g, " ");
  if (partial && /[a-zæøå]$/i.test(text)) text += "*";
  const cacheKey = text.toLowerCase(),
      hit = addressCache.get(cacheKey);
  if (hit && Date.now() - hit.time < 300000) return hit.items;
  const data = await json(
      "https://api.kartverket.no/adresser/v1/sok?sok=" +
      encodeURIComponent(text) +
      "&treffPerSide=6",
      signal,
  );
  const items = data.adresser.map((a) => {
    const city = a.poststed || a.kommunenavn;
    return {
      title: a.adressetekst,
      address:
          a.adressetekst +
          ", " +
          a.postnummer +
          " " +
          city.slice(0, 1) +
          city.slice(1).toLowerCase(),
      lat: a.representasjonspunkt.lat,
      lon: a.representasjonspunkt.lon,
    };
  });
  if (items.length && !signal.aborted) {
    if (addressCache.size >= 16)
      addressCache.delete(addressCache.keys().next().value);
    addressCache.set(cacheKey, { time: Date.now(), items });
  }
  return items;
}
async function placeName(q, signal) {
  const data = await json(
      "https://nominatim.openstreetmap.org/search?format=json&countrycodes=no&limit=5&q=" +
      encodeURIComponent(q),
      signal,
  );
  return data.map((e) => {
    const parts = e.display_name
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    // Some fallback results start with a separate house number.
    if (
        parts.length > 1 &&
        /^\d+[a-zæøå]?(?:[-–/]\d+[a-zæøå]?)?$/i.test(parts[0])
    ) {
      parts.splice(0, 2, parts[1] + " " + parts[0]);
    }
    return {
      title: parts[0] || q,
      address: parts.slice(0, 3).join(", ") || q,
      lat: +e.lat,
      lon: +e.lon,
    };
  });
}
const cache = new Map();
async function load(geo, radius, signal, refresh = false) {
  const walking = walkMode(radius);
  // Paths and nearby places are independent. Keep the same cancellation
  // lifetime for both, including retries after a new search supersedes this one.
  const work = new AbortController();
  const stop = () => work.abort();
  if (signal.aborted) throw new DOMException("Avbrutt", "AbortError");
  signal.addEventListener("abort", stop, { once: true });
  try {
    const [tree, source] = await Promise.all([
      walkingTree(geo, work.signal, walking, refresh),
      placesNear(geo, radius, work.signal, refresh),
    ]);
    if (signal.aborted) throw new DOMException("Avbrutt", "AbortError");
    if (walking && !tree)
      throw new Error(
          "Vi mangler gangveier ved denne adressen. Du kan fortsatt sammenligne avstander i luftlinje.",
      );
    return analyse(geo, source.rows, radius, source.local, tree);
  } finally {
    signal.removeEventListener("abort", stop);
    stop();
  }
}
async function placesNear(geo, radius, signal, refresh) {
  const city = cityData[otherCity(geo)];
  const localRows = city?.rows || points;
  const id = key(geo);
  const saved = cache.get(id);
  // Keep raw points for the largest fetched area. Always filter, sort and
  // score from scratch for the current mode and range.
  if (
      !refresh &&
      saved &&
      saved.radius >= radius &&
      Date.now() - saved.time < 1800000
  )
    return { rows: saved.rows, local: false };
  const covered = city || withinOslo(geo, radius);
  if (covered && !refresh && (geo.example || geo.area || !navigator.onLine))
    return { rows: localRows, local: true };
  const around = "(around:" + radius + "," + key(geo) + ");";
  const query =
      "[out:json][timeout:20];(" +
      [
        '["shop"~"^(supermarket|convenience|grocery|food)$"]',
        '["highway"="bus_stop"]',
        '["railway"~"^(station|tram_stop)$"]',
        '["amenity"~"^(bus_station|school|kindergarten|college|pharmacy|hospital|clinic|doctors|dentist|restaurant|cafe|fast_food|bar)$"]',
        '["leisure"~"^(park|playground|sports_centre|pitch)$"]',
      ]
          .map((t) => "nwr" + t + around)
          .join("") +
      ");out tags center;";
  for (const host of [
    "overpass.openstreetmap.fr",
    "overpass-api.de",
    "overpass.private.coffee",
  ]) {
    try {
      const data = await json(
          "https://" +
          host +
          "/api/interpreter?data=" +
          encodeURIComponent(query),
          signal,
          13500,
      );
      if (data.remark || !Array.isArray(data.elements)) continue;
      const rows = [];
      for (const e of data.elements) {
        const t = e.tags || {},
            { lat, lon } = e.center || e;
        const type = [t.amenity, t.shop, t.highway, t.leisure, t.railway].find(
            (k) => Object.hasOwn(types, k),
        );
        if (type && Number.isFinite(lat) && Number.isFinite(lon))
          rows.push([
            lat,
            lon,
            type,
            t.name || t.brand || "",
            [t["addr:street"], t["addr:housenumber"]].filter(Boolean).join(" "),
          ]);
      }
      if (signal.aborted) throw new DOMException("Avbrutt", "AbortError");
      if (!cache.has(id) && cache.size >= 12)
        cache.delete(cache.keys().next().value);
      cache.set(id, { time: Date.now(), rows, radius });
      return { rows, local: false };
    } catch (e) {
      if (signal.aborted) throw e;
    }
  }
  if (covered && !refresh) return { rows: localRows, local: true };
  throw new Error(
      "Vi får ikke hentet kartdata nå. Prøv igjen senere eller åpne et av eksempeladressene.",
  );
}

// Search, history and reports

const $ = (s) => document.querySelector(s);
const dialog = $("dialog"),
    modal = $("#modal");
const radii = [500, 1000, 2000, 3000];
let radius = 800,
    reports = [],
    selected = 0,
    category = -1,
    priorities = [],
    limit = 18,
    pending = null;
let lastToast,
    chooseMode = false;
const current = () => reports[selected];
const mobile = () => matchMedia("(max-width: 800px)").matches;
const active = (cond) => 'aria-pressed="' + !!cond + '"';
const button = (action, label, ic = "", cls = "flat", extra = "") =>
    `<button class="${cls}" data-action="${action}" ${extra}>${ic ? icon(ic) : ""}${label}</button>`;
const smallBtn = (action, ic, label, extra = "") =>
    button(
        action,
        "",
        ic,
        "round",
        `aria-label="${label}" title="${label}" ${extra}`,
    );
function toast(msg) {
  clearTimeout(lastToast);
  $("#toast").textContent = msg;
  $("#toast").classList.add("show");
  lastToast = setTimeout(() => $("#toast").classList.remove("show"), 3000);
}
// Earlier releases saved only the query text. Resolve it on selection, never on page load.
function earlierQueries() {
  try {
    const old = JSON.parse(localStorage.getItem("nabolag_history") || "[]");
    return old
        .filter(
            (x) =>
                typeof x?.address === "string" &&
                x.address.trim() &&
                x.address.length <= 300,
        )
        .slice(0, 5)
        .map((x) => ({ address: x.address, legacy: true }));
  } catch {
    return [];
  }
}
function openSearch(g, compare) {
  if (!g) return;
  if (g.legacy) return search(g.address, compare);
  return run(g, compare);
}
function read(k) {
  try {
    const data = JSON.parse(localStorage.getItem("ng3-" + k) || "[]");
    const valid = data.filter(
        (g) =>
            typeof g.title === "string" &&
            typeof g.address === "string" &&
            isFiniteGeo(g),
    );
    if (k !== "recent") return valid;
    return [
      ...valid,
      ...earlierQueries().filter(
          (x) => !valid.some((v) => v.address === x.address),
      ),
    ].slice(0, 5);
  } catch {
    return [];
  }
}
function write(k, value) {
  try {
    localStorage.setItem("ng3-" + k, JSON.stringify(value));
    return true;
  } catch {
    toast("Nettleseren tillater ikke lokal lagring.");
    return false;
  }
}
function isFiniteGeo(g) {
  return (
      Number.isFinite(g.lat) &&
      Number.isFinite(g.lon) &&
      g.lat >= 57 &&
      g.lat <= 82 &&
      g.lon >= -10 &&
      g.lon <= 36
  );
}
function updateCount() {
  const n = read("saved").length;
  $("#saved-count").textContent = n;
  $("#saved-count").hidden = !n;
}
function remember(g) {
  if (g.device) return;
  write(
      "recent",
      [g, ...read("recent").filter((x) => !x.legacy && key(g) !== key(x))].slice(
          0,
          5,
      ),
  );
}
function pop(title, html) {
  modal.innerHTML =
      '<h2 id="modal-title" tabindex="-1">' + title + "</h2>" + html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $("#modal-title").focus({ preventScroll: true });
}
function dismiss() {
  pending?.abort();
  pending = null;
  if (dialog.open) dialog.close();
}
dialog.oncancel = () => dismiss();
dialog.onclick = (e) => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (
      e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom
  )
    dismiss();
};
function about() {
  pop(
      "Slik fungerer det",
      `
  <p>Skriv inn en norsk adresse, velg et nabolag eller trykk på et punkt i Oslo-kartet. Velg gangtid eller radius. Radius viser avstand i luftlinje.</p>
  <h3>Hvor langt rekker du til fots?</h3>
  <p>Vi anslår 80 meter i minuttet på kartlagte gangveier, inkludert trapper. Vi kobler hvert sted til nærmeste vei innen 62 meter. De korte tilkoblingene er anslag. Manglende stier, innganger, hindringer, bakker og ventetid kan påvirke turen.</p>
  <p>Omrisset viser omtrent hvor langt du kommer. Vi teller bare steder med en beregnet rute innenfor tiden. I gangmodus bruker poengene rutens lengde. Gangtid rundes opp til hele minutter.</p>
  <h3>Hva måler poengene?</h3>
  <p>Nærhet til steder i seks kategorier. Kort vei til nærmeste sted gir opptil 65 poeng. Flere tilbud i nærheten gir opptil 35 til. Med «Tilpass» kan du la utvalgte kategorier telle dobbelt.</p>
  <p>Tilbud som mangler i kartet, teller ikke. Vi vurderer verken kvalitet, åpningstider, kapasitet eller hvor trygt det er å bo der.</p>
  <details><summary>Se beregningen</summary><p>For hver kategori får nærmeste sted 65 × exp(−avstand i meter / 550) poeng. Hvert sted bidrar også med exp(−avstand i meter / 600) til utvalget. Summen deles på måltallet og ganges med 35, med et tak på 35 poeng.</p>
  <p>Måltallet er 3 for dagligvare, 5 for kollektivtransport og mat, og 2 for hver av de øvrige kategoriene. En tom kategori gir 0. Totaltallet er et vektet snitt av de avrundede kategoripoengene.</p></details>
  <details><summary>Kilder og kart</summary><p>Adresser fra <a href="https://www.kartverket.no/" target="_blank" rel="noopener">Kartverket</a>. Kartdata © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-bidragsytere</a> (ODbL). Kartgrunnlag fra <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://openmaptiles.org" target="_blank" rel="noopener">OpenMapTiles</a>. Eksemplene bruker et kartutdrag fra 29.–30. desember 2026. Vi slår sammen nærliggende treff med samme navn. Store områder måles fra et kartpunkt, ikke nødvendigvis inngangen.</p></details>
  <details><summary>Personvern og søkehistorikk</summary><p>Adresseforslag hentes fra Kartverket. Ved stedsøk kan søket sendes til Nominatim. Overpass mottar koordinater ved nettanalyse, og OpenFreeMap kan motta kartområdet når kartet hentes på nett. Lagrede adresser og de fem siste søkene ligger i denne nettleseren. Posisjonen din lagres bare hvis du velger å lagre den. Delte lenker inneholder de valgte stedene.</p>${button("clear", "Slett siste søk", "close", "outline")}</details>`,
  );
}
function radiusUI() {
  const walk = walkMode(radius);
  return `<label class="unit"><select aria-label="Målemetode"><option value="walk" ${walk ? "selected" : ""}>Gangtid</option><option value="air" ${walk ? "" : "selected"}>Radius</option></select>${icon("right")}</label>
 <div class="choices" role="group" aria-label="${walk ? "Gangtid" : "Søkeradius"}">${(walk ? walks : radii).map((r) => button("radius", rangeText(r), "", "option", 'type="button" ' + active(radius === r) + ' data-value="' + r + '"')).join("")}</div>`;
}
function changeRange(i) {
  const a = current();
  if (a)
    run(
        a.geo,
        false,
        i,
        category,
        false,
        reports.map((x) => x.geo),
        "push",
        selected,
    );
  else {
    radius = i;
    $("#radius").innerHTML = radiusUI();
    cover.closePopup();
    $("#radius [aria-pressed=true]").focus({ preventScroll: true });
  }
}
document.addEventListener("change", (e) => {
  if (e.target.matches(".unit select")) {
    const i = e.target.value === "walk" ? 800 : 1000;
    e.target.value = walkMode(radius) ? "walk" : "air";
    changeRange(i);
  }
});
function exampleUI(exclude) {
  return presets
      .map((g, i) =>
          exclude && key(g) === key(exclude)
              ? ""
              : button("example", g.title, "", "link", 'data-value="' + i + '"'),
      )
      .join("");
}
function fieldUI(id, side) {
  const homeField = side !== undefined;
  const label = !homeField
      ? "Skriv inn en adresse"
      : side
          ? "Sammenlign med (valgfritt)"
          : "Adresse eller nabolag";
  return `<div class="address"><div class="field">
    ${homeField ? '<span class="address-letter side-' + side + '" aria-hidden="true">' + (side ? "B" : "A") + "</span>" : icon("pin")}
    <input id="${id}" type="text" role="combobox" aria-autocomplete="list" aria-controls="${id}-list" aria-expanded="false" aria-label="${label}" spellcheck="false" placeholder="${label}" maxlength="160" enterkeyhint="search">
    ${homeField ? '<button type="button" class="erase" hidden aria-label="Fjern adresse ' + (side ? "B" : "A") + '">' + icon("close") + "</button>" : ""}
    <button type="button" class="locate" aria-label="Bruk min posisjon${homeField ? " som adresse " + (side ? "B" : "A") : ""}" title="Bruk min posisjon">${icon("target")}</button>
    ${homeField ? "" : '<button class="primary go" type="submit" aria-label="Analyser"><span>Analyser</span>' + icon("arrow") + "</button>"}
    </div>
    <div class="matches" hidden id="${id}-list" role="listbox" aria-label="Forslag"></div>
  </div>`;
}
function formUI(id) {
  return '<form autocomplete="off">' + fieldUI(id) + "</form>";
}
function bindForm(id, compare, onPick, onEdit) {
  const input = $("#" + id),
      list = $("#" + id + "-list"),
      form = input.form,
      field = input.closest(".address");
  let choices = [],
      index = -1,
      timeout,
      controller;
  function hide() {
    clearTimeout(timeout);
    controller?.abort();
    index = -1;
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }
  function show(rows, heading) {
    if (onPick) {
      // Leave the next field and submit button tappable on short screens.
      const space =
          field.getBoundingClientRect().top -
          (window.visualViewport?.offsetTop || 0) -
          12;
      list.classList.toggle("above", space > 135);
      list.style.setProperty("--room", Math.floor(space) + "px");
    }
    choices = rows;
    index = -1;
    list.hidden = !rows.length;
    input.setAttribute("aria-expanded", String(!list.hidden));
    input.removeAttribute("aria-activedescendant");
    list.innerHTML =
        (heading ? "<small>" + heading + "</small>" : "") +
        rows
            .map(
                (g, i) =>
                    `<button type="button" role="option" id="${id}-o${i}" aria-selected="false" tabindex="-1" data-index="${i}">${icon(heading === "Siste søk" ? "clock" : "pin")}<span>${esc(g.example ? g.title + " · " + g.address : g.address)}</span></button>`,
            )
            .join("");
  }
  function suggest() {
    hide();
    const q = input.value.trim();
    if (!q) {
      const recent = id === "next" ? [] : read("recent");
      if (onPick && !recent.length) {
        const other = entry[id === "address-input" ? 1 : 0];
        return show(
            presets.filter((g) => !other || key(g) !== key(other)),
            "Prøv et nabolag",
        );
      }
      return show(recent, "Siste søk");
    }
    if (q.length < 2) return;
    const local = localSearch(q).filter(
        (g) => !compare || key(g) !== key(current().geo),
    );
    show(local, "");
    if (
        q.length < 3 ||
        !navigator.onLine ||
        local.some((g) => norm(q) === norm(g.title))
    )
      return;
    controller = new AbortController();
    const { signal } = controller;
    timeout = setTimeout(async () => {
      try {
        const found = await addresses(q, signal, true);
        if (signal.aborted || index >= 0 || document.activeElement !== input)
          return;
        show(
            [
              ...local,
              ...found.filter(
                  (g) => !local.some((x) => distance(x, g.lat, g.lon) < 2),
              ),
            ].slice(0, 6),
            "",
        );
      } catch {}
    }, 330);
  }
  input.oninput = () => {
    onEdit?.();
    suggest();
  };
  input.onfocus = () => {
    if (onPick) closeLists.forEach((close) => close());
    if (!input.value) suggest();
  };
  input.onkeydown = (e) => {
    if (e.key === "Escape" && !list.hidden) {
      e.preventDefault();
      e.stopPropagation();
      hide();
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(e.key) || list.hidden) return;
    e.preventDefault();
    const n = choices.length;
    index =
        index < 0
            ? e.key === "ArrowDown"
                ? 0
                : n - 1
            : (index + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
    list
        .querySelectorAll("button")
        .forEach((el, i) => el.setAttribute("aria-selected", i === index));
    const el = $("#" + id + "-o" + index);
    input.setAttribute("aria-activedescendant", el.id);
    el.scrollIntoView({ block: "nearest" });
  };
  field.onfocusout = () =>
      setTimeout(() => {
        if (!field.contains(document.activeElement)) hide();
      }, 120);
  list.onmousedown = (e) => e.preventDefault();
  function pick(g, enter = false) {
    hide();
    if (onPick) onPick(g, enter);
    else openSearch(g, compare);
  }
  list.onclick = (e) => {
    const b = e.target.closest("button");
    if (b) pick(choices[b.dataset.index]);
  };
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.isComposing && index >= 0) {
      e.preventDefault();
      pick(choices[index], true);
    }
  });
  field.querySelector(".locate").onclick = () => {
    hide();
    locate(compare, onPick);
  };
  if (!onPick)
    form.onsubmit = (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) {
        input.focus();
        return show(
            presets.filter((g) => !compare || key(g) !== key(current().geo)),
            "Prøv en eksempeladresse",
        );
      }
      hide();
      search(q, compare);
    };
  return hide;
}
function askSearch(compare) {
  chooseMode = compare;
  pop(
      compare ? "Sammenlign med" : "Nytt søk",
      `${compare ? "<p>Begge adresser vurderes med samme avgrensning og prioriteringer.</p>" : ""}${formUI("next")}<div class="examples">Prøv ${exampleUI(compare ? current().geo : null)}</div>${listRows("saved", compare)}`,
  );
  bindForm("next", compare);
  $("#next").focus();
}
function listRows(k, compare = false) {
  const rows = read(k);
  if (
      !rows.length ||
      (compare && rows.every((g) => key(g) === key(current().geo)))
  )
    return "";
  return (
      "<h3>" +
      (k === "saved" ? "Lagrede nabolag" : "Siste søk") +
      "</h3>" +
      rows
          .map((g, i) =>
              compare && key(g) === key(current().geo)
                  ? ""
                  : `<div class="line">
  ${button("open", "<span>" + esc(g.address) + "</span>", "pin", "textrow", 'data-key="' + k + '" data-value="' + i + '"')}
  ${k === "saved" ? smallBtn("remove", "close", "Fjern fra lagrede", 'data-value="' + i + '"') : ""}</div>`,
          )
          .join("")
  );
}
function savedUI() {
  chooseMode = false;
  pop(
      "Lagrede nabolag",
      (listRows("saved").replace("<h3>Lagrede nabolag</h3>", "") ||
          "<p>Du har ingen lagrede nabolag ennå. Velg bokmerket på en analyse for å finne den igjen her.</p>") +
      listRows("recent") +
      (read("recent").length
          ? button("clear", "Slett siste søk", "", "link")
          : ""),
  );
}
function begin(title, text) {
  pending?.abort();
  pending = new AbortController();
  pop(
      title,
      '<div class="loading"><span class="spinner"></span><p role="status">' +
      esc(text) +
      "</p></div>" +
      button("close", "Avbryt", "", "outline"),
  );
  return pending.signal;
}
function problem(message, retry) {
  pop(
      "Kunne ikke fullføre søket",
      '<p role="alert">' +
      esc(message) +
      '</p><div class="actions">' +
      button("retry", "Prøv igjen", "", "primary") +
      button("close", "Tilbake", "", "outline") +
      "</div>",
  );
  modal.querySelector('[data-action="retry"]').onclick = retry;
}
async function search(q, compare = false, foundPlace = (g) => run(g, compare)) {
  const exact = localSearch(q).find((g) =>
      [
        g.title,
        cities.some((c) => c.title === g.title) ? g.title : g.title + " Oslo",
        g.address,
        g.address.split(",")[0],
      ].some((t) => norm(t) === norm(q)),
  );
  if (exact) return foundPlace(exact);
  const s = begin("Finner adressen", q);
  try {
    let found = await addresses(q, s).catch(() => null);
    if (!found?.length && !s.aborted) found = await placeName(q, s);
    if (s.aborted) return;
    if (!found.length)
      throw new Error("Ingen treff. Legg til husnummer, postnummer eller by.");
    if (found.length === 1) return foundPlace(found[0]);
    pop(
        "Velg riktig sted",
        found
            .map((g, i) =>
                button(
                    "choice",
                    "<span>" + esc(g.address) + "</span>",
                    "pin",
                    "textrow",
                    'data-value="' + i + '"',
                ),
            )
            .join(""),
    );
    modal
        .querySelectorAll(".textrow")
        .forEach((b) => (b.onclick = () => foundPlace(found[b.dataset.value])));
  } catch (e) {
    if (!s.aborted)
      problem(
          e.message.startsWith("Ingen")
              ? e.message
              : "Adressesøket svarer ikke. Sjekk nettet eller prøv en eksempeladresse.",
          () => search(q, compare, foundPlace),
      );
  }
}
function locate(compare, onPick) {
  const s = begin(
      "Finner posisjonen din",
      "Tillat stedstilgang i nettleseren.",
  );
  function fail() {
    if (!s.aborted)
      problem(
          "Fant ikke posisjonen. Sjekk stedstilgang eller skriv inn en adresse.",
          () => locate(compare),
      );
  }
  if (!navigator.geolocation) return fail();
  navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (s.aborted) return;
        const g = {
          title: "Min posisjon",
          address: "Valgt posisjon",
          lat: coords.latitude,
          lon: coords.longitude,
          device: true,
        };
        if (!isFiniteGeo(g))
          return problem("Velg en adresse i Norge.", () =>
              onPick ? dismiss() : askSearch(compare),
          );
        if (onPick) {
          dismiss();
          onPick(g);
        } else run(g, compare);
      },
      fail,
      { timeout: 9500, maximumAge: 60000 },
  );
}
async function run(
    g,
    compare = false,
    r = radius,
    group = -1,
    refresh = false,
    pair = null,
    historyMode = "push",
    which = 0,
) {
  if (!isFiniteGeo(g)) return;
  const geos = pair || (compare && current() ? [current().geo, g] : [g]);
  if (geos.length === 2 && distance(geos[0], geos[1].lat, geos[1].lon) < 1)
    return problem("Velg to ulike adresser for å sammenligne.", () =>
        askSearch(true),
    );
  const local =
      geos.every(
          (x) =>
              (otherCity(x) >= 0 || ((x.area || x.example) && withinOslo(x, r))) &&
              (!walkMode(r) || localNetwork(x) >= 0),
      ) && !refresh;
  if (local) dismiss();
  const s = local
      ? (pending = new AbortController()).signal
      : begin(
          "Analyserer nabolaget",
          walkMode(r)
              ? "Beregner gangavstander …"
              : "Henter steder innenfor " + dist(r) + " …",
      );
  try {
    const next = [];
    for (const geo of geos) prepareMap(geo, r);
    for (const geo of geos) {
      const known = reports.find(
          (a) => key(a.geo) === key(geo) && r === a.radius,
      );
      next.push(known && !refresh ? known : await load(geo, r, s, refresh));
      if (s.aborted) return;
    }
    if (compare) {
      comparingMap = false;
      measure = 1;
    }
    detail = -1;
    reports = next;
    radius = r;
    selected = which;
    category = group;
    limit = 18;
    if (historyMode === "push") geos.forEach(remember);
    dismiss();
    chooseMode = false;
    display(
        historyMode,
        historyMode !== "none" &&
        $("#results").classList.contains("mapping") &&
        mobile(),
    );
  } catch (e) {
    if (!s.aborted && walkMode(r) && e.message.includes("mangler gangveier")) {
      pop(
          "Gangtid er utilgjengelig",
          `<p>${e.message}</p><div class="actions">${button("air", "Bruk 1 km radius", "", "primary")}${button("close", "Tilbake", "", "outline")}</div>`,
      );
      modal.querySelector('[data-action="air"]').onclick = () =>
          run(g, compare, 1000, group, refresh, pair, "replace", which);
      return;
    }
    if (!s.aborted)
      problem(e.message, () =>
          run(g, compare, r, group, refresh, pair, historyMode, which),
      );
  }
}
// Both address fields keep the chosen coordinates until their text is edited.
// A single form lets people submit a typed address, a suggestion or a pair.
const entry = [null, null],
    fields = [],
    closeLists = [];
function entryChanged() {
  fields.forEach((input, i) => {
    const filled = !!input.value.trim();
    const row = input.closest(".field");
    row.querySelector(".erase").hidden = !filled;
    row.querySelector(".locate").hidden = filled;
    row.classList.toggle("filled", filled);
  });
  $("#analyse span").textContent = fields[1].value.trim()
      ? "Sammenlign"
      : "Analyser";
  $("#entry-error").hidden = true;
}
function submitEntry() {
  closeLists.forEach((close) => close());
  function resolve(i) {
    const input = fields[i],
        text = input?.value.trim();
    if (i === 2 || (i === 1 && !text)) {
      const [a, b] = entry;
      if (!a) return;
      if (i === 1) return run(a);
      if (distance(a, b.lat, b.lon) < 1) {
        dismiss();
        $("#entry-error").hidden = false;
        fields[1].focus();
        fields[1].select();
        return;
      }
      return run(a, true, radius, -1, false, [a, b]);
    }
    if (!text) {
      if (document.activeElement === input) input.onfocus();
      else input.focus();
      return;
    }
    if (entry[i]) return resolve(i + 1);
    search(text, false, (geo) => {
      entry[i] = geo;
      input.value = geo.example || geo.area ? geo.title : geo.address;
      resolve(i + 1);
    });
  }
  resolve(0);
}
function initHome() {
  document
      .querySelectorAll("[data-icon]")
      .forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
  $("#entry").innerHTML = `<form autocomplete="off">
   <div class="addresses">${fieldUI("address-input", 0)}${fieldUI("other-input", 1)}</div>
   <p id="entry-error" hidden role="alert">Velg to ulike adresser for å sammenligne.</p>
   <div class="entry-actions"><div class="distance" id="radius">${radiusUI()}</div>
    <button id="analyse" type="submit" class="primary go"><span>Analyser</span>${icon("arrow")}</button>
   </div></form>`;
  $("#entry form").onsubmit = (e) => {
    e.preventDefault();
    submitEntry();
  };
  for (const [i, id] of ["address-input", "other-input"].entries()) {
    const input = $("#" + id);
    fields.push(input);
    closeLists.push(
        bindForm(
            id,
            false,
            (geo, enter) => {
              entry[i] = geo;
              input.value = geo.example || geo.area ? geo.title : geo.address;
              entryChanged();
              if (enter) submitEntry();
              else input.blur();
            },
            () => {
              entry[i] = null;
              entryChanged();
            },
        ),
    );
    input.closest(".field").querySelector(".erase").onclick = () => {
      input.value = "";
      entry[i] = null;
      entryChanged();
      input.focus();
    };
  }
  $("#cities").innerHTML =
      "<span>Prøv å sammenligne</span>" +
      [
        [0, 1],
        [3, 4],
      ]
          .map(([a, b]) =>
              button(
                  "pair",
                  esc(presets[a].title) + " og " + esc(presets[b].title) + icon("up"),
                  "",
                  "link",
                  `data-value="${a}" data-other="${b}"`,
              ),
          )
          .join("");
  initCover();
  updateCount();
}
initHome();

// A two-page comparison, independent of the neighbourhood currently on the map.
let measure = 0,
    detail = -1,
    comparingMap = false;
const metrics = ["Poeng", "Avstand", "Antall"];
const value = (g) =>
    [
      g.score,
      g.places.length
          ? walkMode(radius)
              ? valueInMinutes(g.places[0])
              : Math.round(g.places[0].d)
          : Infinity,
      g.places.length,
    ][measure];
const metricText = (g) =>
    measure === 1 ? (g.places.length ? trip(g.places[0]) : "–") : value(g);
const priorityLabel = (g) => (priorities.includes(g.i) ? " <sup>×2</sup>" : "");
const addressOf = (g) => (g.device ? key(g).replace(",", ", ") : g.address);
const ball = (c) =>
    `<i class="ball" style="--color:${c.color}">${icon(c.id)}</i>`;
const number = (n) => `<span class="big-number">${n}</span>`;
// Each miniature uses the same cartography and scale as its counterpart.
function sampleMap(r, i) {
  return button(
      "select",
      `<span class="plot"><canvas data-sample="${i}" aria-hidden="true"></canvas><svg viewBox="0 0 100 100" aria-hidden="true"></svg></span>`,
      "",
      "mini",
      `data-value="${i}" aria-label="Vis ${esc(r.geo.title)} på kart"`,
  );
}
// Coalesce neighbouring marks so busy categories stay legible. The dot
// always shows the actual nearest distance, never the centre of a bin.
function distanceStrip(g, reverse = false) {
  if (!g.places.length)
    return '<span class="strip empty" aria-hidden="true"></span>';
  const bins = new Uint16Array(64);
  const percent = (d) => Math.min(100, (100 * d) / radius);
  for (const p of g.places.slice(1)) bins[Math.round(percent(p.d) * 0.63)]++;
  const ticks = [];
  bins.forEach((n, i) => {
    if (n)
      ticks.push(
          `<i style="left:${((100 * i) / 63).toFixed(2)}%;opacity:${Math.min(0.72, 0.28 + Math.log2(n) * 0.14)}"></i>`,
      );
  });
  return `<span class="strip ${reverse ? "reverse" : ""}" aria-hidden="true">${ticks.join("")}<b style="left:${percent(g.places[0].d).toFixed(2)}%"></b></span>`;
}
function distanceAxis(reverse = false) {
  const marks = walkMode(radius)
      ? [0, ...walks.filter((d) => d <= radius)]
      : [0, radius / 2, radius];
  if (reverse) marks.reverse();
  return `<span class="strip-axis" aria-hidden="true">${marks.map((d) => "<span>" + (d ? (walkMode(radius) ? minutes(d) : dist(d)) : "Her") + "</span>").join("")}</span>`;
}
function distanceRow(g, i, win) {
  const nearest = g.places[0];
  return `<span class="journey side-${i}${win ? " lead" : ""}"><span class="nearest"><b>${nearest ? trip(nearest) : "Ingen treff"}</b><small>${nearest ? esc(nearest.name) : ""}</small></span>${distanceStrip(g, !i)}</span>`;
}
function tableHeader() {
  const [a, b] = reports.map((r) => esc(r.geo.title));
  if (measure === 1)
    return `<span class="axis-title"><b>${a}</b>${distanceAxis(true)}</span><small>${walkMode(radius) ? "Gangtid" : "Luftlinje"}</small><span class="axis-title"><b>${b}</b>${distanceAxis()}</span>`;
  return `<small>${measure === 0 ? "Poeng og nærmeste sted" : "Steder innen " + rangeText(radius)}</small><b>${a}</b><b>${b}</b>`;
}
function sideReading(g, i, win) {
  if (measure === 1) return distanceRow(g, i, win);
  const p = g.places[0];
  const sub =
      measure === 2
          ? g.score + " poeng"
          : !p
              ? "Ingen treff"
              : (measure === 0 ? trip(p) + " · " : "") + esc(p.name);
  return `<span class="reading side-${i} ${win ? "lead" : ""}"><b>${metricText(g)}</b><small>${sub}</small></span>`;
}
function breakdown(c) {
  return `<div class="breakdown" id="row-${c.i}">${reports
      .map((r, i) => {
        const g = r.groups[c.i],
            p = g.places[0];
        return `<div><small>${esc(r.geo.title)} · ${g.places.length} treff</small>
    <strong>${p ? esc(p.name) : "Ingen treff"}</strong>
    ${p && p.address ? `<p>${esc(p.address)}</p>` : ""}
    ${p ? button("go-nearest", trip(p) + " · Vis på kart", "pin", "link", `data-side="${i}" data-value="${c.i}"`) : ""}</div>`;
      })
      .join("")}</div>`;
}
function pairRows() {
  const max = Math.max(
      1,
      ...reports.flatMap((r) => r.groups.map((g) => g.places.length)),
  );
  return categories
      .map((c) => {
        const [a, b] = reports.map((r) => r.groups[c.i]);
        const v1 = value(a),
            v2 = value(b);
        const first = measure === 1 ? v1 < v2 : v1 > v2;

        const bars =
            measure !== 2
                ? ""
                : `<span class="balance" aria-hidden="true"><i style="--length:${v1 / max}"></i><i style="--length:${v2 / max}"></i></span>`;
        return `<div class="comparison-line"><button class="vs" data-action="expand" data-value="${c.i}" aria-expanded="${detail === c.i}">
   <span class="mid">${icon(c.id)}<span>${c.label}${priorityLabel(c)}</span>${icon("right")}</span>
   ${sideReading(a, 0, first)}${sideReading(b, 1, !first && v1 !== v2)}${bars}</button>
   ${detail === c.i ? breakdown(c) : ""}</div>`;
      })
      .join("");
}
function saveBtn(a, i = selected) {
  const marked = read("saved").some((x) => key(x) === key(a.geo));
  return smallBtn(
      "save",
      "bookmark",
      (marked ? "Fjern fra lagrede" : "Lagre nabolag") + " · " + esc(a.geo.title),
      active(marked) + ' data-value="' + i + '"',
  );
}
function valueInMinutes(p) {
  return Math.max(1, Math.ceil(p.d / 80));
}
const terms = categories.map((c) => c.label.toLowerCase());
function metricVerdict() {
  const [a, b] = reports;
  const names = reports.map((r) => esc(r.geo.title));
  if (measure === 2) {
    const n = a.places.length - b.places.length;
    const headline = n
        ? `${names[n > 0 ? 0 : 1]} har ${Math.abs(n) === 1 ? "ett sted mer" : Math.abs(n) + " flere steder"}`
        : "Like mange steder i begge nabolag";
    const gaps = categories
        .map((c, i) => ({ i, n: value(a.groups[i]) - value(b.groups[i]) }))
        .sort((p, q) => Math.abs(q.n) - Math.abs(p.n));
    const top = gaps[0];
    const insight = top.n
        ? `Størst forskjell innen ${terms[top.i]} med ${value(a.groups[top.i])} treff i ${names[0]} og ${value(b.groups[top.i])} i ${names[1]}.`
        : "Begge har like mange registrerte steder i hver kategori.";
    return { headline, insight };
  }
  if (measure === 1) {
    const wins = [0, 0];
    let ties = 0,
        top = null,
        gap = 0;
    for (const c of categories) {
      const x = a.groups[c.i],
          y = b.groups[c.i],
          l = value(x),
          r = value(y);
      if (!Number.isFinite(l) && !Number.isFinite(r)) continue;
      if (l === r) ties++;
      else wins[l < r ? 0 : 1]++;
      if (Number.isFinite(l) && Number.isFinite(r) && Math.abs(l - r) > gap) {
        gap = Math.abs(l - r);
        top = { i: c.i, x, y };
      }
    }
    const n = Math.max(...wins),
        winner = wins[1] > wins[0] ? 1 : 0;
    const headline =
        wins[0] === wins[1]
            ? n
                ? `Kortest vei i ${n} ${n === 1 ? "kategori" : "kategorier"} hver`
                : ties
                    ? "Like kort vei til de nærmeste stedene"
                    : "Ingen treff i noen av nabolagene"
            : `${names[winner]} har kortest vei i ${n} av 6 kategorier`;
    const sameKind = top && top.x.places[0].type === top.y.places[0].type;
    const insight = top
        ? sameKind
            ? `Til nærmeste ${kind[top.x.places[0].type].toLowerCase()} er det ${metricText(top.x)} fra ${names[0]} og ${metricText(top.y)} fra ${names[1]}.`
            : `Størst forskjell innen ${terms[top.i]}. Det er ${metricText(top.x)} fra ${names[0]} og ${metricText(top.y)} fra ${names[1]}.`
        : n
            ? "Noen kategorier har bare treff fra én av adressene."
            : ties
                ? "Avstandene er like etter avrunding. Antall steder kan variere."
                : "Prøv et større søkeområde.";
    return { headline, insight };
  }
  return scoreVerdict();
}
function scoreVerdict() {
  const [a, b] = reports;
  const lead = score(a, priorities) - score(b, priorities);
  const diffs = categories
      .map((c, i) => ({ c, delta: a.groups[i].score - b.groups[i].score }))
      .sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
  const higher = diffs.find((x) => x.delta > 0),
      lower = diffs.find((x) => x.delta < 0);
  // Only compare journey times when both destinations are of the same type.
  function advantage(r, other, i) {
    const x = r.groups[i].places[0],
        y = other.groups[i].places[0];
    const name = esc(r.geo.title);
    if (
        walkMode(radius) &&
        x &&
        y &&
        x.type === y.type &&
        valueInMinutes(x) < valueInMinutes(y)
    ) {
      return (
          name +
          " har kortere vei til " +
          kind[x.type].toLowerCase() +
          " (" +
          valueInMinutes(x) +
          " mot " +
          minutes(y.d) +
          ")."
      );
    }
    return name + " scorer høyere på " + terms[i] + ".";
  }
  const insight =
      higher && lower
          ? advantage(a, b, higher.c.i) + " " + advantage(b, a, lower.c.i)
          : higher || lower
              ? "Størst forskjell i " +
              terms[diffs[0].c.i] +
              ", med " +
              Math.abs(diffs[0].delta) +
              " poeng."
              : "Samme poengsum i alle seks kategorier.";
  const headline = lead
      ? esc(reports[lead > 0 ? 0 : 1].geo.title) +
      " får " +
      Math.abs(lead) +
      "&nbsp;poeng mer"
      : "Nabolagene får like mange poeng";
  return { headline, insight };
}
function comparison() {
  const [a, b] = reports;
  const { headline, insight } = metricVerdict();
  return `<div class="compare-book">
    <div class="book-tools">${button("finish", "Tilbake til " + esc(a.geo.title), "back")}
      <div class="distance">${radiusUI()}</div>
      <div>${button("adjust", "Tilpass", "adjust")}${smallBtn("share", "share", "Del sammenligningen")}</div>
    </div>
    <div class="verdict" aria-live="polite" aria-atomic="true"><h2 tabindex="-1">${headline}</h2><p>${insight}</p></div>
    <div class="portraits">
     ${reports
      .map(
          (r, i) => `<section class="portrait side-${i}">
        ${sampleMap(r, i)}
        <div class="neighbour">
          <h3>${esc(r.geo.title)}</h3>
          <p>${esc(addressOf(r.geo))}</p>
          <div class="port-actions">${button("select", "Vis kart", "map", "flat", 'data-value="' + i + '"')}${saveBtn(r, i)}</div>
        </div>
        <div class="total">${number(score(r, priorities))}<small>av 100</small><span>${r.places.length} steder</span></div>
       </section>`,
      )
      .join("")}
    </div>
    <div class="match-table ${measure === 1 ? "journeys" : ""}">
      <div class="metric-pick" role="group" aria-label="Sammenlign etter">${metrics.map((m, i) => button("measure", i === 1 && walkMode(radius) ? "Gangtid" : m, "", "option", active(i === measure) + ' data-value="' + i + '"')).join("")}</div>
      <div class="chart-help">Prikken viser nærmeste sted. Strekene viser andre steder innen ${rangeText(radius)}.</div>
      <div class="paired-labels">${tableHeader()}</div>
      <div id="pairRows">${pairRows()}</div>
      <div class="keep">${reports.map((r, i) => button("single", "Utforsk " + esc(r.geo.title), "arrow", "flat", 'data-value="' + i + '"')).join("")}</div>
    </div>${foot(true)}
  </div>`;
}
function foot(pair = false) {
  const a = current();
  const source = (r) => (r.local ? "Lokale kartdata" : "Nettdata");
  if (!pair)
    return `<div class="foot">
    <details><summary>${source(a)} · Kilder og metode</summary>
    <p>${walkMode(radius) ? "Anslått gangtid ved 80 m/min." : "Avstander i luftlinje."} Kartdata kan være ufullstendige.</p>
    <p>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · ${button("about", "Om poengene", "", "link")} · ${button("refresh", "Oppdater", "", "link")} · ${button("print", "Skriv ut", "", "link")}</p>
    </details></div>`;
  return `<div class="foot">
    <p>${pair ? reports.map((r, i) => esc(r.geo.title) + " · " + source(r)).join(" / ") : source(a)} · ${button("refresh", "Oppdater", "", "link")}</p>
    <p>${walkMode(radius) ? "Anslått gangtid ved 80 m/min." : "Avstander i luftlinje."} Kartdata kan være ufullstendige.</p>
    <p>${credit} · ${button("about", "Om poengene", "", "link")} · ${button("print", "Skriv ut", "", "link")}</p>
  </div>`;
}
function summary(a) {
  const n = score(a, priorities);
  const covered = a.groups.filter((g) => g.places.length);
  const furthest = Math.max(0, ...covered.map((g) => g.places[0].d));
  const verdict = !covered.length
      ? "Ingen registrerte steder"
      : covered.length === 6
          ? `Alle seks kategorier innen ${walkMode(radius) ? minutes(furthest) : dist(Math.ceil(furthest))}`
          : `${covered.length} av 6 kategorier innen ${rangeText(radius)}`;
  return `<div class="scoreline">
    <button title="Om poengene" data-action="about" aria-label="${n} av 100 poeng. Om poengene">${number(n)}<small>/100</small></button>
    <div><h3>${verdict}</h3><p>${a.places.length} ${a.places.length === 1 ? "sted" : "steder"}${covered.length === 6 ? " innen " + rangeText(radius) : " i området"}${priorities.length ? " · Tilpasset" : ""}</p></div>
  </div>
  <div class="subhead"><h3>Nærmeste steder</h3>${button("adjust", "Tilpass", "adjust", "flat")}</div>
  <div class="summary-axis">${distanceAxis()}</div>
  <div id="groups">${a.groups
      .map(
          (
              g,
          ) => `<button class="category" data-action="category" data-value="${g.i}" style="--color:${g.color};--order:${g.i}">
      ${ball(g)}<span class="detail"><strong>${g.label}${priorityLabel(g)}</strong>
      <span class="spot">${g.places.length ? `<span class="spot-name">${esc(g.places[0].name)}</span><span class="spot-trip"> · ${trip(g.places[0])}</span>` : "Ingen treff"}</span></span>
      ${distanceStrip(g)}
      <span class="metric" aria-label="${g.score} poeng">${g.score}</span>${icon("right")}</button>`,
      )
      .join("")}</div>`;
}
function placesUI(g) {
  return `<div class="group-head" style="--color:${g.color}">${ball(g)}<div><h3>${g.label}</h3>
      <p>${g.places.length} treff · ${walkMode(radius) ? "anslått gangtid" : "avstand i luftlinje"}</p></div><b>${g.score}<small>/100</small></b></div>
      <div id="locations">${g.places
      .slice(0, limit)
      .map(
          (
              p,
              i,
          ) => `<button class="place" data-action="place" data-value="${p.index}" style="--color:${g.color}">
      <span class="ordinal">${i + 1}</span><span class="detail"><strong>${esc(p.name)}</strong><span>${esc(p.address || (p.named ? kind[p.type] : "Adresse mangler"))}</span></span>
      <b>${trip(p)}</b>${icon("pin")}</button>`,
      )
      .join("")}</div>
      ${g.places.length > limit ? button("more", "Vis flere", "", "outline") : !g.places.length ? "<p>Øk søkeområdet for å finne flere steder.</p>" : ""}`;
}
function sidebar(a) {
  const g = a.geo,
      dual = reports.length === 2;
  return `<div id="paper">
    <div class="postcard">
      <div class="place-name"><h2 tabindex="-1">${esc(g.title)}</h2><div>${saveBtn(a)}${smallBtn("share", "share", "Del analyse")}</div></div>
      <p>${icon("pin")}${esc(addressOf(g))}</p>
      
    </div>
    <div class="distance mobile-radius">${radiusUI()}</div>
    ${category >= 0 ? button("overview", "Alle kategorier", "back", "flat return") + placesUI(a.groups[category]) : summary(a)}
    ${category < 0 ? '<p class="summary-help">Prikken viser nærmeste sted. Strekene viser andre steder.</p>' : ""}
    ${foot()}
  </div>
  <div class="bottom">${dual ? button("book", "Til sammenligning", "compare", "primary") : button("compare", "Sammenlign nabolag", "compare", "primary")}
    ${button("switch", "Vis kart", "map", "outline")}</div>`;
}
function controls() {
  const a = current(),
      dual = reports.length === 2;
  $("#tools").innerHTML = `<div class="distance">${radiusUI()}</div>
    ${dual ? '<div id="map-choices">' + reports.map((r, i) => button("select", esc(r.geo.title), "", "option", active(i === selected) + ' data-value="' + i + '"')).join("") + "</div>" : ""}
    <div class="filter-stack" hidden>${button("overview", "Alle steder", "", "all", active(category === -1))}${categories.map((c) => button("filter", c.label, c.id, "filter", `style="--color:${c.color}" data-value="${c.i}" ${active(category === c.i)}`)).join("")}</div>`;
  $("#sheet").innerHTML = `<div class="handle"></div><div class="sheet-info">
    <div><strong>${esc(a.geo.title)}</strong><p>${rangeText(radius)} · ${category >= 0 ? a.groups[category].label : a.places.length + " steder"}</p></div>
    ${button("switch", "Vis liste", "list", "primary")}</div>${dual ? button("book", "Til sammenligning", "compare", "flat") : ""}`;
  $("#filter-btn").innerHTML =
      category < 0
          ? icon("adjust") + "Alle steder"
          : icon(categories[category].id) + categories[category].label;
  $("#filter-btn").setAttribute("aria-expanded", "false");
}
function report() {
  const book = reports.length === 2 && !comparingMap;
  $("#results").classList.toggle("book", book);
  $("#results").classList.toggle("comparing", reports.length === 2);
  $("#results").classList.toggle("drill", category >= 0);
  $("#report").innerHTML = book ? comparison() : sidebar(current());
  if (book) drawThumbnails();
  else sampleObserver?.disconnect();
  controls();
}
function mobileView(on) {
  $("#results").classList.toggle("mapping", on && mobile());
  mapResize();
}
function display(mode = "push", mapFirst = false) {
  const first = $("#results").hidden;
  if (first) cover.closePopup();

  $("#landing").hidden = true;
  document
      .querySelectorAll(".pointed")
      .forEach((el) => el.classList.remove("pointed"));
  $("#results").hidden = false;
  document.body.classList.add("analyzed");
  $("#results").classList.toggle("entering", first);
  if (reports.length < 2) comparingMap = false;
  if (reports.length === 2 && category >= 0) comparingMap = true;
  report();
  $("#report").scrollTop = 0;
  mobileView(mapFirst);
  const book = $("#results").classList.contains("book");
  if (book) {
    disposeMap();
    $("#results").classList.remove("mapping");
  } else drawMap(current(), category, first && mode === "push" && !mobile());

  scrollTo(0, 0);
  if (!mapFirst) $("#report h2").focus({ preventScroll: true });
  else if (mobile()) $("#sheet .primary")?.focus({ preventScroll: true });
  updateLocation(mode);
}

function home(mode = "push") {
  sampleObserver?.disconnect();
  dismiss();
  disposeMap();
  reports = [];
  comparingMap = false;
  detail = -1;
  measure = 0;
  category = -1;
  selected = 0;
  chooseMode = false;
  document.body.classList.remove("analyzed");
  $("#results").classList.remove("mapping", "book", "comparing");
  $("#landing").hidden = false;
  $("#results").hidden = true;
  mountLanding();
  $("#report").replaceChildren();
  closeLists.forEach((close) => close());
  fields.forEach((input, i) => {
    input.value = "";
    entry[i] = null;
  });
  entryChanged();
  $("#radius").innerHTML = radiusUI();
  scrollTo(0, 0);
  updateLocation(mode);
}
function adjust() {
  const next = new Set(priorities);
  pop(
      "Hva er viktig for deg?",
      `<p>Valgte kategorier teller dobbelt i totalsummen. Valget gjelder begge nabolag når du sammenligner.</p>
    ${categories.map((c) => `<button class="pref" ${active(next.has(c.i))} data-value="${c.i}">${ball(c)}${c.label}<i>${icon("check")}</i></button>`).join("")}
    <div class="actions"><button class="primary" id="apply">Bruk valgene</button><button class="outline" id="reset">Nullstill</button></div>`,
  );
  const items = modal.querySelectorAll(".pref");
  items.forEach(
      (el, i) =>
          (el.onclick = () => {
            if (next.has(i)) next.delete(i);
            else next.add(i);
            el.setAttribute("aria-pressed", next.has(i));
          }),
  );
  $("#reset").onclick = () => {
    next.clear();
    items.forEach((el) => el.setAttribute("aria-pressed", false));
  };
  $("#apply").onclick = () => {
    priorities = [...next];
    dismiss();
    display("replace");
  };
}
function linkFor() {
  const url = new URL(location.href);
  url.search = "";
  url.hash = "";
  if (reports.length) {
    const params = new URLSearchParams();
    reports.forEach(({ geo: g }, i) =>
        params.set(
            i ? "b" : "a",
            JSON.stringify([
              g.title,
              g.address,
              +g.lat.toFixed(6),
              +g.lon.toFixed(6),
            ]),
        ),
    );
    params.set("r", radius);
    if (priorities.length) params.set("w", priorities.join(","));
    if (category >= 0) params.set("c", category);
    if (selected) params.set("s", "1");
    if (comparingMap) params.set("map", "1");
    if (measure && reports.length === 2) params.set("m", measure);
    if ($("#results").classList.contains("mapping")) params.set("view", "map");
    url.hash = params.toString();
  }
  return url.href;
}
function updateLocation(mode) {
  document.title =
      (reports.length
          ? reports.map((a) => a.geo.title).join(" og ")
          : "Hva har du rundt hjørnet?") + " – Nabolagsguiden";
  if (mode === "none") return;
  const url = reports.some((a) => a.geo.device)
      ? location.href.split(/[?#]/)[0]
      : linkFor();
  if (url === location.href) return;
  try {
    history[mode === "push" ? "pushState" : "replaceState"](null, "", url);
  } catch {}
}
async function restore() {
  dismiss();
  const params = new URLSearchParams(location.hash.slice(1));
  const legacy = new URL(location.href).searchParams.get("q");
  if (!params.get("a")) return legacy ? search(legacy) : home("none");
  try {
    const geos = ["a", "b"]
        .filter((k) => params.has(k))
        .map((k) => {
          const [title, address, lat, lon] = JSON.parse(params.get(k));
          const g = {
            title,
            address,
            lat,
            lon,
            device: title === "Min posisjon",
          };
          if (
              typeof title !== "string" ||
              typeof address !== "string" ||
              !isFiniteGeo(g) ||
              title.length > 180 ||
              address.length > 300
          )
            throw Error();
          return (
              [...presets, ...neighbourhoods].find((x) => key(x) === key(g)) ||
              (g.address.endsWith("° Ø") ? { ...g, area: true } : g)
          );
        });
    const r = +params.get("r"),
        c = +(params.get("c") ?? -1);
    priorities =
        params
            .get("w")
            ?.split(",")
            .map(Number)
            .filter((n) => categories[n]) || [];
    const which = params.get("s") === "1" && geos.length === 2 ? 1 : 0;
    measure = [0, 1, 2].includes(+params.get("m")) ? +params.get("m") : 0;
    comparingMap = params.has("map");
    const past = history.state;
    await run(
        geos[0],
        false,
        radii.includes(r) || walkMode(r) ? r : 1000,
        categories[c] ? c : -1,
        false,
        geos,
        "none",
        which,
    );
    if (current() && params.has("view") && mobile()) mobileView(true);
    if (current() && past?.y) {
      if (past.limit > 18) {
        limit = past.limit;
        report();
      }
      ($("#paper") || $("#report")).scrollTop = past.y;
      if (past.place != null)
        document
            .querySelector('.place[data-value="' + Number(past.place) + '"]')
            ?.classList.add("is-active");
    }
  } catch {
    home("replace");
    toast("Lenken kunne ikke åpnes.");
  }
}
window.onpopstate = restore;
async function share() {
  const a = current(),
      local = location.protocol === "file:";
  const text =
      reports
          .map(
              (r) =>
                  r.geo.address +
                  " · " +
                  score(r, priorities) +
                  "/100\n" +
                  r.groups
                      .map(
                          (c) =>
                              c.label +
                              " · " +
                              c.score +
                              " poeng, " +
                              c.places.length +
                              " treff",
                      )
                      .join("\n"),
          )
          .join("\n\n") +
      (walkMode(a.radius) ? "\nGangtid " : "\nRadius ") +
      rangeText(a.radius) +
      " · Nabolagsguiden · © OpenStreetMap";
  const value = local ? text : linkFor();
  try {
    await navigator.clipboard.writeText(value);
    toast(local ? "Resultatene er kopiert" : "Lenken er kopiert");
  } catch {
    pop(
        "Del analysen",
        "<p>Kopier " +
        (local ? "resultatene" : "lenken") +
        " nedenfor.</p><textarea readonly>" +
        esc(value) +
        "</textarea>",
    );
    modal.querySelector("textarea").select();
  }
}
document.addEventListener("click", (e) => {
  const el = e.target.closest("button[data-action]");
  if (!el) return;
  const i = +el.dataset.value,
      a = current(),
      showMap = $("#results").classList.contains("mapping");
  switch (el.dataset.action) {
    case "home":
      home();
      break;
    case "close":
      dismiss();
      break;
    case "about":
      about();
      break;
    case "saved":
      savedUI();
      break;
    case "open":
      openSearch(read(el.dataset.key)[i], chooseMode);
      break;
    case "remove": {
      const rows = read("saved");
      rows.splice(i, 1);
      write("saved", rows);
      updateCount();
      if (a) report();
      if (modal.querySelector("form")) askSearch(chooseMode);
      else savedUI();
      break;
    }
    case "clear":
      addressCache.clear();
      cache.clear();
      trees.clear();
      write("recent", []);
      try {
        localStorage.removeItem("nabolag_history");
      } catch {}
      if (modal.querySelector("details"))
        el.textContent = "Siste søk er slettet";
      else savedUI();
      break;
    case "radius":
      if (i !== radius) changeRange(i);
      break;
    case "pair": {
      const first = presets[i],
          second = presets[+el.dataset.other];
      run(first, true, radius, -1, false, [first, second]);
      break;
    }
    case "example":
      run(presets[i], dialog.open && chooseMode);
      break;

    case "category":
    case "filter":
    case "overview": {
      const next = el.dataset.action === "overview" || category === i ? -1 : i;
      keepPosition();
      category = next;
      limit = 18;
      display("push", showMap);
      break;
    }
    case "measure": {
      if (i === measure) break;
      measure = i;
      detail = -1;
      document
          .querySelectorAll(".metric-pick button")
          .forEach((b, n) => b.setAttribute("aria-pressed", n === i));
      $(".match-table").classList.toggle("journeys", measure === 1);
      $(".paired-labels").innerHTML = tableHeader();
      const { headline, insight } = metricVerdict();
      $(".verdict h2").innerHTML = headline;
      $(".verdict p").innerHTML = insight;
      focusSample(-1);
      $("#pairRows").innerHTML = pairRows();
      updateLocation("replace");
      break;
    }
    case "expand": {
      const row = el.parentElement,
          expanded = el.getAttribute("aria-expanded") === "true";
      $("#pairRows .breakdown")?.remove();
      $("#pairRows [aria-expanded=true]")?.setAttribute(
          "aria-expanded",
          "false",
      );
      detail = expanded ? -1 : i;
      focusSample(detail);
      if (!expanded) {
        row.insertAdjacentHTML("beforeend", breakdown(categories[i]));
        el.setAttribute("aria-expanded", "true");
        row.scrollIntoView({
          block: "nearest",
          behavior: reduced.matches ? "instant" : "smooth",
        });
      }
      break;
    }
    case "go-nearest":
      keepPosition();
      selected = +el.dataset.side;
      category = i;
      comparingMap = true;
      limit = 18;
      display("push", true);
      showPlace(current().groups[i].places[0]);
      break;
    case "more": {
      const y = $("#paper").scrollTop;
      const last = limit;
      limit += 24;
      report();
      $("#paper").scrollTop = y;
      $("#locations")?.children[last]?.focus({ preventScroll: true });
      break;
    }
    case "switch":
      if (!showMap) keepPosition();
      mobileView(!showMap);
      updateLocation(showMap ? "replace" : "push");
      break;
    case "map-filter": {
      const stack = $(".filter-stack");
      stack.hidden = !stack.hidden;
      el.setAttribute("aria-expanded", !stack.hidden);
      break;
    }
    case "center":
      centerMap();
      break;
    case "place":
      keepPosition();
      mobileView(true);
      if (mobile()) updateLocation("push");
      showPlace(a.places[i]);
      break;
    case "save": {
      const g = (reports[i] || a).geo,
          list = read("saved"),
          idx = list.findIndex((x) => key(x) === key(g));
      if (idx >= 0) list.splice(idx, 1);
      else list.unshift(g);
      if (write("saved", list)) {
        updateCount();
        el.setAttribute("aria-pressed", idx < 0);
        el.title =
            (idx < 0 ? "Fjern fra lagrede" : "Lagre nabolag") + " · " + g.title;
        el.setAttribute("aria-label", el.title);
        toast(idx >= 0 ? "Fjernet fra lagrede" : "Nabolaget er lagret");
      }
      break;
    }
    case "share":
      share();
      break;
    case "print":
      window.print();
      break;
    case "compare":
      askSearch(true);
      break;
    case "search":
      askSearch(false);
      break;
    case "select":
      keepPosition();
      selected = i;
      comparingMap = true;
      display(showMap ? "replace" : "push", true);
      break;
    case "book":
      category = -1;
      comparingMap = false;
      display("push");
      break;
    case "finish":
    case "single":
      reports = [reports[el.dataset.action === "finish" ? 0 : i] || a];
      selected = 0;
      category = -1;
      display();
      break;
    case "adjust":
      adjust();
      break;
    case "refresh":
      run(
          a.geo,
          false,
          radius,
          category,
          true,
          reports.map((x) => x.geo),
          "replace",
          selected,
      );
      break;
  }
});
function keepPosition() {
  try {
    history.replaceState(
        {
          y: ($("#paper") || $("#report")).scrollTop,
          limit,
          place: $(".place.is-active")?.dataset.value,
        },
        "",
    );
  } catch {}
}
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || dialog.open || !current()) return;
  if ($(".filter-stack:not([hidden])")) {
    $(".filter-stack").hidden = true;
    $("#filter-btn").setAttribute("aria-expanded", "false");
    $("#filter-btn").focus();
  } else if (map?._popup) map.closePopup();
  else if ($("#results").classList.contains("mapping")) {
    mobileView(false);
    updateLocation("replace");
  } else if (category >= 0) {
    category = -1;
    display("replace");
  }
});
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#tools,#filter-btn") && $(".filter-stack")) {
    $(".filter-stack").hidden = true;
    $("#filter-btn").setAttribute("aria-expanded", "false");
  }
});
for (const ev of ["pointerover", "focusin", "pointerout", "focusout"]) {
  $("#report").addEventListener(ev, (e) => {
    const pair = e.target.closest(".comparison-line");
    if (pair && !pair.contains(e.relatedTarget) && e.pointerType !== "touch") {
      focusSample(
          ev.endsWith("out") ? detail : +pair.querySelector(".vs").dataset.value,
      );
    }
    if (!map || mobile() || e.pointerType === "touch") return;
    const row = e.target.closest(".category,.place");
    if (!row || row.contains(e.relatedTarget)) return;
    if (ev.endsWith("out")) return clearHighlight();
    const i = +row.dataset.value;
    if (row.classList.contains("place")) highlightPlace(result.places[i]);
    else highlightGroup(i);
  });
}
let sheetStart;
$("#sheet").addEventListener("pointerdown", (e) => {
  sheetStart = e.clientY;
});
$("#sheet").addEventListener("pointerup", (e) => {
  if (sheetStart - e.clientY > 30 && mobile()) {
    mobileView(false);
    updateLocation("replace");
  }
  sheetStart = null;
});
restore();

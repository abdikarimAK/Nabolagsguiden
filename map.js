"use strict";
// Walking estimates. Each OSM way is a list of node IDs. Only shared nodes
// join ways, so paths crossing under bridges do not become intersections.
// Local metres per degree on the GRS80 ellipsoid (Kartverket ETRS89).
// Use the mean latitude of the segment so the inverse projection is symmetric.
const degree = Math.PI / 180;
function metreScale(lat) {
    const phi = lat * degree;
    const e2 = 0.0066943800229;
    const w = 1 - e2 * Math.sin(phi) ** 2;
    const n = (6378137 * degree) / Math.sqrt(w);
    return { east: n * Math.cos(phi), north: (n * (1 - e2)) / w };
}
const walks = [400, 800, 1200];
const walkMode = (r) => walks.includes(r);
const minutes = (m) => Math.max(1, Math.ceil(m / 80)) + " min";
const rangeText = (r) => (walkMode(r) ? minutes(r) : dist(r));
const trip = (p, r = radius) => (walkMode(r) ? minutes(p.d) : dist(p.d));
const cities = cityData.map(({ title, address, lat, lon }) => ({
    title,
    address,
    lat,
    lon,
    example: true,
}));
const otherCity = (g) =>
    cityData.findIndex((x) => x.lat === g.lat && x.lon === g.lon);
const localNetwork = (g) =>
    otherCity(g) >= 0
        ? otherCity(g) + 1
        : g.lat > 59.9122 && g.lat < 59.9308 && g.lon > 10.7123 && g.lon < 10.7777
            ? 0
            : -1;
const networkCache = new Map();
function decodeWays(n) {
    if (networkCache.has(n)) return networkCache.get(n);
    const buf = atob(footways[n]);
    let k = 0,
        la = 0,
        lo = 0;
    function read() {
        let x = 0,
            b,
            shift = 0;
        do {
            b = buf.charCodeAt(k++);
            x |= (b & 127) << shift;
            shift += 7;
        } while (b & 128);
        return (x >>> 1) ^ -(x & 1);
    }
    const pts = [],
        ways = [];
    while (k < buf.length) {
        const head = read(),
            way = [head & 1];
        for (let j = 0; j < head >> 1; j++) {
            const ref = read();
            if (ref) way.push(pts.length - ref);
            else {
                la += read();
                lo += read();
                way.push(pts.length);
                pts.push([la / 1e6, lo / 1e6]);
            }
        }
        ways.push(way);
    }
    const source = { pts, ways };
    networkCache.set(n, source);
    return source;
}
function parseWays(data) {
    const pts = [],
        ways = [],
        ids = new Map();
    for (const e of data.elements) {
        const t = e.tags || {};
        if (
            !e.geometry ||
            !e.nodes ||
            e.geometry.length !== e.nodes.length ||
            e.geometry.some(
                (p) => !Number.isFinite(p?.lat) || !Number.isFinite(p?.lon),
            ) ||
            [
                "private",
                "no",
                "customers",
                "delivery",
                "permit",
                "use_sidepath",
            ].includes(t.foot || t.access) ||
            (t.highway === "cycleway" &&
                !["yes", "official", "designated", "permissive"].includes(t.foot)) ||
            t.area === "yes" ||
            t.indoor === "yes" ||
            t.motorroad === "yes"
        )
            continue;
        const path = e.nodes.map((id, i) => {
            if (!ids.has(id)) {
                ids.set(id, pts.length);
                pts.push([e.geometry[i].lat, e.geometry[i].lon]);
            }
            return ids.get(id);
        });
        if (t["oneway:foot"] === "-1") path.reverse();
        ways.push([+["1", "yes", "-1"].includes(t["oneway:foot"]), ...path]);
    }
    return { pts, ways };
}
const trees = new Map();
async function walkingTree(g, signal, fetchLive, refresh = false) {
    const id = key(g);
    const saved = trees.get(id);
    if (saved && (!refresh || !fetchLive) && saved.expires > Date.now())
        return saved.tree;
    const n = refresh && fetchLive ? -1 : localNetwork(g);
    let data = n >= 0 ? decodeWays(n) : null;
    if (!data && fetchLive) {
        const q =
            '[out:json][timeout:20];way[highway~"^(footway|pedestrian|path|steps|cycleway|living_street|residential|service|tertiary|secondary|primary|unclassified|track)$"](around:1380,' +
            id +
            ");out geom;";
        for (const host of [
            "overpass.openstreetmap.fr",
            "overpass-api.de",
            "overpass.private.coffee",
        ]) {
            try {
                const res = await json(
                    "https://" + host + "/api/interpreter?data=" + encodeURIComponent(q),
                    signal,
                    12000,
                );
                if (!res.remark && res.elements?.length) {
                    data = parseWays(res);
                    break;
                }
            } catch (e) {
                if (signal.aborted) throw e;
            }
        }
    }
    if (!data) return null;
    if (signal.aborted) throw new DOMException("Avbrutt", "AbortError");
    const tree = shortestPaths(g, data);
    if (tree) {
        if (trees.size >= 3) trees.delete(trees.keys().next().value);
        trees.set(id, { tree, expires: n >= 0 ? Infinity : Date.now() + 1800000 });
    }
    return tree;
}
function shortestPaths(g, { pts, ways }) {
    // Project each vertex once. The graph, endpoints and displayed path then
    // use the same metres, including the short links to each street.
    const { east: sx, north: sy } = metreScale(g.lat);
    const slope = (-Math.tan(g.lat * degree) * degree) / 2;
    const eastAt = (lat) => sx * (1 + slope * (lat - g.lat));
    const project = (lat, lon) => [
        (lon - g.lon) * eastAt(lat),
        (lat - g.lat) * sy,
    ];
    const ll = ([x, y]) => {
        const lat = g.lat + y / sy;
        return [lat, g.lon + x / eastAt(lat)];
    };
    const xs = new Float64Array(pts.length),
        ys = new Float64Array(pts.length);
    for (let i = 0; i < pts.length; i++) {
        const [a, b] = pts[i];
        xs[i] = (b - g.lon) * eastAt(a);
        ys[i] = (a - g.lat) * sy;
    }
    const adj = new Map(),
        cells = new Map(),
        edges = [];
    function connect(i, j, d) {
        if (!adj.has(i)) adj.set(i, []);
        adj.get(i).push([j, d]);
    }
    const bucket = (v) => Math.floor(v / 65);
    for (const path of ways)
        for (let k = 2; k < path.length; k++) {
            const a = path[k - 1],
                b = path[k],
                x = xs[a],
                y = ys[a],
                dx = xs[b] - x,
                dy = ys[b] - y;
            // Bound work on large local extracts to the neighbourhood of interest.
            if (
                Math.max(
                    Math.abs(x + dx / 2) - Math.abs(dx / 2),
                    Math.abs(y + dy / 2) - Math.abs(dy / 2),
                ) > 1650
            )
                continue;
            const len = Math.hypot(dx, dy);
            if (!len) continue;
            connect(a, b, len);
            if (!path[0]) connect(b, a, len);
            const edge = { a, b, x, y, dx, dy, len, one: path[0] };
            edges.push(edge);
            for (
                let i = bucket(Math.min(x, x + dx));
                i <= bucket(Math.max(x, x + dx));
                i++
            )
                for (
                    let j = bucket(Math.min(y, y + dy));
                    j <= bucket(Math.max(y, y + dy));
                    j++
                ) {
                    const code = i * 1000 + j;
                    if (!cells.has(code)) cells.set(code, []);
                    cells.get(code).push(edge);
                }
        }
    // Snap each endpoint to a segment. The short links to that segment are estimates.
    function snap([x, y]) {
        let best = 62,
            hit;
        for (let i = bucket(x) - 1; i <= bucket(x) + 1; i++)
            for (let j = bucket(y) - 1; j <= bucket(y) + 1; j++)
                for (const edge of cells.get(i * 1000 + j) || []) {
                    const t = Math.max(
                        0,
                        Math.min(
                            1,
                            ((x - edge.x) * edge.dx + (y - edge.y) * edge.dy) / edge.len ** 2,
                        ),
                    );
                    const pt = [edge.x + edge.dx * t, edge.y + edge.dy * t],
                        gap = Math.hypot(pt[0] - x, pt[1] - y);
                    if (gap < best) {
                        best = gap;
                        hit = { pt, edge, t, gap };
                    }
                }
        return hit;
    }
    const start = snap([0, 0]);
    if (!start) return null;
    const costs = new Float64Array(pts.length).fill(Infinity),
        prev = new Int32Array(pts.length).fill(-1),
        queue = [];
    function relax(i, d, from = -1) {
        if (d >= costs[i] || d > 1600) return;
        costs[i] = d;
        prev[i] = from;
        let k = queue.length;
        queue.push(null);
        while (k > 0) {
            const up = (k - 1) >> 1;
            if (queue[up][0] <= d) break;
            queue[k] = queue[up];
            k = up;
        }
        queue[k] = [d, i];
    }
    const s = start.edge;
    if (!s.one) relax(s.a, start.gap + start.t * s.len);
    relax(s.b, start.gap + (1 - start.t) * s.len);
    let visited = 0;
    while (queue.length) {
        const [d, i] = queue[0],
            last = queue.pop();
        if (queue.length) {
            let k = 0;
            while (k * 2 + 1 < queue.length) {
                let j = k * 2 + 1;
                if (j + 1 < queue.length && queue[j + 1][0] < queue[j][0]) j++;
                if (queue[j][0] >= last[0]) break;
                queue[k] = queue[j];
                k = j;
            }
            queue[k] = last;
        }
        if (d !== costs[i]) continue;
        visited++;
        for (const [j, len] of adj.get(i) || []) relax(j, d + len, i);
    }
    if (visited < 3) return null;
    function route(p) {
        const end = snap(project(p.lat, p.lon));
        if (!end) return null;
        const { edge: e, t } = end;
        let i = e.a,
            d = costs[i] + e.len * t;
        const reverse = costs[e.b] + e.len * (1 - t);
        if (!e.one && reverse < d) {
            d = reverse;
            i = e.b;
        }
        if (e === s && (!e.one || t >= start.t)) {
            const direct = start.gap + Math.abs(t - start.t) * e.len;
            if (direct < d) {
                d = direct;
                i = -1;
            }
        }
        if (!isFinite(d)) return null;
        return {
            length: d + end.gap,
            points() {
                const path = [coords(p), ll(end.pt)];
                for (let j = i; j !== -1; j = prev[j]) path.push(pts[j]);
                path.push(ll(start.pt), coords(g));
                return path.reverse();
            },
        };
    }
    function area(r) {
        // Trace a small buffer around the portions of streets reached within the budget.
        // This contour is for display only. Counts use individual path lengths.
        const step = r / 60,
            width = 144,
            grid = new Uint8Array(width * width);
        function mark(x, y) {
            const u = Math.round(x / step) + 72,
                v = Math.round(y / step) + 72;
            for (let j = -2; j <= 2; j++)
                for (let i = -2; i <= 2; i++)
                    if (i * i + j * j <= 5) grid[(v + j) * width + u + i] = 1;
        }
        function paint(edge, from, to) {
            if (to < from) return;
            const n = Math.max(1, Math.ceil((((to - from) * edge.len) / step) * 1.6));
            for (let j = 0; j <= n; j++) {
                const f = from + ((to - from) * j) / n;
                mark(edge.x + edge.dx * f, edge.y + edge.dy * f);
            }
        }
        for (const e of edges) {
            const a = Math.min(1, (r - costs[e.a]) / e.len),
                b = e.one ? 1 : Math.max(0, 1 - (r - costs[e.b]) / e.len);
            if (a >= 0) paint(e, 0, a);
            if (b < 1 && b > a) paint(e, b, 1);
        }
        paint(
            s,
            s.one ? start.t : Math.max(0, start.t - (r - start.gap) / s.len),
            Math.min(1, start.t + (r - start.gap) / s.len),
        );
        const links = new Map();
        function line(i, j) {
            if (!links.has(i)) links.set(i, []);
            links.get(i).push(j);
        }
        grid.forEach((on, i) => {
            if (!on) return;
            if (!grid[i - width]) line(i, i + 1);
            if (!grid[i + 1]) line(i + 1, i + 1 + width);
            if (!grid[i + width]) line(i + 1 + width, i + width);
            if (!grid[i - 1]) line(i + width, i);
        });
        const loops = [];
        while (links.size) {
            const first = links.keys().next().value,
                ring = [];
            let i = first;
            do {
                ring.push([
                    ((i % width) - 72.5) * step,
                    (((i / width) | 0) - 72.5) * step,
                ]);
                const list = links.get(i),
                    j = list.pop();
                if (!list.length) links.delete(i);
                i = j;
            } while (i !== first && links.has(i));
            if (ring.length < 15) continue;
            loops.push(
                ring.map((p, k) =>
                    ll(
                        [0, 1].map((axis) =>
                            [-2, -1, 0, 1, 2].reduce(
                                (v, j) =>
                                    v + ring[(k + j + ring.length) % ring.length][axis] / 5,
                                0,
                            ),
                        ),
                    ),
                ),
            );
        }
        return loops.sort((a, b) => b.length - a.length);
    }
    return { route, area };
}

let frame = 0,
    transitioning = false,
    routeMark,
    previewToken = 0;
function stopRange() {
    cancelAnimationFrame(frame);
    frame = 0;
    transitioning = false;
}
function fitOptions() {
    return {
        paddingTopLeft: [24, map.comparing ? 135 : 90],
        paddingBottomRight: [24, mobile() ? 62 : 50],
        animate: false,
    };
}
function boundsFor(a) {
    return L.latLng(coords(a.geo)).toBounds(a.radius * 2.08);
}
function shape(a) {
    const opts = {
        className: "search-boundary",
        color: "#08775b",
        fillColor: "#039d78",
        fillOpacity: a.outline?.length ? 0.105 : 0.046,
        weight: a.outline ? 1.9 : 1.7,
        dashArray: a.outline ? null : "6 5",
        interactive: false,
        smoothFactor: 1.1,
    };
    return (
        a.outline
            ? L.polygon(a.outline, opts)
            : L.circle(coords(a.geo), { ...opts, radius: a.radius })
    ).addTo(map);
}
function visibleMap() {
    return !mobile() || $("#results").classList.contains("mapping");
}
// Radius is interpolated in metres. Geography and points share a single map transform.
function resizeArea(a, prior) {
    const view = map;
    stopRange();
    view.stop();
    view.closePopup();
    removeLocation();
    clearHighlight();
    const old = circle;
    map.setMinZoom(11);
    if (old) old.remove();
    circle = shape(a);
    const grow =
        !a.outline &&
        !prior.outline &&
        a.radius !== prior.radius &&
        !reduced.matches &&
        visibleMap();
    if (!grow) {
        centerMap();
        pins();
        return;
    }
    const increase = a.radius > prior.radius;
    if (increase) {
        centerMap();
        pins();
    } else {
        view.fitBounds(boundsFor(prior), fitOptions());
        result = prior;
        pins();
        result = a;
    }
    const markers = layer
        .getLayers()
        .map((m) => [m.getElement(), m.options.metres]);
    transitioning = true;
    let previous,
        elapsed = 0;
    function step(now) {
        if (map !== view || !transitioning) return;
        // A slow base-map repaint must not consume the whole expansion in one frame.
        elapsed += Math.min(96, Math.max(0, now - (previous ?? now)));
        previous = now;
        const t = reduced.matches ? 1 : Math.min(1, elapsed / 480);
        const k = t * t * (3 - 2 * t);
        const r = prior.radius + k * (a.radius - prior.radius);
        circle.setRadius(r);
        for (const [el, d] of markers)
            if (el) el.style.visibility = d <= r ? "" : "hidden";
        if (t < 1) frame = requestAnimationFrame(step);
        else {
            stopRange();
            if (!increase) centerMap();
            pins();
        }
    }
    // Paint the refitted map before starting the clock on a range change.
    circle.setRadius(prior.radius);
    for (const [el, d] of markers)
        if (el) el.style.visibility = d <= prior.radius ? "" : "hidden";
    frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(step);
    });
}
function drawRoute(p) {
    if (guideLine) guideLine.remove();
    guideLine = null;
    if (!map || !p?.route) return;
    const line = p.route.points();
    const options = {
        interactive: false,
        lineCap: "round",
        lineJoin: "round",
        smoothFactor: 0.45,
    };
    const ink = L.polyline(line, { ...options, color: "#0757b6", weight: 4.5 });
    guideLine = L.layerGroup([
        L.polyline(line, { ...options, weight: 8, color: "#fff", opacity: 0.9 }),
        ink,
    ]).addTo(map);
    if (!reduced.matches) {
        const el = ink.getElement(),
            len = el?.getTotalLength();
        if (len > 8)
            el.animate(
                [
                    { strokeDasharray: len + " " + len, strokeDashoffset: len },
                    { strokeDasharray: len + " " + len, strokeDashoffset: 0 },
                ],
                { duration: 350, easing: "ease-out" },
            );
    }
}
function measuredTrip(p) {
    // The primary value must always use the same metric as the active list.
    if (walkMode(result.radius))
        return "ca. " + minutes(p.d) + " til fots · " + dist(p.d);
    const direct = dist(p.d) + " i luftlinje";
    return p.route
        ? direct + " · ca. " + minutes(p.route.length) + " til fots"
        : direct;
}
function tooltipText(p) {
    return esc(p.name) + " · " + measuredTrip(p);
}
async function previewAddress(g, anchor) {
    const token = ++previewToken;
    const div = document.createElement("div");
    div.className = "map-card peek";
    div.innerHTML = `<b>${esc(g.title)}</b><p>${esc(g.address)}</p><div class="peek-counts" role="status">Henter steder …</div><button class="primary">Se resultatet ${icon("arrow")}</button>`;
    const pair = fields[0].value.trim() && !fields[1].value.trim();
    if (pair)
        div.querySelector("button").innerHTML =
            "Sammenlign adresser " + icon("arrow");
    div.querySelector("button").onclick = () => {
        if (pair && fields[0].value.trim()) {
            cover.closePopup();
            entry[1] = g;
            fields[1].value = g.title;
            entryChanged();
            submitEntry();
        } else run(g);
    };
    const popup = L.popup({
        maxWidth: 275,
        minWidth: 205,
        autoPan: !reduced.matches,
        autoPanPadding: [14, 16],
        className: "peek-box",
    })
        .setLatLng(anchor)
        .setContent(div)
        .openOn(cover);
    if (reduced.matches)
        cover.panTo(
            cover.unproject(
                cover
                    .project(anchor)
                    .subtract([
                        0,
                        Math.max(0, Math.min(120, cover.getSize().y * 0.5 - 32)),
                    ]),
            ),
            { animate: false },
        );
    if (!withinOslo(g, radius) || (walkMode(radius) && localNetwork(g) < 0)) {
        div.querySelector(".peek-counts").textContent =
            "Søk etter steder innen " + rangeText(radius);
        return;
    }
    try {
        const r = await load(g, radius, new AbortController().signal);
        if (token !== previewToken || !popup.isOpen()) return;
        div.querySelector(".peek-counts").innerHTML =
            `<strong>${r.places.length} steder innen ${rangeText(radius)}</strong>${r.groups
                .slice(0, 3)
                .map((c) => `<span>${c.label}<b>${c.places.length}</b></span>`)
                .join("")}`;
        popup.update();
    } catch {
        div.querySelector(".peek-counts").textContent =
            "Åpne analysen for å se detaljer.";
    }
}
function syncMotion() {
    const v = cover;
    if (v) {
        v.options.inertia = !reduced.matches;
        v.options.zoomAnimation = !reduced.matches;
        v.options.markerZoomAnimation = !reduced.matches;
        // Leaflet caches the zoom flag when creating the map.
        if (v.supportedZoomAnimation === undefined)
            v.supportedZoomAnimation = v._zoomAnimated;
        v._zoomAnimated = !reduced.matches && v.supportedZoomAnimation;
        if (reduced.matches) {
            v.stop();
            v.getContainer()
                .getAnimations({ subtree: true })
                .forEach((a) => a.cancel());
        }
    }
    if (map && result && circle && reduced.matches) {
        stopRange();
        if (!result.outline) circle.setRadius(result.radius);
        centerMap();
        pins();
    }
}
queueMicrotask(() => reduced.addEventListener("change", syncMotion));

// One projection and one style for the live map, bundled city extracts and thumbnails.
// The local cache stores just the geometry and names used by this style.
const tileMemory = new Map(),
    pendingTiles = new Map(),
    retryAt = new Map();
const tileSource = "https://tiles.openfreemap.org/planet";
let sourceInfo;
async function sourceURL() {
    if (!sourceInfo)
        sourceInfo = fetch(tileSource, {
            signal: AbortSignal.timeout?.(9000),
            referrerPolicy: "no-referrer",
        })
            .then((r) => r.json())
            .then((json) => {
                const pattern = json.tiles?.[0];
                if (!pattern?.startsWith(tileSource + "/"))
                    throw new Error("Ukjent kartkilde");
                return pattern;
            })
            .catch((e) => {
                sourceInfo = null;
                throw e;
            });
    return sourceInfo;
}
function decodeExtract([encoded, names]) {
    const raw = atob(encoded);
    let pos = 0;
    function read() {
        let k = 0,
            v = 0,
            b;
        do {
            b = raw.charCodeAt(pos++);
            v |= (b & 127) << k;
            k += 7;
        } while (b & 128);
        return v >>> 0;
    }
    const lines = Array.from({ length: 9 }, () =>
        Array.from({ length: read() }, () => {
            const points = new Int32Array(read());
            for (let i = 0; i < points.length; i++) {
                const n = read();
                points[i] = (i < 2 ? 0 : points[i - 2]) + ((n >>> 1) ^ -(n & 1));
            }
            return points;
        }),
    );
    return { lines, names };
}
function rememberTile(key, data) {
    if (tileMemory.size >= 128) tileMemory.delete(tileMemory.keys().next().value);
    tileMemory.set(key, data);
    return data;
}
function knownTile(key) {
    if (tileMemory.has(key)) return tileMemory.get(key);
    if (atlasTiles[key]) return rememberTile(key, decodeExtract(atlasTiles[key]));
}
function requestTile(key) {
    if (pendingTiles.has(key)) return pendingTiles.get(key);
    const task = (async () => {
        try {
            const [z, x, y] = key.split("/");
            const url = (await sourceURL())
                .replace("{z}", z)
                .replace("{x}", x)
                .replace("{y}", y);
            const reply = await fetch(url, {
                referrerPolicy: "no-referrer",
                signal: AbortSignal.timeout?.(14500),
            });
            if (!reply.ok) throw new Error("Kartdata mangler");
            return rememberTile(
                key,
                StreetData.read(new Uint8Array(await reply.arrayBuffer())),
            );
        } catch {
            retryAt.set(key, Date.now() + 15000);
            return null;
        } finally {
            pendingTiles.delete(key);
        }
    })();
    pendingTiles.set(key, task);
    return task;
}
function visibleTiles(center, zoom, w, h) {
    const origin = L.CRS.EPSG3857.latLngToPoint(L.latLng(center), zoom).subtract([
        w / 2,
        h / 2,
    ]);
    const tileWidth = 256 * 2 ** (zoom - 13);
    const tiles = [];
    for (
        let x = Math.floor(origin.x / tileWidth);
        x < (origin.x + w) / tileWidth;
        x++
    )
        for (
            let y = Math.floor(origin.y / tileWidth);
            y < (origin.y + h) / tileWidth;
            y++
        ) {
            const key = "13/" + x + "/" + y;
            tiles.push({
                key,
                left: x * tileWidth - origin.x,
                top: y * tileWidth - origin.y,
                width: tileWidth,
                data: knownTile(key),
            });
        }
    return tiles.sort(
        (a, b) =>
            Math.hypot(a.left + (tileWidth - w) / 2, a.top + (tileWidth - h) / 2) -
            Math.hypot(b.left + (tileWidth - w) / 2, b.top + (tileWidth - h) / 2),
    );
}
const palette = {
    ground: "#e9ebec",
    green: "#c9decf",
    water: "#bad6e3",
    road: "#fff",
    edge: "#ced4d6",
};
function paintAtlas(canvas, tiles, w, h, z, mini = false) {
    const ratio = mini
        ? 2
        : Math.min(window.devicePixelRatio || 1, 2, 4096 / w, 4096 / h);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.scale(ratio, ratio);
    ctx.fillStyle = palette.ground;
    ctx.fillRect(0, 0, w, h);
    const unit = Math.max(0.38, Math.min(4, 2 ** ((z - 13) * 0.76)));
    // Draw by road class across tile boundaries so bridges and casings line up.
    const layers = [
        [0, palette.green, 0],
        [1, palette.water, 0],
        [2, palette.water, 1.6],
        [3, palette.water, 4.6],
        [8, palette.edge, 6.9],
        [4, palette.road, z >= 15 ? 1 : 0],
        [5, palette.road, z >= 13.5 ? 1.55 : 0],
        [6, palette.road, 3.05],
        [7, palette.road, 4.35],
        [8, palette.road, 5.5],
    ];
    ctx.lineJoin = ctx.lineCap = "round";
    for (const [index, color, weight] of layers) {
        if (index > 1 && !weight) continue;
        ctx.lineWidth = Math.max(mini ? 0.52 : 0.8, weight * unit);
        ctx.strokeStyle = ctx.fillStyle = color;
        ctx.beginPath();
        for (const { left, top, width, data } of tiles) {
            if (!data) continue;
            const m = width / 4096;
            for (const line of data.lines[index]) {
                ctx.moveTo(left + line[0] * m, top + line[1] * m);
                for (let j = 2; j < line.length; j += 2)
                    ctx.lineTo(left + line[j] * m, top + line[j + 1] * m);
            }
        }
        if (weight) ctx.stroke();
        else ctx.fill();
    }
}
// Start the central tiles while the nearby places are being collected.
function prepareMap(g, metres) {
    if (!navigator.onLine) return;
    const width = 512;
    const zoom = Math.log2(
        (width * 40075016.69 * Math.cos((g.lat * Math.PI) / 180)) /
        (256 * metres * 2.6),
    );
    const center = coords(g);
    for (const t of visibleTiles(center, zoom, width, width)) {
        if (!t.data && !(retryAt.get(t.key) > Date.now())) requestTile(t.key);
    }
}
function drawExtract(canvas, center, z, w, h, mini = false) {
    const tiles = visibleTiles(center, z, w, h);
    const id = (canvas.revision = (canvas.revision || 0) + 1);
    let update = 0;
    function paint() {
        update = 0;
        if (canvas.revision !== id) return;
        paintAtlas(canvas, tiles, w, h, z, mini);
        if (!mini) {
            canvas.dataset.missing = tiles.filter((t) => !t.data).length;
            if (map && labels && result) addLabels();
        }
    }
    if (!mini) streetLayer.tiles = tiles;
    paint();
    for (const tile of tiles) {
        if (tile.data || !navigator.onLine || retryAt.get(tile.key) > Date.now())
            continue;
        requestTile(tile.key).then((data) => {
            if (canvas.revision !== id) return;
            if (!data) {
                if (!mini && tiles.every((t) => !t.data && !pendingTiles.has(t.key)))
                    toast("Kartbakgrunnen kunne ikke lastes. Prøv igjen.");
                return;
            }
            tile.data = data;
            if (!update) update = requestAnimationFrame(paint);
        });
    }
}
// Keep a single canvas in Leaflet's map pane. Reproject it while zooming, then
// redraw at screen resolution on arrival, including on high-density displays.
const StreetLayer = L.ImageOverlay.extend({
    _initImage() {
        this._image = L.DomUtil.create(
            "canvas",
            "leaflet-image-layer nabolag-streets" +
            (this._zoomAnimated ? " leaflet-zoom-animated" : ""),
        );
        this._image.setAttribute("aria-hidden", "true");
    },
    getEvents() {
        return {
            ...L.ImageOverlay.prototype.getEvents.call(this),
            moveend: this.render,
            drag: this.extendView,
            resize: this.render,
        };
    },
    extendView() {
        const view = this._map;
        const shifted = view
            .latLngToContainerPoint(this._bounds.getCenter())
            .distanceTo(view.getSize().divideBy(2));
        if (shifted > 75) this.render();
    },
    render() {
        const view = this._map,
            size = view.getSize();
        if (!size.x || !size.y || !view.getContainer().getClientRects().length)
            return;
        const pad = 96,
            w = size.x + 2 * pad,
            h = size.y + 2 * pad;
        this.setBounds(
            L.latLngBounds(
                view.containerPointToLatLng([-pad, -pad]),
                view.containerPointToLatLng([size.x + pad, size.y + pad]),
            ),
        );
        drawExtract(this._image, view.getCenter(), view.getZoom(), w, h);
    },
    names() {
        const places = [],
            roads = [],
            seen = new Set();
        for (const t of this.tiles || []) {
            if (!t.data) continue;
            const [, x, y] = t.key.split("/").map(Number);
            for (const [name, u, v, angle] of t.data.names) {
                if (seen.has(name) || u < 0 || u >= 4096 || v < 0 || v >= 4096)
                    continue;
                const p = L.CRS.EPSG3857.pointToLatLng(
                    L.point((x + u / 4096) * 256, (y + v / 4096) * 256),
                    13,
                );
                if (!this._map.getBounds().contains(p)) continue;
                seen.add(name);
                if (angle == null) places.push([name, p.lat, p.lng]);
                else roads.push([name, p.lat, p.lng, angle]);
            }
        }
        return { places, roads };
    },
});
let streetLayer;
// Render two previews from the same street cache. The walking paths, outlines
// and home pins all share the canvas projection, even after a screen rotation.
let sampleObserver;
function drawThumbnails() {
    sampleObserver?.disconnect();
    const observers = [];
    for (const canvas of document.querySelectorAll("canvas[data-sample]")) {
        const r = reports[+canvas.dataset.sample];
        const panel = canvas.parentElement,
            svg = panel.querySelector("svg");
        function redraw() {
            const w = panel.clientWidth,
                h = panel.clientHeight;
            if (!w || !h) return;
            const reach = Math.min(w, h) * 0.43;
            const z = Math.log2(
                (reach * 40075016.69 * Math.cos((r.geo.lat * Math.PI) / 180)) /
                (256 * r.radius),
            );
            const project = (ll) => L.CRS.EPSG3857.latLngToPoint(L.latLng(ll), z);
            const offset = project(coords(r.geo)).subtract([w / 2, h / 2]);
            const point = (ll) => project(ll).subtract(offset);
            const path = (points) =>
                points
                    .map((ll) => {
                        const p = point(ll);
                        return p.x.toFixed(1) + "," + p.y.toFixed(1);
                    })
                    .join(" ");
            drawExtract(canvas, coords(r.geo), z, w, h, true);
            svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
            const shape = r.outline?.length
                ? `<path d="${r.outline.map((ring) => "M" + path(ring) + "Z").join("")}" fill-rule="evenodd"/>`
                : `<circle cx="${w / 2}" cy="${h / 2}" r="${reach}" stroke-dasharray="4 3"/>`;
            svg.innerHTML = `<g fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.5">${shape}</g>
     <g class="sample-path"></g>
     <circle cx="${w / 2}" cy="${h / 2}" r="${h > 90 ? 6 : 4}" fill="currentColor" stroke="white" stroke-width="2"/>`;
            canvas.mark = (i) => {
                const holder = svg.querySelector(".sample-path");
                const p = r.groups[i]?.places[0];
                if (!p || h < 90) {
                    holder.replaceChildren();
                    return;
                }
                const end = point(coords(p));
                const points =
                    walkMode(r.radius) && p.route
                        ? p.route.points()
                        : [coords(r.geo), coords(p)];
                holder.innerHTML = `<polyline points="${path(points)}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" ${walkMode(r.radius) ? "" : 'stroke-dasharray="3 3"'}/>
       <circle cx="${end.x}" cy="${end.y}" r="6" stroke="currentColor" stroke-width="3" fill="white"/>`;
            };
            canvas.mark(detail);
        }
        canvas.redraw = redraw;
        observers.push(canvas);
    }
    sampleObserver = new ResizeObserver((items) =>
        items.forEach((item) => item.target.redraw()),
    );
    observers.forEach((c) => sampleObserver.observe(c));
}
function focusSample(index) {
    for (const c of document.querySelectorAll("canvas[data-sample]"))
        c.mark?.(index);
}
const credit =
    '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let map, layer, labels, circle, result, filter;
const coords = (p) => [p.lat, p.lon];
function disposeMap() {
    stopRange();
    if (map) {
        clearHighlight();
        removeLocation();
        map.off("moveend", pins);
        map.off("movestart", clearHighlight);
        map.stop();
        map.closePopup();
        map.eachLayer((item) => {
            if (item !== streetLayer) map.removeLayer(item);
        });
        labelsInUse = [];
    }
    map = layer = labels = circle = result = null;
}
function mapResize() {
    if (map) map.invalidateSize({ pan: false });
}
function centerMap() {
    if (!map) return;
    map.closePopup();
    map.fitBounds(boundsFor(result), fitOptions());
}
function placePopup(p) {
    const url =
        "https://www.google.com/maps/dir/?api=1&origin=" +
        key(result.geo) +
        "&destination=" +
        key(p) +
        "&travelmode=walking";
    return `<div class="map-card"><small style="color:${p.c.color}">${p.c.label}</small><b>${esc(p.name)}</b><p>${esc(p.address || kind[p.type])} · ${measuredTrip(p)}</p>
    <a href="${url}" rel="noopener noreferrer" target="_blank">Se gangrute ${icon("up")}</a></div>`;
}
let activeMark,
    preview,
    guideLine,
    homePin,
    located,
    labelsInUse = [];
function clearHighlight() {
    if (!map) return;
    if (preview) preview.remove();
    if (guideLine) guideLine.remove();
    preview = guideLine = null;
    $("#map").classList.remove("highlight", "previewing");
    document
        .querySelectorAll(".lit,.focused")
        .forEach((el) => el.classList.remove("lit", "focused"));
}
function highlightGroup(i) {
    clearHighlight();
    const closest = result?.groups[i]?.places[0];
    if (!closest || map._popup?.isOpen()) return;
    if (map.getBounds().contains(coords(closest))) {
        highlightPlace(closest);
        preview?.getElement()?.querySelector(".chosen")?.classList.add("lit");
    } else {
        const marks = $("#map").querySelectorAll('[data-group="' + i + '"]');
        if (marks.length) $("#map").classList.add("highlight");
        marks.forEach((el) => el.classList.add("lit"));
    }
}
function linkToRow(p) {
    const query =
        filter < 0
            ? '.category[data-value="' + p.c.i + '"]'
            : '.place[data-value="' + p.index + '"]';
    $(query)?.classList.add("focused");
}
function highlightPlace(p) {
    clearHighlight();
    if (!p || !map || map._popup?.isOpen()) return;
    const ll = coords(p),
        pos = map.latLngToContainerPoint(ll);
    if (!map.getBounds().contains(ll)) return;
    $("#map").classList.add("previewing");
    const below =
        pos.y < 130 || (p.lat < result.geo.lat && pos.y < map.getSize().y - 108);
    const mark = markerShape(p, 0, true);
    preview = L.marker(ll, {
        icon: mark,
        interactive: false,
        keyboard: false,
        zIndexOffset: 5000,
    }).addTo(map);
    preview
        .bindTooltip(tooltipText(p), {
            permanent: true,
            offset: [0, below ? 22 : -32],
            direction: below ? "bottom" : "top",
            className: "hint",
        })
        .openTooltip();
    drawRoute(p);
}
function markerShape(p, rank = 0, focus = false, label = "") {
    const html = `<span class="waypoint ${focus ? "chosen" : ""}" data-group="${p.c.i}" style="--color:${p.c.color};--delay:${Math.min(rank, 16) * 23}ms">
    <i>${filter >= 0 && !focus ? result.groups[filter].places.indexOf(p) + 1 : icon(p.c.id)}</i>
    ${label ? "<b>" + esc(label) + "</b>" : ""}</span>`;
    return L.divIcon({
        className: "dot",
        iconSize: [38, 38],
        iconAnchor: [19, 19],
        html,
    });
}
function removeLocation() {
    if (activeMark) activeMark.remove();
    activeMark = null;
    located = null;
    if (routeMark) routeMark.remove();
    routeMark = null;
    document
        .querySelectorAll(".place.is-active")
        .forEach((n) => n.classList.remove("is-active"));
}
// Leaflet's automatic padding does not account for the controls outside
// its container. Fit the measured card even when animation is disabled.
function fitPhonePopup(view, pop) {
    const card = pop.getElement();
    const box = card.getBoundingClientRect();
    const area = view.getContainer().getBoundingClientRect();
    const controls = [
        ...document.querySelectorAll(
            "#tools .distance, #map-choices, #filter-btn, .center-map, #map .leaflet-control-zoom",
        ),
    ];
    const zoom = controls.find((c) =>
        c.classList.contains("leaflet-control-zoom"),
    );
    const top =
        Math.max(
            area.top,
            ...controls
                .filter((c) => c !== zoom)
                .map((c) => c.getBoundingClientRect().bottom),
        ) + 8;
    const maxTop = area.bottom - box.height - 60;
    const aboveZoom =
        (zoom?.getBoundingClientRect().top ?? area.bottom) - box.height - 8;
    const limit = aboveZoom >= top ? Math.min(aboveZoom, maxTop) : maxTop;
    const target = Math.max(
        area.top + 8,
        Math.min(Math.max(box.top, top), limit),
    );
    const left = Math.max(
        area.left + 8,
        Math.min(box.left, area.right - box.width - 8),
    );
    view.panBy([box.left - left, box.top - target], { animate: false });

    // On very short screens there may be no space between the controls.
    // Temporarily set aside only the ones that would cover the open card.
    function avoidOverlap() {
        const r = card.getBoundingClientRect();
        for (const c of controls) {
            const b = c.getBoundingClientRect();
            c.style.visibility =
                b.left < r.right + 4 &&
                b.right > r.left - 4 &&
                b.top < r.bottom + 4 &&
                b.bottom > r.top - 4
                    ? "hidden"
                    : "";
        }
    }
    avoidOverlap();
    view.on("moveend", avoidOverlap);
    pop.once("remove", () => {
        view.off("moveend", avoidOverlap);
        for (const c of controls) c.style.visibility = "";
    });
}
function showPlace(p, zoom = true) {
    if (!map || !p) return;
    const view = map;
    clearHighlight();
    mapResize();
    map.closePopup();
    removeLocation();
    const ll = coords(p);
    const frameRoute = zoom && p.route && map.getSize().y > 520;
    const below = frameRoute && p.lat < result.geo.lat;
    located = p;
    const row = $('.place[data-value="' + p.index + '"]');
    if (row) {
        row.classList.add("is-active");
        if (!mobile() && !zoom)
            row.scrollIntoView({
                block: "nearest",
                behavior: reduced.matches ? "instant" : "smooth",
            });
    }
    activeMark = L.marker(ll, {
        icon: markerShape(p, 0, true),
        interactive: false,
        keyboard: false,
        zIndexOffset: 4000,
    }).addTo(map);
    function open() {
        if (view !== map || located !== p) return;
        const pop = L.popup({
            offset: [0, -15],
            maxWidth: 245,
            minWidth: 175,
            autoPanPaddingTopLeft: [16, reports.length === 2 ? 155 : 90],
            autoPanPaddingBottomRight: [18, mobile() ? 60 : 38],
            closeButton: true,
            className: below ? "below-pin" : "",
            autoPan: !mobile() && !reduced.matches && !below,
        })
            .setLatLng(ll)
            .setContent(placePopup(p));
        pop.once("remove", () => {
            if (located === p) removeLocation();
        });
        if (p.route) {
            drawRoute(p);
            routeMark = guideLine;
            guideLine = null;
        }
        pop.openOn(view);
        if (mobile()) fitPhonePopup(view, pop);
    }
    if (zoom) {
        let z = Math.min(18, Math.max(map.getZoom(), 16.75));
        let center = map.unproject(
            map.project(ll, z).subtract([0, Math.min(120, map.getSize().y * 0.24)]),
            z,
        );
        if (frameRoute) {
            // Leave room for the popup on the side away from the origin.
            const bounds = L.latLngBounds(p.route.points()),
                size = map.getSize();
            const top = (map.comparing ? 150 : 95) + (below ? 30 : 215);
            const bottom = below ? 245 : 70;
            const edge = Math.min(160, size.x / 2 - 8);
            z = Math.min(
                18,
                Math.max(
                    map.getMinZoom(),
                    map.getBoundsZoom(bounds, false, [edge + 40, top + bottom]),
                ),
            );
            const mid = map
                .project(bounds.getNorthWest(), z)
                .add(map.project(bounds.getSouthEast(), z))
                .divideBy(2);
            const dest = map.project(ll, z);
            const span = size.x / 2 - edge;
            mid.x = Math.max(dest.x - span, Math.min(dest.x + span, mid.x));
            mid.y += (bottom - top) / 2;
            center = map.unproject(mid, z);
        }
        if (reduced.matches) {
            map.setView(center, z, { animate: false });
            open();
        } else {
            map.stop();
            map.once("moveend", open);
            map.flyTo(center, z, { duration: 0.52 });
        }
    } else open();
}
function pins() {
    if (!map || transitioning) return;
    clearHighlight();
    layer.clearLayers();
    const area = map.getBounds(),
        size = map.getSize();
    const excluded = [map.latLngToContainerPoint(coords(result.geo))];
    const gap =
        map.getZoom() >= 16.7
            ? 48
            : mobile()
                ? 67
                : Math.max(78, Math.min(131, size.y / 6.2));
    const groups = filter < 0 ? result.groups : [result.groups[filter]];
    const queues = groups.map((g) =>
        g.places.filter((p) => area.contains(coords(p))),
    );
    const display = [];
    while (queues.some((q) => q.length)) {
        for (const q of queues) {
            let p, pt;
            while (q.length) {
                const next = q.shift();
                pt = map.latLngToContainerPoint(coords(next));
                if (
                    pt.x < 22 ||
                    pt.y < 24 ||
                    pt.x > size.x - 24 ||
                    pt.y > size.y - 22 ||
                    (pt.y < (map.comparing ? 130 : 82) &&
                        Math.abs(pt.x - size.x / 2) < 204) ||
                    (pt.x > size.x - 76 && (pt.y < 113 || pt.y > size.y - 190))
                )
                    continue;
                if (
                    excluded[0].distanceTo(pt) >= 60 &&
                    excluded.every(
                        (o, i) =>
                            o.distanceTo(pt) >= (i === 0 ? Math.max(49, gap * 0.64) : gap),
                    )
                ) {
                    p = next;
                    break;
                }
            }
            if (!p) continue;
            excluded.push(pt);
            display.push({ p, pt });
        }
    }
    labelsInUse = excluded.slice();
    const labelled = [];
    display.forEach(({ p, pt }, i) => {
        let label = "";
        if (
            filter < 0 &&
            p.named &&
            !mobile() &&
            p.name.length <= 23 &&
            labelled.length < 9 &&
            pt.y > 115 &&
            pt.y < size.y - 64
        ) {
            const textCenter = pt.add([0, 12]),
                r = 12 + p.name.length * 3;
            if (
                pt.x > r &&
                pt.x < size.x - r &&
                labelled.every((o) => o.distanceTo(pt) > 128) &&
                excluded.every(
                    (o) =>
                        o === pt ||
                        Math.abs(o.x - pt.x) > r + 25 ||
                        Math.abs(o.y - pt.y) > 65,
                )
            ) {
                label = p.name;
                labelled.push(pt);
                labelsInUse.push(textCenter);
            }
        }
        const marker = L.marker(coords(p), {
            icon: markerShape(p, i, false, label),
            title: p.name + " · " + trip(p),
            metres: p.d,
            keyboard: false,
            riseOnHover: true,
        })
            .on("click", () => showPlace(p, false))
            .on("mouseover", () => {
                if (!mobile()) {
                    linkToRow(p);
                    marker.getElement()?.querySelector("span").classList.add("lit");
                }
            })
            .on("mouseout", () => {
                marker.getElement()?.querySelector("span").classList.remove("lit");
                document
                    .querySelectorAll(".focused")
                    .forEach((n) => n.classList.remove("focused"));
            })
            .addTo(layer);
        if (!mobile() && !label)
            marker.bindTooltip(tooltipText(p), {
                className: "hint",
                direction: "top",
                offset: [0, -22],
            });
    });
    addLabels();
}

function addLabels() {
    labels.clearLayers();
    const occupied = labelsInUse.slice();
    const { places, roads } = streetLayer.names();
    const oslo = withinOslo(result.geo, 0);
    for (const [name, lat, lon] of oslo ? districts : places) {
        const pt = map.latLngToContainerPoint([lat, lon]);
        const edge = map.getSize();
        if (
            pt.x < name.length * 4 ||
            pt.x > edge.x - name.length * 4 ||
            pt.y < 12 ||
            pt.y > edge.y - 32 ||
            (pt.x > edge.x - 72 && (pt.y < 96 || pt.y > edge.y - 176)) ||
            (Math.abs(pt.x - edge.x / 2) < 235 &&
                pt.y < (map.comparing ? 140 : 88)) ||
            !map.getBounds().contains([lat, lon]) ||
            occupied.some(
                (a) => Math.abs(a.x - pt.x) < 140 && Math.abs(a.y - pt.y) < 62,
            )
        )
            continue;
        occupied.push(pt);
        L.marker([lat, lon], {
            icon: L.divIcon({
                html: esc(name),
                className: "district",
                iconSize: [160, 20],
            }),
            interactive: false,
            keyboard: false,
            zIndexOffset: -3000,
        }).addTo(labels);
    }
    if (map.getZoom() < 14.85) return;
    const area = map.getBounds();
    for (const [name, lat, lon, angle] of oslo ? streets : roads) {
        if (!area.contains([lat, lon])) continue;
        const pt = map.latLngToContainerPoint([lat, lon]);
        if (occupied.some((a) => a.distanceTo(pt) < 108)) continue;
        occupied.push(pt);
        const html =
            '<span style="transform:rotate(' +
            angle +
            'deg)">' +
            esc(name) +
            "</span>";
        L.marker([lat, lon], {
            icon: L.divIcon({ html, className: "street", iconSize: [160, 20] }),
            keyboard: false,
            interactive: false,
            zIndexOffset: -3000,
        }).addTo(labels);
    }
}
function drawMap(a, cat, arrival) {
    const prior = result;
    const same =
        map &&
        prior &&
        key(prior.geo) === key(a.geo) &&
        map.comparing === (reports.length === 2);
    const changed = filter !== cat;
    filter = cat;
    if (same) {
        result = a;
        if (prior.radius !== a.radius) resizeArea(a, prior);
        else {
            if (transitioning) {
                stopRange();
                if (!a.outline) circle.setRadius(a.radius);
            }
            removeLocation();
            map.closePopup();
            if (changed) {
                map.stop();
                centerMap();
            }
            pins();
        }
        limitZoom();
        return;
    }
    disposeMap();
    const origin = cover.getCenter(),
        previousZoom = cover.getZoom();
    mountResults();
    map = cover;
    result = a;
    map.comparing = reports.length === 2;
    circle = shape(a);
    centerMap();
    const destination = map.getCenter(),
        endZoom = map.getZoom();
    limitZoom();
    const home = L.divIcon({
        className: "house",
        iconSize: [43, 43],
        popupAnchor: [0, -18],
        html: "<span>" + icon("home") + "</span>",
    });
    L.marker(coords(a.geo), {
        icon: home,
        title: a.geo.title,
        zIndexOffset: 3000,
    })
        .addTo(map)
        .bindPopup("<b>" + esc(a.geo.title) + "</b><br>" + esc(a.geo.address), {
            autoPan: !reduced.matches,
        });
    if (map.comparing) {
        const other = reports[1 - selected].geo;
        L.marker(coords(other), {
            icon: L.divIcon({
                className: "other house",
                iconSize: [36, 36],
                html: selected ? "A" : "B",
            }),
            title: other.title,
            zIndexOffset: 2100,
        })
            .on("click", () => {
                selected = 1 - selected;
                display("replace", true);
            })
            .addTo(map);
    }
    layer = L.layerGroup().addTo(map);
    labels = L.layerGroup().addTo(map);
    map.on("moveend", pins);
    if (
        arrival &&
        !reduced.matches &&
        a.radius < 2000 &&
        map.distance(origin, coords(a.geo)) < 4200
    ) {
        map.setView(origin, Math.max(previousZoom, map.getMinZoom()), {
            animate: false,
        });
        layer.clearLayers();
        labels.clearLayers();
        map.flyTo(destination, endZoom, { duration: 0.73, animate: true });
    } else pins();

    map.on("movestart", clearHighlight);
}
window.addEventListener("resize", () => {
    if (map) {
        $("#results").classList.toggle(
            "mapping",
            mobile() && $("#results").classList.contains("mapping"),
        );
        stopRange();
        if (!result.outline) circle.setRadius(result.radius);
        mapResize();
        map.setMinZoom(11);
        centerMap();
        limitZoom();
    }
});
function limitZoom() {
    const shortest = Math.min(map.getSize().x, map.getSize().y);
    if (shortest < 1) return;
    const lat = result.geo.lat;
    const z = Math.log2(
        (shortest * 40075016.69 * Math.cos((lat * Math.PI) / 180)) / (256 * 7600),
    );
    map.setMinZoom(Math.max(11.25, Math.min(z, map.getZoom())));
}

// One persistent Leaflet map. Move its container between the two layouts,
// keeping the same base layer, pan/zoom controls and in-memory tile cache.
let cover, picked, mountResults, mountLanding;
function initCover() {
    const area = [
        [59.837, 10.55],
        [60.006, 10.94],
    ];
    const atlas = (cover = L.map("atlas", {
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
        fadeAnimation: false,
        zoomSnap: 0.01,
        maxZoom: 17,
        minZoom: 11,
        zoomAnimation: !reduced.matches,
        markerZoomAnimation: !reduced.matches,
        inertia: !reduced.matches,
        dragging: !matchMedia("(pointer: coarse)").matches,
    }));
    atlas.setMaxBounds(area);
    streetLayer = new StreetLayer("", area, {
        attribution: credit,
        pane: "tilePane",
    });
    L.control.attribution({ prefix: false }).addTo(atlas);
    L.control.scale({ imperial: false, maxWidth: 96 }).addTo(atlas);
    L.control
        .zoom({
            position: "bottomright",
            zoomInTitle: "Zoom inn",
            zoomOutTitle: "Zoom ut",
        })
        .addTo(atlas);
    const landingLayers = L.layerGroup().addTo(atlas);
    const labels = L.layerGroup().addTo(landingLayers);
    const tags = presets.slice(0, 3).map((g, i) => {
        const tag = document.createElement("button");
        tag.className = "map-name";
        tag.setAttribute("aria-label", "Utforsk " + g.title);
        tag.innerHTML = "<span>" + esc(g.title) + icon("arrow") + "</span>";
        L.DomEvent.disableClickPropagation(tag);
        tag.onclick = () => previewAddress(g, coords(g));
        for (const ev of ["mouseenter", "focus"])
            tag.addEventListener(ev, () => tag.classList.add("pointed"));
        for (const ev of ["mouseleave", "blur"])
            tag.addEventListener(ev, () => tag.classList.remove("pointed"));
        const m = L.marker(coords(g), {
            keyboard: false,
            icon: L.divIcon({
                className: "city-pin city-" + i,
                iconSize: [1, 1],
                iconAnchor: [0, 0],
                html: tag,
            }),
        }).addTo(landingLayers);
        return m;
    });
    function label() {
        if ($("#landing").hidden) return;
        labels.clearLayers();
        const { x: w, y: h } = atlas.getSize();
        const small = w < 540;
        const occupied = tags.map((m) => {
            const p = atlas.latLngToContainerPoint(m.getLatLng());
            return { x: p.x, y: p.y - 22, w: small ? 61 : 94, h: 46 };
        });
        const regions = [
            ["Oslo", 59.9125, 10.738, "capital"],
            ["Oslofjorden", 59.894, 10.72, "water"],
            ...districts,
        ];
        for (const [name, lat, lon, cls = ""] of regions) {
            if (presets.some((g) => g.title === name)) continue;
            const { x, y } = atlas.latLngToContainerPoint([lat, lon]);
            const width =
                cls === "capital" ? 50 : name.length * (small ? 3.9 : 4.7) + 6;
            if (
                x < width + 4 ||
                x > w - width - 4 ||
                y < 20 ||
                y > h - 34 ||
                (x > w - 72 && (y < 88 || y > h - 140)) ||
                occupied.some(
                    (q) =>
                        Math.abs(q.x - x) < q.w + width && Math.abs(q.y - y) < q.h + 19,
                )
            )
                continue;
            occupied.push({ x, y, w: width + 14, h: small ? 20 : 32 });
            L.marker([lat, lon], {
                icon: L.divIcon({
                    className: "district " + cls,
                    iconSize: [180, 34],
                    html: esc(name),
                }),
                interactive: false,
                keyboard: false,
                zIndexOffset: -1000,
            }).addTo(labels);
        }
    }
    atlas.on("moveend", label);
    atlas.on("click", (e) => {
        if ($("#landing").hidden) return;
        const { lat, lng: lon } = e.latlng;
        const near = neighbourhoods
            .concat(presets)
            .map((g) => [distance(g, lat, lon), g.title])
            .sort((a, b) => a[0] - b[0])[0];
        picked = {
            lat,
            lon,
            title: near[0] < 650 ? "Ved " + near[1] : "Kartpunkt i Oslo",
            address: lat.toFixed(5) + "° N, " + lon.toFixed(5) + "° Ø",
            area: true,
        };
        previewAddress(picked, e.latlng);
    });
    function fit() {
        if ($("#landing").hidden) return;
        atlas.closePopup();
        atlas.invalidateSize({ pan: false });
        const { x: w, y: h } = atlas.getSize();
        const s = Math.min(w / 5300, h / 4850);
        const z = Math.log2(
            (s * 40075016.69 * Math.cos((59.918 * Math.PI) / 180)) / 256,
        );
        atlas.setMinZoom(Math.max(10, z - 0.4));
        atlas.setView([59.916, 10.745], z, { animate: false });
        label();
    }
    $("#refit").onclick = fit;
    const node = atlas.getContainer(),
        homeLabel = node.getAttribute("aria-label");
    const sizeObserver = new ResizeObserver(fit);
    sizeObserver.observe($("#cover"));
    mountResults = () => {
        atlas.stop();
        atlas.closePopup();
        landingLayers.remove();
        node.id = "map";
        node.setAttribute("aria-label", "Kart over nærområdet");
        if (node.parentElement !== $("#geoview")) $("#geoview").prepend(node);
        atlas.setMaxBounds(null);
        atlas.options.zoomSnap = 0.25;
        atlas.setMinZoom(11);
        atlas.setMaxZoom(19);
        atlas.dragging.enable();
        atlas.scrollWheelZoom.enable();
        atlas.invalidateSize({ pan: false, animate: false });
    };
    mountLanding = () => {
        node.id = "atlas";
        node.setAttribute("aria-label", homeLabel);
        if (node.parentElement !== $("#cover")) $("#cover").prepend(node);
        atlas.options.zoomSnap = 0.01;
        atlas.setMinZoom(11);
        atlas.setMaxZoom(17);
        atlas.scrollWheelZoom.disable();
        if (matchMedia("(pointer: coarse)").matches) atlas.dragging.disable();
        fit();
        atlas.setMaxBounds(area);
        if (!atlas.hasLayer(landingLayers)) landingLayers.addTo(atlas);
        label();
    };
    fit();
    streetLayer.addTo(atlas);
    streetLayer.render();
    window.addEventListener("online", () => {
        retryAt.clear();
        streetLayer.render();
    });
}

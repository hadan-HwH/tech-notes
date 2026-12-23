/** Build-only artwork. No image assets, browser code, or non-deterministic random state. */
export const COVER_ICONS = ['map-pin', 'server-move', 'stopwatch', 'pipes', 'volleyball', 'screens', 'phone-chip', 'shield-check', 'play', 'coin-cycle'] as const;
export type CoverIcon = (typeof COVER_ICONS)[number];

type Point = [number, number];
type Chain = { points: Point[]; depth: number; visible: (p: Point) => boolean };
type Region = { outer: Point[]; holes: Point[][] };
const TAU = Math.PI * 2;
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const number = (n: number) => String(Math.round(n * 10) / 10);
const xy = (p: Point) => `${number(p[0])} ${number(p[1])}`;

function randomFor(id: string): () => number {
  let seed = 2166136261;
  for (const ch of id) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
  return () => {
    seed += 0x6d2b79f5;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inside(p: Point, polygon: Point[]): boolean {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i], b = polygon[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

function arc(cx: number, cy: number, rx: number, ry = rx, start = 0, end = TAU): Point[] {
  const count = Math.ceil(Math.abs(end - start) * Math.max(rx, ry) / 5);
  return Array.from({ length: count + 1 }, (_, i) => {
    const angle = start + (end - start) * i / count;
    return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
  });
}

function curve(a: Point, b: Point, c: Point, d: Point): Point[] {
  return Array.from({ length: 25 }, (_, i) => {
    const t = i / 24, u = 1 - t;
    return [u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0],
      u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1]];
  });
}

/** Equal arc-length sampling keeps curved silhouettes dense without spending nodes on every control point. */
function sample(points: Point[], spacing: number): Point[] {
  const result: Point[] = [points[0]];
  let left = spacing;
  for (let i = 1; i < points.length; i++) {
    let a = points[i - 1];
    const b = points[i];
    let length = distance(a, b);
    while (length >= left) {
      a = [a[0] + (b[0] - a[0]) * left / length, a[1] + (b[1] - a[1]) * left / length];
      result.push(a);
      length -= left;
      left = spacing;
    }
    left -= length;
  }
  if (distance(result.at(-1)!, points.at(-1)!) > 2) result.push(points.at(-1)!);
  return result;
}

function geometry(icon?: CoverIcon) {
  const chains: Chain[] = [], regions: Region[] = [];
  const line = (points: Point[], depth = 2, visible = (_p: Point) => true) => chains.push({ points, depth, visible });
  const surface = (outer: Point[], holes: Point[][] = [], occluders: Point[][] = []) => {
    const visible = (p: Point) => !occluders.some((poly) => inside(p, poly));
    regions.push({ outer, holes: [...holes, ...occluders] });
    line([...outer, outer[0]], 2, visible);
    holes.forEach((hole) => line(hole));
  };
  switch (icon) {
    case 'map-pin': {
      const pin = [...curve([200, 141], [188, 121], [166, 101], [167, 80]),
        ...curve([167, 80], [167, 35], [233, 35], [233, 80]),
        ...curve([233, 80], [234, 101], [212, 121], [200, 141])];
      surface(pin, [arc(200, 79, 12)]);
      surface([...arc(200, 200, 66, 49, Math.PI, TAU), ...arc(200, 200, 66, 8, 0, Math.PI)]);
      line(arc(200, 200, 40, 49, Math.PI, TAU), 1);
      line(arc(200, 200, 17, 49, Math.PI, TAU), 1);
      line(arc(200, 181, 61, 7), 1);
      line([[200, 151], [200, 207]], 1);
      break;
    }
    case 'server-move': {
      for (const x of [113, 233]) {
        surface([[x, 179], [x + 46, 179], [x + 57, 186], [x + 11, 186]]);
        surface([[x, 179], [x + 11, 186], [x + 57, 186], [x + 57, 197], [x + 11, 197], [x, 190]]);
      }
      for (const y of [65, 92, 119]) {
        surface([[192, y], [240, y - 6], [256, y + 3], [208, y + 10]]);
        surface([[192, y], [208, y + 10], [256, y + 3], [256, y + 17], [208, y + 24], [192, y + 14]]);
        line([[208, y + 10], [208, y + 24]], 1);
        line([[219, y + 15], [234, y + 13]], 1);
      }
      line(curve([142, 164], [144, 127], [164, 111], [180, 109]), 1);
      line([[169, 101], [180, 109], [169, 117]], 1);
      line(curve([262, 143], [276, 150], [281, 160], [279, 170]), 1);
      line([[272, 162], [279, 170], [286, 162]], 1);
      break;
    }
    case 'stopwatch': {
      surface(arc(200, 137, 62));
      line(arc(200, 137, 54), 1);
      surface([[188, 43], [212, 43], [212, 57], [188, 57]]);
      surface([[195, 57], [205, 57], [205, 75], [195, 75]]);
      surface([[241, 79], [251, 68], [260, 76], [250, 87]]);
      line([[243, 93], [250, 85]]);
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12;
        line([[200 + 47 * Math.sin(a), 137 + 47 * Math.cos(a)],
          [200 + (i % 3 ? 51 : 53) * Math.sin(a), 137 + (i % 3 ? 51 : 53) * Math.cos(a)]], 3);
      }
      line([[224, 108], [200, 137], [231, 157]], 3);
      line(arc(200, 137, 3));
      break;
    }
    case 'pipes': {
      const top = [...curve([120, 63], [160, 63], [176, 57], [194, 89]),
        ...curve([194, 89], [214, 120], [240, 135], [278, 135])];
      const bottom = [...curve([278, 157], [233, 157], [220, 150], [195, 140]),
        ...curve([195, 140], [175, 168], [148, 162], [120, 162])];
      surface([...top, ...bottom, [120, 142],
        ...curve([120, 142], [147, 142], [159, 147], [175, 126]), [120, 122], [120, 102],
        ...curve([120, 102], [153, 102], [161, 99], [175, 108]),
        ...curve([175, 108], [166, 82], [149, 83], [120, 83])]);
      for (const y of [73, 112, 152]) line(arc(120, y, 5, 10));
      line(arc(278, 146, 6, 11));
      line(curve([126, 103], [185, 99], [200, 131], [236, 138]), 1);
      line(curve([126, 142], [174, 147], [188, 116], [211, 122]), 1);
      break;
    }
    case 'volleyball': {
      surface(arc(219, 119, 65));
      // Three curved panel families, rotated around the ball rather than basketball great circles.
      for (let i = 0; i < 3; i++) {
        const a = i * TAU / 3;
        const rotate = (p: Point): Point => [219 + p[0] * Math.cos(a) - p[1] * Math.sin(a),
          119 + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
        line(curve(...([[0, 0], [25, -2], [47, -32], [27, -59]] as Point[]).map(rotate) as [Point, Point, Point, Point]), 3);
        line(curve(...([[-28, -59], [1, -49], [25, -34], [47, -45]] as Point[]).map(rotate) as [Point, Point, Point, Point]), 3);
      }
      line(curve([108, 189], [119, 173], [137, 162], [151, 153]), 1);
      break;
    }
    case 'screens': {
      const phones: Point[][] = [
        [[112, 89], [156, 72], [199, 189], [155, 205]],
        [[151, 62], [198, 54], [222, 191], [175, 199]],
        [[207, 46], [265, 56], [240, 203], [182, 193]],
      ];
      phones.forEach((phone, i) => surface(phone, [], phones.slice(i + 1)));
      line([[221, 57], [246, 61]], 1);
      line([[200, 181], [227, 186]], 1);
      break;
    }
    case 'phone-chip': {
      const t = -0.12;
      const rot = (p: Point): Point => [200 + (p[0] - 200) * Math.cos(t) - (p[1] - 126) * Math.sin(t),
        126 + (p[0] - 200) * Math.sin(t) + (p[1] - 126) * Math.cos(t)];
      const box = (x0: number, y0: number, x1: number, y1: number): Point[] =>
        ([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]] as Point[]).map(rot);
      const phone = [...arc(232, 60, 16, 16, -TAU / 4, 0), ...arc(232, 192, 16, 16, 0, TAU / 4),
        ...arc(168, 192, 16, 16, TAU / 4, TAU / 2), ...arc(168, 60, 16, 16, TAU / 2, TAU * 3 / 4)].map(rot);
      surface(phone, [box(180, 108, 220, 148)]);
      line(box(190, 118, 210, 138), 3);
      for (const s of [188, 200, 212]) {
        line([rot([s, 108]), rot([s, 100])], 3);
        line([rot([s, 148]), rot([s, 156])], 3);
        line([rot([180, s - 72]), rot([172, s - 72])], 3);
        line([rot([220, s - 72]), rot([228, s - 72])], 3);
      }
      line([rot([188, 54]), rot([212, 54])], 1);
      line([rot([186, 198]), rot([214, 198])], 1);
      break;
    }
    case 'shield-check': {
      const shield = [...curve([200, 42], [220, 56], [244, 62], [264, 62]),
        ...curve([264, 62], [268, 126], [250, 178], [200, 210]),
        ...curve([200, 210], [150, 178], [132, 126], [136, 62]),
        ...curve([136, 62], [156, 62], [180, 56], [200, 42])];
      const check: Point[] = [[163, 122], [174, 111], [192, 130], [229, 88], [240, 98], [192, 153]];
      surface(shield, [[...check, check[0]]]);
      const inner = shield.map((p): Point => [200 + (p[0] - 200) * 0.84, 124 + (p[1] - 124) * 0.84]);
      line([...inner, inner[0]], 1);
      break;
    }
    case 'play': {
      const tri: Point[] = [[154, 40], [262, 108], [154, 176]];
      const corner = (i: number): Point[] => {
        const v = tri[i];
        const toward = (q: Point): Point => [v[0] + (q[0] - v[0]) * 22 / distance(v, q), v[1] + (q[1] - v[1]) * 22 / distance(v, q)];
        return curve(toward(tri[(i + 2) % 3]), v, v, toward(tri[(i + 1) % 3]));
      };
      const play = [0, 1, 2].flatMap(corner);
      surface(play);
      const inner = play.map((p): Point => [187 + (p[0] - 187) * 0.56, 108 + (p[1] - 108) * 0.56]);
      line([...inner, inner[0]], 1);
      line([[142, 195], [262, 195]], 1);
      for (const x of [154, 178, 202, 226, 250]) line([[x - 6, 206], [x + 6, 206]], 3);
      break;
    }
    case 'coin-cycle': {
      const at = (r: number, a: number): Point => [200 + r * Math.cos(a), 122 + r * Math.sin(a)];
      for (const from of [-TAU * 0.47, TAU * 0.03]) {
        const to = from + TAU * 0.33;
        const outer = arc(200, 122, 80, 80, from, to), inner = arc(200, 122, 62, 62, to, from);
        const head = [at(80, to), at(95, to), at(71, to + 0.52), at(47, to), at(62, to)];
        regions.push({ outer: [...outer, ...head, ...inner], holes: [] });
        line(outer);
        line(head);
        line(inner);
        line([at(62, from), at(80, from)]);
      }
      surface(arc(200, 122, 38));
      line([[180, 108], [190, 138], [200, 114], [210, 138], [220, 108]], 3);
      line([[176, 119], [224, 119]], 3);
      line([[176, 127], [224, 127]], 3);
      break;
    }
    default:
      surface([[132, 83], [200, 48], [272, 96], [254, 166], [183, 202], [123, 155]]);
      line([[132, 83], [208, 112], [200, 48]], 1);
      line([[123, 155], [208, 112], [272, 96]], 1);
      line([[183, 202], [208, 112], [254, 166]], 1);
  }
  return { chains, contains: (p: Point) => regions.some(({ outer, holes }) => inside(p, outer) && !holes.some((hole) => inside(p, hole))) };
}

/** Returns the complete SVG, safe to insert as HTML: all output comes from numeric geometry and fixed tokens. */
export function coverArt(id: string, icon?: CoverIcon): string {
  const random = randomFor(id);
  const { chains, contains } = geometry(icon);
  const nodes: { p: Point; depth: number; accent: boolean }[] = [];
  const strokes = new Map<string, string[]>();
  const dots = new Map<string, string[]>();
  const add = (map: Map<string, string[]>, key: string, value: string) => {
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(value);
  };
  const node = (p: Point, depth: number) => {
    const existing = nodes.findIndex((n) => distance(n.p, p) < 3);
    if (existing >= 0) return existing;
    nodes.push({ p, depth, accent: false });
    return nodes.length - 1;
  };
  const edges = new Set<string>();
  const edge = (a: number, b: number, depth: number) => {
    if (a === b) return;
    const key = [Math.min(a, b), Math.max(a, b)].join(':');
    if (edges.has(key)) return;
    edges.add(key);
    const group = String(depth), start = xy(nodes[a].p), end = xy(nodes[b].p);
    const previous = strokes.get(group)?.at(-1);
    add(strokes, group, previous?.endsWith(`L${start}`) ? `L${end}` : `M${start}L${end}`);
  };
  // Longer icons get the same node budget; retain vertices so cuboids and screen corners stay crisp.
  const totalLength = chains.reduce((sum, c) => sum + c.points.slice(1).reduce((s, p, i) => s + distance(p, c.points[i]), 0), 0);
  const spacing = Math.max(13, totalLength / 115);
  chains.forEach(({ points, depth, visible }) => {
    const sampled = points.length < 9
      ? points.flatMap((p, i) => i ? sample([points[i - 1], p], spacing).slice(1) : [p])
      : sample(points, spacing);
    let previous: number | undefined;
    sampled.forEach((p) => {
      if (!visible(p)) { previous = undefined; return; }
      const current = node(p, depth);
      if (previous !== undefined) edge(previous, current, depth);
      previous = current;
    });
  });
  // Sparse interior with a minimum separation; never bridge a pin hole or the space between pipes.
  const interiorStart = nodes.length;
  for (let attempt = 0, added = 0; attempt < 500 && added < 20; attempt++) {
    const p: Point = [110 + random() * 180, 44 + random() * 164];
    if (!contains(p) || nodes.some((n) => distance(n.p, p) < 11)) continue;
    node(p, 1);
    added++;
  }
  const solidCount = nodes.length;
  let meshEdges = 0;
  // Connect the interior first so the edge budget cannot leave loose points in a detailed icon.
  [...nodes.entries()].reverse().forEach(([i, n]) => {
    if (meshEdges >= 110 || n.depth === 3) return;
    const nearest = nodes.map((m, j) => ({ j, d: distance(n.p, m.p) }))
      .filter(({ j, d }) => j !== i && d > 7 && d < 36 && !edges.has([Math.min(i, j), Math.max(i, j)].join(':')))
      .sort((a, b) => a.d - b.d).slice(0, i >= interiorStart ? 2 : 1);
    nearest.forEach(({ j }) => {
      const other = nodes[j].p;
      if (meshEdges < 110 && [0.25, 0.5, 0.75].every((t) => contains([n.p[0] + (other[0] - n.p[0]) * t, n.p[1] + (other[1] - n.p[1]) * t]))) {
        edge(i, j, 0);
        meshEdges++;
      }
    });
  });
  // A displaced, muted back layer and a few outer fragments: opacity fades toward the plate edges.
  for (let i = 0; i < solidCount; i += 8) {
    const p = nodes[i].p;
    const a = node([p[0] + 6, p[1] + 5], 0);
    edge(i, a, -1);
    if (i >= 8 && distance(p, nodes[i - 8].p) < 35) edge(a, node([nodes[i - 8].p[0] + 6, nodes[i - 8].p[1] + 5], 0), -1);
  }
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : -1;
    const p: Point = [200 + side * (92 + random() * 42), 65 + random() * 125];
    const end: Point = [p[0] + side * (9 + random() * 14), p[1] - 12 + random() * 24];
    const fade = Math.abs(end[0] - 200) > 125 ? -3 : -2;
    const a = node(p, fade), b = node(end, fade);
    edge(a, b, fade);
  }
  // Exactly three accent anchors, including their short incident edges. They never recolor the whole mesh.
  for (let i = 0; i < 3; i++) {
    const index = Math.floor((i + 0.2 + random() * 0.5) * solidCount / 3);
    const n = nodes[index];
    n.accent = true;
    const near = nodes.slice(0, solidCount).map((m, j) => ({ j, d: distance(n.p, m.p) }))
      .filter(({ d }) => d > 4 && d < 24).sort((a, b) => a.d - b.d)[0];
    if (near) add(strokes, 'accent', `M${xy(n.p)}L${xy(nodes[near.j].p)}`);
  }
  nodes.forEach((n) => {
    const size = n.accent ? 3 : n.depth < 1 ? 0 : random() > 0.82 ? 2 : 1;
    add(dots, `${n.accent ? 'accent' : Math.min(n.depth, 1)}:${size}`, `M${xy(n.p)}h0`);
  });
  const opacity: Record<string, number> = { '-3': 0.03, '-2': 0.07, '-1': 0.1, '0': 0.24, '1': 0.4, '2': 0.68, '3': 0.85, accent: 0.8 };
  const color = (depth: string) => depth === 'accent' ? 'var(--accent)' : Number(depth) <= 0 ? 'var(--muted)' : 'currentColor';
  const paths = [...strokes].map(([depth, d]) => `<path stroke="${color(depth)}" opacity="${opacity[depth]}" stroke-width="${depth === '3' ? 1.1 : depth === '2' ? 0.8 : 0.6}" d="${d.join('')}"/>`).join('');
  const points = [...dots].map(([key, d]) => {
    const [depth, size] = key.split(':');
    const alpha = depth === 'accent' ? 1 : Number(depth) < 0 ? opacity[depth] * 1.6 : Number(depth) === 0 ? 0.3 : 0.9;
    return `<path stroke="${color(depth)}" opacity="${Math.round(alpha * 100) / 100}" stroke-width="${[1.2, 2, 3.2, 4.6][Number(size)]}" d="${d.join('')}"/>`;
  }).join('');
  return `<svg class="cover-art" viewBox="0 0 400 250" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round">${paths}${points}</svg>`;
}

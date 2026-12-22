// 배경 격자 신호: 격자 선을 따라 빛 줄기가 저절로 흐르다가 칸 모서리에서 가끔 꺾인다(커서와 상관없음).
// 글 창 · 조형물 뒤 캔버스 하나에 초당 30장, 탭이 안 보이면 멈추고 움직임 줄이기면 켜지 않는다
import { calm } from './fx';

/** 그리는 곳의 크기 · 색. 격자는 문서에 붙어 있어(배경과 같이 스크롤) 문서 좌표로 다룬다 */
interface Env {
  w: number;
  h: number;
  cell: number;
  accent: string;
  /** 강조색을 투명하게(그러데이션 끝. transparent 는 투명한 검정이라 중간이 탁해진다) */
  clear: string;
}

/** #rrggbb → rgb(r g b / 0) */
function clearOf(hex: string): string {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  return m ? `rgb(${parseInt(m[1], 16)} ${parseInt(m[2], 16)} ${parseInt(m[3], 16)} / 0)` : 'rgb(0 0 0 / 0)';
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** 시간만큼 움직이고(step) 그린다(draw) */
interface Layer {
  step(dt: number): void;
  draw(ctx: CanvasRenderingContext2D): void;
}

/** 격자 신호: 선을 따라 흐르는 빛 줄기. 머리는 작은 네모, 꼬리는 점점 옅어진다 */
function signals(env: Env): Layer {
  type Pulse = { x: number; y: number; dx: number; dy: number; v: number; corners: number[]; age: number; life: number };
  const TAIL = 190;
  const list: Pulse[] = [];
  const spawn = (): Pulse => {
    const x = Math.floor(rand(0, env.w / env.cell + 1)) * env.cell;
    const y = Math.floor((scrollY + rand(0, env.h)) / env.cell) * env.cell;
    const along = Math.random() < 0.5;
    const sign = Math.random() < 0.5 ? -1 : 1;
    return { x, y, dx: along ? sign : 0, dy: along ? 0 : sign, v: rand(100, 200), corners: [x, y], age: 0, life: rand(4, 9) };
  };
  const turn = (p: Pulse) => {
    const sign = Math.random() < 0.5 ? -1 : 1;
    [p.dx, p.dy] = p.dx ? [0, sign] : [sign, 0];
    p.corners.push(p.x, p.y);
    if (p.corners.length > 16) p.corners.splice(0, 2);
  };
  return {
    step(dt) {
      const want = env.w >= 900 ? 10 : 6;
      while (list.length < want) list.push(spawn());
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += dt;
        let move = p.v * dt;
        // 칸 모서리를 지날 때마다 네 번에 한 번꼴로 꺾는다
        while (move > 0) {
          const dir = p.dx || p.dy;
          const at = p.dx ? p.x : p.y;
          const next = dir > 0 ? (Math.floor(at / env.cell) + 1) * env.cell : (Math.ceil(at / env.cell) - 1) * env.cell;
          const gap = Math.abs(next - at);
          if (move < gap) {
            if (p.dx) p.x += p.dx * move;
            else p.y += p.dy * move;
            move = 0;
          } else {
            // 모서리에 딱 맞춰 세운다(소수점이 쌓여 선에서 벗어나지 않게)
            if (p.dx) p.x = next;
            else p.y = next;
            move -= gap;
            if (Math.random() < 0.25) turn(p);
          }
        }
        const vy = p.y - scrollY;
        const away = p.x < -TAIL || p.x > env.w + TAIL || vy < -TAIL || vy > env.h + TAIL;
        if (p.age > p.life + 0.8 || away) list.splice(i, 1);
      }
    },
    draw(ctx) {
      ctx.lineWidth = 1;
      for (const p of list) {
        const a = Math.min(1, p.age / 0.5) * Math.max(0, Math.min(1, (p.life + 0.8 - p.age) / 0.8));
        if (a <= 0) continue;
        // 머리에서 지난 모서리들을 거꾸로 따라가며 꼬리 길이만큼
        const pts = [p.x, p.y];
        let left = TAIL;
        let hx = p.x;
        let hy = p.y;
        for (let i = p.corners.length - 2; i >= 0 && left > 0; i -= 2) {
          const cx = p.corners[i];
          const cy = p.corners[i + 1];
          const len = Math.abs(cx - hx) + Math.abs(cy - hy);
          if (len >= left) {
            const t = left / Math.max(1, len);
            pts.push(hx + (cx - hx) * t, hy + (cy - hy) * t);
            left = 0;
          } else {
            pts.push(cx, cy);
            left -= len;
          }
          hx = cx;
          hy = cy;
        }
        const ex = pts[pts.length - 2];
        const ey = pts[pts.length - 1] - scrollY;
        const g = ctx.createLinearGradient(p.x, p.y - scrollY, ex, ey);
        g.addColorStop(0, env.accent);
        g.addColorStop(1, env.clear);
        ctx.globalAlpha = a * 0.85;
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(pts[0] + 0.5, pts[1] - scrollY + 0.5);
        for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i] + 0.5, pts[i + 1] - scrollY + 0.5);
        ctx.stroke();
        ctx.globalAlpha = a;
        ctx.fillStyle = env.accent;
        ctx.fillRect(p.x - 1, p.y - scrollY - 1, 3, 3);
      }
      ctx.globalAlpha = 1;
    },
  };
}

/** 화면 뒤 캔버스에 신호를 그린다 */
function run(): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'grid-signals';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const env: Env = { w: 1, h: 1, cell: 40, accent: '', clear: '' };
  let dpr = 1;
  const size = () => {
    dpr = Math.min(devicePixelRatio, 2);
    env.w = innerWidth;
    env.h = innerHeight;
    canvas.width = Math.round(env.w * dpr);
    canvas.height = Math.round(env.h * dpr);
    const s = getComputedStyle(document.documentElement);
    env.cell = parseFloat(s.getPropertyValue('--cell')) || 40;
    env.accent = s.getPropertyValue('--accent').trim();
    env.clear = clearOf(env.accent);
  };
  size();
  addEventListener('resize', size, { passive: true });
  document.addEventListener('themechange', size);

  const layer = signals(env);
  let raf = 0;
  let last = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / 30 - 2) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, env.w, env.h);
    layer.step(dt);
    layer.draw(ctx);
  };
  const play = () => {
    if (raf || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const pause = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  play();
}

export function gridSignals(): void {
  if (calm()) return;
  // 페이지가 다 뜬 뒤 쉬는 틈에 시작한다(첫 화면 속도에 끼지 않게)
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1200 }) : setTimeout(run, 200));
  if (document.readyState === 'complete') idle();
  else addEventListener('load', idle, { once: true });
}

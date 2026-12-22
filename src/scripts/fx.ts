// 여러 화면이 같이 쓰는 작은 효과

/** 움직임 줄이기를 켰는지 */
export const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const running = new WeakSet<HTMLElement>();

/** 글자가 섞였다가 왼쪽부터 제자리를 찾는다(창 제목) */
export function decode(el: HTMLElement, ms = 500): void {
  if (running.has(el)) return;
  running.add(el);
  const text = el.textContent ?? '';
  let start = 0;
  let swapped = 0;
  const tick = (now: number) => {
    start ||= now;
    const p = (now - start) / ms;
    if (p >= 1) {
      el.textContent = text;
      running.delete(el);
      return;
    }
    // 글자는 0.04초마다 바꾼다(매 장면 바꾸면 너무 번쩍인다)
    if (now - swapped >= 40) {
      swapped = now;
      const fixed = Math.floor(p * text.length);
      el.textContent = Array.from(text, (c, i) =>
        i < fixed || !/[A-Za-z0-9]/.test(c) ? c : POOL[Math.floor(Math.random() * POOL.length)],
      ).join('');
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

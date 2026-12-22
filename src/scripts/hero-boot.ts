// 첫 화면 3D 를 띄울지, 언제 받을지만 정하는 작은 코드. three.js 는 여기서 부르지 않는다

function wanted(): boolean {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData || /2g/.test(conn?.effectiveType ?? '')) return false;
  return 'WebGL2RenderingContext' in window;
}

/** 그래픽 가속이 없어 CPU 로 그려야 하는 기기(저사양 · 원격 · 측정용 헤드리스)는 3D 를 받지 않는다 */
function hasGpu(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return true;
}

export function bootHero(): void {
  const hero = document.getElementById('hero');
  if (!hero) return;
  if (!wanted()) {
    hero.classList.add('is-off');
    return;
  }

  const start = async () => {
    if (!hasGpu()) {
      hero.classList.add('is-off');
      return;
    }
    try {
      const { mountHero } = await import('./hero3d');
      await mountHero(hero);
    } catch (error) {
      hero.classList.add('is-off');
      console.warn('[hero] 3D 를 띄우지 못했습니다', error);
    }
  };

  const idle = () =>
    'requestIdleCallback' in window
      ? requestIdleCallback(() => void start(), { timeout: 1200 })
      : setTimeout(() => void start(), 200);
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
}

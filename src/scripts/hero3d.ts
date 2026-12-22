// 첫 화면 조형물: 단면이 네모인 고리를 비튼 것. 들어올 때마다 둘 중 하나가 무작위로 나온다
//   디더링   무광 고리를 작은 판에 그려 밝기를 바이어 점 두 단계로 다시 찍는다
//   서리 유리 번들거리는 코팅 없이, 굴절을 픽셀마다 흔들어 알갱이가 보이게
// 캔버스는 화면 뒤에 고정돼 있고(참고 사이트처럼 글 목록이 그 위로 올라간다), 고리 밖은 투명해서 페이지 격자가 그대로 보인다.
// 모양은 코드로 만든다(모델 파일 없음).
import {
  Box3,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  LinearFilter,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NearestFilter,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderChunk,
  ShaderMaterial,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const FOV = 30;
const CAM_Z = 10;
const PLANE_Z = -3;
const FIT = 0.72; // 화면 높이 대비 크기

/** 단면이 네모인 고리를 한 바퀴 도는 동안 3/4 바퀴 비튼다 */
function twistedRing(): BufferGeometry {
  const R = 1;
  const g = new TorusGeometry(R, 0.42, 4, 480).toNonIndexed();
  const p = g.attributes.position;
  const twist = 0.75; // 90도의 배수로 끝나야 이음매가 맞는다
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    // 각도를 0 ~ 2π 로 이어서 재야 고리가 끝나는 자리(0 = 2π)에서만 만나고 반대편에 이음매가 생기지 않는다
    let t = Math.atan2(y, x);
    if (t < 0) t += Math.PI * 2;
    const cx = Math.cos(t);
    const cy = Math.sin(t);
    const u = x * cx + y * cy - R; // 고리 바깥쪽 방향
    const a = t * twist + Math.PI / 4;
    const u2 = u * Math.cos(a) - z * Math.sin(a);
    const z2 = u * Math.sin(a) + z * Math.cos(a);
    p.setXYZ(i, (R + u2) * cx, (R + u2) * cy, z2);
  }
  // 면은 매끈하게, 네모 모서리(90도)만 각지게
  return toCreasedNormals(g, Math.PI / 6);
}

// 서리 유리: 픽셀마다 다른 값(0~1) 셋. 화면 좌표에 묶여 있어 알갱이가 제자리에서 반짝인다
const GRAIN_GLSL = /* glsl */ `
uniform float uGrain;
uniform float uBlur;
uniform float uFilm;
uniform float uSeed;
uniform vec3 uRim;
vec3 grain3( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yxz + 33.33 );
  return fract( ( p3.xxy + p3.yzz ) * p3.zyx );
}
`;

/** 서리 유리: 표면은 무광에 가깝게, 굴절은 알갱이로 거칠게, 가장자리는 강조색으로 살짝 */
function frostMaterial() {
  const uniforms = {
    uGrain: { value: 0.35 }, // 굴절 방향을 흔드는 정도
    uBlur: { value: 0.4 }, // 거칠기만큼 뭉개는 정도(낮을수록 알갱이가 또렷)
    uFilm: { value: 0.05 }, // 표면에 얹는 필름 알갱이
    uSeed: { value: 0 },
    uRim: { value: new Color() },
  };
  const material = new MeshPhysicalMaterial({
    color: new Color('#ffffff'),
    roughness: 0.22,
    metalness: 0,
    transmission: 1,
    thickness: 1.1,
    ior: 1.45,
    dispersion: 6,
    // 번들거림 없이(무광): 표면 반사를 끄고 굴절 알갱이만 남긴다
    specularIntensity: 0,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const pars = ShaderChunk.transmission_pars_fragment.replace(
      'applyIorToRoughness( roughness, ior );',
      'applyIorToRoughness( roughness, ior ) * uBlur;',
    );
    const frag = ShaderChunk.transmission_fragment
      .replace(
        'vec3 n = inverseTransformDirection( normal, viewMatrix );',
        `vec3 n = inverseTransformDirection( normal, viewMatrix );
        n = normalize( n + ( grain3( gl_FragCoord.xy + uSeed ) - 0.5 ) * uGrain );`,
      )
      .replace(
        'totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );',
        `totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
        totalDiffuse += uRim * pow( 1.0 - abs( dot( inverseTransformDirection( normal, viewMatrix ), v ) ), 2.5 );`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <transmission_pars_fragment>', GRAIN_GLSL + pars)
      .replace('#include <transmission_fragment>', frag)
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>
        gl_FragColor.rgb += ( grain3( gl_FragCoord.yx * 1.7 + uSeed ).x - 0.5 ) * uFilm;`,
      );
  };
  material.customProgramCacheKey = () => 'frost';
  return { material, uniforms };
}

// 디더링: 무광 고리를 작은 판에 그린 뒤, 밝기만 읽어 점으로 다시 찍는다
const POST_VERT = /* glsl */ `
void main() {
  gl_Position = vec4( position.xy, 0.0, 1.0 );
}
`;
const POST_FRAG = /* glsl */ `
uniform sampler2D tScene;
uniform vec2 uSize;
uniform float uCell;
uniform vec3 uDark;
uniform vec3 uLight;

float bayer2( vec2 a ) { a = floor( a ); return fract( a.x / 2.0 + a.y * a.y * 0.75 ); }
float bayer4( vec2 a ) { return bayer2( 0.5 * a ) * 0.25 + bayer2( a ); }
float bayer8( vec2 a ) { return bayer4( 0.5 * a ) * 0.25 + bayer2( a ); }

// 선형 밝기를 0~1 로(너무 어두운 쪽 · 밝은 쪽은 잘라 낸다)
float tone( vec3 c ) {
  float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
  return clamp( ( l / ( 1.0 + l ) - 0.12 ) / 0.8, 0.0, 1.0 );
}

void main() {
  vec2 cell = floor( gl_FragCoord.xy / uCell );
  vec4 s = texture2D( tScene, ( cell + 0.5 ) / uSize );
  if ( s.a < 0.5 ) { gl_FragColor = vec4( 0.0 ); return; }
  gl_FragColor = vec4( step( bayer8( cell ) + 0.0001, tone( s.rgb ) ) > 0.5 ? uLight : uDark, 1.0 );
}
`;

/** 화면 색(sRGB) 그대로 셰이더에 넘긴다(three 의 Color 는 선형으로 바꿔 두므로 되돌린다) */
function screenRgb(css: string, out: Vector3): void {
  const c = { r: 0, g: 0, b: 0 };
  new Color(css.trim() || '#ffffff').getRGB(c, SRGBColorSpace);
  out.set(c.r, c.g, c.b);
}

export async function mountHero(hero: HTMLElement): Promise<void> {
  const canvas = hero.querySelector('canvas') as HTMLCanvasElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const dither = Math.random() < 0.5;
  // 폰은 해상도 1.5배 · 초당 30장으로 아낀다
  const maxDpr = finePointer ? 2 : 1.5;
  const frameGap = finePointer ? 0 : 1000 / 30;

  const renderer = new WebGLRenderer({ canvas, antialias: !dither, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxDpr));
  renderer.toneMapping = NeutralToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, CAM_Z);

  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const rootStyle = () => getComputedStyle(document.documentElement);
  const isDark = () => (document.documentElement.dataset.theme ?? 'dark') === 'dark';

  // 디더링: 장면을 점 하나 = 한 칸인 작은 판에 그리고, 화면에는 점만 찍는다
  const post = dither
    ? (() => {
        const target = new WebGLRenderTarget(1, 1);
        target.texture.minFilter = NearestFilter;
        target.texture.magFilter = NearestFilter;
        target.texture.generateMipmaps = false;
        const uniforms = {
          tScene: { value: target.texture },
          uSize: { value: new Vector2(1, 1) },
          uCell: { value: 4 },
          uDark: { value: new Vector3() },
          uLight: { value: new Vector3() },
        };
        const quad = new Mesh(
          new PlaneGeometry(2, 2),
          new ShaderMaterial({ vertexShader: POST_VERT, fragmentShader: POST_FRAG, uniforms, depthTest: false, depthWrite: false }),
        );
        quad.frustumCulled = false;
        const postScene = new Scene();
        postScene.add(quad);
        return { target, uniforms, scene: postScene };
      })()
    : null;

  // 굴절용 판(서리 유리만): 유리 안에서만 보인다(굴절 계산용 그리기에만 색을 쓰고, 화면에 직접 그릴 때는 색을 쓰지 않는다)
  const paper = document.createElement('canvas');
  const backdrop = new CanvasTexture(paper);
  backdrop.colorSpace = SRGBColorSpace;
  backdrop.generateMipmaps = false;
  backdrop.minFilter = LinearFilter;
  const planeMaterial = new MeshBasicMaterial({ map: backdrop, toneMapped: false });
  const plane = new Mesh(new PlaneGeometry(1, 1), planeMaterial);
  plane.position.z = PLANE_Z;
  plane.onBeforeRender = (r) => {
    planeMaterial.colorWrite = r.getRenderTarget() !== null;
  };
  plane.visible = !dither;
  scene.add(plane);

  // 판 가운데의 은은한 빛(유리 안에서만 보인다). 격자와 달리 스크롤해도 제자리
  const glow = { uGlow: { value: new Color() }, uGlowR: { value: 0.18 }, uAspect: { value: 1 } };
  if (!dither) {
    planeMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, glow);
      shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying vec2 vGlowUv;\nvoid main() {\n  vGlowUv = uv;');
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'uniform vec3 uGlow;\nuniform float uGlowR;\nuniform float uAspect;\nvarying vec2 vGlowUv;\nvoid main() {')
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          vec2 gd = ( vGlowUv - 0.5 ) * vec2( uAspect, 1.0 );
          diffuseColor.rgb += uGlow * exp( -dot( gd, gd ) / ( uGlowR * uGlowR ) );`,
        );
    };
    planeMaterial.customProgramCacheKey = () => 'frost-plane';
  }

  // 디더링은 면마다 밝기가 갈려야 모양이 보여서 흰 빛을 한쪽에서 세게, 환경광은 아주 조금
  const key = new DirectionalLight(new Color(dither ? '#ffffff' : '#c9b6ff'), dither ? 3 : 2);
  key.position.set(-3, 2.5, 4);
  const rim = new DirectionalLight(new Color(dither ? '#ffffff' : '#8fe6ff'), dither ? 0.8 : 1.6);
  rim.position.set(4, -1, 2);
  scene.add(key, rim);

  const frost = dither ? null : frostMaterial();
  let material: Material;
  if (frost) material = frost.material;
  else material = new MeshStandardMaterial({ color: new Color('#ffffff'), roughness: 0.55, metalness: 0, envMapIntensity: 0.12 });
  // 장면 공통 환경광(scene.environment)만 쓰면 three 가 재질의 envMapIntensity 를 무시하고 1 로 그린다. 세기를 쓰려면 재질에 직접 단다
  (material as MeshStandardMaterial).envMap = environment;

  // 테마 색: 점 색(어두운 쪽 · 밝은 쪽), 서리 유리 가장자리 · 판 가운데 빛
  const tint = () => {
    const s = rootStyle();
    const dark = isDark();
    const accent = s.getPropertyValue('--accent').trim() || '#a48bff';
    if (post) {
      const text = s.getPropertyValue('--text');
      const deep = s.getPropertyValue('--panel-deep');
      screenRgb(dark ? deep : text, post.uniforms.uDark.value);
      screenRgb(dark ? text : deep, post.uniforms.uLight.value);
    }
    if (frost) {
      frost.uniforms.uRim.value.set(accent).multiplyScalar(dark ? 0.06 : 0.024);
      // 밝은 바탕에선 빛을 더해도 안 보여서, 반대로 가운데를 살짝 어둡게 해 유리 두께가 보이게 한다
      // 어두운 바탕에선 안쪽 빛을 옅게 해 연기 낀 유리처럼
      if (dark) glow.uGlow.value.set(accent).lerp(new Color('#ffffff'), 0.65).multiplyScalar(0.28);
      else glow.uGlow.value.setRGB(-0.45, -0.45, -0.45);
      glow.uGlowR.value = dark ? 0.18 : 0.25;
    }
  };
  tint();

  const geometry = twistedRing();
  geometry.center();
  const size = new Box3().setFromBufferAttribute(geometry.attributes.position as never).getSize(new Vector3());
  const form = new Mesh(geometry, material);
  scene.add(form);

  // 격자 판은 한 칸 더 길게 그려 두고, 스크롤하면 그만큼 텍스처 창을 밀어서 페이지 격자와 맞춘다(다시 그리지 않음)
  let cell = 40;
  let paperH = 1;
  let viewH = 1;
  const paint = () => {
    if (dither) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = renderer.getPixelRatio();
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    const style = rootStyle();
    cell = (parseFloat(style.getPropertyValue('--cell')) || 40) * dpr;
    paper.width = w;
    paper.height = h + Math.ceil(cell);
    const ctx = paper.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
    ctx.fillRect(0, 0, paper.width, paper.height);
    // 격자: 스크롤 0 일 때 페이지 바탕의 40px 격자와 같은 자리. 유리 안에서 뭉개져도 보이게 두껍게
    const offX = (rect.left * dpr) % cell;
    const offY = (rect.top * dpr) % cell;
    ctx.fillStyle = style.getPropertyValue('--grid-glass').trim();
    const line = Math.max(1, Math.round(dpr * 3));
    for (let x = (cell - offX) % cell; x < w; x += cell) ctx.fillRect(Math.round(x), 0, line, paper.height);
    for (let y = (cell - offY) % cell; y < paper.height; y += cell) ctx.fillRect(0, Math.round(y), w, line);
    paperH = paper.height;
    viewH = h;
    backdrop.repeat.set(1, viewH / paperH);
    backdrop.needsUpdate = true;
  };

  const layout = () => {
    const rect = canvas.getBoundingClientRect();
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    const halfFov = Math.tan((FOV * Math.PI) / 360);
    const planeH = 2 * (CAM_Z - PLANE_Z) * halfFov;
    plane.scale.set(planeH * camera.aspect, planeH, 1);
    glow.uAspect.value = camera.aspect;
    const visibleH = 2 * CAM_Z * halfFov;
    const visibleW = visibleH * camera.aspect;
    form.scale.setScalar(Math.min((visibleH * FIT) / size.y, (visibleW * 0.8) / Math.max(size.x, size.z)));
    if (post) {
      // 점 하나가 2px(CSS)이라 판도 그만큼 작게 그린다
      const dpr = renderer.getPixelRatio();
      const dot = Math.max(2, Math.round(2 * dpr));
      const tw = Math.ceil(Math.max(1, Math.round(rect.width * dpr)) / dot);
      const th = Math.ceil(Math.max(1, Math.round(rect.height * dpr)) / dot);
      post.target.setSize(tw, th);
      post.uniforms.uSize.value.set(tw, th);
      post.uniforms.uCell.value = dot;
    }
    paint();
  };

  const draw = () => {
    if (!post) {
      renderer.render(scene, camera);
      return;
    }
    renderer.setRenderTarget(post.target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(post.scene, camera);
  };

  // 움직임: 천천히 돌고, 마우스가 있으면 살짝 따라온다. 스크롤한 만큼 더 돈다(폰은 이게 손에 닿는 움직임)
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let spin = 0;
  let elapsed = 0;
  let last = 0;
  let lastDraw = 0;
  const frame = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    elapsed += dt;
    last = now;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    // 화면 빈도(30 · 60 · 120)와 상관없이 같은 빠르기로 따라오게 시간으로 줄인다
    if (!reduceMotion) spin += (scrollY * 0.0025 - spin) * (1 - Math.exp(-dt * 5));
    // 페이지는 스크롤되고 조형물은 고정이라, 유리 속 격자도 페이지와 같이 움직이게 텍스처 창을 민다
    backdrop.offset.y = (paperH - viewH - ((scrollY * renderer.getPixelRatio()) % cell)) / paperH;
    // 서리 유리 알갱이는 초당 12번 바뀐다(매 장면 바꾸면 화면이 끓는 것처럼 보인다)
    if (frost && !reduceMotion) frost.uniforms.uSeed.value = Math.floor(elapsed * 12) % 64;
    form.rotation.y = elapsed * 0.25 + pointer.x * 0.4 + spin;
    form.rotation.x = 0.25 + Math.sin(elapsed * 0.4) * 0.15 + pointer.y * 0.15 + spin * 0.4;
    form.position.y = Math.sin(elapsed * 0.7) * 0.06;
    draw();
    lastDraw = now;
  };

  let raf = 0;
  let running = false;
  // 글 목록 창이 고리 칸을 다 덮으면 안 보이니까 그리지 않는다
  const posts = document.getElementById('posts');
  const isCovered = () => {
    if (!posts) return false;
    const c = posts.getBoundingClientRect();
    const r = canvas.getBoundingClientRect();
    return c.top <= r.top && c.bottom >= r.bottom;
  };
  let covered = isCovered();
  canvas.classList.toggle('is-covered', covered);
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (now - lastDraw >= frameGap) frame(now);
  };
  const play = () => {
    if (running || reduceMotion || document.hidden || covered) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(loop);
  };
  const pause = () => {
    running = false;
    cancelAnimationFrame(raf);
  };
  const still = () => {
    if (!running) frame(performance.now());
  };

  layout();
  await renderer.compileAsync(scene, camera);
  if (post) await renderer.compileAsync(post.scene, camera);
  frame(performance.now());
  canvas.classList.add('is-ready');

  let scrollQueued = false;
  addEventListener(
    'scroll',
    () => {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        covered = isCovered();
        canvas.classList.toggle('is-covered', covered);
        if (covered) pause();
        else if (reduceMotion) still();
        else play();
      });
    },
    { passive: true },
  );
  new ResizeObserver(() => {
    layout();
    still();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  document.addEventListener('themechange', () => {
    paint();
    tint();
    still();
  });
  if (finePointer && !reduceMotion) {
    addEventListener(
      'pointermove',
      (e: PointerEvent) => {
        pointer.tx = (e.clientX / innerWidth) * 2 - 1;
        pointer.ty = (e.clientY / innerHeight) * 2 - 1;
      },
      { passive: true },
    );
  }
  play();
}

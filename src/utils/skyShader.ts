import * as THREE from 'three';

export interface SkyUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTex: THREE.IUniform<THREE.Texture | null>;
  uRes: THREE.IUniform<THREE.Vector2>;
  uImgAspect: THREE.IUniform<number>;
  uTime: THREE.IUniform<number>;
  uLight: THREE.IUniform<THREE.Vector2>;
  uLightAmt: THREE.IUniform<number>;
  uZoom: THREE.IUniform<number>;
  uPar: THREE.IUniform<THREE.Vector2>;
  uFocusX: THREE.IUniform<number>;
  uExpo: THREE.IUniform<number>;
  uScroll: THREE.IUniform<number>;
  uScrim: THREE.IUniform<THREE.Vector3>;
}

export const SKY_FRAGMENT_SHADER = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uImgAspect, uTime, uLightAmt, uZoom, uFocusX, uExpo, uScroll;
uniform vec2 uLight, uPar;
uniform vec3 uScrim;
varying vec2 vUv;

float h12(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float n2(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(
    mix(h12(i), h12(i + vec2(1., 0.)), f.x),
    mix(h12(i + vec2(0., 1.)), h12(i + vec2(1., 1.)), f.x),
    f.y
  );
}
float fbm(vec2 p){
  float a = .5, s = 0.;
  for (int i = 0; i < 4; i++) {
    s += a * n2(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= .5;
  }
  return s;
}
float luma(vec3 c){
  return dot(c, vec3(.2126, .7152, .0722));
}

void main(){
  float sa = uRes.x / uRes.y;
  vec2 s = sa > uImgAspect ? vec2(1., uImgAspect / sa) : vec2(sa / uImgAspect, 1.);
  float cx = clamp(uFocusX, s.x * .5 / uZoom, 1. - s.x * .5 / uZoom);
  vec2 uv = (vUv - .5) * s / uZoom + vec2(cx, .5) + uPar * vec2(.012, .01) + vec2(0., uScroll * .06);
  vec3 base = texture2D(uTex, uv).rgb;

  // clouds are brighter and warmer than the sky: that is the mask
  float m = smoothstep(.34, .72, luma(base) + (base.r - base.b) * .35);
  float t = uTime * .035;
  vec2 d = vec2(fbm(uv * 3.2 + vec2(t, -t * .6)), fbm(uv * 3.2 + vec2(-t * .7, t) + 7.3)) - .5;
  vec3 col = texture2D(uTex, uv + d * .0065 * m).rgb;

  // cursor sun — a warm key that lights the cloud crowns more than the open sky
  vec2 lp = (vUv - uLight) * vec2(sa, 1.);
  float g = exp(-dot(lp, lp) / .075);
  col += vec3(1., .66, .33) * uLightAmt * g * (.12 + .88 * m) * (.55 + .45 * luma(col));

  // slow warm breath along the sun side
  col += vec3(1., .62, .3) * .035 * (.5 + .5 * sin(uTime * .4)) * smoothstep(.3, 1., vUv.x) * smoothstep(.2, 1., vUv.y);

  // grade, display space: contrast, saturation, split tone (shadows #1c2f7a, highlights #ffb257)
  col *= uExpo;
  col = (col - .5) * 1.1 + .5;
  float L = luma(col);
  col = mix(vec3(L), col, 1.14);
  vec3 sh = vec3(.11, .18, .48), hi = vec3(1., .70, .34);
  col = mix(col, col * .6 + sh * .4, (1. - smoothstep(0., .55, L)) * .22);
  col = mix(col, col * .75 + hi * .25, smoothstep(.45, 1., L) * .18);

  // headline sits on clouds' shadow side: deepen those crowns toward cool fill so cream type holds
  float sc = 1. - smoothstep(.0, .42, length((vUv - uScrim.xy) * vec2(sa * .75, 1.5)));
  col = mix(col, col * vec3(.58, .62, .9), sc * m * uScrim.z);

  // rounded-box vignette
  vec2 q = abs(vUv - .5) * 2.;
  q.x *= mix(1., sa, .0);
  float r = length(max(q - .74 * vec2(1.), 0.)) / .43;
  float vig = 1. - smoothstep(0., 1., pow(max(q.x, q.y) * .5 + length(q) * .35, 2.2) * .55 + r * .25);
  col *= mix(.72, 1., vig);

  // grain (midtone-weighted) + dither
  float gr = h12(gl_FragCoord.xy + fract(uTime * 7.) * 91.) - .5;
  col += gr * .045 * (1. - abs(L - .5) * 1.6) + (h12(gl_FragCoord.yx * 1.3) - .5) / 255.;
  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
}
`;

export function createSkyUniforms(): SkyUniforms {
  return {
    uTex: { value: null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uImgAspect: { value: 2752 / 1536 },
    uTime: { value: 0 },
    uLight: { value: new THREE.Vector2(0.72, 0.3) },
    uLightAmt: { value: 0.25 },
    uZoom: { value: 1.08 },
    uPar: { value: new THREE.Vector2(0, 0) },
    uFocusX: { value: 0.5 },
    uExpo: { value: 0.55 },
    uScroll: { value: 0 },
    uScrim: { value: new THREE.Vector3(0.17, 0.42, 0.55) },
  };
}

export interface SkyController {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.Camera;
  isSoftwareGl: boolean;
  resize: () => void;
  render: () => void;
  dispose: () => void;
}

export function createSkyController(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  uniforms: SkyUniforms,
): SkyController | null {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });

    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererName = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? '') : '';
    const isSoftwareGl = /swiftshader|llvmpipe|software|microsoft basic render/i.test(rendererName);

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

    const tex = new THREE.Texture(image);
    tex.needsUpdate = true;
    tex.colorSpace = THREE.NoColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = isSoftwareGl ? 1 : 4;

    uniforms.uTex.value = tex;

    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: SKY_FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });

    const geom = new THREE.PlaneGeometry(2, 2);
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    scene.add(new THREE.Mesh(geom, mat));

    const resize = () => {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      renderer.setSize(w, h, false);
      uniforms.uRes.value.set(w, h);
      uniforms.uFocusX.value = w < h ? 0.6 : 0.5;
      if (w < h) {
        uniforms.uScrim.value.set(0.3, 0.42, 0.5);
      } else {
        uniforms.uScrim.value.set(0.17, 0.42, 0.55);
      }
    };

    renderer.initTexture(tex);
    renderer.compile(scene, camera);
    resize();
    renderer.render(scene, camera);

    return {
      renderer,
      scene,
      camera,
      isSoftwareGl,
      resize,
      render: () => renderer.render(scene, camera),
      dispose: () => {
        geom.dispose();
        mat.dispose();
        tex.dispose();
        renderer.dispose();
      },
    };
  } catch (err) {
    console.warn('WebGL unavailable, poster shown', err);
    return null;
  }
}

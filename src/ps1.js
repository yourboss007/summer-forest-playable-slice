import * as THREE from 'three';

const ditherChunk = `
  float bayer4(vec2 p) {
    int x = int(mod(p.x, 4.0));
    int y = int(mod(p.y, 4.0));
    int i = x + y * 4;
    float m[16];
    m[0]=0.0; m[1]=8.0; m[2]=2.0; m[3]=10.0;
    m[4]=12.0; m[5]=4.0; m[6]=14.0; m[7]=6.0;
    m[8]=3.0; m[9]=11.0; m[10]=1.0; m[11]=9.0;
    m[12]=15.0; m[13]=7.0; m[14]=13.0; m[15]=5.0;
    float v = 0.0;
    for (int k = 0; k < 16; k++) { if (k == i) v = m[k]; }
    return v / 16.0;
  }
`;

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x8ec8ff, 1);
  return renderer;
}

export function applyPs1Material(material, enabled) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uJitter = { value: enabled ? 1 : 0 };
    shader.uniforms.uSnap = { value: 240.0 };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uJitter;
         uniform float uSnap;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         if (uJitter > 0.5) {
           vec4 snapped = gl_Position;
           snapped.xyz /= snapped.w;
           snapped.xy = floor(snapped.xy * uSnap) / uSnap;
           snapped.xyz *= snapped.w;
           gl_Position = snapped;
         }`
      );
    material.userData.shader = shader;
  };
  material.customProgramCacheKey = () => (enabled ? 'ps1-on' : 'ps1-off');
  material.needsUpdate = true;
}

export function setMaterialJitter(root, enabled) {
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((mat) => {
      if (mat && mat.userData.shader) {
        mat.userData.shader.uniforms.uJitter.value = enabled ? 1 : 0;
      }
    });
  });
}

export class Ps1Pipeline {
  constructor(renderer) {
    this.renderer = renderer;
    this.enabled = true;
    this.lowRes = true;
    this.target = new THREE.WebGLRenderTarget(480, 270, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: true,
      colorSpace: THREE.NoColorSpace,
    });
    this.quadScene = new THREE.Scene();
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quadMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: this.target.texture },
        uDither: { value: 1 },
        uResolution: { value: new THREE.Vector2(480, 270) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float uDither;
        uniform vec2 uResolution;
        varying vec2 vUv;
        ${ditherChunk}
        void main() {
          vec3 color = texture2D(tDiffuse, vUv).rgb;
          color = linearToOutputTexel(vec4(color, 1.0)).rgb;
          if (uDither > 0.5) {
            float d = bayer4(floor(vUv * uResolution)) - 0.5;
            color += d * (1.0 / 24.0);
            color = floor(color * 31.0 + d * 0.5 + 0.5) / 31.0;
          }
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.quadMat);
    this.quadScene.add(quad);
  }

  setSize(width, height) {
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height, false);
    const rw = this.lowRes ? 480 : width;
    const rh = this.lowRes ? Math.round(480 * (height / width)) : height;
    this.target.setSize(rw, rh);
    this.quadMat.uniforms.uResolution.value.set(rw, rh);
  }

  setRetro(enabled) {
    this.enabled = enabled;
    this.lowRes = enabled;
    this.quadMat.uniforms.uDither.value = enabled ? 1 : 0;
    if (this.width) this.setSize(this.width, this.height);
  }

  render(scene, camera) {
    if (this.enabled) {
      this.renderer.setRenderTarget(this.target);
      this.renderer.render(scene, camera);
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.quadScene, this.quadCam);
    } else {
      this.renderer.setRenderTarget(null);
      this.renderer.render(scene, camera);
    }
  }
}

export function makeSkyMaterial() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uWarm: { value: 1 },
      uJitter: { value: 1 },
      uLinear: { value: 1 },
      uSnap: { value: 240.0 },
    },
    vertexShader: `
      uniform float uJitter;
      uniform float uSnap;
      varying vec3 vPos;
      void main() {
        vPos = position;
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        if (uJitter > 0.5) {
          vec4 snapped = clip;
          snapped.xyz /= snapped.w;
          snapped.xy = floor(snapped.xy * uSnap) / uSnap;
          snapped.xyz *= snapped.w;
          clip = snapped;
        }
        gl_Position = clip;
      }
    `,
    fragmentShader: `
      uniform float uWarm;
      uniform float uJitter;
      uniform float uLinear;
      varying vec3 vPos;
      vec3 srgbToLinear(vec3 c) {
        vec3 cutoff = step(vec3(0.04045), c);
        vec3 low = c / 12.92;
        vec3 high = pow((c + 0.055) / 1.055, vec3(2.4));
        return mix(low, high, cutoff);
      }
      void main() {
        float h = normalize(vPos).y;
        vec3 peach = mix(vec3(0.78, 0.86, 0.96), vec3(1.00, 0.72, 0.54), uWarm);
        vec3 pink  = mix(vec3(0.70, 0.80, 0.94), vec3(0.98, 0.64, 0.70), uWarm);
        vec3 blue  = mix(vec3(0.58, 0.74, 0.92), vec3(0.42, 0.68, 0.94), uWarm);
        float band = floor(clamp(h, -0.2, 0.85) * 14.0) / 14.0;
        vec3 col = mix(peach, pink, smoothstep(-0.12, 0.18, band));
        col = mix(col, blue, smoothstep(0.12, 0.72, band));
        if (uJitter > 0.5) {
          col = floor(col * 31.0 + 0.5) / 31.0;
        }
        if (uLinear > 0.5) col = srgbToLinear(col);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  material.userData.shader = { uniforms: material.uniforms };
  return material;
}

export function setSkyJitter(skyMat, enabled) {
  if (!skyMat || !skyMat.uniforms) return;
  skyMat.uniforms.uJitter.value = enabled ? 1 : 0;
  if (skyMat.uniforms.uLinear) skyMat.uniforms.uLinear.value = enabled ? 1 : 0;
  if (skyMat.uniforms.uSnap) skyMat.uniforms.uSnap.value = enabled ? 240.0 : 64.0;
}

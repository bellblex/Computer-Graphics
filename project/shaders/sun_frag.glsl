#ifdef GL_ES
precision highp float;
#endif

varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUV;

uniform float uTime;

// Noise helpers
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);

  f = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;

  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.3 + vec2(1.7, 9.2);
    a *= 0.5;
  }

  return v;
}

void main() {
  vec2 uv = vUV + vec2(uTime * 0.04, uTime * 0.025);

  float plasma = fbm(uv * 3.0);
  float grain = fbm(vUV * 12.0 + vec2(uTime * 0.01));

  float rim = 1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0);
  rim = pow(rim, 2.1);

  vec3 core = vec3(1.0, 1.0, 0.98);
  vec3 mid  = vec3(1.0, 0.96, 0.76);
  vec3 edge = vec3(1.0, 0.82, 0.48);

  float plasmaContrast = smoothstep(0.30, 0.90, plasma);

  vec3 col = mix(core, mid, plasmaContrast * 0.28);
  col = mix(col, edge, rim * 0.22);

  col += vec3(0.04, 0.03, 0.01) * (grain - 0.5);

  col *= mix(0.84, 1.08, pow(1.0 - rim, 0.45));

  gl_FragColor = vec4(col, 1.0);
}

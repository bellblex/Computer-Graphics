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

// Fractional Brownian Motion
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
  // Animated plasma surface
  vec2 uv = vUV + vec2(uTime * 0.04, uTime * 0.025);

  float plasma = fbm(uv * 4.0);
  float grain = fbm(vUV * 18.0 + vec2(uTime * 0.01));

  // Rim / limb darkening
  // vNormal is in view space; camera direction is (0,0,1) in view space
  float rim = 1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0);
  rim = pow(rim, 2.5);

  // White / warm-white sun with subtle visible plasma
  vec3 core = vec3(1.00, 1.00, 0.97); // almost white
  vec3 mid  = vec3(1.00, 0.93, 0.62); // soft warm yellow
  vec3 edge = vec3(1.00, 0.78, 0.38); // light golden edge

  // Plasma contrast
  float plasmaContrast = smoothstep(0.25, 0.85, plasma);

  vec3 col = mix(core, mid, plasmaContrast * 0.65);
  col = mix(col, edge, rim * 0.35);

  // Subtle surface grain/convection
  col += vec3(0.10, 0.08, 0.03) * (grain - 0.5);

  // Sunspot
  float spot = smoothstep(0.08, 0.0, length(vUV - vec2(0.3, 0.6)));
  col *= (1.0 - spot * 0.40);

  // Softer limb darkening
  col *= mix(0.72, 1.05, pow(1.0 - rim, 0.5));

  gl_FragColor = vec4(col, 1.0);
}
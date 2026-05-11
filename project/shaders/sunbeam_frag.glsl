#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform float timeFactor;

float noise(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
    float alongBeam = vTextureCoord.y;
    float acrossBeam = abs(vTextureCoord.x - 0.5) * 2.0;

    float core = 1.0 - smoothstep(0.0, 0.32, acrossBeam);
    float haze = 1.0 - smoothstep(0.20, 1.0, acrossBeam);
    float centerFade = core * 0.65 + haze * 0.35;

    float sourceGlow = 1.0 - smoothstep(0.0, 0.24, alongBeam);
    float distanceFade = 1.0 - smoothstep(0.82, 1.0, alongBeam);
    float airFade = mix(1.0, 0.38, alongBeam);

    float grain = noise(vec2(vTextureCoord.x * 3.0, alongBeam * 18.0 + timeFactor * 0.08));
    float softVariation = mix(0.72, 1.0, grain);

    float alpha = 0.28 * centerFade * max(sourceGlow, 0.36) * distanceFade * airFade * softVariation;

    gl_FragColor = vec4(1.0, 0.78, 0.24, alpha);
}

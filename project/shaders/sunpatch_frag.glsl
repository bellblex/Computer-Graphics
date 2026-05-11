#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

void main() {
    vec2 uv = vTextureCoord - vec2(0.5);
    float dist = length(uv * vec2(1.0, 1.35));
    float core = 1.0 - smoothstep(0.0, 0.18, dist);
    float glow = 1.0 - smoothstep(0.12, 0.50, dist);
    float alpha = core * 0.42 + glow * 0.28;

    gl_FragColor = vec4(1.0, 0.78, 0.28, alpha);
}

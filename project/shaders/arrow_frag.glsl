#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying float vHeight;

uniform float uTime;

void main() {
    vec3 colorBase = vec3(1.0, 0.25, 0.65);
    vec3 colorTip  = vec3(1.0, 0.85, 0.30); // yellow tip

    float pulse = 0.5 + 0.5 * sin(uTime * 3.0);

    float t = clamp(vHeight / 1.5, 0.0, 1.0);
    vec3 col = mix(colorBase, colorTip, t * pulse);

    float glow = 0.6 + 0.6 * sin(uTime * 2.5);
    col += glow * vec3(0.5, 0.0, 0.3);

    gl_FragColor = vec4(col, 1.0);
}
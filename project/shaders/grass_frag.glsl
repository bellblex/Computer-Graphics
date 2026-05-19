#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform float uIsDead;

void main() {
    // vTextureCoord.y: 1.0 at base, 0.0 at tip
    float t = 1.0 - vTextureCoord.y; // 0 at base, 1 at tip

    vec3 greenBase = vec3(0.14, 0.42, 0.09);
    vec3 greenTip  = vec3(0.30, 0.72, 0.16);
    vec3 deadBase  = vec3(0.52, 0.46, 0.20);
    vec3 deadTip   = vec3(0.78, 0.70, 0.38);

    vec3 base = mix(greenBase, deadBase, uIsDead);
    vec3 tip  = mix(greenTip,  deadTip,  uIsDead);

    vec3 col = mix(base, tip, t);
    gl_FragColor = vec4(col, 1.0);
}

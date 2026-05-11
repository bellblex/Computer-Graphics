#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D uSampler;
uniform float timeFactor;

void main() {
    vec2 uv = vTextureCoord;

    // movimento horizontal das nuvens
    uv.x += timeFactor * 0.015;

    // pequena ondulação
    uv.y += sin(uv.x * 12.0 + timeFactor * 0.8) * 0.01;

    vec4 color = texture2D(uSampler, uv);

    // descarta zonas transparentes
    if (color.a < 0.05) {
        discard;
    }

    color.rgb *= vec3(0.96, 0.98, 1.0);

    color.a *= 0.34;

    gl_FragColor = color;
}

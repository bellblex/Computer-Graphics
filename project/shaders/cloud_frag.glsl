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

    // escurecer ligeiramente as nuvens
    color.rgb *= vec3(0.78, 0.80, 0.83);

    // reduzir um pouco a intensidade/opacidade
    color.a *= 0.45;

    gl_FragColor = color;
}
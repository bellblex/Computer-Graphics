#ifdef GL_ES
precision highp float;
#endif

attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float uTime;

varying vec2 vTextureCoord;

void main() {
    vec3 pos = aVertexPosition;

    // Sway only scales with height; roots stay fixed
    float heightFactor = max(0.0, pos.y);
    float sway = sin(uTime * 1.8 + pos.x * 0.6 + pos.z * 0.5) * 0.14;
    pos.x += sway * heightFactor;
    pos.z += sway * heightFactor * 0.25;

    vTextureCoord = aTextureCoord;
    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
}

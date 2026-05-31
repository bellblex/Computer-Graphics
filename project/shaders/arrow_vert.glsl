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
varying float vHeight;

void main() {
    vec3 pos = aVertexPosition;

    vTextureCoord = aTextureCoord;
    vHeight = pos.y;

    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
}
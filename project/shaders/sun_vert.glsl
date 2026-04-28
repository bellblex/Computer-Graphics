#ifdef GL_ES
precision highp float;
#endif

attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUV;

void main() {
  vWorldPos   = (uMVMatrix * vec4(aVertexPosition, 1.0)).xyz;
  vNormal     = normalize((uNMatrix * vec4(aVertexNormal, 0.0)).xyz);
  vUV         = aTextureCoord;
  gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
}
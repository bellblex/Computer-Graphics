import { CGFobject } from '../lib/CGF.js';

export class MyParallelogram extends CGFobject {
  constructor(scene) {
    super(scene);
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [
      0, 0, 0,   // 0 
      2, 0, 0,   // 1
      1, 1, 0,   // 2
      3, 1, 0    // 3
    ];

    this.indices = [
      // frente
      0, 1, 2,
      1, 3, 2,

      // trás
      2, 1, 0,
      2, 3, 1
    ];

    this.normals = [
      // atrás  
      0, 0, 1, 
      0, 0, 1, 
      0, 0, 1, 
      0, 0, 1,

      // frente 
      0, 0, -1, 
      0, 0, -1, 
      0, 0, -1, 
      0, 0, -1
    ];

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
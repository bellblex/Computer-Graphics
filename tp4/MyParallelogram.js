import { CGFobject } from '../lib/CGF.js';

/**
 * MyParallelogram
 * @constructor
 * @param scene - Reference to MyScene object
 * @param coords - Array of texture coordinates (optional)
 */
export class MyParallelogram extends CGFobject {
  constructor(scene, coords) {
    super(scene);
    this.customTexCoords = coords;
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
        0, 0, 1,
        0, 0, 1,
        0, 0, 1,
        0, 0, 1,
        0, 0, -1,
        0, 0, -1,
        0, 0, -1,
        0, 0, -1
    ];

    // Se passarmos coordenadas no construtor (como no MyTangram), usamos essas.
    // Caso contrário, usa as coordenadas padrão para a zona amarela.
    if (this.customTexCoords != undefined) {
        this.texCoords = this.customTexCoords;
    } else {
        this.texCoords = [
          0.25, 0.75, 
          0.75, 0.75, 
          0.5, 1, 
          1, 1
        ];
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }

  /**
   * @method updateTexCoords
   * Updates the list of texture coordinates of the parallelogram
   * @param {Array} coords - Array of texture coordinates
   */
  updateTexCoords(coords) {
    this.texCoords = [...coords];
    this.updateTexCoordsGLBuffers();
  }
}
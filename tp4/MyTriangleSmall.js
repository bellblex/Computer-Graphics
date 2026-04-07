import {CGFobject} from '../lib/CGF.js';

/**
 * MyTriangleSmall
 * @constructor
 * @param scene - Reference to MyScene object
 * @param {Array} texCoords - Optional array of texture coordinates
 */
export class MyTriangleSmall extends CGFobject {
    constructor(scene, texCoords) {
        super(scene);
        this.customTexCoords = texCoords;
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [
            -1, 0, 0,   // 0
            1, 0, 0,    // 1
            0, 1, 0     // 2
        ];

        this.indices = [
            0, 1, 2     
        ];

        // Se não passarmos coordenadas no construtor, usa as do triângulo roxo por defeito
        if (this.customTexCoords) {
            this.texCoords = this.customTexCoords;
        } else {
            this.texCoords = [
                0, 0,
                0.25, 0.25,
                0, 0.5
            ];
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
import {CGFobject} from '../lib/CGF.js';

/**
 * MyTriangle
 * @constructor
 * @param scene - Reference to MyScene object
 * @param coords - Array of texture coordinates (optional)
 */
export class MyTriangle extends CGFobject {
    constructor(scene, coords) {
        super(scene);
        this.customTexCoords = coords;
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [
            -1, -1, 0,  // 0
            1, -1, 0,   // 1
            -1, 1, 0    // 2
        ];

        this.indices = [
            0, 1, 2
        ];

        this.normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1
        ];

        // Se passarmos coordenadas no construtor (como no Tangram), usamos essas.
        // Caso contrário, podemos definir um padrão ou deixar vazio.
        if (this.customTexCoords != undefined) {
            this.texCoords = this.customTexCoords;
        } else {
            this.texCoords = [
                0, 1,
                0.5, 1,
                0, 0.5
            ];
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    /**
     * @method updateTexCoords
     * Updates the list of texture coordinates of the triangle
     * @param {Array} coords - Array of texture coordinates
     */
    updateTexCoords(coords) {
        this.texCoords = [...coords];
        this.updateTexCoordsGLBuffers();
    }
}
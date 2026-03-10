import {CGFobject} from '../lib/CGF.js'; 
/**
 * MyUnitCUbe
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCube extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }
    
    initBuffers() {		
        //vertices do cubo			
        this.vertices = [
            // Costas
            -0.5, -0.5, -0.5,  // 0
             0.5, -0.5, -0.5,  // 1
             0.5,  0.5, -0.5,  // 2
            -0.5,  0.5, -0.5,  // 3

            // Frente
            -0.5, -0.5,  0.5,  // 4
             0.5, -0.5,  0.5,  // 5
             0.5,  0.5,  0.5,  // 6
            -0.5,  0.5,  0.5   // 7
        ];
        // indices dos triângulos
        this.indices = [
            // Costas
            0, 1, 2,
            0, 2, 3,

            // Frente
            4, 6, 5,
            4, 7, 6,

            // Esquerda
            0, 3, 7,
            0, 7, 4,

            // Direita
            1, 5, 6,
            1, 6, 2,

            // Topo
            3, 2, 6,
            3, 6, 7,

            // Chão
            0, 4, 5,
            0, 5, 1
        ];

        this.normals = [
            // Costas 
            0, 0, -1,   // 0
            0, 0, -1,   // 1
            0, 0, -1,   // 2
            0, 0, -1,   // 3

            // Frente 
            0, 0, 1,    // 4
            0, 0, 1,    // 5
            0, 0, 1,    // 6
            0, 0, 1     // 7
        ] 

        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}


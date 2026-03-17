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
            -0.5,  0.5,  0.5,   // 7

            // Cima 
            -0.5,  0.5, -0.5,  // 8
             0.5,  0.5, -0.5,  // 9
             0.5,  0.5,  0.5,  // 10
            -0.5,  0.5,  0.5,   // 11

            // Baixo 
            -0.5, -0.5, -0.5,  // 12
             0.5, -0.5, -0.5,  // 13
             0.5, -0.5,  0.5,  // 14
            -0.5, -0.5,  0.5   // 15
        ];
        // indices dos triângulos
        this.indices = [
            // Costas
            2, 1, 0,
            3, 2, 0,

            // Frente
            5, 6, 4,
            4, 6, 7,

            // Esquerda
            7, 3, 0,
            4, 7, 0,

            // Direita
            6, 5, 1,
            2, 6, 1,

            // Topo
            6, 2, 3,
            7, 6, 3,

            // Chão
            5, 4, 0,
            1, 5, 0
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
            0, 0, 1,     // 7

            // Cima 
            0, 1, 0, 
            0, 1, 0, 
            0, 1, 0, 
            0, 1, 0,

            // Baixo
            0, -1, 0,
            0, -1, 0,
            0, -1, 0,
            0, -1, 0

        ] 

        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}


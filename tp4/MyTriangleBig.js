import {CGFobject} from '../lib/CGF.js';

export class MyTriangleBig extends CGFobject {
    constructor(scene, texCoords) {
        super(scene);
        this.customTexCoords = texCoords;
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [
            -2, 0, 0,   // 0
            2, 0, 0,    // 1
            0, 2, 0     // 2
        ];

        this.indices = [
            0, 1, 2
        ];

        // Se não passarmos coordenadas específicas no construtor, usa as do triângulo azul por defeito
        if (this.customTexCoords) {
            this.texCoords = this.customTexCoords;
        } else {
            this.texCoords = [
                0, 0,
                1, 0,
                0.5, 0.5
            ];
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
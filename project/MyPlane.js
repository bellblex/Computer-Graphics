import { CGFobject } from '../lib/CGF.js';

export class MyPlane extends CGFobject {
    constructor(scene, size = 100) {
        super(scene);
        this.size = size;
        this.initBuffers();
    }

    initBuffers() {
        const s = this.size / 2;

        this.vertices = [
            // face de cima
            -s, 0, -s,
             s, 0, -s,
            -s, 0,  s,
             s, 0,  s,
             // face de baixo
            -s, 0, -s,
            s, 0, -s,
            -s, 0,  s,
            s, 0,  s
        ];

        this.indices = [
            //cima
            0, 2, 1,
            1, 2, 3,
            // baixo
            4, 5, 6,
            5, 7, 6
        ];

       
        this.normals = [
           // cima
            0, 1, 0,
            0, 1, 0,
            0, 1, 0,
            0, 1, 0,

            // baixo
            0, -1, 0,
            0, -1, 0,
            0, -1, 0,
            0, -1, 0
        ];

        this.texCoords = [
            // cima
            0, 1,
            1, 1,
            0, 0,
            1, 0,

            // baixo
            0, 1,
            1, 1,
            0, 0,
            1, 0
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
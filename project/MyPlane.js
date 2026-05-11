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
            -s, 0, -s,
             s, 0, -s,
            -s, 0,  s,
             s, 0,  s
        ];

        this.indices = [
            0, 2, 1,
            1, 2, 3
        ];

        // Normal para cima
        this.normals = [
            0, 1, 0,
            0, 1, 0,
            0, 1, 0,
            0, 1, 0
        ];

        this.texCoords = [
            0, 1,
            1, 1,
            0, 0,
            1, 0
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
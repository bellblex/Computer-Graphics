import { CGFobject } from "../lib/CGF.js";

export class MyCircle extends CGFobject {
    constructor(scene, slices) {
        super(scene);
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [0, 0, 0]; // Center point
        this.normals = [0, 0, 1];
        this.texCoords = [0.5, 0.5];

        let alphaAng = (2 * Math.PI) / this.slices;

        for (let i = 0; i <= this.slices; i++) {
            let alpha = i * alphaAng;
            let x = Math.cos(alpha);
            let y = Math.sin(alpha);

            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, 1);
            this.texCoords.push(0.5 + 0.5 * x, 0.5 - 0.5 * y);
        }

        this.indices = [];
        for (let i = 1; i <= this.slices; i++) {
            this.indices.push(0, i, i + 1);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
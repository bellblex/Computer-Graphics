import { CGFobject } from '../lib/CGF.js';

export class MyDropZone extends CGFobject {
    constructor(scene, radius, segments = 64, innerRatio = 0.75) {
        super(scene);
        this.radius = radius;
        this.innerRatio = innerRatio;
        this.segments = segments;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const inner = this.radius * this.innerRatio;
        const outer = this.radius;

        for (let i = 0; i <= this.segments; i++) {
            const angle = (i / this.segments) * 2 * Math.PI;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            // outer vertex
            this.vertices.push(cos * outer, 0, sin * outer);
            this.normals.push(0, 1, 0);
            this.texCoords.push(i / this.segments, 0);

            // inner vertex
            this.vertices.push(cos * inner, 0, sin * inner);
            this.normals.push(0, 1, 0);
            this.texCoords.push(i / this.segments, 1);
        }

        for (let i = 0; i < this.segments; i++) {
            const base = i * 2;
            this.indices.push(base,     base + 1, base + 2);
            this.indices.push(base + 1, base + 3, base + 2);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
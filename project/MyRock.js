import { CGFobject } from '../lib/CGF.js';

export class MyRock extends CGFobject {
    constructor(scene, radius = 1, slices = 10, stacks = 8, seed = 0) {
        super(scene);
        this.radius = radius;
        this.slices = slices;
        this.stacks = stacks;
        this.seed = seed;
        this.initBuffers();
    }

    hash(a, b) {
        const s = Math.sin(a * 127.1 + b * 311.7 + this.seed * 73.15) * 43758.5453;
        return s - Math.floor(s);
    }

    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.texCoords = [];
        this.indices = [];

        for (let i = 0; i <= this.stacks; i++) {
            const phi = (Math.PI * i) / this.stacks;
            const sinP = Math.sin(phi);
            const cosP = Math.cos(phi);

            for (let j = 0; j <= this.slices; j++) {
                const theta = (2 * Math.PI * j) / this.slices;
                const perturb = 1.0 + 0.42 * (this.hash(i, j) - 0.5);
                const r = this.radius * perturb;
                const x = sinP * Math.cos(theta);
                const y = cosP;
                const z = sinP * Math.sin(theta);

                this.vertices.push(r * x, r * y, r * z);
                this.normals.push(x, y, z);
                this.texCoords.push(j / this.slices, i / this.stacks);
            }
        }

        for (let i = 0; i < this.stacks; i++) {
            for (let j = 0; j < this.slices; j++) {
                const a = (this.slices + 1) * i + j;
                this.indices.push(a, a + 1, a + this.slices + 1);
                this.indices.push(a + 1, a + this.slices + 2, a + this.slices + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

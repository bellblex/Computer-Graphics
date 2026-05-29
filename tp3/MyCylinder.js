import { CGFobject } from '../lib/CGF.js';

export class MyCylinder extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);

        this.slices = slices;
        this.stacks = stacks;

        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const alpha = 2 * Math.PI / this.slices;
        const stackHeight = 1 / this.stacks;

        // VÉRTICES + NORMAIS
        for (let j = 0; j <= this.stacks; j++) {
            const z = j * stackHeight;

            for (let i = 0; i <= this.slices; i++) {
                const ang = i * alpha;

                const x = Math.cos(ang);
                const y = Math.sin(ang);

                // vértice
                this.vertices.push(x, y, z);

                // normal (igual à posição em XY)
                this.normals.push(x, y, 0);
                this.texCoords.push(i / this.slices, j / this.stacks);
            }
        }

        // ÍNDICES
        const vertsPerRow = this.slices + 1;

        for (let j = 0; j < this.stacks; j++) {
            for (let i = 0; i < this.slices; i++) {

                const a = j * vertsPerRow + i;
                const b = a + 1;
                const c = a + vertsPerRow;
                const d = c + 1;

                this.indices.push(a, b, c);
                this.indices.push(b, d, c);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    updateBuffers(complexity) {
    this.slices = Math.round(3 + complexity * 47);
    this.initBuffers();
    this.initGLBuffers();
}
}
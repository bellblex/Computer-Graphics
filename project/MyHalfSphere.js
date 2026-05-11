import { CGFobject } from '../lib/CGF.js';

export class MyHalfSphere extends CGFobject {
    constructor(scene, radius = 50, slices = 32, stacks = 16, groundOverlap = 0) {
        super(scene);

        this.radius = radius;
        this.slices = slices;
        this.stacks = stacks;
        this.groundOverlap = groundOverlap;

        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const extraDepth = Math.max(0, Math.min(this.radius * 0.95, this.groundOverlap));
        const maxPhi = Math.acos(-extraDepth / this.radius);

        for (let stack = 0; stack <= this.stacks; stack++) {
            const phi = (stack / this.stacks) * maxPhi;

            const y = this.radius * Math.cos(phi);
            const ringRadius = this.radius * Math.sin(phi);

            for (let slice = 0; slice <= this.slices; slice++) {
                const theta = (slice / this.slices) * 2 * Math.PI;

                const x = ringRadius * Math.cos(theta);
                const z = ringRadius * Math.sin(theta);

                this.vertices.push(x, y, z);

                // Normais para dentro da esfera
                this.normals.push(
                    -x / this.radius,
                    -y / this.radius,
                    -z / this.radius
                );

                const u = slice / this.slices;
                const v = stack / this.stacks;

                this.texCoords.push(u, v);
            }
        }

        for (let stack = 0; stack < this.stacks; stack++) {
            for (let slice = 0; slice < this.slices; slice++) {
                const current = stack * (this.slices + 1) + slice;
                const next = current + this.slices + 1;

                const a = current;
                const b = current + 1;
                const c = next;
                const d = next + 1;

                this.indices.push(a, c, b);
                this.indices.push(b, c, d);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

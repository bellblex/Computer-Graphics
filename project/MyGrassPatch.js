import { CGFobject } from '../lib/CGF.js';

export class MyGrassPatch extends CGFobject {
    constructor(scene, { bladeCount = 25, spread = 5.0, height = 1.0, isDead = false, seed = 0 }) {
        super(scene);
        this.isDead = isDead;
        this.bladeCount = bladeCount;
        this.spread = spread;
        this.height = height;
        this.seed = seed;
        this.initBuffers();
    }

    hash(a, b) {
        const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
        return s - Math.floor(s);
    }

    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.texCoords = [];
        this.indices = [];

        for (let i = 0; i < this.bladeCount; i++) {
            const bx  = (this.hash(i, this.seed    ) - 0.5) * this.spread;
            const bz  = (this.hash(i, this.seed + 1) - 0.5) * this.spread;
            const rot =  this.hash(i, this.seed + 2) * Math.PI;
            const h   = this.height * (0.58 + 0.42 * this.hash(i, this.seed + 3));
            const w   = 0.18 + 0.22  * this.hash(i, this.seed + 4); 

            for (let q = 0; q < 2; q++) {
                const angle = rot + q * (Math.PI / 2);
                const ca = Math.cos(angle);
                const sa = Math.sin(angle);

                const dx = ca * w * 0.5;
                const dz = sa * w * 0.5;

                const nx = -sa;
                const nz =  ca;

                const base = this.vertices.length / 3;
                const mid  = h * 0.5;

                this.vertices.push(bx - dx, 0,   bz - dz); this.normals.push(nx, 0, nz); this.texCoords.push(0,   1);
                this.vertices.push(bx + dx, 0,   bz + dz); this.normals.push(nx, 0, nz); this.texCoords.push(1,   1);
                this.vertices.push(bx + dx, mid, bz + dz); this.normals.push(nx, 0, nz); this.texCoords.push(1,   0.5);
                this.vertices.push(bx - dx, mid, bz - dz); this.normals.push(nx, 0, nz); this.texCoords.push(0,   0.5);
                this.vertices.push(bx,      h,   bz);       this.normals.push(nx, 0, nz); this.texCoords.push(0.5, 0);

                this.indices.push(base, base + 1, base + 2);
                this.indices.push(base, base + 2, base + 3);
                this.indices.push(base + 3, base + 2, base + 4);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

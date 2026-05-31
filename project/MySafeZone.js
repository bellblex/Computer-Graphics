import { CGFobject } from '../lib/CGF.js';

export class MySafeZone extends CGFobject {
    constructor(scene, width, depth, divisions = 16) {
        super(scene);
        this.width = width;
        this.depth = depth;
        this.divisions = Math.max(1, Math.round(divisions));
        this.heightProvider = () => 0;
        this.heightOffset = 0.12;
        this.worldX = 0;
        this.worldZ = 0;
        this.initBuffers();
    }

    setHeightProvider(heightProvider, worldX = 0, worldZ = 0, heightOffset = this.heightOffset) {
        this.heightProvider = typeof heightProvider === 'function'
            ? heightProvider
            : () => 0;
        this.worldX = worldX;
        this.worldZ = worldZ;
        this.heightOffset = heightOffset;
        this.initBuffers();
    }

    getHeight(localX, localZ) {
        return this.heightProvider(this.worldX + localX, this.worldZ + localZ) + this.heightOffset;
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const cols = this.divisions;
        const rows = this.divisions;

        for (let iz = 0; iz <= rows; iz++) {
            const v = iz / rows;
            const z = -this.depth / 2 + v * this.depth;

            for (let ix = 0; ix <= cols; ix++) {
                const u = ix / cols;
                const x = -this.width / 2 + u * this.width;

                this.vertices.push(x, this.getHeight(x, z), z);
                this.normals.push(0, 1, 0);
                this.texCoords.push(u, v);
            }
        }

        for (let iz = 0; iz < rows; iz++) {
            for (let ix = 0; ix < cols; ix++) {
                const current = iz * (cols + 1) + ix;
                const next = current + cols + 1;

                this.indices.push(current, next, current + 1);
                this.indices.push(current + 1, next, next + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

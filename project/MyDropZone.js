import { CGFobject } from '../lib/CGF.js';

export class MyDropZone extends CGFobject {
    constructor(scene, radius, segments = 64, innerRatio = 0.75) {
        super(scene);
        this.radius = radius;
        this.innerRatio = innerRatio;
        this.segments = segments;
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

    getRingHeight(localX, localZ) {
        return this.heightProvider(this.worldX + localX, this.worldZ + localZ) + this.heightOffset;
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
            const outerX = cos * outer;
            const outerZ = sin * outer;
            const innerX = cos * inner;
            const innerZ = sin * inner;

            this.vertices.push(outerX, this.getRingHeight(outerX, outerZ), outerZ);
            this.normals.push(0, 1, 0);
            this.texCoords.push(i / this.segments, 0);

            // inner vertex
            this.vertices.push(innerX, this.getRingHeight(innerX, innerZ), innerZ);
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

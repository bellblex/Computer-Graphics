import { CGFobject } from '../lib/CGF.js';

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function createRandom(seed) {
    let state = seed >>> 0;

    return function random() {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

export class MyRock extends CGFobject {
    constructor(scene, seed = 1, slices = 18, stacks = 10, heightMapPath = null, displacementStrength = 0.28) {
        super(scene);

        this.seed = seed;
        this.slices = slices;
        this.stacks = stacks;
        this.heightMap = null;
        this.heightMapPath = heightMapPath;
        this.displacementStrength = displacementStrength;
        this.random = createRandom(seed);
        this.ringScales = this.createRingScales();
        this.heightOffsets = this.createHeightOffsets();

        this.initBuffers();

        if (heightMapPath) {
            this.loadHeightMap(heightMapPath);
        }
    }

    loadHeightMap(path) {
        const image = new Image();

        image.onload = () => {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            canvas.width = image.width;
            canvas.height = image.height;
            context.drawImage(image, 0, 0);

            this.heightMap = {
                width: image.width,
                height: image.height,
                data: context.getImageData(0, 0, image.width, image.height).data
            };

            this.initBuffers();
        };

        image.onerror = () => {
            console.warn(`Could not load rock height map: ${path}`);
        };

        image.src = path;
    }

    getHeightMapValue(u, v) {
        if (!this.heightMap) {
            return 0;
        }

        const x = Math.min(this.heightMap.width - 1, Math.max(0, Math.round(u * (this.heightMap.width - 1))));
        const y = Math.min(this.heightMap.height - 1, Math.max(0, Math.round((1 - v) * (this.heightMap.height - 1))));
        const index = (y * this.heightMap.width + x) * 4;
        const data = this.heightMap.data;

        return ((data[index] + data[index + 1] + data[index + 2]) / (3 * 255)) - 0.5;
    }

    createRingScales() {
        const scales = [];

        for (let stack = 0; stack <= this.stacks; stack++) {
            scales[stack] = [];

            for (let slice = 0; slice <= this.slices; slice++) {
                scales[stack][slice] = 0.74 + this.random() * 0.46;
            }
        }

        return scales;
    }

    createHeightOffsets() {
        const offsets = [];

        for (let stack = 0; stack <= this.stacks; stack++) {
            offsets[stack] = [];

            for (let slice = 0; slice <= this.slices; slice++) {
                offsets[stack][slice] = (this.random() - 0.5) * 0.12;
            }
        }

        return offsets;
    }

    getPerturbation(stack, slice) {
        const current = this.ringScales[stack][slice];
        const left = this.ringScales[stack][Math.max(0, slice - 1)];
        const right = this.ringScales[stack][Math.min(this.slices, slice + 1)];
        const down = this.ringScales[Math.max(0, stack - 1)][slice];
        const up = this.ringScales[Math.min(this.stacks, stack + 1)][slice];

        return clamp((current * 2 + left + right + down + up) / 6, 0.7, 1.18);
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];
        const topRings = [];
        const bottomRing = [];

        const getBoundaryRadius = (theta) => (
            0.86
            + 0.13 * Math.sin(theta * 3.0 + this.seed)
            + 0.08 * Math.sin(theta * 5.0 + this.seed * 0.41)
            + 0.05 * Math.sin(theta * 9.0 + this.seed * 0.13)
        );

        const addVertex = (x, y, z) => {
            this.vertices.push(x, y, z);
            this.normals.push(0, 1, 0);
            this.texCoords.push(0.5 + x * 0.42, 0.5 + z * 0.42);

            return this.vertices.length / 3 - 1;
        };

        const centerHeight = 0.34 + this.getHeightMapValue(0.5, 0.5) * this.displacementStrength * 0.25;
        const topCenterIndex = addVertex(0, centerHeight, 0);

        for (let ring = 1; ring <= this.stacks; ring++) {
            const radialRatio = ring / this.stacks;
            const domeFalloff = Math.pow(1 - radialRatio, 0.58);
            const displacementFalloff = 0.25 + 0.75 * domeFalloff;

            topRings[ring] = [];
            for (let slice = 0; slice < this.slices; slice++) {
                const theta = 2 * Math.PI * slice / this.slices;
                const perturbation = this.getPerturbation(ring, slice);
                const boundaryRadius = getBoundaryRadius(theta);
                const radius = radialRatio * boundaryRadius * (0.94 + perturbation * 0.08);
                const x = Math.cos(theta) * radius;
                const z = Math.sin(theta) * radius * (0.82 + 0.12 * Math.sin(theta * 2 + this.seed));
                const u = 0.5 + x * 0.42;
                const v = 0.5 + z * 0.42;
                const heightValue = this.getHeightMapValue(u, v);
                const edgeHeight = 0.08 + 0.04 * Math.sin(theta * 4 + this.seed);
                const domeHeight = edgeHeight + 0.44 * domeFalloff;
                const y = Math.max(0.05, domeHeight + heightValue * this.displacementStrength * displacementFalloff);

                topRings[ring][slice] = addVertex(x, y, z);

                if (ring === this.stacks) {
                    bottomRing[slice] = addVertex(x, 0, z);
                }
            }
        }

        for (let slice = 0; slice < this.slices; slice++) {
            const nextSlice = (slice + 1) % this.slices;

            this.indices.push(
                topCenterIndex,
                topRings[1][nextSlice],
                topRings[1][slice]
            );
        }

        for (let ring = 1; ring < this.stacks; ring++) {
            for (let slice = 0; slice < this.slices; slice++) {
                const nextSlice = (slice + 1) % this.slices;
                const innerA = topRings[ring][slice];
                const innerB = topRings[ring][nextSlice];
                const outerA = topRings[ring + 1][slice];
                const outerB = topRings[ring + 1][nextSlice];

                this.indices.push(innerA, outerB, innerB);
                this.indices.push(innerA, outerA, outerB);
            }
        }

        for (let slice = 0; slice < this.slices; slice++) {
            const nextSlice = (slice + 1) % this.slices;
            const topA = topRings[this.stacks][slice];
            const topB = topRings[this.stacks][nextSlice];
            const bottomA = bottomRing[slice];
            const bottomB = bottomRing[nextSlice];

            this.indices.push(topA, topB, bottomA);
            this.indices.push(topB, bottomB, bottomA);
        }

        this.normals = this.computeVertexNormals();
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    computeVertexNormals() {
        const normals = Array(this.vertices.length).fill(0);

        for (let i = 0; i < this.indices.length; i += 3) {
            const ia = this.indices[i] * 3;
            const ib = this.indices[i + 1] * 3;
            const ic = this.indices[i + 2] * 3;
            const ax = this.vertices[ia];
            const ay = this.vertices[ia + 1];
            const az = this.vertices[ia + 2];
            const bx = this.vertices[ib];
            const by = this.vertices[ib + 1];
            const bz = this.vertices[ib + 2];
            const cx = this.vertices[ic];
            const cy = this.vertices[ic + 1];
            const cz = this.vertices[ic + 2];
            const ux = bx - ax;
            const uy = by - ay;
            const uz = bz - az;
            const vx = cx - ax;
            const vy = cy - ay;
            const vz = cz - az;
            const nx = uy * vz - uz * vy;
            const ny = uz * vx - ux * vz;
            const nz = ux * vy - uy * vx;

            normals[ia] += nx;
            normals[ia + 1] += ny;
            normals[ia + 2] += nz;
            normals[ib] += nx;
            normals[ib + 1] += ny;
            normals[ib + 2] += nz;
            normals[ic] += nx;
            normals[ic + 1] += ny;
            normals[ic + 2] += nz;
        }

        for (let i = 0; i < normals.length; i += 3) {
            const nx = normals[i];
            const ny = normals[i + 1];
            const nz = normals[i + 2];
            const length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;

            normals[i] = nx / length;
            normals[i + 1] = ny / length;
            normals[i + 2] = nz / length;
        }

        return normals;
    }
}

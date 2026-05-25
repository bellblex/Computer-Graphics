import { CGFobject } from '../lib/CGF.js';

export class MyPlane extends CGFobject {
    constructor(
        scene,
        size = 100,
        divisions = 120,
        heightMapPath = null,
        heightScale = 4,
        circularRadius = null,
        undersideHeightMapPath = null,
        undersideHeightScale = 20
    ) {
        super(scene);
        this.size = size;
        this.divisions = divisions;
        this.heightScale = heightScale;
        this.circularRadius = circularRadius;
        this.heightData = null;
        this.undersideHeightData = null;
        this.undersideHeightScale = undersideHeightScale;
        this.initBuffers();

        if (heightMapPath) {
            this.loadHeightMap(heightMapPath, 'heightData');
        }

        if (undersideHeightMapPath) {
            this.loadHeightMap(undersideHeightMapPath, 'undersideHeightData');
        }
    }

    loadHeightMap(path, targetProperty) {
        const image = new Image();
        image.onload = () => {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            canvas.width = image.width;
            canvas.height = image.height;
            context.drawImage(image, 0, 0);

            const data = context.getImageData(0, 0, image.width, image.height).data;
            let minBrightness = 1;
            let maxBrightness = 0;

            for (let i = 0; i < data.length; i += 4) {
                const brightness = this.getPixelBrightness(data, i);
                minBrightness = Math.min(minBrightness, brightness);
                maxBrightness = Math.max(maxBrightness, brightness);
            }

            this[targetProperty] = {
                width: image.width,
                height: image.height,
                data,
                minBrightness,
                maxBrightness
            };

            this.initBuffers();
            if (typeof this.onHeightDataChanged === 'function') {
                this.onHeightDataChanged(targetProperty);
            }
        };
        image.onerror = () => {
            console.warn(`Could not load height map: ${path}`);
        };
        image.src = path;
    }

    setHeightScale(heightScale) {
        this.heightScale = heightScale;
        this.initBuffers();
    }

    setUndersideHeightScale(undersideHeightScale) {
        this.undersideHeightScale = undersideHeightScale;
        this.initBuffers();
    }

    setSize(size) {
        this.size = size;
        this.initBuffers();
    }

    setCircularRadius(radius) {
        this.circularRadius = radius;
        this.initBuffers();
    }

    getPixelBrightness(data, index) {
        const r = data[index] / 255;
        const g = data[index + 1] / 255;
        const b = data[index + 2] / 255;

        return (r + g + b) / 3;
    }

    getNormalizedHeightAt(u, v, heightData) {
        if (!heightData) {
            return 0;
        }

        const x = Math.min(heightData.width - 1, Math.max(0, Math.round(u * (heightData.width - 1))));
        const y = Math.min(heightData.height - 1, Math.max(0, Math.round((1 - v) * (heightData.height - 1))));
        const index = (y * heightData.width + x) * 4;

        const brightness = this.getPixelBrightness(heightData.data, index);
        const brightnessRange = heightData.maxBrightness - heightData.minBrightness;

        return brightnessRange > 0
            ? (brightness - heightData.minBrightness) / brightnessRange
            : 0;
    }

    getHeightAt(u, v) {
        const normalizedHeight = this.getNormalizedHeightAt(u, v, this.heightData);

        return (normalizedHeight - 0.5) * this.heightScale;
    }

    getHeightAtWorld(x, z) {
        const { u, v } = this.getUvAtWorld(x, z);

        return this.getHeightAt(u, v);
    }

    getNormalAtWorld(x, z) {
        const step = this.size / this.divisions;
        const left = this.getHeightAtWorld(x - step, z);
        const right = this.getHeightAtWorld(x + step, z);
        const down = this.getHeightAtWorld(x, z - step);
        const up = this.getHeightAtWorld(x, z + step);
        const dx = (right - left) / (2 * step);
        const dz = (up - down) / (2 * step);
        const nx = -dx;
        const ny = 1;
        const nz = -dz;
        const length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;

        return {
            x: nx / length,
            y: ny / length,
            z: nz / length
        };
    }

    getUndersideHeightAt(u, v) {
        const normalizedHeight = this.getNormalizedHeightAt(u, v, this.undersideHeightData);

        return this.getUndersideBaseY() - normalizedHeight * this.undersideHeightScale;
    }

    getUndersideHeightAtWorld(x, z) {
        const { u, v } = this.getUvAtWorld(x, z);

        return this.getUndersideHeightAt(u, v);
    }

    getUvAtWorld(x, z) {
        const s = this.size / 2;

        return {
            u: Math.max(0, Math.min(1, (x + s) / this.size)),
            v: Math.max(0, Math.min(1, (z + s) / this.size))
        };
    }

    addVertex(x, z) {
        const s = this.size / 2;
        const step = this.size / this.divisions;
        const y = this.getHeightAtWorld(x, z);
        const left = this.getHeightAtWorld(x - step, z);
        const right = this.getHeightAtWorld(x + step, z);
        const down = this.getHeightAtWorld(x, z - step);
        const up = this.getHeightAtWorld(x, z + step);
        const dx = (right - left) / (2 * step);
        const dz = (up - down) / (2 * step);

        const nx = -dx;
        const ny = 1;
        const nz = -dz;
        const length = Math.sqrt(nx * nx + ny * ny + nz * nz);

        this.vertices.push(x, y, z);
        this.normals.push(nx / length, ny / length, nz / length);
        this.texCoords.push((x + s) / this.size, 1 - ((z + s) / this.size));

        return this.vertices.length / 3 - 1;
    }

    addUndersideVertex(x, z) {
        const s = this.size / 2;
        const step = this.size / this.divisions;
        const y = this.getUndersideHeightAtWorld(x, z);
        const left = this.getUndersideHeightAtWorld(x - step, z);
        const right = this.getUndersideHeightAtWorld(x + step, z);
        const down = this.getUndersideHeightAtWorld(x, z - step);
        const up = this.getUndersideHeightAtWorld(x, z + step);
        const dx = (right - left) / (2 * step);
        const dz = (up - down) / (2 * step);

        const nx = dx;
        const ny = -1;
        const nz = dz;
        const length = Math.sqrt(nx * nx + ny * ny + nz * nz);

        this.vertices.push(x, y, z);
        this.normals.push(nx / length, ny / length, nz / length);
        this.texCoords.push((x + s) / this.size, 1 - ((z + s) / this.size));

        return this.vertices.length / 3 - 1;
    }

    addFlatVertex(x, y, z, nx, ny, nz) {
        const s = this.size / 2;

        this.vertices.push(x, y, z);
        this.normals.push(nx, ny, nz);
        this.texCoords.push((x + s) / this.size, 1 - ((z + s) / this.size));

        return this.vertices.length / 3 - 1;
    }

    getUndersideBaseY() {
        return -this.heightScale * 0.6;
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        if (this.circularRadius) {
            this.initCircularBuffers();
        }
        else {
            this.initRectangularBuffers();
            this.topIndexCount = this.indices.length;
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
        this.initPartMeshes();
    }

    initPartMeshes() {
        const topIndices = this.indices.slice(0, this.topIndexCount);
        const undersideIndices = this.indices.slice(this.topIndexCount);

        this.topMesh = new MyMeshPart(
            this.scene,
            this.vertices,
            this.normals,
            this.texCoords,
            topIndices,
            this.primitiveType
        );

        this.undersideMesh = undersideIndices.length > 0
            ? new MyMeshPart(
                this.scene,
                this.vertices,
                this.normals,
                this.texCoords,
                undersideIndices,
                this.primitiveType
            )
            : null;
    }

    displayTop() {
        this.topMesh.display();
    }

    displayUnderside() {
        if (this.undersideMesh) {
            this.undersideMesh.display();
        }
    }

    display() {
        this.displayTop();
        this.displayUnderside();
    }

    initRectangularBuffers() {
        const s = this.size / 2;
        const step = this.size / this.divisions;

        for (let z = 0; z <= this.divisions; z++) {
            const v = z / this.divisions;

            for (let x = 0; x <= this.divisions; x++) {
                const u = x / this.divisions;

                this.vertices.push(
                    -s + u * this.size,
                    this.getHeightAt(u, v),
                    -s + v * this.size
                );

                this.texCoords.push(u, 1 - v);
            }
        }

        for (let z = 0; z < this.divisions; z++) {
            for (let x = 0; x < this.divisions; x++) {
                const i0 = z * (this.divisions + 1) + x;
                const i1 = i0 + 1;
                const i2 = i0 + this.divisions + 1;
                const i3 = i2 + 1;

                this.indices.push(i0, i2, i1);
                this.indices.push(i1, i2, i3);
            }
        }

        for (let z = 0; z <= this.divisions; z++) {
            const v = z / this.divisions;

            for (let x = 0; x <= this.divisions; x++) {
                const u = x / this.divisions;
                const left = this.getHeightAt(Math.max(0, u - 1 / this.divisions), v);
                const right = this.getHeightAt(Math.min(1, u + 1 / this.divisions), v);
                const down = this.getHeightAt(u, Math.max(0, v - 1 / this.divisions));
                const up = this.getHeightAt(u, Math.min(1, v + 1 / this.divisions));
                const dx = (right - left) / (2 * step);
                const dz = (up - down) / (2 * step);

                const nx = -dx;
                const ny = 1;
                const nz = -dz;
                const length = Math.sqrt(nx * nx + ny * ny + nz * nz);

                this.normals.push(nx / length, ny / length, nz / length);
            }
        }
    }

    initCircularBuffers() {
        const radius = this.circularRadius;
        const step = this.size / this.divisions;
        const start = -this.size / 2;
        const topGrid = [];

        for (let z = 0; z <= this.divisions; z++) {
            topGrid[z] = [];

            for (let x = 0; x <= this.divisions; x++) {
                const worldX = start + x * step;
                const worldZ = start + z * step;
                const projection = this.projectToCircle(worldX, worldZ, radius);

                topGrid[z][x] = projection.distance <= radius + step * 1.5
                    ? this.addVertex(projection.x, projection.z)
                    : null;
            }
        }

        for (let z = 0; z < this.divisions; z++) {
            for (let x = 0; x < this.divisions; x++) {
                const i0 = topGrid[z][x];
                const i1 = topGrid[z][x + 1];
                const i2 = topGrid[z + 1][x];
                const i3 = topGrid[z + 1][x + 1];

                if (i0 !== null && i1 !== null && i2 !== null) {
                    this.indices.push(i0, i2, i1);
                }

                if (i1 !== null && i2 !== null && i3 !== null) {
                    this.indices.push(i1, i2, i3);
                }
            }
        }

        this.topIndexCount = this.indices.length;
        this.initCircularUnderside(radius);
    }

    initCircularUnderside(radius) {
        const step = this.size / this.divisions;
        const start = -this.size / 2;
        const undersideGrid = [];
        const angularDivisions = Math.max(128, this.divisions * 2);

        for (let z = 0; z <= this.divisions; z++) {
            undersideGrid[z] = [];

            for (let x = 0; x <= this.divisions; x++) {
                const worldX = start + x * step;
                const worldZ = start + z * step;
                const projection = this.projectToCircle(worldX, worldZ, radius);

                undersideGrid[z][x] = projection.distance <= radius + step * 1.5
                    ? this.addUndersideVertex(projection.x, projection.z)
                    : null;
            }
        }

        for (let z = 0; z < this.divisions; z++) {
            for (let x = 0; x < this.divisions; x++) {
                const i0 = undersideGrid[z][x];
                const i1 = undersideGrid[z][x + 1];
                const i2 = undersideGrid[z + 1][x];
                const i3 = undersideGrid[z + 1][x + 1];

                if (i0 !== null && i1 !== null && i2 !== null) {
                    this.indices.push(i0, i1, i2);
                }

                if (i1 !== null && i2 !== null && i3 !== null) {
                    this.indices.push(i1, i3, i2);
                }
            }
        }

        for (let slice = 0; slice < angularDivisions; slice++) {
            const nextSlice = (slice + 1) % angularDivisions;
            const angleA = slice / angularDivisions * 2 * Math.PI;
            const angleB = nextSlice / angularDivisions * 2 * Math.PI;
            const xA = Math.cos(angleA) * radius;
            const zA = Math.sin(angleA) * radius;
            const xB = Math.cos(angleB) * radius;
            const zB = Math.sin(angleB) * radius;
            const topA = this.addFlatVertex(xA, this.getHeightAtWorld(xA, zA), zA, Math.cos(angleA), 0, Math.sin(angleA));
            const topB = this.addFlatVertex(xB, this.getHeightAtWorld(xB, zB), zB, Math.cos(angleB), 0, Math.sin(angleB));
            const undersideA = this.addFlatVertex(xA, this.getUndersideHeightAtWorld(xA, zA), zA, Math.cos(angleA), 0, Math.sin(angleA));
            const undersideB = this.addFlatVertex(xB, this.getUndersideHeightAtWorld(xB, zB), zB, Math.cos(angleB), 0, Math.sin(angleB));

            this.indices.push(topA, topB, undersideA);
            this.indices.push(topB, undersideB, undersideA);
        }
    }

    projectToCircle(x, z, radius) {
        const distance = Math.sqrt(x * x + z * z);

        if (distance <= radius) {
            return { x, z, distance };
        }

        return {
            x: x / distance * radius,
            z: z / distance * radius,
            distance
        };
    }
}

class MyMeshPart extends CGFobject {
    constructor(scene, vertices, normals, texCoords, indices, primitiveType) {
        super(scene);

        this.vertices = vertices.slice();
        this.normals = normals.slice();
        this.texCoords = texCoords.slice();
        this.indices = indices.slice();
        this.primitiveType = primitiveType;

        this.initGLBuffers();
    }
}

import { CGFobject } from '../lib/CGF.js';

export class MyPlane extends CGFobject {
    constructor(scene, size = 100, divisions = 120, heightMapPath = null, heightScale = 4, circularRadius = null) {
        super(scene);
        this.size = size;
        this.divisions = divisions;
        this.heightScale = heightScale;
        this.circularRadius = circularRadius;
        this.heightData = null;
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

            const data = context.getImageData(0, 0, image.width, image.height).data;
            let minBrightness = 1;
            let maxBrightness = 0;

            for (let i = 0; i < data.length; i += 4) {
                const brightness = this.getPixelBrightness(data, i);
                minBrightness = Math.min(minBrightness, brightness);
                maxBrightness = Math.max(maxBrightness, brightness);
            }

            this.heightData = {
                width: image.width,
                height: image.height,
                data,
                minBrightness,
                maxBrightness
            };

            this.initBuffers();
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

    getHeightAt(u, v) {
        if (!this.heightData) {
            return 0;
        }

        const x = Math.min(this.heightData.width - 1, Math.max(0, Math.round(u * (this.heightData.width - 1))));
        const y = Math.min(this.heightData.height - 1, Math.max(0, Math.round((1 - v) * (this.heightData.height - 1))));
        const index = (y * this.heightData.width + x) * 4;

        const brightness = this.getPixelBrightness(this.heightData.data, index);
        const brightnessRange = this.heightData.maxBrightness - this.heightData.minBrightness;
        const normalizedHeight = brightnessRange > 0
            ? (brightness - this.heightData.minBrightness) / brightnessRange
            : 0;

        return (normalizedHeight - 0.5) * this.heightScale;
    }

    getHeightAtWorld(x, z) {
        const s = this.size / 2;
        const u = Math.max(0, Math.min(1, (x + s) / this.size));
        const v = Math.max(0, Math.min(1, (z + s) / this.size));

        return this.getHeightAt(u, v);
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

        let nx = -dx;
        let ny = 1;
        let nz = -dz;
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

    getBottomY() {
        return -Math.max(2, this.heightScale * 0.6);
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
        const bottomIndices = this.indices.slice(this.topIndexCount);

        this.topMesh = new MyMeshPart(
            this.scene,
            this.vertices,
            this.normals,
            this.texCoords,
            topIndices,
            this.primitiveType
        );

        this.bottomMesh = bottomIndices.length > 0
            ? new MyMeshPart(
                this.scene,
                this.vertices,
                this.normals,
                this.texCoords,
                bottomIndices,
                this.primitiveType
            )
            : null;
    }

    displayTop() {
        this.topMesh.display();
    }

    displayBottom() {
        if (this.bottomMesh) {
            this.bottomMesh.display();
        }
    }

    display() {
        this.displayTop();
        this.displayBottom();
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

                let nx = -dx;
                let ny = 1;
                let nz = -dz;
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
                const distance = Math.sqrt(worldX * worldX + worldZ * worldZ);
                const projectedX = distance > radius ? worldX / distance * radius : worldX;
                const projectedZ = distance > radius ? worldZ / distance * radius : worldZ;

                topGrid[z][x] = distance <= radius + step * 1.5
                    ? this.addVertex(projectedX, projectedZ)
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
        this.initCircularBottom(radius);
    }

    initCircularBottom(radius) {
        const bottomY = this.getBottomY();
        const angularDivisions = Math.max(128, this.divisions * 2);
        const bottomCenter = this.addFlatVertex(0, bottomY, 0, 0, -1, 0);
        const bottomEdge = [];

        for (let slice = 0; slice < angularDivisions; slice++) {
            const angle = slice / angularDivisions * 2 * Math.PI;

            bottomEdge.push(this.addFlatVertex(
                Math.cos(angle) * radius,
                bottomY,
                Math.sin(angle) * radius,
                0,
                -1,
                0
            ));
        }

        for (let slice = 0; slice < angularDivisions; slice++) {
            const nextSlice = (slice + 1) % angularDivisions;

            this.indices.push(bottomCenter, bottomEdge[slice], bottomEdge[nextSlice]);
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
            const bottomA = this.addFlatVertex(xA, bottomY, zA, Math.cos(angleA), 0, Math.sin(angleA));
            const bottomB = this.addFlatVertex(xB, bottomY, zB, Math.cos(angleB), 0, Math.sin(angleB));

            this.indices.push(topA, topB, bottomA);
            this.indices.push(topB, bottomB, bottomA);
        }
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

import { CGFobject } from '../lib/CGF.js';

export class MyPlane extends CGFobject {
    constructor(scene, size = 100, divisions = 120, heightMapPath = null, heightScale = 4) {
        super(scene);
        this.size = size;
        this.divisions = divisions;
        this.heightScale = heightScale;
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

    initBuffers() {
        const s = this.size / 2;
        const step = this.size / this.divisions;

        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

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

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

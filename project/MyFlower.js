import { CGFobject, CGFappearance } from '../lib/CGF.js';

class FlowerStem extends CGFobject {
    constructor(scene, radius, height, slices = 6) {
        super(scene);
        this.r = radius;
        this.h = height;
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.texCoords = [];
        this.indices = [];

        const cols = this.slices + 1;
        for (let ring = 0; ring <= 1; ring++) {
            const y = ring * this.h;
            for (let j = 0; j <= this.slices; j++) {
                const a = (2 * Math.PI * j) / this.slices;
                const nx = Math.cos(a);
                const nz = Math.sin(a);
                this.vertices.push(this.r * nx, y, this.r * nz);
                this.normals.push(nx, 0, nz);
                this.texCoords.push(j / this.slices, ring);
            }
        }

        for (let j = 0; j < this.slices; j++) {
            const a = j, b = j + 1, c = cols + j, d = cols + j + 1;
            this.indices.push(a, c, b);
            this.indices.push(b, c, d);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

class FlowerDisk extends CGFobject {
    constructor(scene, radius, slices = 14) {
        super(scene);
        this.r = radius;
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [0, 0, 0];
        this.normals = [0, 1, 0];
        this.texCoords = [0.5, 0.5];
        this.indices = [];

        for (let i = 0; i <= this.slices; i++) {
            const a = (2 * Math.PI * i) / this.slices;
            this.vertices.push(this.r * Math.cos(a), 0, this.r * Math.sin(a));
            this.normals.push(0, 1, 0);
            this.texCoords.push(0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a));
            if (i < this.slices) {
                this.indices.push(0, i + 2, i + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

class FlowerPetal extends CGFobject {
    constructor(scene, length, width, steps = 10) {
        super(scene);
        this.length = length;
        this.width = width;
        this.steps = steps;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.texCoords = [];
        this.indices = [];

        // Petal in XZ plane: base at origin, tip at (0, 0, length)
        for (let i = 0; i <= this.steps; i++) {
            const t = i / this.steps;
            const z = this.length * t;
            const w = this.width * 0.5 * Math.sin(Math.PI * t);

            this.vertices.push(-w, 0, z);
            this.normals.push(0, 1, 0);
            this.texCoords.push(0, t);

            this.vertices.push(w, 0, z);
            this.normals.push(0, 1, 0);
            this.texCoords.push(1, t);
        }

        for (let i = 0; i < this.steps; i++) {
            const base = i * 2;
            this.indices.push(base, base + 2, base + 1);
            this.indices.push(base + 1, base + 2, base + 3);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

export class MyFlower {
    constructor(scene, {
        stemHeight = 1.2,
        scale = 1.0,
        petalCount = 6,
        petalColor = [1.0, 0.9, 0.1],
        centerColor = [1.0, 0.6, 0.0],
    } = {}) {
        this.scene = scene;
        this.stemHeight = stemHeight * scale;
        this.petalCount = petalCount;

        const pLen = 0.72 * scale;
        const pWid = 0.46 * scale;
        const cRadius = 0.28 * scale;
        const stemR = Math.max(0.02, 0.04 * scale);

        this.stem = new FlowerStem(scene, stemR, this.stemHeight);
        this.petal = new FlowerPetal(scene, pLen, pWid);
        this.center = new FlowerDisk(scene, cRadius);

        const [pr, pg, pb] = petalColor;
        this.petalMat = new CGFappearance(scene);
        this.petalMat.setAmbient(pr * 0.45, pg * 0.45, pb * 0.45, 1);
        this.petalMat.setDiffuse(pr, pg, pb, 1);
        this.petalMat.setSpecular(0.08, 0.08, 0.08, 1);
        this.petalMat.setShininess(10);

        const [cr, cg, cb] = centerColor;
        this.centerMat = new CGFappearance(scene);
        this.centerMat.setAmbient(cr * 0.45, cg * 0.45, cb * 0.45, 1);
        this.centerMat.setDiffuse(cr, cg, cb, 1);
        this.centerMat.setSpecular(0.08, 0.08, 0.08, 1);
        this.centerMat.setShininess(10);

        this.stemMat = new CGFappearance(scene);
        this.stemMat.setAmbient(0.10, 0.30, 0.08, 1);
        this.stemMat.setDiffuse(0.18, 0.55, 0.14, 1);
        this.stemMat.setSpecular(0.03, 0.04, 0.02, 1);
        this.stemMat.setShininess(4);
    }

    display() {
        const s = this.scene;
        const gl = s.gl;

        // Stem
        gl.disable(gl.CULL_FACE);
        this.stemMat.apply();
        s.pushMatrix();
        this.stem.display();
        s.popMatrix();

        // Flower head at top of stem
        s.pushMatrix();
        s.translate(0, this.stemHeight, 0);

        // Petals radiate outward in XZ plane
        this.petalMat.apply();
        for (let i = 0; i < this.petalCount; i++) {
            const angle = (2 * Math.PI * i) / this.petalCount;
            s.pushMatrix();
            s.rotate(angle, 0, 1, 0);
            s.rotate(-0.40, 1, 0, 0); // tilt petals outward (more horizontal)
            this.petal.display();
            s.popMatrix();
        }

        // Center disk
        this.centerMat.apply();
        this.center.display();

        gl.enable(gl.CULL_FACE);
        s.popMatrix();
    }
}

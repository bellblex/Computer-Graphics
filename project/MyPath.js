import { CGFobject } from '../lib/CGF.js';

export const PATH_CONTROL_POINTS = [
    { x: -45, z: -80 },  // top-left
    { x: -70, z: -52 },  // upper-left
    { x: -65, z:  0 },  // left outer
    { x: -60, z:  40 },  // lower-left outer — left chicane entry
    { x: -30, z:  40 },  // left inner peak
    { x: -50, z:  68 },  // lower-left — left chicane exit
    { x:  -5, z:  70 },  // bottom
    { x:  40, z:  45 },  // bottom-right
    { x:  65, z:  38 },  // lower-right — right chicane entry
    { x:  22, z:  10 },  // right inner peak
    { x:  72, z: -20 },  // right outer — right chicane exit
    { x:  50, z: -35 },  // upper-right
    { x:  15, z: -75 },  // top-right
    { x:  -10, z: -70 },  // top-center inner
];

export class MyPath extends CGFobject {
    constructor(scene, controlPoints = PATH_CONTROL_POINTS, width = 4.0, stepsPerSegment = 24) {
        super(scene);
        this.controlPoints   = controlPoints;
        this.width           = width;
        this.stepsPerSegment = stepsPerSegment;
        this.heightProvider  = () => 0;
        this.heightOffset    = 0.05;
        this.initBuffers();
    }

    setHeightProvider(heightProvider, heightOffset = this.heightOffset) {
        this.heightProvider = typeof heightProvider === 'function'
            ? heightProvider
            : () => 0;
        this.heightOffset = heightOffset;
        this.initBuffers();
    }

    getPathHeight(x, z) {
        return this.heightProvider(x, z) + this.heightOffset;
    }

    catmullRomPoint(p0, p1, p2, p3, t) {
        const t2 = t * t, t3 = t2 * t;
        return {
            x: 0.5 * ((2*p1.x) + (-p0.x+p2.x)*t + (2*p0.x-5*p1.x+4*p2.x-p3.x)*t2 + (-p0.x+3*p1.x-3*p2.x+p3.x)*t3),
            z: 0.5 * ((2*p1.z) + (-p0.z+p2.z)*t + (2*p0.z-5*p1.z+4*p2.z-p3.z)*t2 + (-p0.z+3*p1.z-3*p2.z+p3.z)*t3),
        };
    }

    initBuffers() {
        this.vertices  = [];
        this.normals   = [];
        this.texCoords = [];
        this.indices   = [];

        const pts   = this.controlPoints;
        const N     = pts.length;
        const S     = this.stepsPerSegment;
        const halfW = this.width * 0.5;

        const centerline = [];
        for (let i = 0; i < N; i++) {
            const p0 = pts[(i - 1 + N) % N];
            const p1 = pts[i];
            const p2 = pts[(i + 1) % N];
            const p3 = pts[(i + 2) % N];
            for (let s = 0; s < S; s++) {
                centerline.push(this.catmullRomPoint(p0, p1, p2, p3, s / S));
            }
        }

        const total = centerline.length;
        let texV = 0;

        for (let i = 0; i < total; i++) {
            const cur  = centerline[i];
            const next = centerline[(i + 1) % total];

            const dx  = next.x - cur.x;
            const dz  = next.z - cur.z;
            const len = Math.sqrt(dx*dx + dz*dz) || 1;

            const rx = -dz / len;
            const rz =  dx / len;

            const leftX = cur.x - rx * halfW;
            const leftZ = cur.z - rz * halfW;
            const rightX = cur.x + rx * halfW;
            const rightZ = cur.z + rz * halfW;

            this.vertices.push(leftX, this.getPathHeight(leftX, leftZ), leftZ);
            this.normals.push(0, 1, 0);
            this.texCoords.push(texV, 0);

            this.vertices.push(rightX, this.getPathHeight(rightX, rightZ), rightZ);
            this.normals.push(0, 1, 0);
            this.texCoords.push(texV, 1);

            texV += len / this.width;
        }

        for (let i = 0; i < total; i++) {
            const a = 2 * i;
            const b = 2 * i + 1;
            const c = 2 * ((i + 1) % total);
            const d = 2 * ((i + 1) % total) + 1;
            this.indices.push(a, b, c);
            this.indices.push(b, d, c);
        }

        this.centerline = centerline;

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

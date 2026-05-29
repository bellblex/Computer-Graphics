import { CGFobject } from '../lib/CGF.js';
export const PATH_CONTROL_POINTS = [
    { x: -45, z: -80 },
    { x: -70, z: -52 },
    { x: -65, z:  0 },
    { x: -60, z:  40 },
    { x: -30, z:  40 },
    { x: -50, z:  68 },
    { x:  -5, z:  68 },
    { x:  40, z:  45 },
    { x:  65, z:  38 },
    { x:  22, z:  10 },
    { x:  72, z: -20 },
    { x:  50, z: -35 },
    { x:  15, z: -75 },
    { x:  -10, z: -70 },
];

export const BRANCH_CONTROL_POINTS = [
    { x: -56, z:  55 },
    { x: -30, z:  40 },
    { x: -20, z: -10 },
    { x:  22, z:  10 },
    { x:  48, z:  -5 },
];

export const BRANCH_AX_CONTROL_POINTS = [
    { x:   8, z:  82 },
    { x:  -5, z:  68 },
    { x: -30, z:  40 },
    { x: -43, z:  26 },
];

export const BRANCH_XY_CONTROL_POINTS = [
    { x: -56, z:  55 },
    { x: -30, z:  40 },
    { x:  22, z:  10 },
    { x:  48, z:  -5 },
];

export const BRANCH_Z_CONTROL_POINTS = [
    { x: -25, z:  20 },
    { x: -20, z: -10 },
    { x: -10, z: -70 },
    { x:  -5, z:-100 },
];

export class MyPath extends CGFobject {
    constructor(scene, controlPoints = PATH_CONTROL_POINTS, width = 4.0, stepsPerSegment = 24, closed = true, yOffset = 0.03, widthSegments = 8) {
        super(scene);
        this.controlPoints   = controlPoints;
        this.width           = width;
        this.stepsPerSegment = stepsPerSegment;
        this.closed          = closed;
        this.yOffset         = yOffset;
        this.heightProvider  = () => 0;
        this.heightOffset    = yOffset;
        this.widthSegments   = Math.max(1, Math.floor(widthSegments));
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
        const cols  = this.widthSegments + 1;

        const centerline = [];

        if (this.closed) {
            for (let i = 0; i < N; i++) {
                const p0 = pts[(i - 1 + N) % N];
                const p1 = pts[i];
                const p2 = pts[(i + 1) % N];
                const p3 = pts[(i + 2) % N];
                for (let s = 0; s < S; s++) {
                    centerline.push(this.catmullRomPoint(p0, p1, p2, p3, s / S));
                }
            }
        } else {
            for (let i = 1; i <= N - 3; i++) {
                const p0 = pts[i - 1];
                const p1 = pts[i];
                const p2 = pts[i + 1];
                const p3 = pts[i + 2];
                for (let s = 0; s < S; s++) {
                    centerline.push(this.catmullRomPoint(p0, p1, p2, p3, s / S));
                }
            }
            centerline.push(this.catmullRomPoint(pts[N-4], pts[N-3], pts[N-2], pts[N-1], 1.0));
        }
        const total = centerline.length;
        let texV = 0;

        for (let i = 0; i < total; i++) {
            const cur  = centerline[i];
            let next;
            if (this.closed) {
                next = centerline[(i + 1) % total];
            } else if (i < total - 1) {
                next = centerline[i + 1];
            } else {
                const prev = centerline[i - 1];
                next = { x: cur.x + (cur.x - prev.x), z: cur.z + (cur.z - prev.z) };
            }
            const dx  = next.x - cur.x;
            const dz  = next.z - cur.z;
            const len = Math.sqrt(dx*dx + dz*dz) || 1;
            const rx = -dz / len;
            const rz =  dx / len;

            for (let j = 0; j < cols; j++) {
                const t = j / this.widthSegments;
                const sideOffset = -halfW + this.width * t;
                const x = cur.x + rx * sideOffset;
                const z = cur.z + rz * sideOffset;

                this.vertices.push(x, this.getPathHeight(x, z), z);
                this.normals.push(0, 1, 0);
                this.texCoords.push(texV, t);
            }

            texV += len / this.width;
        }

        const stripCount = this.closed ? total : total - 1;
        for (let i = 0; i < stripCount; i++) {
            const rowA = i * cols;
            const rowB = (this.closed ? (i + 1) % total : i + 1) * cols;

            for (let j = 0; j < this.widthSegments; j++) {
                const a = rowA + j;
                const b = rowA + j + 1;
                const c = rowB + j;
                const d = rowB + j + 1;
                this.indices.push(a, b, c);
                this.indices.push(b, d, c);
            }
        }

        this.centerline = centerline;

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

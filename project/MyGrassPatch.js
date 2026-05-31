import { CGFobject } from '../lib/CGF.js';

// ── hash determinístico (0,1) ─────────────────────────────────────────────────
function hash(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
}

// ── buffer WebGL que acumula vértices e faz upload quando finalizado ──────────
class GeomBuffer extends CGFobject {
    constructor(scene) {
        super(scene);
        this._v = []; this._n = []; this._uv = []; this._i = [];
    }
    get count() { return this._v.length / 3; }
    addVert(x, y, z, nx, ny, nz, u, v) {
        this._v.push(x, y, z); this._n.push(nx, ny, nz); this._uv.push(u, v);
    }
    addTri(a, b, c) { this._i.push(a, b, c); }
    finalize() {
        if (this._i.length === 0) {
            this.vertices  = [0,0,0, 0,0,0, 0,0,0];
            this.normals   = [0,1,0, 0,1,0, 0,1,0];
            this.texCoords = [0,0, 0,0, 0,0];
            this.indices   = [0,1,2];
        } else {
            this.vertices = this._v; this.normals = this._n;
            this.texCoords = this._uv; this.indices = this._i;
        }
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

// ── MyGrassPatch — mantido para compatibilidade ───────────────────────────────
export class MyGrassPatch extends CGFobject {
    constructor(scene, { bladeCount = 25, spread = 5.0, height = 1.0, isDead = false, seed = 0 }) {
        super(scene);
        this.isDead = isDead; this.bladeCount = bladeCount;
        this.spread = spread; this.height = height; this.seed = seed;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = []; this.normals = []; this.texCoords = []; this.indices = [];
        for (let i = 0; i < this.bladeCount; i++) {
            const bx  = (hash(i, this.seed    ) - 0.5) * this.spread;
            const bz  = (hash(i, this.seed + 1) - 0.5) * this.spread;
            const rot =  hash(i, this.seed + 2) * Math.PI;
            const h   = this.height * (0.58 + 0.42 * hash(i, this.seed + 3));
            const w   = 0.18 + 0.22 * hash(i, this.seed + 4);
            for (let q = 0; q < 2; q++) {
                const angle = rot + q * (Math.PI / 2);
                const ca = Math.cos(angle), sa = Math.sin(angle);
                const dx = ca * w * 0.5, dz = sa * w * 0.5;
                const nx = -sa, nz = ca, mid = h * 0.5;
                const base = this.vertices.length / 3;
                this.vertices.push(bx-dx,0,bz-dz); this.normals.push(nx,0,nz); this.texCoords.push(0,1);
                this.vertices.push(bx+dx,0,bz+dz); this.normals.push(nx,0,nz); this.texCoords.push(1,1);
                this.vertices.push(bx+dx,mid,bz+dz); this.normals.push(nx,0,nz); this.texCoords.push(1,0.5);
                this.vertices.push(bx-dx,mid,bz-dz); this.normals.push(nx,0,nz); this.texCoords.push(0,0.5);
                this.vertices.push(bx,h,bz); this.normals.push(nx,0,nz); this.texCoords.push(0.5,0);
                this.indices.push(base,base+1,base+2, base,base+2,base+3, base+3,base+2,base+4);
            }
        }
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

// ── MyGrassField — bake de toda a relva em chunks de <60k vértices ────────────
const MAX_VERTS = 60000;

/**
 * Substitui N MyGrassPatch individuais por um conjunto mínimo de buffers WebGL
 * divididos em chunks de MAX_VERTS vértices (limite do UNSIGNED_SHORT do WebGL 1).
 *
 * @param {CGFscene} scene
 * @param {Array}    patchDefs  [{x, z, worldY, bladeCount, spread, height, isDead, seed}]
 */
export class MyGrassField {
    constructor(scene, patchDefs) {
        this.scene = scene;
        this.aliveBufs = [];
        this.deadBufs  = [];

        let alive = new GeomBuffer(scene);
        let dead  = new GeomBuffer(scene);

        for (const def of patchDefs) {
            const isAlive = !def.isDead;
            let buf = isAlive ? alive : dead;
            const need = def.bladeCount * 5 * 2; // 5 verts × 2 quads por folha

            if (buf.count + need > MAX_VERTS) {
                buf.finalize();
                if (isAlive) { this.aliveBufs.push(buf); alive = new GeomBuffer(scene); buf = alive; }
                else          { this.deadBufs.push(buf);  dead  = new GeomBuffer(scene); buf = dead;  }
            }

            this._bakePatch(def, buf);
        }

        alive.finalize(); this.aliveBufs.push(alive);
        dead.finalize();  this.deadBufs.push(dead);
    }

    _bakePatch({ x: px, z: pz, worldY, bladeCount, spread, height, seed }, buf) {
        for (let i = 0; i < bladeCount; i++) {
            const bx  = px + (hash(i, seed    ) - 0.5) * spread;
            const bz  = pz + (hash(i, seed + 1) - 0.5) * spread;
            const rot =       hash(i, seed + 2) * Math.PI;
            const h   = height * (0.58 + 0.42 * hash(i, seed + 3));
            const w   = 0.18 + 0.22 * hash(i, seed + 4);

            for (let q = 0; q < 2; q++) {
                const angle = rot + q * (Math.PI / 2);
                const ca = Math.cos(angle), sa = Math.sin(angle);
                const dx = ca * w * 0.5, dz = sa * w * 0.5;
                const nx = -sa, nz = ca, mid = h * 0.5;
                const base = buf.count;

                buf.addVert(bx-dx, worldY,       bz-dz, nx, 0, nz, 0,   1);
                buf.addVert(bx+dx, worldY,       bz+dz, nx, 0, nz, 1,   1);
                buf.addVert(bx+dx, worldY+mid,   bz+dz, nx, 0, nz, 1,   0.5);
                buf.addVert(bx-dx, worldY+mid,   bz-dz, nx, 0, nz, 0,   0.5);
                buf.addVert(bx,    worldY+h,     bz,    nx, 0, nz, 0.5, 0);

                buf.addTri(base, base+1, base+2);
                buf.addTri(base, base+2, base+3);
                buf.addTri(base+3, base+2, base+4);
            }
        }
    }

    display(now, grassShader) {
        const gl = this.scene.gl;
        gl.disable(gl.CULL_FACE);

        grassShader.setUniformsValues({ uTime: now, uIsDead: 0.0 });
        for (const buf of this.aliveBufs) buf.display();

        grassShader.setUniformsValues({ uIsDead: 1.0 });
        for (const buf of this.deadBufs) buf.display();

        gl.enable(gl.CULL_FACE);
    }
}

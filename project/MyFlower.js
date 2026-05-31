import { CGFobject, CGFappearance } from '../lib/CGF.js';

// ── helpers de rotação ────────────────────────────────────────────────────────
function rY(x, y, z, a) { const c = Math.cos(a), s = Math.sin(a); return [x*c-z*s, y, x*s+z*c]; }
function rX(x, y, z, a) { const c = Math.cos(a), s = Math.sin(a); return [x, y*c-z*s, y*s+z*c]; }

// ── buffer WebGL acumulador ───────────────────────────────────────────────────
class GeomBuffer extends CGFobject {
    constructor(scene) { super(scene); this._v=[]; this._n=[]; this._uv=[]; this._i=[]; }
    get count() { return this._v.length / 3; }
    addVert(x,y,z,nx,ny,nz,u,v) { this._v.push(x,y,z); this._n.push(nx,ny,nz); this._uv.push(u,v); }
    addTri(a,b,c) { this._i.push(a,b,c); }
    finalize() {
        if (this._i.length === 0) {
            this.vertices=[0,0,0,0,0,0,0,0,0]; this.normals=[0,1,0,0,1,0,0,1,0];
            this.texCoords=[0,0,0,0,0,0]; this.indices=[0,1,2];
        } else {
            this.vertices=this._v; this.normals=this._n; this.texCoords=this._uv; this.indices=this._i;
        }
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

// ── MyFlowerField — bake de todas as flores em 5 buffers (stem+2 petal+2 center) ──
/**
 * @param {CGFscene} scene
 * @param {Array}    flowerDefs  [{x,z,worldY,rotY,stemHeight,scale,petalCount,paletteIndex}]
 * @param {Array}    palette     [{petal:[r,g,b], center:[r,g,b]}, ...]
 */
export class MyFlowerField {
    constructor(scene, flowerDefs, palette) {
        this.scene = scene;
        this.stemBuf   = new GeomBuffer(scene);
        this.petalBufs = palette.map(() => new GeomBuffer(scene));
        this.centBufs  = palette.map(() => new GeomBuffer(scene));

        for (const def of flowerDefs) this._bakeFlower(def);

        this.stemBuf.finalize();
        this.petalBufs.forEach(b => b.finalize());
        this.centBufs.forEach(b => b.finalize());
        this._initMaterials(palette);
    }

    _bakeFlower({ x, z, worldY: wy, rotY: ry, stemHeight, scale, petalCount, paletteIndex }) {
        const h    = stemHeight;
        const stemR = Math.max(0.02, 0.04 * scale);
        const pLen  = 0.72 * scale, pWid = 0.46 * scale, cRad = 0.22 * scale;
        this._bakeStem  (x, z, wy, ry, h, stemR);
        this._bakePetals(x, z, wy, ry, h, pLen, pWid, petalCount, this.petalBufs[paletteIndex]);
        this._bakeDisk  (x, z, wy, ry, h + 0.08, cRad, this.centBufs[paletteIndex]);
    }

    _bakeStem(fx, fz, wy, ry, h, stemR, slices = 6) {
        const buf = this.stemBuf, cols = slices + 1, base = buf.count;
        for (let ring = 0; ring <= 1; ring++) {
            const ly = ring * h;
            for (let j = 0; j <= slices; j++) {
                const a = (2*Math.PI*j)/slices, lnx = Math.cos(a), lnz = Math.sin(a);
                const [wx,wy2,wz]    = rY(stemR*lnx, wy+ly, stemR*lnz, ry);
                const [wnx,wny,wnz] = rY(lnx, 0, lnz, ry);
                buf.addVert(fx+wx, wy2, fz+wz, wnx, wny, wnz, j/slices, ring);
            }
        }
        for (let j = 0; j < slices; j++) {
            const a=base+j, b=base+j+1, c=base+cols+j, d=base+cols+j+1;
            buf.addTri(a,c,b); buf.addTri(b,c,d);
        }
    }

    _bakePetals(fx, fz, wy, ry, stemTop, pLen, pWid, petalCount, buf, steps = 10) {
        const tilt = -0.40;
        for (let pi = 0; pi < petalCount; pi++) {
            const pAngle = (2*Math.PI*pi)/petalCount, base = buf.count;
            let [nnx,nny,nnz] = rX(0,1,0,tilt);
            [nnx,nny,nnz] = rY(nnx,nny,nnz,pAngle);
            [nnx,nny,nnz] = rY(nnx,nny,nnz,ry);
            for (let i = 0; i <= steps; i++) {
                const t = i/steps, lz = pLen*t, w = pWid*0.5*Math.sin(Math.PI*t);
                for (const [lx, u] of [[-w,0],[w,1]]) {
                    let [rx,ry2,rz] = rX(lx, 0, lz, tilt);
                    let [qx,qy,qz]  = rY(rx, ry2, rz, pAngle);
                    qy += stemTop;
                    const [wx,wy2,wz] = rY(qx, wy+qy, qz, ry);
                    buf.addVert(fx+wx, wy2, fz+wz, nnx, nny, nnz, u, t);
                }
            }
            for (let i = 0; i < steps; i++) {
                const b = base + i*2;
                buf.addTri(b,b+2,b+1); buf.addTri(b+1,b+2,b+3);
            }
        }
    }

    _bakeDisk(fx, fz, wy, ry, centerY, cRad, buf, diskSl = 14) {
        const base = buf.count;
        buf.addVert(fx, wy+centerY, fz, 0,1,0, 0.5,0.5);
        for (let i = 0; i <= diskSl; i++) {
            const a = (2*Math.PI*i)/diskSl, lx = cRad*Math.cos(a), lz = cRad*Math.sin(a);
            const [wx,,wz] = rY(lx, 0, lz, ry);
            buf.addVert(fx+wx, wy+centerY, fz+wz, 0,1,0, 0.5+0.5*Math.cos(a), 0.5+0.5*Math.sin(a));
        }
        for (let i = 0; i < diskSl; i++) buf.addTri(base, base+i+2, base+i+1);
    }

    _initMaterials(palette) {
        this.stemMat = new CGFappearance(this.scene);
        this.stemMat.setAmbient(0.10,0.30,0.08,1); this.stemMat.setDiffuse(0.18,0.55,0.14,1);
        this.stemMat.setSpecular(0.03,0.04,0.02,1); this.stemMat.setShininess(4);

        this.petalMats = palette.map(({petal:[pr,pg,pb]}) => {
            const m = new CGFappearance(this.scene);
            m.setAmbient(pr*.45,pg*.45,pb*.45,1); m.setDiffuse(pr,pg,pb,1);
            m.setSpecular(0.08,0.08,0.08,1); m.setShininess(10); return m;
        });
        this.centMats = palette.map(({center:[cr,cg,cb]}) => {
            const m = new CGFappearance(this.scene);
            m.setAmbient(cr*.45,cg*.45,cb*.45,1); m.setDiffuse(cr,cg,cb,1);
            m.setSpecular(0.08,0.08,0.08,1); m.setShininess(10); return m;
        });
    }

    display() {
        const gl = this.scene.gl;
        gl.disable(gl.CULL_FACE);
        this.stemMat.apply(); this.stemBuf.display();
        for (let i = 0; i < this.petalBufs.length; i++) { this.petalMats[i].apply(); this.petalBufs[i].display(); }
        for (let i = 0; i < this.centBufs.length; i++)  { this.centMats[i].apply();  this.centBufs[i].display();  }
        gl.enable(gl.CULL_FACE);
    }
}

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
        const cRadius = 0.22 * scale;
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

        gl.disable(gl.CULL_FACE);
        this.stemMat.apply();
        s.pushMatrix();
        this.stem.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(0, this.stemHeight, 0);

        this.petalMat.apply();
        for (let i = 0; i < this.petalCount; i++) {
            const angle = (2 * Math.PI * i) / this.petalCount;
            s.pushMatrix();
            s.rotate(angle, 0, 1, 0);
            s.rotate(-0.40, 1, 0, 0);
            this.petal.display();
            s.popMatrix();
        }

        this.centerMat.apply();
        s.pushMatrix();
        s.translate(0, 0.08, 0);
        this.center.display();
        s.popMatrix();

        gl.enable(gl.CULL_FACE);
        s.popMatrix();
    }
}

import { CGFobject, CGFappearance } from '../lib/CGF.js';

function rY(x, y, z, a) { const c = Math.cos(a), s = Math.sin(a); return [x*c-z*s, y, x*s+z*c]; }
function rX(x, y, z, a) { const c = Math.cos(a), s = Math.sin(a); return [x, y*c-z*s, y*s+z*c]; }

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

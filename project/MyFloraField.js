import { MyFlowerField } from './MyFlower.js';
import { MyGrassField }  from './MyGrassPatch.js';

const PALETTE = [
    { petal: [1.00, 0.38, 0.60], center: [1.00, 0.85, 0.30] },
    { petal: [1.00, 0.50, 0.18], center: [1.00, 0.80, 0.00] }
];

export class MyFloraField {
    constructor(scene, config) {
        this.scene  = scene;
        this.config = config;
        this.flowers      = [];   // metadados — sem objetos WebGL
        this.grassPatches = [];   // metadados — sem objetos WebGL
        this._flowerField = null;
        this._grassField  = null;
        this._flowersDirty = true;
        this._grassDirty   = true;
    }

    // ── init (apenas metadados, sem alocar buffers WebGL) ─────────────────────

    initFlowers() {
        this.flowers = [];
        const count = this.config.flowerCount;

        for (let i = 0; i < count; i++) {
            const t0 = this.scene.randHash(i, 10), t1 = this.scene.randHash(i, 11);
            const t2 = this.scene.randHash(i, 12), t3 = this.scene.randHash(i, 13);
            const t4 = this.scene.randHash(i, 14);
            const angle = t0 * 2 * Math.PI;
            const radius = 3 + t1 * this.scene.panoramaSize * 0.82;
            const x = radius * Math.cos(angle), z = radius * Math.sin(angle);

            if (this.scene.isOnPath(x, z, 0.5)) continue;

            this.flowers.push({
                x, z, y: null,
                rotY:         t0 * Math.PI * 2,
                stemHeight:   0.4 + t2 * 0.6,
                scale:        0.30 + t3 * 0.45,
                petalCount:   5 + Math.floor(t4 * 4),
                paletteIndex: Math.floor(t4 * PALETTE.length)
            });
        }
        this._flowersDirty = true;
    }

    initGrass() {
        this.grassPatches = [];
        const count = this.config.grassPatchCount;

        for (let i = 0; i < count; i++) {
            const t0 = this.scene.randHash(i, 20), t1 = this.scene.randHash(i, 21);
            const t2 = this.scene.randHash(i, 22), t3 = this.scene.randHash(i, 23);
            const angle = t0 * 2 * Math.PI;
            const radius = 2 + t1 * this.scene.panoramaSize * 0.86;
            const spread = 2.25 + t3 * 2.25;
            const x = radius * Math.cos(angle), z = radius * Math.sin(angle);

            if (this.scene.isOnPath(x, z, spread * 0.5)) continue;

            this.grassPatches.push({
                x, z, y: null,
                bladeCount: 22 + Math.floor(t3 * 16),
                spread,
                height: 0.35 + t3 * 0.425,
                isDead: t2 < 0.22,
                seed:   i * 13
            });
        }
        this._grassDirty = true;
    }

    // ── invalidar cache de alturas (chamado quando o terreno muda) ───────────

    invalidateHeightCache() {
        for (const item of this.flowers)      item.y = null;
        for (const item of this.grassPatches) item.y = null;
        this._flowersDirty = true;
        this._grassDirty   = true;
    }

    // ── construção lazy dos campos ────────────────────────────────────────────

    _buildFlowerField() {
        const offset = this.config.plantHeightOffset;
        const defs = this.flowers.map(item => {
            if (item.y === null)
                item.y = this.scene.getTerrainHeightAt(item.x, item.z) + offset;
            return { ...item, worldY: item.y };
        });
        this._flowerField  = new MyFlowerField(this.scene, defs, PALETTE);
        this._flowersDirty = false;
    }

    _buildGrassField() {
        const offset = this.config.plantHeightOffset;
        const defs = this.grassPatches.map(item => {
            if (item.y === null)
                item.y = this.scene.getTerrainHeightAt(item.x, item.z) + offset;
            return { ...item, worldY: item.y };
        });
        this._grassField  = new MyGrassField(this.scene, defs);
        this._grassDirty  = false;
    }

    // ── display ───────────────────────────────────────────────────────────────

    displayFlowers() {
        if (this._flowersDirty) this._buildFlowerField();
        this.scene.setActiveShader(this.scene.defaultShader);
        this._flowerField?.display();
    }

    displayGrass(grassShader) {
        if (this._grassDirty) this._buildGrassField();
        this.scene.setActiveShader(grassShader);
        this._grassField?.display(performance.now() / 1000, grassShader);
        this.scene.setActiveShader(this.scene.defaultShader);
    }
}

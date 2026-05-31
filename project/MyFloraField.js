import { MyFlower } from './MyFlower.js';
import { MyGrassPatch } from './MyGrassPatch.js';

export class MyFloraField {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;
        this.flowers = [];
        this.grassPatches = [];
    }

    regenerate() {
        this.initFlowers();
        this.initGrass();
    }

    initFlowers() {
        const palette = [
            { petal: [1.00, 0.38, 0.60], center: [1.00, 0.85, 0.30] },
            { petal: [1.00, 0.50, 0.18], center: [1.00, 0.80, 0.00] }
        ];

        this.flowers = [];
        const count = this.config.flowerCount;

        for (let i = 0; i < count; i++) {
            const t0 = this.scene.randHash(i, 10);
            const t1 = this.scene.randHash(i, 11);
            const t2 = this.scene.randHash(i, 12);
            const t3 = this.scene.randHash(i, 13);
            const t4 = this.scene.randHash(i, 14);
            const angle = t0 * 2 * Math.PI;
            const radius = 3 + t1 * this.scene.panoramaSize * 0.82;
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);

            if (this.scene.isOnPath(x, z, 0.5)) continue;

            const col = palette[Math.floor(t4 * palette.length)];
            this.flowers.push({
                flower: new MyFlower(this.scene, {
                    stemHeight: 0.4 + t2 * 0.6,
                    scale: 0.30 + t3 * 0.45,
                    petalCount: 5 + Math.floor(t4 * 4),
                    petalColor: col.petal,
                    centerColor: col.center
                }),
                x,
                z,
                y: this.scene.getTerrainHeightAt(x, z) + this.config.plantHeightOffset,
                rotY: t0 * Math.PI * 2
            });
        }
    }

    initGrass() {
        this.grassPatches = [];
        const count = this.config.grassPatchCount;

        for (let i = 0; i < count; i++) {
            const t0 = this.scene.randHash(i, 20);
            const t1 = this.scene.randHash(i, 21);
            const t2 = this.scene.randHash(i, 22);
            const t3 = this.scene.randHash(i, 23);
            const angle = t0 * 2 * Math.PI;
            const radius = 2 + t1 * this.scene.panoramaSize * 0.86;
            const spread = 2.25 + t3 * 2.25;
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);

            if (this.scene.isOnPath(x, z, spread * 0.5)) continue;

            const isDead = t2 < 0.22;
            this.grassPatches.push({
                patch: new MyGrassPatch(this.scene, {
                    bladeCount: 22 + Math.floor(t3 * 16),
                    spread,
                    height: 0.35 + t3 * 0.425,
                    isDead,
                    seed: i * 13
                }),
                x,
                z,
                y: this.scene.getTerrainHeightAt(x, z) + this.config.plantHeightOffset,
                isDead
            });
        }
    }

    updateTerrainHeights() {
        for (const item of this.flowers) {
            item.y = this.scene.getTerrainHeightAt(item.x, item.z) + this.config.plantHeightOffset;
        }

        for (const item of this.grassPatches) {
            item.y = this.scene.getTerrainHeightAt(item.x, item.z) + this.config.plantHeightOffset;
        }
    }

    displayFlowers() {
        this.scene.setActiveShader(this.scene.defaultShader);

        for (const item of this.flowers) {
            this.scene.pushMatrix();
            this.scene.translate(item.x, item.y, item.z);
            this.scene.rotate(item.rotY, 0, 1, 0);
            item.flower.display();
            this.scene.popMatrix();
        }
    }

    displayGrass(grassShader) {
        const now = performance.now() / 1000.0;
        this.scene.setActiveShader(grassShader);
        grassShader.setUniformsValues({ uTime: now });
        this.scene.gl.disable(this.scene.gl.CULL_FACE);

        for (const item of this.grassPatches) {
            grassShader.setUniformsValues({ uIsDead: item.isDead ? 1.0 : 0.0 });

            this.scene.pushMatrix();
            this.scene.translate(item.x, item.y, item.z);
            item.patch.display();
            this.scene.popMatrix();
        }

        this.scene.gl.enable(this.scene.gl.CULL_FACE);
        this.scene.setActiveShader(this.scene.defaultShader);
    }
}

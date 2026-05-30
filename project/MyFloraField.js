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
        const count = this.scene.getScaledElementCount(
            this.config.baseFlowerCount,
            this.config.maxFlowerCount
        );

        for (let i = 0; i < count; i++) {
            const t0 = this.scene.randHash(i, 10);
            const t1 = this.scene.randHash(i, 11);
            const t2 = this.scene.randHash(i, 12);
            const t3 = this.scene.randHash(i, 13);
            const t4 = this.scene.randHash(i, 14);
            const angle = t0 * 2 * Math.PI;
            const minRadius = 3;
            const maxRadius = this.scene.panoramaSize * 0.82;
            const radius = minRadius + t1 * (maxRadius - minRadius);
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
                rotY: t0 * Math.PI * 2
            });
        }

        for (let i = 0; i < this.config.featureFlowerSpots.length; i++) {
            const spot = this.config.featureFlowerSpots[i];
            const col = palette[i % palette.length];
            this.flowers.push({
                flower: new MyFlower(this.scene, {
                    stemHeight: 0.75,
                    scale: 0.9,
                    petalCount: 7,
                    petalColor: col.petal,
                    centerColor: col.center
                }),
                x: spot.x,
                z: spot.z,
                rotY: i * 0.7
            });
        }
    }

    initGrass() {
        this.grassPatches = [];
        const scatteredCount = this.scene.getScaledElementCount(
            this.config.baseGrassPatchCount,
            this.config.maxGrassPatchCount
        );
        const clusterCount = this.scene.getScaledElementCount(
            this.config.baseGrassClusterCount,
            this.config.maxGrassClusterCount
        );

        const addGrassPatch = (x, z, seed, t2, t3, spreadScale = 1) => {
            const spread = (2.0 + t3 * 2.4) * spreadScale;

            if (this.scene.isOnPath(x, z, spread * 0.45)) return;
            if (Math.hypot(x - this.config.dropZoneX, z - this.config.dropZoneZ) < this.config.dropZoneRadius + spread) return;
            if (this.scene.isOnBarnFoundation(x, z)) return;

            const isDead = t2 < 0.22;
            this.grassPatches.push({
                patch: new MyGrassPatch(this.scene, {
                    bladeCount: 24 + Math.floor(t3 * 20),
                    spread,
                    height: 0.35 + t3 * 0.45,
                    isDead,
                    seed
                }),
                x,
                z,
                isDead
            });
        };

        for (let i = 0; i < scatteredCount; i++) {
            const t0 = this.scene.randHash(i, 20);
            const t1 = this.scene.randHash(i, 21);
            const t2 = this.scene.randHash(i, 22);
            const t3 = this.scene.randHash(i, 23);
            const angle = t0 * 2 * Math.PI;
            const minRadius = 2;
            const maxRadius = this.scene.panoramaSize * 0.86;
            const radius = minRadius + t1 * (maxRadius - minRadius);
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);

            addGrassPatch(x, z, i * 13, t2, t3);
        }

        for (let c = 0; c < clusterCount; c++) {
            const t0 = this.scene.randHash(c, 120);
            const t1 = this.scene.randHash(c, 121);
            const t2 = this.scene.randHash(c, 122);
            const angle = t0 * 2 * Math.PI;
            const radius = 4 + t1 * this.scene.panoramaSize * 0.80;
            const centerX = Math.cos(angle) * radius;
            const centerZ = Math.sin(angle) * radius;
            const patchesInCluster = 3 + Math.floor(this.scene.randHash(c, 123) * 5);
            const clusterRadius = 2.0 + this.scene.randHash(c, 124) * 5.5;

            for (let j = 0; j < patchesInCluster; j++) {
                const seed = c * 97 + j * 17;
                const localAngle = this.scene.randHash(seed, 125) * Math.PI * 2;
                const localRadius = Math.sqrt(this.scene.randHash(seed, 126)) * clusterRadius;
                const x = centerX + Math.cos(localAngle) * localRadius;
                const z = centerZ + Math.sin(localAngle) * localRadius;
                addGrassPatch(x, z, 2000 + seed, t2, this.scene.randHash(seed, 127), 0.72);
            }
        }

        for (let i = 0; i < this.config.featureGrassSpots.length; i++) {
            const spot = this.config.featureGrassSpots[i];
            addGrassPatch(spot.x, spot.z, 1000 + i * 17, 0.5, 0.95, 0.9);
        }
    }

    displayFlowers() {
        this.scene.setActiveShader(this.scene.defaultShader);

        for (const item of this.flowers) {
            const y = this.scene.getTerrainHeightAt(item.x, item.z) + this.config.plantHeightOffset;

            this.scene.pushMatrix();
            this.scene.translate(item.x, y, item.z);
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
            const y = this.scene.getTerrainHeightAt(item.x, item.z) + this.config.plantHeightOffset;

            this.scene.pushMatrix();
            this.scene.translate(item.x, y, item.z);
            item.patch.display();
            this.scene.popMatrix();
        }

        this.scene.gl.enable(this.scene.gl.CULL_FACE);
        this.scene.setActiveShader(this.scene.defaultShader);
    }
}

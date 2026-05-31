import { MyRock } from './MyRock.js';

function createRandom(seed) {
    let state = seed >>> 0;

    return function random() {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

export class MyRockField {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;
        this.variants = this.createVariants();
        this.rocks = [];
    }

    createVariants() {
        const variants = [];

        for (let i = 0; i < this.config.variantCount; i++) {
            const textureSetIndex = i % this.config.textureSets.length;
            const textureSet = this.config.textureSets[textureSetIndex];

            variants.push({
                mesh: new MyRock(this.scene, 500 + i * 97, 18, 10, textureSet.height, 0.34),
                materialIndex: textureSetIndex
            });
        }

        return variants;
    }

    regenerate() {
        const random = createRandom(this.scene.rockSeed);
        const radius = this.scene.panoramaSize * 0.93;
        const centerGap = this.scene.panoramaSize * 0.08;
        const rockCount = Math.max(0, Math.round(this.config.count));
        const minScale = Math.max(0.1, this.config.minScale);
        const maxScale = Math.max(minScale, this.config.maxScale);

        this.rocks = [];

        for (let i = 0; i < rockCount; i++) {
            const angle = random() * Math.PI * 2;
            const distance = centerGap + Math.sqrt(random()) * (radius - centerGap);
            const baseScale = minScale + random() * (maxScale - minScale);
            const x = Math.cos(angle) * distance;
            const z = Math.sin(angle) * distance;

            if (this.scene.isOnPath(x, z, baseScale)) continue;
            if (this.scene.isInRockSafeArea && this.scene.isInRockSafeArea(x, z, baseScale)) continue;

            this.rocks.push({
                x,
                z,
                y: this.scene.getTerrainHeightAt(x, z),
                rotation: random() * Math.PI * 2,
                tiltX: (random() - 0.5) * 0.08,
                tiltZ: (random() - 0.5) * 0.08,
                scaleX: baseScale * (0.65 + random() * 0.65),
                scaleY: baseScale * (0.62 + random() * 0.70),
                scaleZ: baseScale * (0.62 + random() * 0.70),
                variantIndex: Math.floor(random() * this.variants.length)
            });
        }

        return this.rocks;
    }

    updateTerrainHeights() {
        for (const rock of this.rocks) {
            rock.y = this.scene.getTerrainHeightAt(rock.x, rock.z);
        }
    }

    checkCollisions(wagon, getCollisionPoints, onCollision) {
        if (!wagon) return;

        const collisionPoints = getCollisionPoints({
            x: wagon.position.x,
            z: wagon.position.z,
            orientation: wagon.orientation
        });

        for (const rock of this.rocks) {
            const collisionRadius = Math.max(rock.scaleX, rock.scaleZ) * 1.08 + this.config.collisionPadding;
            let bestCorrection = null;

            for (const point of collisionPoints) {
                const dx = point.x - rock.x;
                const dz = point.z - rock.z;
                const dist = Math.sqrt(dx * dx + dz * dz);

                if (dist <= 0 || dist >= collisionRadius) continue;

                const penetration = collisionRadius - dist;
                const correction = {
                    x: (dx / dist) * penetration,
                    z: (dz / dist) * penetration,
                    penetration
                };

                if (!bestCorrection || correction.penetration > bestCorrection.penetration) {
                    bestCorrection = correction;
                }
            }

            if (bestCorrection) {
                wagon.position.x += bestCorrection.x;
                wagon.position.z += bestCorrection.z;

                if (typeof onCollision === 'function') {
                    onCollision();
                }
            }
        }
    }

    display(materials) {
        if (!this.scene.showRocks || !this.scene.showTerrain || !this.scene.terrain) {
            return;
        }

        const wasBlending = this.scene.gl.isEnabled(this.scene.gl.BLEND);
        const wasCulling = this.scene.gl.isEnabled(this.scene.gl.CULL_FACE);
        this.scene.gl.disable(this.scene.gl.BLEND);
        this.scene.gl.disable(this.scene.gl.CULL_FACE);

        try {
            for (const rock of this.rocks) {
                const variant = this.variants[rock.variantIndex];
                const material = materials[variant.materialIndex] || materials[0];

                this.scene.pushMatrix();
                this.scene.translate(
                    rock.x,
                    rock.y + Math.max(this.config.visibilityLift, rock.scaleY * 0.24),
                    rock.z
                );
                this.scene.rotate(rock.rotation, 0, 1, 0);
                this.scene.rotate(rock.tiltX, 1, 0, 0);
                this.scene.rotate(rock.tiltZ, 0, 0, 1);
                this.scene.scale(rock.scaleX, rock.scaleY, rock.scaleZ);
                material.apply();
                variant.mesh.display();
                this.scene.popMatrix();
            }
        } finally {
            if (wasBlending) {
                this.scene.gl.enable(this.scene.gl.BLEND);
            }

            if (wasCulling) {
                this.scene.gl.enable(this.scene.gl.CULL_FACE);
            }
        }
    }
}

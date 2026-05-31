import { MyHale } from './MyHale.js';

export class MyHaleField {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;
        this.items = [];
    }

    regenerate() {
        this.items = [];

        for (let i = 0, attempts = 0; i < this.config.count && attempts < this.config.count * 8; attempts++) {
            const t0 = this.scene.randHash(attempts + this.scene.haleSeed, 40);
            const t1 = this.scene.randHash(attempts + this.scene.haleSeed, 41);
            const angle = t0 * 2 * Math.PI;
            const distance = Math.sqrt(t1) * this.scene.panoramaSize * 0.48;
            const x = Math.cos(angle) * distance;
            const z = Math.sin(angle) * distance;

            if (this.scene.isOnPath(x, z, 1.5)) continue;
            if (this.scene.isOnBarnFoundation(x, z)) continue;
            if (Math.hypot(x - this.config.dropZoneX, z - this.config.dropZoneZ) < this.config.dropZoneRadius + 2.0) continue;

            this.items.push({
                obj: new MyHale(this.scene),
                x,
                z,
                y: this.getDisplayY(x, z),
                isPickedUp: false
            });
            i++;
        }

        return this.items;
    }

    getDisplayY(x, z) {
        return this.scene.getTerrainHeightAt(x, z) + this.config.heightOffset;
    }

    updateTerrainHeights() {
        for (const haleItem of this.items) {
            haleItem.y = this.getDisplayY(haleItem.x, haleItem.z);
        }
    }

    getTarget(wagon, interactionRadius = 4.0) {
        if (!wagon) return null;

        const front = wagon.getHorseFrontWorld ? wagon.getHorseFrontWorld() : wagon.position;
        let closestHale = null;
        let closestDistance = interactionRadius;

        for (const haleItem of this.items) {
            if (haleItem.isPickedUp) continue;

            const dx = front.x - haleItem.x;
            const dz = front.z - haleItem.z;
            const distance = Math.sqrt(dx * dx + dz * dz);

            if (distance < closestDistance) {
                closestDistance = distance;
                closestHale = haleItem;
            }
        }

        return closestHale;
    }

    update(t) {
        for (const haleItem of this.items) {
            haleItem.obj.update(t);
        }
    }

    display(wagon) {
        if (!wagon) return;

        const canPickUp = wagon.carriedHale.length < wagon.maxHales;
        const targetHale = canPickUp ? this.getTarget(wagon, 4.0) : null;

        for (const haleData of this.items) {
            if (haleData.isPickedUp) continue;

            const isVisible = true;
            if (haleData.y == null) {
                haleData.y = this.getDisplayY(haleData.x, haleData.z);
            }

            const dx = wagon.position.x - haleData.x;
            const dz = wagon.position.z - haleData.z;
            const distanceToWagon = Math.sqrt(dx * dx + dz * dz);

            const local = this.scene.worldToBarnLayoutPoint(haleData.x, haleData.z);
            const bounds = this.scene.getFencedSafeZoneBounds();
            const inDropZone = (
                local.x >= bounds.minX &&
                local.x <= bounds.maxX &&
                local.z >= bounds.minZ &&
                local.z <= bounds.maxZ
            );

            const isTarget = haleData === targetHale && !inDropZone;
            const effectiveDistance = inDropZone ? 0 : distanceToWagon;

            this.scene.pushMatrix();
            this.scene.translate(haleData.x, haleData.y, haleData.z);
            haleData.obj.display(false, isTarget, isVisible, effectiveDistance, inDropZone);
            this.scene.popMatrix();
        }
    }
}

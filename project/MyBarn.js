import { CGFobject, CGFappearance } from "../lib/CGF.js";
import { MyUnitCubeQuad } from "../tp4/MyUnitCubeQuad.js";
import { MyCylinder } from "../tp3/MyCylinder.js";
import { MyCone } from "../tp3/MyCone.js";
import { MyHalfCylinder } from "./MyHalfCylinder.js";
import { MyHalfCylinderCap } from "./MyHalfCylinderCap.js";

const WALL_WIDTH = 8.8;
const WALL_HEIGHT = 3.7;
const WALL_DEPTH = 6.6;
const DOOR_WIDTH = 3.6;
const DOOR_HEIGHT = 3.55;
const ROOF_RADIUS_X = 4.4;
const ROOF_RADIUS_Y = 2.2;

export class MyBarn extends CGFobject {
    constructor(scene) {
        super(scene);
        
        this.cube = new MyUnitCubeQuad(this.scene);
        this.cylinder = new MyCylinder(this.scene, 12, 1);
        this.cone = new MyCone(this.scene, 12, 1);
        this.halfCylinder = new MyHalfCylinder(this.scene, 12, 1);
        this.roofCap = new MyHalfCylinderCap(this.scene, 12);
        
        this.posX = 0;
        this.posY = 0;
        this.posZ = 0;
        this.rotationY = 0;
        this.scaleFactor = 1;
        
        this.initMaterials();
    }
    
    initMaterials() {
        this.barnWood = new CGFappearance(this.scene);
        this.barnWood.setAmbient(0.55, 0.35, 0.18, 1.0);
        this.barnWood.setDiffuse(0.75, 0.50, 0.25, 1.0);
        this.barnWood.setSpecular(0.08, 0.05, 0.02, 1.0);
        this.barnWood.setShininess(5.0);

        this.barnWood.loadTexture('textures/barn_wood.png');
        this.barnWood.setTextureWrap('REPEAT', 'REPEAT');

        this.roofGrey = new CGFappearance(this.scene);
        this.roofGrey.setAmbient(0.2, 0.2, 0.2, 1.0);
        this.roofGrey.setDiffuse(0.25, 0.25, 0.25, 1.0);
        this.roofGrey.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.roofGrey.setShininess(5.0);

        this.roofGrey.loadTexture('textures/barn_roof.png');
        this.roofGrey.setTextureWrap('REPEAT', 'REPEAT');

        this.barnDoor = new CGFappearance(this.scene);
        this.barnDoor.setAmbient(0.9, 0.9, 0.9, 1.0);
        this.barnDoor.setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.barnDoor.setSpecular(0.2, 0.2, 0.2, 1.0);
        this.barnDoor.setShininess(10.0);
        this.barnDoor.setEmission(0.15, 0.15, 0.15, 1.0);

        this.barnDoor.loadTexture('textures/barn_door.png.jpg');
        this.barnDoor.setTextureWrap('REPEAT', 'REPEAT');

        this.windowGlass = new CGFappearance(this.scene);
        this.windowGlass.setAmbient(0.6, 0.8, 1.0, 1.0);   
        this.windowGlass.setDiffuse(0.5, 0.75, 1.0, 1.0);  
        this.windowGlass.setSpecular(1.0, 1.0, 1.0, 1.0);  
        this.windowGlass.setShininess(100.0);              
        this.windowGlass.setEmission(0.5, 0.6, 0.7, 1.0);

        this.windowGlass.loadTexture('textures/barn_window.jpg');
        this.windowGlass.setTextureWrap('REPEAT', 'REPEAT');

    }

    drawWalls() {
        this.barnWood.apply();

        const wallW = WALL_WIDTH;
        const wallH = WALL_HEIGHT;
        const wallD = WALL_DEPTH;
        const doorW = DOOR_WIDTH;
        const doorH = DOOR_HEIGHT;
        const tilesW = 8; 
        const tilesD = 6; 
        const tileW = wallW / tilesW;
        const tileD = wallD / tilesD;

        for (let i = 0; i < tilesW; i++) {
            const x = -wallW/2 + tileW/2 + i * tileW;
            const tileLeft = x - tileW / 2;
            const tileRight = x + tileW / 2;
            const overlapsDoor = tileRight > -doorW / 2 && tileLeft < doorW / 2;

            if (overlapsDoor && doorH >= wallH) continue;

            this.scene.pushMatrix();
            if (overlapsDoor) {
                const lintelH = wallH - doorH;
                this.scene.translate(x, doorH + lintelH / 2, wallD/2);
                this.scene.scale(tileW, lintelH, 0.25);
            } else {
                this.scene.translate(x, wallH/2, wallD/2);
                this.scene.scale(tileW, wallH, 0.25);
            }
            this.cube.display();
            this.scene.popMatrix();
        }

        for (let i = 0; i < tilesW; i++) {
            this.scene.pushMatrix();
            this.scene.translate(-wallW/2 + tileW/2 + i * tileW, wallH/2, -wallD/2);
            this.scene.scale(tileW, wallH, 0.25);
            this.cube.display();
            this.scene.popMatrix();
        }

        for (let i = 0; i < tilesD; i++) {
            this.scene.pushMatrix();
            this.scene.translate(-wallW/2, wallH/2, -wallD/2 + tileD/2 + i * tileD);
            this.scene.scale(0.25, wallH, tileD);
            this.cube.display();
            this.scene.popMatrix();
        }

        for (let i = 0; i < tilesD; i++) {
            this.scene.pushMatrix();
            this.scene.translate(wallW/2, wallH/2, -wallD/2 + tileD/2 + i * tileD);
            this.scene.scale(0.25, wallH, tileD);
            this.cube.display();
            this.scene.popMatrix();
        }

        this.scene.pushMatrix();
        this.scene.translate(0, 0, 0);
        this.scene.scale(wallW, 0.25, wallD);
        this.cube.display();
        this.scene.popMatrix();
    }

    drawCaps() {
        this.barnWood.apply();

        const wallW = WALL_WIDTH;
        const tilesW = 8; 
        const tileW = wallW / tilesW;
        
        const a = ROOF_RADIUS_X;
        const b = ROOF_RADIUS_Y;

        for (let i = 0; i < tilesW; i++) {
            let x = -wallW/2 + tileW/2 + i * tileW;
            
            let h = b * Math.sqrt(1 - Math.pow(x / a, 2));
            if (isNaN(h)) h = 0; 

            this.scene.pushMatrix();
            this.scene.translate(x, WALL_HEIGHT + h/2, WALL_DEPTH / 2);
            this.scene.scale(tileW, h, 0.25); 
            this.cube.display();
            this.scene.popMatrix();

            this.scene.pushMatrix();
            this.scene.translate(x, WALL_HEIGHT + h/2, -WALL_DEPTH / 2);
            this.scene.scale(tileW, h, 0.25);
            this.cube.display();
            this.scene.popMatrix();
        }
    }

    drawDoor() {
        this.barnDoor.apply();

        const doorW = DOOR_WIDTH;
        const doorH = DOOR_HEIGHT;
        const leafW = doorW / 2;
        const wallD = WALL_DEPTH;
        const openAngle = Math.PI / 3;

        for (const side of [-1, 1]) {
            this.scene.pushMatrix();
            this.scene.translate(side * doorW / 2, doorH / 2, (wallD / 2) + 0.12);
            this.scene.rotate(-side * openAngle, 0, 1, 0);
            this.scene.translate(side * leafW / 2, 0, 0);
            this.scene.scale(leafW, doorH, 0.08);
            this.cube.display();
            this.scene.popMatrix();
        }
    }

    drawWindows() {
        this.windowGlass.apply(); 

        const windowSize = 1.8; 
        const windowY = WALL_HEIGHT + 0.4;
        const wallD = WALL_DEPTH;
        const offsetFromCenter = 2.5; 

        // Left Window
        this.scene.pushMatrix();
        this.scene.translate(-offsetFromCenter, windowY, (wallD / 2) + 0.13);
        this.scene.scale(windowSize, windowSize, 0.05);
        this.cube.display();
        this.scene.popMatrix();

        // Right Window
        this.scene.pushMatrix();
        this.scene.translate(offsetFromCenter, windowY, (wallD / 2) + 0.13);
        this.scene.scale(windowSize, windowSize, 0.05);
        this.cube.display();
        this.scene.popMatrix();
    }
    
    display() {
        this.scene.gl.disable(this.scene.gl.CULL_FACE);

        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.scene.rotate(this.rotationY, 0, 1, 0);
        this.scene.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);

        // The Barn
        this.drawWalls();
        this.barnWood.apply();
        this.drawCaps();
        this.drawDoor();
        this.drawWindows();

        
        // The roof
        this.roofGrey.apply();

        const thickness = 0.45;     
        const overhang = 0.25;     
        const totalZ = WALL_DEPTH + (overhang * 2);

        const slices = 12;
        const alpha = Math.PI / slices;
        const a = ROOF_RADIUS_X;
        const b = ROOF_RADIUS_Y;

        for (let i = 0; i < slices; i++) {
            let ang1 = i * alpha;
            let ang2 = (i + 1) * alpha;

            let x1 = a * Math.cos(ang1);
            let y1 = b * Math.sin(ang1);
            let x2 = a * Math.cos(ang2);
            let y2 = b * Math.sin(ang2);

            let xMid = (x1 + x2) / 2;
            let yMid = (y1 + y2) / 2;

            let dx = x1 - x2;
            let dy = y1 - y2;
            
            let chordLength = Math.sqrt(dx * dx + dy * dy) * 1.04; 
            let segmentAngle = Math.atan2(dy, dx);

            this.scene.pushMatrix();
            this.scene.translate(0, WALL_HEIGHT, 0);
            this.scene.translate(xMid, yMid, 0);       
            this.scene.rotate(segmentAngle, 0, 0, 1);   
            this.scene.translate(0, thickness / 2, 0);
            this.scene.scale(chordLength, thickness, totalZ);
            
            this.cube.display();
            this.scene.popMatrix();
        }

        this.scene.popMatrix();
        this.scene.gl.enable(this.scene.gl.CULL_FACE);
    }
}

import { CGFobject, CGFappearance } from "../lib/CGF.js";
import { MyUnitCubeQuad } from "../tp4/MyUnitCubeQuad.js";
import { MyCylinder } from "../tp3/MyCylinder.js";
import { MyCone } from "../tp3/MyCone.js";
import { MyHalfCylinder } from "./MyHalfCylinder.js";
import { MyHalfCylinderCap } from "./MyHalfCylinderCap.js";

export class MyBarn extends CGFobject {
    constructor(scene) {
        super(scene);
        
        // Initialize your available primitive components
        this.cube = new MyUnitCubeQuad(this.scene);
        this.cylinder = new MyCylinder(this.scene, 12, 1); // 12 slices, 1 stack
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

        const wallW = 8.8;
        const wallH = 3;
        const wallD = 6.6;
        const tilesW = 8; 
        const tilesD = 6; 
        const tileW = wallW / tilesW;
        const tileD = wallD / tilesD;

        for (let i = 0; i < tilesW; i++) {
            this.scene.pushMatrix();
            this.scene.translate(-wallW/2 + tileW/2 + i * tileW, wallH/2, wallD/2);
            this.scene.scale(tileW, wallH, 0.25);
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

        const wallW = 8.8;
        const tilesW = 8; // Matches the 8 horizontal columns from drawWalls()
        const tileW = wallW / tilesW;
        
        const a = 4.4; // Roof horizontal radius
        const b = 2.2; // Roof vertical height cap

        for (let i = 0; i < tilesW; i++) {
            // Calculate the exact center X position for this vertical column
            let x = -wallW/2 + tileW/2 + i * tileW;
            
            // Ellipse formula: Calculates the roof height at this specific X coordinate
            let h = b * Math.sqrt(1 - Math.pow(x / a, 2));
            if (isNaN(h)) h = 0; // Guard against boundary rounding errors

            // FRONT CAP (Placed perfectly flush at z = 3.3)
            this.scene.pushMatrix();
            this.scene.translate(x, 3 + h/2, 3.3);
            this.scene.scale(tileW, h, 0.25); // 0.25 matches your wall thickness
            this.cube.display();
            this.scene.popMatrix();

            // BACK CAP (Placed perfectly flush at z = -3.3)
            this.scene.pushMatrix();
            this.scene.translate(x, 3 + h/2, -3.3);
            this.scene.scale(tileW, h, 0.25);
            this.cube.display();
            this.scene.popMatrix();
        }
    }

    drawDoor() {
        this.barnDoor.apply();

        const doorW = 2.0;  // Width of the front door
        const doorH = 2.2;  // Height of the front door
        const wallD = 6.6;  // Depth of the barn

        this.scene.pushMatrix();
        // Placed right at ground level (doorH / 2), centered on X, and shifted slightly forward from the wall
        this.scene.translate(0, doorH / 2, (wallD / 2) + 0.13);
        this.scene.scale(doorW, doorH, 0.05); // A thin profile cube acting as the panel door
        this.cube.display();
        this.scene.popMatrix();
    }

    drawWindows() {
        this.windowGlass.apply(); // Reusing the white window/door panel texture

        const windowSize = 1.8; 
        const windowY = 3.4;    
        const wallD = 6.6;      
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

        // THE BARN
        this.drawWalls();
        this.barnWood.apply();
        this.drawCaps();
        this.drawDoor();
        this.drawWindows();

        
        // THE ROOF OF THE BARN 
        this.roofGrey.apply();

        const thickness = 0.45;     
        const overhang = 0.25;     
        const totalZ = 6.6 + (overhang * 2);

        const slices = 12;
        const alpha = Math.PI / slices;
        const a = 4.4; 
        const b = 2.2; 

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
            this.scene.translate(0, 3, 0);           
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
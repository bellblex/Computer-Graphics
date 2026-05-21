import { CGFobject, CGFappearance } from "../lib/CGF.js";
import { MyUnitCubeQuad } from "../tp4/MyUnitCubeQuad.js";
import { MyCylinder } from "../tp3/MyCylinder.js";
import { MyCone } from "../tp3/MyCone.js";
import { MyHalfCylinder } from "./MyHalfCylinder.js";

export class MyBarn extends CGFobject {
    constructor(scene) {
        super(scene);
        
        // Initialize your available primitive components
        this.cube = new MyUnitCubeQuad(this.scene);
        this.cylinder = new MyCylinder(this.scene, 12, 1); // 12 slices, 1 stack
        this.cone = new MyCone(this.scene, 12, 1);
        this.halfCylinder = new MyHalfCylinder(this.scene, 12, 1);
        
        this.initMaterials();
    }
    
    initMaterials() {
        // Red appearance for the main barn structure
        this.barnWood = new CGFappearance(this.scene);
        this.barnWood.setAmbient(0.5, 0.1, 0.1, 1.0);
        this.barnWood.setDiffuse(0.7, 0.1, 0.1, 1.0);
        this.barnWood.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.barnWood.setShininess(10.0);

        this.barnWood.loadTexture('textures/barn_wood.png');
        this.barnWood.setTextureWrap('REPEAT', 'REPEAT');

        // Dark grey appearance for the roof slates
        this.roofGrey = new CGFappearance(this.scene);
        this.roofGrey.setAmbient(0.2, 0.2, 0.2, 1.0);
        this.roofGrey.setDiffuse(0.25, 0.25, 0.25, 1.0);
        this.roofGrey.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.roofGrey.setShininess(5.0);

        this.roofGrey.loadTexture('textures/barn_roof.png');
        this.roofGrey.setTextureWrap('REPEAT', 'REPEAT');

        // White appearance for the barn door
        this.doorWhite = new CGFappearance(this.scene);
        this.doorWhite.setAmbient(0.6, 0.6, 0.6, 1.0);
        this.doorWhite.setDiffuse(0.8, 0.8, 0.8, 1.0);
        this.doorWhite.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.doorWhite.setShininess(10.0);

        this.doorWhite.loadTexture('textures/barn_door.png');
        this.doorWhite.setTextureWrap('REPEAT', 'REPEAT');

    }
    
    display() {
        this.scene.gl.disable(this.scene.gl.CULL_FACE);

        // --- 1. MAIN BARN BODY ---
        this.scene.pushMatrix();
        this.barnWood.apply();
        this.scene.translate(0, 1.5, 0);
        this.scene.scale(8.8, 3, 6.6);
        this.cube.display();
        this.scene.popMatrix();

        // --- 2. HALF-CYLINDER ROOF ---
        this.scene.pushMatrix();
        this.roofGrey.apply();
        this.scene.translate(0, 3, -3.3);   // left edge, on top of walls, back edge
        this.scene.scale(4.4, 2.2, 6.6);       // full width, height of arch, full length
        this.halfCylinder.display();
        this.scene.popMatrix();

        // --- 5. WHITE BARN DOOR PANEL ---
        this.scene.pushMatrix();
        this.doorWhite.apply();
        this.scene.translate(0, 0.75, 3.31); // was 3.01, now 3.31
        this.scene.scale(2.0, 1.5, 0.05);
        this.cube.display();
        this.scene.popMatrix();

        this.scene.gl.enable(this.scene.gl.CULL_FACE);
    }
}
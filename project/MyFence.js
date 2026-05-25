import { CGFobject, CGFappearance, CGFshader } from "../lib/CGF.js";
import { MyUnitCubeQuad } from "../tp4/MyUnitCubeQuad.js";

export class MyFence extends CGFobject {
    constructor(scene) {
        super(scene);
        this.cube = new MyUnitCubeQuad(scene);

        // Wood appearance for the fence
        this.fenceMaterial = new CGFappearance(this.scene);
        this.fenceMaterial.setAmbient(0.4, 0.2, 0.1, 1.0);
        this.fenceMaterial.setDiffuse(0.5, 0.25, 0.12, 1.0);
        this.fenceMaterial.setSpecular(0.1, 0.05, 0.02, 1.0);
        this.fenceMaterial.setShininess(5);
        
        // Optional: Use your existing wood texture if you have one
        this.fenceMaterial.loadTexture('textures/wood.png');
        this.fenceMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        this.fenceMaterial.apply();

        // --- LEFT POST ---
        this.scene.pushMatrix();
        this.scene.translate(-1.0, 0.5, 0); // Raise to stand on ground
        this.scene.scale(0.15, 1.0, 0.15);  // Tall, thin post
        this.cube.display();
        this.scene.popMatrix();

        // --- RIGHT POST ---
        this.scene.pushMatrix();
        this.scene.translate(1.0, 0.5, 0);
        this.scene.scale(0.15, 1.0, 0.15);
        this.cube.display();
        this.scene.popMatrix();

        // --- TOP RAIL ---
        this.scene.pushMatrix();
        this.scene.translate(0, 0.75, 0);
        this.scene.scale(2.0, 0.1, 0.05);   // Long, thin horizontal beam
        this.cube.display();
        this.scene.popMatrix();

        // --- BOTTOM RAIL ---
        this.scene.pushMatrix();
        this.scene.translate(0, 0.35, 0);
        this.scene.scale(2.0, 0.1, 0.05);
        this.cube.display();
        this.scene.popMatrix();
    }
}
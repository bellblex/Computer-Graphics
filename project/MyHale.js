import { CGFobject, CGFappearance } from "../lib/CGF.js";
import { MyUnitCubeQuad } from "../tp4/MyUnitCubeQuad.js";

export class MyHale extends CGFobject {
    constructor(scene) {
        super(scene);
        this.cube = new MyUnitCubeQuad(scene);
        this.initMaterials();
    }

    initMaterials() {
        this.hayMaterial = new CGFappearance(this.scene);
        this.hayMaterial.setAmbient(0.85, 0.75, 0.40, 1.0);  // was (0.6, 0.5, 0.2)
        this.hayMaterial.setDiffuse(1.0, 0.85, 0.45, 1.0);   // was (0.8, 0.65, 0.25)
        this.hayMaterial.setSpecular(0.05, 0.04, 0.01, 1.0);
        this.hayMaterial.setShininess(3.0);
        this.hayMaterial.loadTexture('textures/hay.png');
        this.hayMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.hayEndMaterial = new CGFappearance(this.scene);
        this.hayEndMaterial.setAmbient(0.75, 0.65, 0.30, 1.0);  // was (0.5, 0.4, 0.15)
        this.hayEndMaterial.setDiffuse(0.90, 0.75, 0.35, 1.0);  // was (0.7, 0.55, 0.2)
        this.hayEndMaterial.setSpecular(0.03, 0.02, 0.01, 1.0);
        this.hayEndMaterial.setShininess(2.0);
        this.hayEndMaterial.loadTexture('textures/hay.png');
        this.hayEndMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        this.scene.gl.disable(this.scene.gl.CULL_FACE);

        // --- Main bale body (W=2, H=1.5, D=1.2) ---
        // Side faces (long sides with straw texture)
        this.hayMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, 0.75, 0);
        this.scene.scale(2, 1.5, 1.2);
        this.cube.display();
        this.scene.popMatrix();

        // --- Bale twine straps (2 straps wrapping around) ---
        this.hayEndMaterial.apply();

        // Left strap
        this.scene.pushMatrix();
        this.scene.translate(-0.5, 0.75, 0);
        this.scene.scale(0.08, 1.52, 1.22);
        this.cube.display();
        this.scene.popMatrix();

        // Right strap
        this.scene.pushMatrix();
        this.scene.translate(0.5, 0.75, 0);
        this.scene.scale(0.08, 1.52, 1.22);
        this.cube.display();
        this.scene.popMatrix();

        this.scene.gl.enable(this.scene.gl.CULL_FACE);
    }
}
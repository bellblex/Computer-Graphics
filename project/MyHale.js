import { CGFobject, CGFappearance } from "../lib/CGF.js";
import { MyUnitCubeQuad } from "../tp4/MyUnitCubeQuad.js";
import { MyCylinder } from "../tp3/MyCylinder.js";
import { MyCone } from "../tp3/MyCone.js";

export class MyHale extends CGFobject {
    constructor(scene) {
        super(scene);
        this.cube = new MyUnitCubeQuad(scene);
        this.cylinder = new MyCylinder(scene, 16, 1);
        this.cone = new MyCone(scene, 16, 1);
        this.arrowBob = 0;
        this.initMaterials();
    }

    initMaterials() {
        this.hayMaterial = new CGFappearance(this.scene);
        this.hayMaterial.setAmbient(0.85, 0.75, 0.40, 1.0);  
        this.hayMaterial.setDiffuse(1.0, 0.85, 0.45, 1.0);   
        this.hayMaterial.setSpecular(0.05, 0.04, 0.01, 1.0);
        this.hayMaterial.setShininess(3.0);
        this.hayMaterial.loadTexture('textures/hay.png');
        this.hayMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.hayEndMaterial = new CGFappearance(this.scene);
        this.hayEndMaterial.setAmbient(0.0, 0.0, 0.0, 1.0);  
        this.hayEndMaterial.setDiffuse(0.0, 0.0, 0.0, 1.0); 
        this.hayEndMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.hayEndMaterial.setShininess(10.0);
        this.hayEndMaterial.loadTexture('textures/wood.png');
        this.hayEndMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.arrowMaterial = new CGFappearance(this.scene);
        this.arrowMaterial.setAmbient(1.0, 0.0, 0.0, 1.0);
        this.arrowMaterial.setDiffuse(1.0, 0.0, 0.0, 1.0);
        this.arrowMaterial.setSpecular(0.2, 0.2, 0.2, 1.0);
        this.arrowMaterial.setShininess(10.0);
    }

    drawArrow() {
        this.arrowMaterial.apply();

        this.scene.pushMatrix();
        this.scene.translate(0, 4 + this.arrowBob, 0);        
        

        // ARROW SHAFT
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI/2, 1, 0, 0); 
        this.scene.scale(0.1, 0.1, 1.2);     
        this.cylinder.display();
        this.scene.popMatrix();

        // ARROW HEAD
        this.scene.pushMatrix();
        this.scene.translate(0, -1.2, 0);
        this.scene.rotate(Math.PI, 1, 0, 0); 
        this.scene.scale(0.35, 0.6, 0.35);   
        this.cone.display();
        this.scene.popMatrix();

        this.scene.popMatrix();
    }

    update(t) {
        this.arrowBob = Math.sin(t * 0.003) * 0.3;
    }

    display(isPickedUp = false) {
        this.hayEndMaterial.setAmbient(0.75, 0.65, 0.30, 1.0);  
        this.hayEndMaterial.setDiffuse(0.90, 0.75, 0.35, 1.0); 
        this.hayEndMaterial.setSpecular(0.03, 0.02, 0.01, 1.0);
        this.hayEndMaterial.setShininess(2.0);
        this.hayEndMaterial.loadTexture('textures/hay.png');
        this.hayEndMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        this.scene.gl.disable(this.scene.gl.CULL_FACE);

        this.hayMaterial.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, 0.75, 0);
        this.scene.scale(2, 1.5, 1.2);
        this.cube.display();
        this.scene.popMatrix();

        this.hayEndMaterial.apply();

        this.scene.pushMatrix();
        this.scene.translate(-0.5, 0.75, 0);
        this.scene.scale(0.08, 1.52, 1.22);
        this.cube.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0.5, 0.75, 0);
        this.scene.scale(0.08, 1.52, 1.22);
        this.cube.display();
        this.scene.popMatrix();

        if (!isPickedUp) {
            this.drawArrow();
        }

        this.scene.gl.enable(this.scene.gl.CULL_FACE);
    }
}
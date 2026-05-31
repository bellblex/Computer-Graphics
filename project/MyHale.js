import { CGFobject, CGFappearance, CGFshader } from "../lib/CGF.js";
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
        this.arrowShader = new CGFshader(
            this.scene.gl, 
            'shaders/arrow_vert.glsl', 
            'shaders/arrow_frag.glsl'
        );
        this.arrowShader.setUniformsValues({ uTime: 0 });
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
        this.hayEndMaterial.setAmbient(0.75, 0.65, 0.30, 1.0);
        this.hayEndMaterial.setDiffuse(0.90, 0.75, 0.35, 1.0);
        this.hayEndMaterial.setSpecular(0.03, 0.02, 0.01, 1.0);
        this.hayEndMaterial.setShininess(2.0);
        this.hayEndMaterial.loadTexture('textures/dark_wood.png');
        this.hayEndMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.arrowMaterial = new CGFappearance(this.scene);
        this.arrowMaterial.setAmbient(1.0, 0.25, 0.65, 1.0);
        this.arrowMaterial.setDiffuse(1.0, 0.35, 0.75, 1.0);
        this.arrowMaterial.setSpecular(0.45, 0.18, 0.32, 1.0);
        this.arrowMaterial.setShininess(10.0);

        this.targetMaterial = new CGFappearance(this.scene);
        this.targetMaterial.setAmbient(0.95, 0.72, 0.28, 0.45);
        this.targetMaterial.setDiffuse(1.0, 0.78, 0.32, 0.30);
        this.targetMaterial.setSpecular(0.35, 0.28, 0.12, 0.6);
        this.targetMaterial.setShininess(20.0);
        this.targetMaterial.loadTexture('textures/hay.png');
        this.targetMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    drawArrow() {

        this.scene.setActiveShader(this.arrowShader);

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
        this.scene.setActiveShader(this.scene.defaultShader);
    }

    update(t) {
        this.arrowBob = Math.sin(t * 0.003) * 0.3;
        this.arrowShader.setUniformsValues({ uTime: (t % 10000) / 1000.0  });
    }

    display(isPickedUp = false, isTarget = false, isVisible = true, distanceToCamera = 0, inDropZone = false) {
        this.scene.gl.disable(this.scene.gl.CULL_FACE);

        const HAY_VISIBILITY_DISTANCE = 15.0;
        const showBody = isPickedUp || (isVisible && distanceToCamera < HAY_VISIBILITY_DISTANCE);

        if (!isPickedUp && isVisible && isTarget) {
            this.drawTargetPulse();
        }

        if (showBody) {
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
        }

        if (!isPickedUp && !inDropZone) {
            this.drawArrow();
        }

        this.scene.gl.enable(this.scene.gl.CULL_FACE);
    }

    drawTargetPulse() {
        const pulse = 1.0 + 0.06 * Math.sin(performance.now() * 0.008);

        this.scene.gl.enable(this.scene.gl.BLEND);
        this.scene.gl.blendFunc(
            this.scene.gl.SRC_ALPHA,
            this.scene.gl.ONE_MINUS_SRC_ALPHA
        );

        this.targetMaterial.apply();

        this.scene.pushMatrix();
        this.scene.translate(0, 0.75, 0);
        this.scene.scale(2.22 * pulse, 1.62 * pulse, 1.32 * pulse);
        this.cube.display();
        this.scene.popMatrix();
    }

}

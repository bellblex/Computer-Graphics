import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { CGFobjModel } from '../lib/CGFobjModel.js';

export class MyHorse extends CGFobject {
    constructor(scene) {
        super(scene);
        this.model = new CGFobjModel(scene, 'models/horse.obj');

        this.appearance = new CGFappearance(scene);
        this.appearance.setAmbient(0.55, 0.50, 0.45, 1.0);
        this.appearance.setDiffuse(0.95, 0.90, 0.82, 1.0);
        this.appearance.setSpecular(0.08, 0.07, 0.06, 1.0);
        this.appearance.setShininess(8);
        this.appearance.loadTexture('textures/Horse_diffuse_2.jpg');
        this.appearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        this.appearance.apply();
        this.model.display();
    }
}

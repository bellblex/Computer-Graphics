import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { CGFobjModel } from '../lib/CGFobjModel.js';

export class MyHorse extends CGFobject {
    constructor(scene) {
        super(scene);
        this.model = new CGFobjModel(scene, 'models/horse.obj');

        this.appearance = new CGFappearance(scene);
        this.appearance.loadTexture('textures/Horse_diffuse_2.jpg');
        this.appearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        this.appearance.apply();
        this.model.display();
    }
}
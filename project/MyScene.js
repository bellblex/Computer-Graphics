import { CGFscene, CGFcamera, CGFaxis, CGFappearance } from '../lib/CGF.js';
import { MySun } from './MySun.js';

export class MyScene extends CGFscene {

    constructor() {
        super();
    }

    init(application) {
        super.init(application);

        this.camera = new CGFcamera(
            Math.PI / 4,
            0.1,
            500,
            vec3.fromValues(5, 3, 8),
            vec3.fromValues(0, 0, 0)
        );

        // Lighting - directional light simulating the sun
        this.setGlobalAmbientLight(0.1, 0.1, 0.1, 1.0);

        this.lights[0].setPosition(5.0, 8.0, 3.0, 0.0); 
        this.lights[0].setDiffuse (1.0, 0.95, 0.70, 1.0);
        this.lights[0].setSpecular(1.0, 0.95, 0.70, 1.0);
        this.lights[0].setAmbient (0.05, 0.05, 0.05, 1.0);
        this.lights[0].enable();
        this.lights[0].update();

        // GL options
        this.enableTextures(true);
        this.gl.clearColor(0.0, 0.0, 0.05, 1.0);
        this.gl.clearDepth(1.0);
        this.gl.enable(this.gl.DEPTH_TEST);


        // Scene objects
        this.sun = new MySun(this, 1.5, 48, 64);
    }

    updateLights() {
        for (var i = 0; i < this.lights.length; i++)
            this.lights[i].update();
    }

    display() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();

        this.updateLights();
        this.sun.display();
    }
}
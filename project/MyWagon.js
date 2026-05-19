import { CGFobject, CGFappearance, CGFshader } from "../lib/CGF.js";
import { MyUnitCubeQuad } from "../tp4/MyUnitCubeQuad.js";
import { MyQuad } from "../tp4/MyQuad.js";


export class MyWagon extends CGFobject {

    constructor(scene) {
        super(scene);
        this.cube = new MyUnitCubeQuad(this.scene);
        this.quad = new MyQuad(this.scene);

        this.x = 0;
        this.y = 0;
        this.z = 0;
        this.angle = 0;
    } 

    display() {
        this.scene.pushMatrix();

        this.scene.translate(this.x, this.y, this.z);
        this.scene.rotate(this.angle, 0, 1, 0);

        this.scene.pushMatrix();
        this.scene.translate(0, 0.5, 0);

        // the wagon base 
        this.scene.pushMatrix();
        this.scene.scale(2, 1, 1);
        this.cube.display();
        this.scene.popMatrix();

        // the left side of the wagon
        this.scene.pushMatrix();
        this.scene.translate(-0.75, 0.4, 0);
        this.scene.scale(0.1, 0.8, 3.0);
        this.cube.display();
        this.scene.popMatrix();

        // the right side of the wagon
        this.scene.pushMatrix();
        this.scene.translate(0.75, 0.4, 0);
        this.scene.scale(0.1, 0.8, 3.0);
        this.cube.display();
        this.scene.popMatrix();

        // the back of the wagon
        this.scene.pushMatrix();
        this.scene.translate(0, 0.4, -1.45);
        this.scene.scale(1.4, 0.8, 0.1);
        this.cube.display();
        this.scene.popMatrix();

        // the front of the wagon
        this.scene.pushMatrix();
        this.scene.translate(0, 0.4, 1.45);
        this.scene.scale(1.4, 0.5, 0.1);
        this.cube.display();
        this.scene.popMatrix();
        this.scene.popMatrix();

        this.scene.popMatrix();
    }
}
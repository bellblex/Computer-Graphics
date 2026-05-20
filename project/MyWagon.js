import { CGFobject, CGFappearance, CGFshader } from "../lib/CGF.js";
import { MyUnitCubeQuad } from "../tp4/MyUnitCubeQuad.js";
import { MyQuad } from "../tp4/MyQuad.js";
import { MyCylinder } from "../tp3/MyCylinder.js";
import { MyCircle } from "./MyCircle.js";
import { MyHalfCylinder } from "./MyHalfCylinder.js";


export class MyWagon extends CGFobject {

    constructor(scene) {
        super(scene);
        this.cube = new MyUnitCubeQuad(this.scene);
        this.quad = new MyQuad(this.scene);
        this.cylinder = new MyCylinder(this.scene, 20, 1);
        this.circle = new MyCircle(this.scene, 20);
        this.canopy = new MyHalfCylinder(this.scene, 20, 1);
        this.x = 0;
        this.y = 0;
        this.z = 0;
        this.angle = 0;
        this.steerAngle = 0;
        this.wheelRotation = 0;
        this.wheelRadius = 0.5;
    } 

    display() {
        this.scene.pushMatrix();

        this.scene.translate(this.x, this.y, this.z);
        this.scene.rotate(this.angle, 0, 1, 0);
        this.scene.scale(1.5, 1.5, 1.5);

        this.scene.pushMatrix();
        this.scene.translate(0, 0.45, 0);

        // THE WAGON BODY
        // the wagon base 
        this.scene.pushMatrix();
        this.scene.translate(0, 0.1, 0);
        this.scene.scale(1.4, 0.2, 2.8);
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

        //THE WAGON BED
        // rest for the feet
        this.scene.pushMatrix();
        this.scene.translate(0, 0.25, 1.85); 
        this.scene.scale(1.6, 0.1, 0.7);
        this.cube.display();
        this.scene.popMatrix();

        //THE CLOTH COVER OF THE WAGON
        this.scene.pushMatrix();
        this.scene.gl.disable(this.scene.gl.CULL_FACE);
        this.scene.translate(0, 0.8, -1.5);
        this.scene.scale(0.75, 1.0, 3.0);
        this.canopy.display();
        this.scene.gl.enable(this.scene.gl.CULL_FACE);
        this.scene.popMatrix();

        
        this.scene.popMatrix();
        
        // THE WAGON WHEELS
        // the back left wheel
        this.scene.pushMatrix();
        this.scene.translate(-0.95, 0.5, -1.0);
        this.scene.rotate(this.wheelRotation, 1, 0, 0); 
        this.drawWheelPrimitive();
        this.scene.popMatrix();

        // the back right wheel
        this.scene.pushMatrix();
        this.scene.translate(0.95, 0.5, -1.0);
        this.scene.rotate(this.wheelRotation, 1, 0, 0);
        this.drawWheelPrimitive();
        this.scene.popMatrix();

        // the front left wheel
        this.scene.pushMatrix();
        this.scene.translate(-0.95, 0.5, 1.0);
        this.scene.rotate(this.wheelRotation, 1, 0, 0);
        this.drawWheelPrimitive();
        this.scene.popMatrix();

        // the front right wheel
        this.scene.pushMatrix();
        this.scene.translate(0.95, 0.5, 1.0);
        this.scene.rotate(this.wheelRotation, 1, 0, 0);
        this.drawWheelPrimitive();
        this.scene.popMatrix();

        this.scene.popMatrix();
    }

    drawWheelPrimitive() {
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI / 2, 0, 1, 0); 
        this.scene.scale(this.wheelRadius, this.wheelRadius, 0.2); 
        this.scene.translate(0, 0, -0.5); 
        this.cylinder.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0.1, 0, 0); 
        this.scene.rotate(Math.PI / 2, 0, 1, 0); 
        this.scene.scale(this.wheelRadius, this.wheelRadius, 1);
        this.circle.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-0.1, 0, 0); 
        this.scene.rotate(-Math.PI / 2, 0, 1, 0); 
        this.scene.scale(this.wheelRadius, this.wheelRadius, 1);
        this.circle.display();
        this.scene.popMatrix();
    }
}
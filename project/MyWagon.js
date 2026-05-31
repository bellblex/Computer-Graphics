import { CGFobject, CGFappearance, CGFshader } from "../lib/CGF.js";
import { MyUnitCubeQuad } from "../tp4/MyUnitCubeQuad.js";
import { MyCylinder } from "../tp3/MyCylinder.js";
import { MyHorse } from "./MyHorse.js";


export class MyWagon extends CGFobject {
    constructor(scene) {
        super(scene);
        
        this.cube = new MyUnitCubeQuad(scene);
        this.cylinder = new MyCylinder(scene, 16, 1); 

        this.wheelMaterial = new CGFappearance(this.scene);
        this.wheelMaterial.setAmbient(0.3, 0.3, 0.3, 1);
        this.wheelMaterial.setDiffuse(0.8, 0.8, 0.8, 1);
        this.wheelMaterial.setSpecular(0.1, 0.1, 0.1, 1);
        this.wheelMaterial.setShininess(10);

        this.woodMaterial = new CGFappearance(this.scene);
        this.woodMaterial.setAmbient(0.4, 0.2, 0.1, 1);
        this.woodMaterial.setDiffuse(0.6, 0.3, 0.15, 1);
        this.woodMaterial.setSpecular(0.2, 0.1, 0.05, 1);
        this.woodMaterial.setShininess(5);

        this.clothMaterial = new CGFappearance(this.scene);
        this.clothMaterial.setAmbient(0.85, 0.82, 0.72, 1);   
        this.clothMaterial.setDiffuse(0.95, 0.9, 0.8, 1);
        this.clothMaterial.setSpecular(0.02, 0.02, 0.02, 1); 
        this.clothMaterial.setShininess(2);

        this.wheelMaterial.loadTexture('textures/dark_wood.png');
        this.wheelMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.woodMaterial.loadTexture('textures/wood.png');
        this.woodMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.clothMaterial.loadTexture('textures/cloth.jpg');
        this.clothMaterial.setTextureWrap('REPEAT', 'REPEAT');

        // MOVEMENT STATE 
        this.position = { x: 0, y: 0, z: 0 };
        this.orientation = 0;      
        this.pitch = 0;
        this.roll = 0;
        this.speed = 0;             // CURRENT SPEED
        this.maxSpeed = 5;          // MAX SPEED
        this.acceleration = 2;      
        this.turnSpeed = 1.5; 

        // WHEEL ANIMATION 
        this.wheelRoll = 0; 
        this.frontWheelSteer = 0; 

        this.carriedHale = [];
        this.maxHales = 2;

        this.prevLpressed = false;
        this.prevPpressed = false;

        this.horse = new MyHorse(scene);
    }
    

    drawWheel() {
        this.scene.pushMatrix();
        this.wheelMaterial.apply();
        this.scene.translate(0, 0, -0.25); 
        this.scene.scale(0.3, 0.3, 0.5);
        this.cylinder.display();
        this.scene.popMatrix();

        this.wheelMaterial.apply();
        const segments = 12;
        const radius = 1.5;
        for (let i = 0; i < segments; i++) {
            this.scene.pushMatrix();
            this.scene.rotate((i * 2 * Math.PI) / segments, 0, 0, 1);
            this.scene.translate(0, radius, 0);
            this.scene.scale(0.8, 0.18, 0.2);
            this.cube.display();
            this.scene.popMatrix();
        }

        for (let i = 0; i < 8; i++) {
            this.scene.pushMatrix();
            this.scene.rotate((i * Math.PI) / 4, 0, 0, 1);
            this.scene.scale(0.07, radius * 2, 0.07);
            this.cube.display();
            this.scene.popMatrix();
        }
    }

    drawBody() {
        this.woodMaterial.apply();

        // Base Floor
        this.scene.pushMatrix();
        this.scene.scale(3, 0.2, 6); 
        this.cube.display();
        this.scene.popMatrix();

        // Left Wall
        this.scene.pushMatrix();
        this.scene.translate(-1.5, 1, 0); 
        this.scene.scale(0.1, 2, 6);
        this.cube.display();
        this.scene.popMatrix();

        // Right Wall
        this.scene.pushMatrix();
        this.scene.translate(1.5, 1, 0); 
        this.scene.scale(0.1, 2, 6);
        this.cube.display();
        this.scene.popMatrix();

        // Back Wall
        this.scene.pushMatrix();
        this.scene.translate(0, 1, -3);   
        this.scene.scale(3, 2, 0.1);      
        this.cube.display();
        this.scene.popMatrix();

        // Front Wall 
        this.scene.pushMatrix();
        this.scene.translate(0, 0.7, 3);   
        this.scene.scale(3, 1.4, 0.1);      
        this.cube.display();
        this.scene.popMatrix();
    }

    drawCover() {
        this.clothMaterial.apply();

        const archRadius = 1.4;   
        const wagonLength = 6;
        const archSlices = 12;    

        for (let i = 0; i < archSlices; i++) {
            const angle1 = (i / archSlices) * Math.PI;       
            const angle2 = ((i + 1) / archSlices) * Math.PI;
            const midAngle = (angle1 + angle2) / 2;

            const x = -archRadius * Math.cos(midAngle); 
            const y = archRadius * Math.sin(midAngle);  

            this.scene.pushMatrix();
            this.scene.translate(x, 2.0 + y, 0);         
            this.scene.rotate(-midAngle + Math.PI / 2, 0, 0, 1); 
            this.scene.scale(0.35, 0.05, wagonLength);  
            this.cube.display();
            this.scene.popMatrix();
        }

        this.woodMaterial.apply();
        const hoopCount = 5;
        for (let h = 0; h < hoopCount; h++) {
            const zPos = -wagonLength / 2 + (h / (hoopCount - 1)) * wagonLength;

            for (let i = 0; i < archSlices; i++) {
                const angle1 = (i / archSlices) * Math.PI;
                const angle2 = ((i + 1) / archSlices) * Math.PI;
                const midAngle = (angle1 + angle2) / 2;

                const x = -archRadius * Math.cos(midAngle);
                const y = archRadius * Math.sin(midAngle);

                this.scene.pushMatrix();
                this.scene.translate(x, 2.0 + y, zPos);
                this.scene.rotate(-midAngle + Math.PI / 2, 0, 0, 1);
                this.scene.scale(0.35, 0.06, 0.08); 
                this.cube.display();
                this.scene.popMatrix();
            }
        }
    }

    drawSeat() {
        this.woodMaterial.apply();

        // SEAT FOOT REST
        this.scene.pushMatrix();
        this.scene.translate(0, 0, 3.7);
        this.scene.scale(3.2, 0.1, 1.8);
        this.cube.display();
        this.scene.popMatrix();

        // SEAT PLANK
        this.scene.pushMatrix();
        this.scene.translate(0, 0.5, 3.3);
        this.scene.scale(3.2, 0.15, 1.2);
        this.cube.display();
        this.scene.popMatrix();

        // SEAT SUPPORTS
        // Left Support 
        this.scene.pushMatrix();
        this.scene.translate(-1.4, 0.15, 3.1);
        this.scene.scale(0.15, 0.6, 0.7);
        this.cube.display();
        this.scene.popMatrix();

        // Right Support 
        this.scene.pushMatrix();
        this.scene.translate(1.4, 0.15, 3.1);
        this.scene.scale(0.15, 0.6, 0.7);
        this.cube.display();
        this.scene.popMatrix();
    }

    drawTongue() {
        this.woodMaterial.apply();

        this.scene.pushMatrix();
        this.scene.translate(0, -0.1, 4.8);
        this.scene.scale(0.18, 0.18, 3.5); 
        this.cube.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0, -0.1, 6.5);
        this.scene.scale(2.4, 0.15, 0.15); 
        this.cube.display();
        this.scene.popMatrix();
    }

    getHorseFrontWorld(offset = 9.5) {
        return {
            x: this.position.x + Math.sin(this.orientation) * offset,
            z: this.position.z + Math.cos(this.orientation) * offset
        };
    }

    update(deltaTime, keys, halesArray, speedMult = 1.0, canDropHales = false) {
        const dt = deltaTime / 1000;

        // WAGON SPEED
        if (keys['KeyW']) {
            this.speed = Math.min(this.speed + this.acceleration * dt, this.maxSpeed);
        } else if (keys['KeyS']) {
            this.speed = Math.max(this.speed - this.acceleration * dt, 0);
        } else {
            this.speed = Math.max(this.speed - this.acceleration * 0.5 * dt, 0);
        }

        // WAGON STEERING 
        const maxSteer = Math.PI / 5;
        if (keys['KeyA']) {
            this.frontWheelSteer = Math.min(this.frontWheelSteer + 2 * dt, maxSteer);
            this.orientation += this.turnSpeed * dt * (this.speed / this.maxSpeed); 
        } else if (keys['KeyD']) {
            this.frontWheelSteer = Math.max(this.frontWheelSteer - 2 * dt, -maxSteer);
            this.orientation -= this.turnSpeed * dt * (this.speed / this.maxSpeed);
        } else {
            this.frontWheelSteer *= 0.85;
        }

        this.position.x += Math.sin(this.orientation) * this.speed * speedMult * dt;
        this.position.z += Math.cos(this.orientation) * this.speed * speedMult * dt;

        this.wheelRoll += (this.speed * speedMult * dt) / 1.5;

        if (keys['KeyP'] && !this.prevPpressed&& this.carriedHale.length < this.maxHales && halesArray) {
            const interactionRadius = 6.0;
            const horseFront = this.getHorseFrontWorld();

            for (let haleItem of halesArray) {
                if (!haleItem.isPickedUp) {
                    let dx = horseFront.x - haleItem.x;
                    let dz = horseFront.z - haleItem.z;
                    let distance = Math.sqrt(dx * dx + dz * dz);

                    if (distance < interactionRadius) {
                        this.carriedHale.push(haleItem);
                        haleItem.isPickedUp = true;
                        break; 
                    }
                }
            }
        }

        if (keys['KeyL'] && !this.prevLpressed && this.carriedHale.length > 0 && canDropHales) {
            const haleItem = this.carriedHale.pop();
            haleItem.x = this.position.x;
            haleItem.z = this.position.z;
            haleItem.y = null;
            haleItem.isPickedUp = false;
        }

        this.prevPpressed = keys['KeyP'];
        this.prevLpressed = keys['KeyL'];
        

        for (let i = 0; i < this.carriedHale.length; i++) {
            this.carriedHale[i].x = this.position.x;
            this.carriedHale[i].z = this.position.z;
        }
    }

    onRockCollision() {
        this.speed = -this.maxSpeed * 0.8;
    }

    display() {

        this.scene.pushMatrix();

        this.scene.translate(this.position.x, this.position.y, this.position.z);
        this.scene.rotate(this.orientation, 0, 1, 0);
        this.scene.rotate(this.pitch, 1, 0, 0);
        this.scene.rotate(this.roll, 0, 0, 1);

        this.scene.gl.disable(this.scene.gl.CULL_FACE);
        
        this.drawBody();
        this.drawCover();
        this.drawSeat();
        this.drawTongue();

        // CARRIED HALES 
        const cols = 3;   
        const rows = 5;   
        const haleSpacingX = 0.1;  
        const haleSpacingZ = 0.1;  
        const haleSpacingY = 0.6;  

        for (let i = 0; i < this.carriedHale.length; i++) {
            const col = i % cols;                        
            const row = Math.floor(i / cols) % rows;     
            const layer = Math.floor(i / (cols * rows)); 

            const x = (col - 1) * haleSpacingX;        
            const z = (row - 2) * haleSpacingZ;          
            const y = 0.4 + layer * haleSpacingY;        

            this.scene.pushMatrix();
            this.scene.translate(x, y, z);
            this.carriedHale[i].obj.display(true);
            this.scene.popMatrix();
        }

        // WHEELS OF THE WAGON
        // Front Left Wheel
        this.scene.pushMatrix();
        this.scene.translate(-1.7, -0.5, 2);
        this.scene.rotate(this.frontWheelSteer, 0, 1, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0); 
        this.scene.rotate(this.wheelRoll, 0, 0, 1);
        this.drawWheel();
        this.scene.popMatrix();

        // Front Right Wheel
        this.scene.pushMatrix();
        this.scene.translate(1.7, -0.5, 2);
        this.scene.rotate(this.frontWheelSteer, 0, 1, 0);
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        this.scene.rotate(-this.wheelRoll, 0, 0, 1);
        this.drawWheel();
        this.scene.popMatrix();

        // Back Left Wheel
        this.scene.pushMatrix();
        this.scene.translate(-1.7, -0.5, -2); 
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.rotate(this.wheelRoll, 0, 0, 1);
        this.drawWheel();
        this.scene.popMatrix();

        // Back Right Wheel
        this.scene.pushMatrix();
        this.scene.translate(1.7, -0.5, -2);
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        this.scene.rotate(-this.wheelRoll, 0, 0, 1);
        this.drawWheel();
        this.scene.popMatrix();

        // HORSE 1 
        this.scene.pushMatrix();
        this.scene.translate(-1.5, -1.45, 7.2);
        this.scene.rotate(0, 0, 1, 0);  
        this.scene.scale(0.15, 0.15, 0.15);
        this.horse.display();
        this.scene.popMatrix();

        // HORSE 2 
        this.scene.pushMatrix();
        this.scene.translate(1.5, -1.45, 7.2);
        this.scene.rotate(0, 0, 1, 0); 
        this.scene.scale(0.15, 0.15, 0.15);
        this.horse.display();
        this.scene.popMatrix();

        this.scene.gl.enable(this.scene.gl.CULL_FACE);

        this.scene.popMatrix();
    }
}

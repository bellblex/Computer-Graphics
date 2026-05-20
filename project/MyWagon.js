import { CGFobject, CGFappearance, CGFshader } from "../lib/CGF.js";
import { MyUnitCubeQuad } from "../tp4/MyUnitCubeQuad.js";
import { MyCylinder } from "../tp3/MyCylinder.js";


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
        this.clothMaterial.setAmbient(0.85, 0.82, 0.72, 1);   // warm cream tint
        this.clothMaterial.setDiffuse(0.95, 0.9, 0.8, 1);
        this.clothMaterial.setSpecular(0.02, 0.02, 0.02, 1);  // cloth is not shiny
        this.clothMaterial.setShininess(2);

        this.wheelMaterial.loadTexture('textures/dark_wood.png');
        this.wheelMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.woodMaterial.loadTexture('textures/wood.png');
        this.woodMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.clothMaterial.loadTexture('textures/cloth.png');
        this.clothMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }
    

    drawWheel() {
        this.scene.pushMatrix();
        this.wheelMaterial.apply();
        this.scene.translate(0, 0, -0.25); // ← center the hub around Z=0
        this.scene.scale(0.3, 0.3, 0.5);
        this.cylinder.display();
        this.scene.popMatrix();

        // Rim planks — also centered on Z=0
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

        // Spokes — centered on Z=0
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
        this.scene.scale(3, 0.2, 6); // Width, Thickness, Length
        this.cube.display();
        this.scene.popMatrix();

        // Left Wall
        this.scene.pushMatrix();
        this.scene.translate(-1.5, 1, 0); // Move left and up
        this.scene.scale(0.1, 2, 6);
        this.cube.display();
        this.scene.popMatrix();

        // Right Wall
        this.scene.pushMatrix();
        this.scene.translate(1.5, 1, 0); // Move right and up
        this.scene.scale(0.1, 2, 6);
        this.cube.display();
        this.scene.popMatrix();
    }

    drawCover() {
    this.clothMaterial.apply();

    const archRadius = 1.4;   // height of the arch
    const wagonLength = 6;
    const archSlices = 12;    // smoothness of the arch

    // --- Arched roof using half-cylinder segments ---
    // We build a half-cylinder manually using cube planks arranged in a semicircle
    for (let i = 0; i < archSlices; i++) {
        const angle1 = (i / archSlices) * Math.PI;       // 0 to PI (half circle)
        const angle2 = ((i + 1) / archSlices) * Math.PI;
        const midAngle = (angle1 + angle2) / 2;

        const x = -archRadius * Math.cos(midAngle); // X position along the arch
        const y = archRadius * Math.sin(midAngle);  // Y height of this segment

        this.scene.pushMatrix();
        this.scene.translate(x, 2.0 + y, 0);         // 2.0 = top of the walls
        this.scene.rotate(-midAngle + Math.PI / 2, 0, 0, 1); // align with arch curve
        this.scene.scale(0.35, 0.05, wagonLength);   // wide plank, thin, full length
        this.cube.display();
        this.scene.popMatrix();
    }

    // --- Left canvas side wall (taller than body) ---
    this.scene.pushMatrix();
    this.scene.translate(-1.52, 2.0 + archRadius / 2, 0);
    this.scene.scale(0.05, archRadius, wagonLength);
    this.cube.display();
    this.scene.popMatrix();

    // --- Right canvas side wall ---
    this.scene.pushMatrix();
    this.scene.translate(1.52, 2.0 + archRadius / 2, 0);
    this.scene.scale(0.05, archRadius, wagonLength);
    this.cube.display();
    this.scene.popMatrix();

    // --- Front end panel (semicircle approximated with stacked planks) ---
    for (let i = 0; i < archSlices; i++) {
        const angle1 = (i / archSlices) * Math.PI;
        const angle2 = ((i + 1) / archSlices) * Math.PI;
        const midAngle = (angle1 + angle2) / 2;

        const x = -archRadius * Math.cos(midAngle);
        const y = archRadius * Math.sin(midAngle);
        const segWidth = 2 * archRadius * Math.sin((angle2 - angle1) / 2) * 2;

        this.scene.pushMatrix();
        this.scene.translate(x, 2.0 + y, wagonLength / 2);
        this.scene.scale(segWidth * 0.52, 0.05, 0.05);
        this.cube.display();
        this.scene.popMatrix();
    }

    // --- Back end panel ---
    for (let i = 0; i < archSlices; i++) {
        const angle1 = (i / archSlices) * Math.PI;
        const angle2 = ((i + 1) / archSlices) * Math.PI;
        const midAngle = (angle1 + angle2) / 2;

        const x = -archRadius * Math.cos(midAngle);
        const y = archRadius * Math.sin(midAngle);
        const segWidth = 2 * archRadius * Math.sin((angle2 - angle1) / 2) * 2;

        this.scene.pushMatrix();
        this.scene.translate(x, 2.0 + y, -wagonLength / 2);
        this.scene.scale(segWidth * 0.52, 0.05, 0.05);
        this.cube.display();
        this.scene.popMatrix();
    }

    // --- Wooden hoops (visible support arches) ---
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
            this.scene.scale(0.35, 0.06, 0.08); // thin hoop plank
            this.cube.display();
            this.scene.popMatrix();
        }
    }
}

    display() {

        this.scene.gl.disable(this.scene.gl.CULL_FACE);
        // BODY OF THE WAGON
        this.drawBody();
        this.drawCover();

        // WHEELS OF THE WAGON
        // Front Left Wheel
        this.scene.pushMatrix();
        this.scene.translate(-1.7, -0.5, 2);
        this.scene.rotate(Math.PI / 2, 0, 1, 0); 
        this.drawWheel();
        this.scene.popMatrix();

        // Front Right Wheel
        this.scene.pushMatrix();
        this.scene.translate(1.7, -0.5, 2);
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        this.drawWheel();
        this.scene.popMatrix();

        // Back Left Wheel
        this.scene.pushMatrix();
        this.scene.translate(-1.7, -0.5, -2); 
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.drawWheel();
        this.scene.popMatrix();

        // Back Right Wheel
        this.scene.pushMatrix();
        this.scene.translate(1.7, -0.5, -2);
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        this.drawWheel();
        this.scene.popMatrix();

        this.scene.gl.enable(this.scene.gl.CULL_FACE);

    }
}
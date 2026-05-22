import { CGFobject } from "../lib/CGF.js";

export class MyHalfCylinderCap extends CGFobject {
    constructor(scene, slices) {
        super(scene);
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        // 1. Center vertex at the base of the cap (0, 0, 0)
        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 1); // Bottom-center of the texture

        const alphaAng = Math.PI / this.slices;

        // 2. Generate perimeter vertices along the semi-circle arch
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * alphaAng;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, 1);
            
            // Map texture coordinates cleanly across the face
            this.texCoords.push((x + 1) / 2, 1 - y);
        }

        // 3. Define triangles connecting the center to the perimeter
        for (let i = 1; i <= this.slices; i++) {
            this.indices.push(0, i, i + 1);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
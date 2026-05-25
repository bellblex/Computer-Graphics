import { CGFobject } from '../lib/CGF.js';
import { MyCylinder } from '../tp3/MyCylinder.js'; 

export class MyHalfCylinder extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
        let fullCylinder = new MyCylinder(this.scene, this.slices, this.stacks);
        
        let rawVertices = fullCylinder.vertices || [];
        let rawNormals = fullCylinder.normals || [];
        let rawTexCoords = fullCylinder.texCoords || fullCylinder.textureCoords || [];
        let rawIndices = fullCylinder.indices || [];

        this.vertices = Array.from(rawVertices);
        this.normals = Array.from(rawNormals);
        this.texCoords = Array.from(rawTexCoords);
        this.indices = [];

        for (let i = 0; i < rawIndices.length; i += 3) {
            let idx1 = rawIndices[i];
            let idx2 = rawIndices[i+1];
            let idx3 = rawIndices[i+2];

            if (idx1 * 3 + 1 < rawVertices.length) {
                let y1 = rawVertices[idx1 * 3 + 1];
                let y2 = rawVertices[idx2 * 3 + 1];
                let y3 = rawVertices[idx3 * 3 + 1];

                if (y1 >= -0.01 && y2 >= -0.01 && y3 >= -0.01) {
                    this.indices.push(idx1, idx2, idx3);
                }
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
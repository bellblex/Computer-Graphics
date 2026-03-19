
import { CGFobject } from '../lib/CGF.js';

/**
 * MyPrism
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyPrism extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);

        this.slices = slices;
        this.stacks = stacks;

        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];

        //calcular os ppontos em cada slice
        const alpha = 2 * Math.PI / this.slices;
        const stackHeight = 1 / this.stacks;

        let index = 0;

        for (let i = 0; i < this.slices; i++) {
            const ang1 = i * alpha;
            const ang2 = (i + 1) * alpha;

            const x1 = Math.cos(ang1);
            const y1 = Math.sin(ang1);
            const x2 = Math.cos(ang2);
            const y2 = Math.sin(ang2);

            const angMedio = (ang1 + ang2) / 2;
            const nx = Math.cos(angMedio);
            const ny = Math.sin(angMedio);
            const nz = 0;
            
            //dinamicamente
            for (let j = 0; j < this.stacks; j++) {
                const z1 = j * stackHeight;
                const z2 = (j + 1) * stackHeight;

                //adicionar os vertices
                this.vertices.push(
                    x1, y1, z1,
                    x2, y2, z1,
                    x1, y1, z2,
                    x2, y2, z2
                );

                //adicionar os indices
                this.indices.push(
                    index, index + 1, index + 2,
                    index + 1, index + 3, index + 2
                );
                
                //adicionar normais
                this.normals.push(
                    nx, ny, nz,
                    nx, ny, nz,
                    nx, ny, nz,
                    nx, ny, nz
                );

                index += 4;
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
    updateBuffers(complexity) {
    this.slices = Math.round(3 + complexity * 17);

    this.initBuffers();
    this.initGLBuffers();
}
}
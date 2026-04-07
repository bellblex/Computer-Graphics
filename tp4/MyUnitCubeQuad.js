import { CGFobject } from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';

/**
 * MyUnitCubeQuad
 * @constructor
 * @param scene - Reference to MyScene object
 * @param texTop - Texture for top face (+Y)
 * @param texFront - Texture for front face (+Z)
 * @param texRight - Texture for right face (+X)
 * @param texBack - Texture for back face (-Z)
 * @param texLeft - Texture for left face (-X)
 * @param texBottom - Texture for bottom face (-Y)
 */
export class MyUnitCubeQuad extends CGFobject {
    constructor(scene, texTop, texFront, texRight, texBack, texLeft, texBottom) {
        super(scene);
        this.quad = new MyQuad(scene);
        
        // Guardar as referências das texturas
        this.texTop = texTop;
        this.texFront = texFront;
        this.texRight = texRight;
        this.texBack = texBack;
        this.texLeft = texLeft;
        this.texBottom = texBottom;
    }

    display() {
        // Face Frente (+Z)
        this.scene.pushMatrix();
        this.scene.translate(0, 0, 0.5);
        if (this.texFront) this.texFront.bind();
        this.quad.display();
        this.scene.popMatrix();

        // Face Trás (-Z)
        this.scene.pushMatrix();
        this.scene.translate(0, 0, -0.5);
        this.scene.rotate(Math.PI, 0, 1, 0);
        if (this.texBack) this.texBack.bind();
        this.quad.display();
        this.scene.popMatrix();

        // Face Cima (+Y)
        this.scene.pushMatrix();
        this.scene.translate(0, 0.5, 0);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        if (this.texTop) this.texTop.bind();
        this.quad.display();
        this.scene.popMatrix();

        // Face Baixo (-Y)
        this.scene.pushMatrix();
        this.scene.translate(0, -0.5, 0);
        this.scene.rotate(Math.PI / 2, 1, 0, 0);
        if (this.texBottom) this.texBottom.bind();
        this.quad.display();
        this.scene.popMatrix();

        // Face Direita (+X)
        this.scene.pushMatrix();
        this.scene.translate(0.5, 0, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        if (this.texRight) this.texRight.bind();
        this.quad.display();
        this.scene.popMatrix();

        // Face Esquerda (-X)
        this.scene.pushMatrix();
        this.scene.translate(-0.5, 0, 0);
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        if (this.texLeft) this.texLeft.bind();
        this.quad.display();
        this.scene.popMatrix();
    }
}
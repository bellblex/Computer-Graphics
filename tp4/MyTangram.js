import { CGFobject, CGFappearance } from "../lib/CGF.js";
import { MyDiamond } from "./MyDiamond.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig } from "./MyTriangleBig.js";

/**
 * MyTangram
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTangram extends CGFobject {
  constructor(scene) {
    super(scene);

    // Inicializar as geometrias com as respetivas coordenadas de textura (S, T)
    this.diamond = new MyDiamond(scene); 
    
    // Triângulo Médio (Rosa) - Coordenadas corrigidas
    this.trianglePink = new MyTriangle(scene, [0, 0.5, 0.25, 0.75, 0, 1]);
    
    // Paralelogramo (Amarelo)
    this.parallelogram = new MyParallelogram(scene, [0.25, 0.75, 0.75, 0.75, 0.5, 1, 1, 1]);

    // Triângulos Grandes
    this.triangleBigBlue = new MyTriangleBig(scene, [0, 0, 1, 0, 0.5, 0.5]);
    this.triangleBigOrange = new MyTriangleBig(scene, [1, 0, 1, 1, 0.5, 0.5]);

    // Triângulos Pequenos
    this.trianglePurple = new MyTriangleSmall(scene, [0, 0, 0.25, 0.25, 0, 0.5]);
    this.triangleRed = new MyTriangleSmall(scene, [0.25, 0.75, 0.75, 0.75, 0.5, 0.5]);
    
    // Inicializar o Material
    this.initMaterials();
  }

  initMaterials() {
    this.material = new CGFappearance(this.scene);
    this.material.setAmbient(0.1, 0.1, 0.1, 1);
    this.material.setDiffuse(0.9, 0.9, 0.9, 1);
    this.material.setSpecular(0.1, 0.1, 0.1, 1);
    this.material.setShininess(10.0);
    
    // CARREGAR A TEXTURA AQUI
    // Certifica-te que o ficheiro está em images/tangram.png
    this.material.loadTexture('images/tangram.png');
  }

  display() {
    // Aplicar o material (que agora já tem a textura carregada)
    this.material.apply();

    // 1. Triângulo Médio (Pink)
    this.scene.pushMatrix();
    this.scene.translate(0, 2, 0);
    this.scene.rotate((5 * Math.PI) / 4, 0, 0, 1);
    this.trianglePink.display();
    this.scene.popMatrix();

    // 2. Diamond (Green)
    this.scene.pushMatrix();
    const ang = -Math.PI / 4;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const ty = -Math.sqrt(8) - Math.sqrt(2) / 2;
    const matrixDiamond = [
      cos,  sin, 0, 0,
      -sin, cos, 0, 0,
      0,    0,   1, 0,  
      0,    ty,  0, 1     
    ];
    this.scene.multMatrix(matrixDiamond);
    this.diamond.display();
    this.scene.popMatrix();

    // 3. Triângulo Pequeno (Purple)
    this.scene.pushMatrix();
    this.scene.translate(Math.SQRT2 / 2, (-3 * Math.SQRT2) / 2, 0);
    this.scene.rotate((3 * Math.PI) / 4, 0, 0, 1);
    this.trianglePurple.display();
    this.scene.popMatrix();

    // 4. Triângulo Pequeno (Red)
    this.scene.pushMatrix();
    this.scene.translate((3 * Math.SQRT2) / 2, (-3 * Math.SQRT2) / 2, 0);
    this.scene.rotate((3 * Math.PI) / 4, 0, 0, 1);
    this.triangleRed.display();
    this.scene.popMatrix();

    // 5. Paralelogramo (Yellow)
    this.scene.pushMatrix();
    this.scene.scale(1, -1, 1);
    this.scene.rotate(Math.PI / 4, 0, 0, 1);
    this.parallelogram.display();
    this.scene.popMatrix();

    // 6. Triângulo Grande (Orange)
    this.scene.pushMatrix();
    this.scene.translate(-Math.sqrt(2), -Math.sqrt(2), 0);
    this.scene.rotate((-3 * Math.PI) / 4, 0, 0, 1);
    this.triangleBigOrange.display();
    this.scene.popMatrix();

    // 7. Triângulo Grande (Blue)
    this.scene.pushMatrix();
    this.triangleBigBlue.display();
    this.scene.popMatrix();
  }
}
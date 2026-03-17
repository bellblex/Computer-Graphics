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

    this.diamond = new MyDiamond(scene);
    this.trianglePink = new MyTriangle(scene);
    this.parallelogram = new MyParallelogram(scene);
    this.triangleSmall = new MyTriangleSmall(scene);

    this.triangleBigOrange = new MyTriangleBig(scene);
    this.triangleBigBlue = new MyTriangleBig(scene);

    this.trianglePurple = new MyTriangleSmall(scene);
    this.triangleRed = new MyTriangleSmall(scene);

    // Pink Color 
    this.materialPink = new CGFappearance(scene); 
    this.materialPink.setAmbient(0.3, 0.2, 0.2, 1);
    this.materialPink.setDiffuse(1, 0.75, 0.79, 1);
    this.materialPink.setSpecular(1, 1, 1, 1);
    this.materialPink.setShininess(120);

    // Green Color 
    this.materialGreen = new CGFappearance(scene); 
    this.materialGreen.setAmbient(0.2, 0.3, 0.2, 1);
    this.materialGreen.setDiffuse(0, 1, 0, 1);
    this.materialGreen.setSpecular(1, 1, 1, 1);
    this.materialGreen.setShininess(120);

    // Purple Color 
    this.materialPurple = new CGFappearance(scene); 
    this.materialPurple.setAmbient(0.2, 0.1, 0.3, 1);
    this.materialPurple.setDiffuse(0.651, 0.075, 0.78, 1);
    this.materialPurple.setSpecular(1, 1, 1, 1);
    this.materialPurple.setShininess(120);

    // Red Color 
    this.materialRed = new CGFappearance(scene); 
    this.materialRed.setAmbient(0.3, 0.1, 0.1, 1);
    this.materialRed.setDiffuse(0.871, 0.161, 0.161, 1);
    this.materialRed.setSpecular(1, 1, 1, 1);
    this.materialRed.setShininess(120);

    // Yellow Color 
    this.materialYellow = new CGFappearance(scene); 
    this.materialYellow.setAmbient(0.3, 0.3, 0.1, 1);
    this.materialYellow.setDiffuse(1, 1, 0, 1);
    this.materialYellow.setSpecular(1, 1, 1, 1);
    this.materialYellow.setShininess(120);

    // Orange Color 
    this.materialOrange = new CGFappearance(scene); 
    this.materialOrange.setAmbient(0.3, 0.2, 0.1, 1);
    this.materialOrange.setDiffuse(1, 0.64, 0, 1);
    this.materialOrange.setSpecular(1, 1, 1, 1);
    this.materialOrange.setShininess(120);

    // Blue Color 
    this.materialBlue = new CGFappearance(scene); 
    this.materialBlue.setAmbient(0.1, 0.1, 0.3, 1);
    this.materialBlue.setDiffuse(0, 0, 1, 1);
    this.materialBlue.setSpecular(1, 1, 1, 1);
    this.materialBlue.setShininess(120);
  }

  enableNormalViz() {
    this.diamond.enableNormalViz();
    this.trianglePink.enableNormalViz();
    this.parallelogram.enableNormalViz();
    this.triangleSmall.enableNormalViz();
    this.triangleBigOrange.enableNormalViz();
    this.triangleBigBlue.enableNormalViz();
    this.trianglePurple.enableNormalViz();
    this.triangleRed.enableNormalViz();
  }
  
  disableNormalViz() {
    this.diamond.disableNormalViz();
    this.trianglePink.disableNormalViz();
    this.parallelogram.disableNormalViz();
    this.triangleSmall.disableNormalViz();
    this.triangleBigOrange.disableNormalViz();
    this.triangleBigBlue.disableNormalViz();
    this.trianglePurple.disableNormalViz();
    this.triangleRed.disableNormalViz();
  }

  display() {
    
    // medium pink triangle
    this.materialPink.apply(); 
    this.scene.pushMatrix();
    this.scene.translate(0, 2, 0);
    this.scene.rotate((5 * Math.PI) / 4, 0, 0, 1);
    this.trianglePink.display();
    this.scene.popMatrix();

    // green diamond
    this.scene.customMaterial.apply(); 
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

    //  small purple triangle
    this.materialPurple.apply(); 
    this.scene.pushMatrix();
    this.scene.translate(Math.SQRT2 / 2, (-3 * Math.SQRT2) / 2, 0);
    this.scene.rotate((3 * Math.PI) / 4, 0, 0, 1);
    this.trianglePurple.display();
    this.scene.popMatrix();

    // small red triangle
    this.materialRed.apply()
    this.scene.pushMatrix();
    this.scene.translate((3 * Math.SQRT2) / 2, (-3 * Math.SQRT2) / 2, 0);
    this.scene.rotate((3 * Math.PI) / 4, 0, 0, 1);
    this.triangleRed.display();
    this.scene.popMatrix();

    // yellow parallelogram
    this.materialYellow.apply()
    this.scene.pushMatrix();
    this.scene.scale(1, -1, 1);
    this.scene.rotate(Math.PI / 4, 0, 0, 1);
    this.parallelogram.display();
    this.scene.popMatrix();

    // big orange triangle
    this.materialOrange.apply()
    this.scene.pushMatrix();
    this.scene.translate(-Math.sqrt(2), -Math.sqrt(2), 0);
    this.scene.rotate((-3 * Math.PI) / 4, 0, 0, 1);
    this.triangleBigOrange.display();
    this.scene.popMatrix();

    // big blue triangle
    this.materialBlue.apply(); 
    this.triangleBigBlue.display();
  }
}
import { CGFscene, CGFcamera, CGFaxis } from "../lib/CGF.js"; // temos sempre este import 
import { MyDiamond } from "./MyDiamond.js"; // importamos os nossos objetos (cada objeto é uma classe)
import { MyTriangle } from "./MyTriangle.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig } from "./MyTriangleBig.js";
import { MyUnitCube } from "./MyUnitCube.js";
import { MyUnitCubeQuad } from "./MyUnitCubeQuad.js";


/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
  }
  init(application) {             // inicialização dos elementos (câmaras e luzes) sem elas não fazemos nada
    super.init(application);
    
    this.initCameras();
    this.initLights();

    //Background color
    this.gl.clearColor(1, 1, 1, 1); // o último elemento é a transparência

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);

    //Initialize scene objects
    this.axis = new CGFaxis(this);
    this.diamond = new MyDiamond(this);
    this.trianglePink = new MyTriangle(this);
    this.parallelogram = new MyParallelogram(this);
    this.triangleSmall = new MyTriangleSmall(this);

    this.triangleBigOrange = new MyTriangleBig(this);
    this.triangleBigBlue = new MyTriangleBig(this);

    this.trianglePurple = new MyTriangleSmall(this);
    this.triangleRed = new MyTriangleSmall(this);

    this.cube = new MyUnitCube(this);
    this.cubeQuad = new MyUnitCubeQuad(this);

    //Objects connected to MyInterface
    this.displayAxis = true;              // acrescentamos aqui os elementos 
    this.displayDiamond = true;
    this.displayTrianglePink = true;
    this.displayParallelogram = true;
    this.displayTriangleSmall = false;
    this.displayTriangleBigOrange = true;
    this.displayTriangleBigBlue = true;
    this.displayTriangleSmallPurple = true;
    this.displayTriangleSmallRed = true;
    this.displayCube = true;
    this.displayCubeQuad = true;
    this.scaleFactor = 1;
  }
  initLights() {
    this.lights[0].setPosition(15, 2, 5, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);  // definir a cor da luz que queremos
    this.lights[0].enable();  //se tirarmos então a luz não existe 
    this.lights[0].update();
  }
  initCameras() {
    this.camera = new CGFcamera(
      0.4,                          // abertura e campo de visão 
      0.1,                          // plano mais próximo
      500,                          // plano mais longe (se tiverem esse valor então não são vistos)
      vec3.fromValues(15, 15, 15),  // posição da câmara 
      vec3.fromValues(0, 0, 0)      // para onde está a olhar a câmara 
    );
  }
  setDefaultAppearance() {                // aparência dos materiais que vamos ter 
    this.setAmbient(0.2, 0.4, 0.8, 1.0);  // tipicamente tem mais azul 
    this.setDiffuse(0.2, 0.4, 0.8, 1.0);
    this.setSpecular(0.2, 0.4, 0.8, 1.0);
    this.setShininess(10.0);
  }
  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer everytime we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    // Initialize Model-View matrix as identity (no transformation
    this.updateProjectionMatrix();
    this.loadIdentity();
    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();

    // Draw axis
    if (this.displayAxis) this.axis.display();

    this.setDefaultAppearance();

    var sca = [
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      1.0,
    ];

    //this.multMatrix(sca);

    // ---- BEGIN Primitive drawing section

    // os objetos só aparecem se dermos display, se não existir então nada acontece e se não usarmos este if a checkbox nao funciona
    if (this.displayTrianglePink) {
      this.setDiffuse(1, 0.75, 0.79, 1);
      this.pushMatrix(); 
      this.translate(0, 2, 0);
      this.rotate(5 * Math.PI/4, 0, 0, 1);
      this.trianglePink.display();
      this.popMatrix();
    }
    if (this.displayDiamond){
      this.setDiffuse(0,1,0,1);
      this.pushMatrix(); 
      this.translate(0, -Math.sqrt(8) - Math.sqrt(2)/2, 0);
      this.rotate(-Math.PI/4, 0, 0, 1);
      this.diamond.display();
      this.popMatrix();
    }

    if (this.displayTriangleSmallPurple) {
      this.setDiffuse(0.651 , 0.075, 0.78, 1);
      this.pushMatrix(); 
      this.translate(Math.SQRT2/2, -3*Math.SQRT2/2, 0);
      this.rotate(3 * Math.PI / 4, 0, 0, 1);
      this.trianglePurple.display();
      this.popMatrix();
    }  

    if (this.displayTriangleSmallRed) {
      this.setDiffuse(0.871 , 0.161, 0.161, 1);
      this.pushMatrix(); 
      this.translate(3*Math.SQRT2/2, -3*Math.SQRT2/2, 0);
      this.rotate(3 * Math.PI / 4, 0, 0, 1);
      this.triangleRed.display();
      this.popMatrix();
    }  

    if (this.displayParallelogram){
      this.setDiffuse(1, 1, 0, 1);
      this.pushMatrix(); 
      this.scale(1, -1, 1);
      this.rotate(Math.PI/4,0,0,1);
      this.parallelogram.display();
      this.popMatrix();
    }

    if (this.displayTriangleSmall) this.triangleSmall.display();
    if (this.displayTriangleBigOrange) {
      this.setDiffuse(1, 0.64, 0,1);
      this.pushMatrix(); 
      this.translate(-Math.sqrt(2), -Math.sqrt(2), 0);
      this.rotate(-3*(Math.PI/4), 0, 0, 1);
      this.triangleBigOrange.display();
      this.popMatrix();
    }    

    if (this.displayTriangleBigBlue) {
      this.setDiffuse(0,0,1,1);
      this.triangleBigBlue.display();
    } // ---- END Primitive drawing section

    if (this.displayCube){
        this.pushMatrix();
        this.translate(0, 0, -2);
        this.cube.display();
        this.popMatrix();
    }

    if (this.displayCubeQuad) {
        this.pushMatrix();
        this.translate(0, 0, -2); 
        this.cubeQuad.display();
        this.popMatrix();
    }
    }    
    
    // ---- END Primitive drawing section
  }


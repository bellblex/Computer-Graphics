import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture } from "../lib/CGF.js";
import { MyQuad } from "./MyQuad.js";
import { MyTangram } from "./MyTangram.js";
import { MyUnitCubeQuad } from "./MyUnitCubeQuad.js";

/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
    constructor() {
        super();
    }

    init(application) {
        super.init(application);
        this.initCameras();
        this.initLights();

        // Background color
        this.gl.clearColor(0.0, 0.0, 0.0, 1.0);
        this.gl.clearDepth(100.0);
        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.enable(this.gl.CULL_FACE);
        this.gl.depthFunc(this.gl.LEQUAL);
        this.enableTextures(true);

        // Initialize scene objects
        this.axis = new CGFaxis(this);
        this.quad = new MyQuad(this);
        this.tangram = new MyTangram(this);

        // ------ Minecraft Textures
        this.textureMineSide = new CGFtexture(this, 'images/mineSide.png');
        this.textureMineTop = new CGFtexture(this, 'images/mineTop.png');
        this.textureMineBottom = new CGFtexture(this, 'images/mineBottom.png');

        // Inicializar o Cubo com as 6 texturas (Topo, Frente, Direita, Trás, Esquerda, Fundo)
        this.mineCube = new MyUnitCubeQuad(
            this,
            this.textureMineTop,    // Top (+Y)
            this.textureMineSide,   // Front (+Z)
            this.textureMineSide,   // Right (+X)
            this.textureMineSide,   // Back (-Z)
            this.textureMineSide,   // Left (-X)
            this.textureMineBottom  // Bottom (-Y)
        );

        // ------ Applied Material for Quad
        this.quadMaterial = new CGFappearance(this);
        this.quadMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.quadMaterial.setDiffuse(0.9, 0.9, 0.9, 1);
        this.quadMaterial.setSpecular(0.1, 0.1, 0.1, 1);
        this.quadMaterial.setShininess(10.0);
        this.quadMaterial.loadTexture('images/default.png');
        this.quadMaterial.setTextureWrap('REPEAT', 'REPEAT');

        // ------ Quad Textures para o Menu Dropdown
        this.texture1 = new CGFtexture(this, 'images/board.jpg');
        this.texture2 = new CGFtexture(this, 'images/floor.png');
        this.texture3 = new CGFtexture(this, 'images/window.jpg');
        this.textures = [this.texture1, this.texture2, this.texture3];

        // ------- Objects connected to MyInterface
        this.displayAxis = true;
        this.displayQuad = true;
        this.displayTangram = true;
        this.displayCube = true;
        
        this.scaleFactor = 1;
        this.selectedTexture = 0; 
        this.wrapS = 0;
        this.wrapT = 0;

        // Coordenadas iniciais do Quad
        this.texCoords = [0.0, 1.0, 1.0, 1.0, 0.0, 0.0, 1.0, 0.0];
        this.wrappingMethods = ['REPEAT', 'CLAMP_TO_EDGE', 'MIRRORED_REPEAT'];

        this.textureIds = { 'Board': 0, 'Floor': 1, 'Window': 2 };
        this.wrappingS = { 'Repeat': 0, 'Clamp to edge': 1, 'Mirrored repeat': 2 };
        this.wrappingT = { 'Repeat': 0, 'Clamp to edge': 1, 'Mirrored repeat': 2 };
    }

    initLights() {
        this.lights[0].setPosition(5, 2, 5, 1);
        this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.lights[0].enable();
        this.lights[0].update();

        // Adicionar uma segunda luz para iluminar melhor as faces do Tangram e Cubo
        this.lights[1].setPosition(-5, 5, -5, 1);
        this.lights[1].setDiffuse(0.5, 0.5, 0.5, 1.0);
        this.lights[1].enable();
        this.lights[1].update();
    }

    initCameras() {
        this.camera = new CGFcamera(0.4, 0.1, 500, vec3.fromValues(15, 15, 15), vec3.fromValues(0, 0, 0));
    }

    setDefaultAppearance() {
        this.setAmbient(0.2, 0.4, 0.8, 1.0);
        this.setDiffuse(0.2, 0.4, 0.8, 1.0);
        this.setSpecular(0.2, 0.4, 0.8, 1.0);
        this.setShininess(10.0);
    }

    // Chamado pelo MyInterface quando mudas a textura no dropdown
    updateAppliedTexture() {
        this.quadMaterial.setTexture(this.textures[this.selectedTexture]);
    }

    // Chamado pelo MyInterface quando mudas o Wrapping (Repeat, Clamp, etc)
    updateTextureWrapping() {
        this.quadMaterial.setTextureWrap(this.wrappingMethods[this.wrapS], this.wrappingMethods[this.wrapT]);
    }

    // Chamado pelo MyInterface quando moves os sliders de S e T
    updateTexCoords() {
        this.quad.updateTexCoords(this.texCoords);
    }

    display() {
        // ---- BEGIN Background, camera and axis setup
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();

        // Draw axis
        if (this.displayAxis)
            this.axis.display();

        this.setDefaultAppearance();
        this.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);

        // ---- DRAW Quad
        if (this.displayQuad) {
            this.pushMatrix();
            this.quadMaterial.apply();
            this.quad.display();
            this.popMatrix();
        }

        // ---- DRAW Tangram
        if (this.displayTangram) {
            this.pushMatrix();
            this.translate(3, 0.1, 0); // Ligeira subida para não haver z-fighting com o chão
            this.tangram.display();
            this.popMatrix();
        }

        // ---- DRAW Minecraft Cube
        if (this.displayCube) {
            this.pushMatrix();
            this.translate(-3, 0.5, 0); 
            
            // O enunciado pede filtragem NEAREST para texturas pequenas
            // Importante: isto afeta a textura que estiver atualmente "binded"
            this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.NEAREST);
            
            this.mineCube.display();
            
            // Repor para LINEAR para não afetar outros objetos que venham depois
            this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
            
            this.popMatrix();
        }
    }
}
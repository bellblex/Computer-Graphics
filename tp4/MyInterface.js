import {CGFinterface, dat} from '../lib/CGF.js';

/**
* MyInterface
* @constructor
*/
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    init(application) {
        // call CGFinterface init
        super.init(application);
        
        // init GUI
        this.gui = new dat.GUI();
        
        // Checkboxes para visibilidade dos objetos
        this.gui.add(this.scene, 'displayAxis').name('Display Axis');
        this.gui.add(this.scene, 'displayQuad').name('Display Quad');
        this.gui.add(this.scene, 'displayTangram').name('Display Tangram');
        this.gui.add(this.scene, 'displayCube').name('Display Cube');

        // Slider para o fator de escala global
        this.gui.add(this.scene, 'scaleFactor', 0.1, 10.0).name('Scale');

        // Pasta para controlos de Textura do MyQuad
        var fTextures = this.gui.addFolder('Quad Textures');
        fTextures.add(this.scene, 'selectedTexture', this.scene.textureIds).name('Selected Texture').onChange(this.scene.updateAppliedTexture.bind(this.scene));
        fTextures.add(this.scene, 'wrapS', this.scene.wrappingS).name('Wrap S').onChange(this.scene.updateTextureWrapping.bind(this.scene));
        fTextures.add(this.scene, 'wrapT', this.scene.wrappingT).name('Wrap T').onChange(this.scene.updateTextureWrapping.bind(this.scene));

        // Pasta para Coordenadas de Textura manuais do MyQuad
        var fCoords = this.gui.addFolder('Quad Tex Coords');
        
        var f0 = fCoords.addFolder('Top Left (V2)');
        f0.add(this.scene.texCoords, '4', -5.0, 5.0, 0.1).name('S').onChange(this.scene.updateTexCoords.bind(this.scene)).step(0.001);
        f0.add(this.scene.texCoords, '5', -5.0, 5.0, 0.1).name('T').onChange(this.scene.updateTexCoords.bind(this.scene)).step(0.001);
        
        var f1 = fCoords.addFolder('Top Right (V3)');
        f1.add(this.scene.texCoords, '6', -5.0, 5.0, 0.1).name('S').onChange(this.scene.updateTexCoords.bind(this.scene)).step(0.001);
        f1.add(this.scene.texCoords, '7', -5.0, 5.0, 0.1).name('T').onChange(this.scene.updateTexCoords.bind(this.scene)).step(0.001);
        
        var f2 = fCoords.addFolder('Bottom Left (V0)');
        f2.add(this.scene.texCoords, '0', -5.0, 5.0, 0.1).name('S').onChange(this.scene.updateTexCoords.bind(this.scene)).step(0.001);
        f2.add(this.scene.texCoords, '1', -5.0, 5.0, 0.1).name('T').onChange(this.scene.updateTexCoords.bind(this.scene)).step(0.001);
        
        var f3 = fCoords.addFolder('Bottom Right (V1)');
        f3.add(this.scene.texCoords, '2', -5.0, 5.0, 0.1).name('S').onChange(this.scene.updateTexCoords.bind(this.scene)).step(0.001);
        f3.add(this.scene.texCoords, '3', -5.0, 5.0, 0.1).name('T').onChange(this.scene.updateTexCoords.bind(this.scene)).step(0.001);

        return true;
    }
}
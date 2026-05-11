import { CGFinterface, dat } from '../lib/CGF.js';

export class MyInterface extends CGFinterface {

    constructor() {
        super();
    }

    init(application) {
        super.init(application);

        this.gui = new dat.GUI();

        this.gui.add(this.scene, 'displayAxis').name('Show axis');
        this.gui.add(this.scene, 'lightMode', ['Directional', 'Spotlight']).name('Sun Light Mode');
        this.gui.add(this.scene, 'panoramaSize', 100, 300)
            .name('Panorama Size')
            .onChange(() => {
                this.scene.updatePanoramaSize();
            });
        this.gui.add(this.scene, 'sunSize', 5, 15)
            .name('Sun Size')
            .onChange(() => {
                this.scene.updateSunSize();
            });

        return true;
    }
}
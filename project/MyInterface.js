import { CGFinterface, dat } from '../lib/CGF.js';

export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    init(application) {
        super.init(application);

        this.gui = new dat.GUI();
        this.gui.width = 340;

        this.addViewControls();
        this.addGameStateControls();
        this.addSunControls();
        this.addSceneControls();
        this.gui.close();

        return true;
    }

    addViewControls() {
        const folder = this.gui.addFolder('View');

        folder.add(this.scene, 'cameraView', ['Atmosphere','Chase', 'Driver','Ground','Orbit', 'Top'])
            .name('Preset')
            .onChange((view) => this.scene.setCameraView(view));

        folder.add(this.scene, 'resetCamera')
            .name('Reset preset');

    }

    addSunControls() {
        const folder = this.gui.addFolder('Sun');

        folder.add(this.scene, 'lightMode', ['Directional', 'Spotlight'])
            .name('Light mode')
            .onChange(() => this.scene.updateSunLight());

        folder.add(this.scene, 'sunAngle', -90, 90)
            .name('Path')
            .onChange(() => this.scene.updateSunPosition());

        folder.add(this.scene, 'sunSize', 5, 15)
            .name('Size')
            .onChange(() => this.scene.updateSunSize());

    }

    addGameStateControls() {
        const folder = this.gui.addFolder('Game state');

        folder.add(this.scene, 'healthPoints').name('Health points').listen();
        folder.add(this.scene, 'lastRockDamage').name('Rock damage').listen();
        folder.add(this.scene, 'lastHaleRestore').name('Hay restored').listen();
        folder.add(this.scene, 'deliveredHales').name('Delivered bales').listen();
        folder.add(this.scene, 'scoreTime').name('Score time').listen();
        folder.add(this.scene, 'dropZoneStatus').name('Drop zone').listen();

    }

    addSceneControls() {
        const folder = this.gui.addFolder('Scene');

        folder.add(this.scene, 'allSoundsEnabled')
            .name('All sounds')
            .onChange(() => this.scene.updateAllSounds());

        folder.add(this.scene, 'ambianceMusicEnabled')
            .name('Ambiance music')
            .onChange(() => this.scene.updateAmbianceMusic());

        folder.add(this.scene, 'displayTexturedClouds')
            .name('Textured clouds');

        folder.add(this.scene, 'cloudTextureOpacity', 0, 1)
            .name('Texture opacity');

        folder.add(this.scene, 'displayCloudFog')
            .name('Fog clouds');

        folder.add(this.scene, 'displayAxis')
            .name('Axis');
    }
}

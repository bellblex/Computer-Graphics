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

        return true;
    }

    addViewControls() {
        const folder = this.gui.addFolder('View');

        folder.add(this.scene, 'cameraView', ['Orbit', 'Atmosphere', 'Ground', 'Top', 'Driver', 'Chase'])
            .name('Preset')
            .onChange((view) => this.scene.setCameraView(view));

        folder.add(this.scene, 'resetCamera')
            .name('Reset preset');

        folder.open();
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

        folder.open();
    }

    addGameStateControls() {
        const folder = this.gui.addFolder('Game state');

        folder.add(this.scene, 'healthPoints').name('Health points').listen();
        folder.add(this.scene, 'lastRockDamage').name('Rock damage').listen();
        folder.add(this.scene, 'lastHaleRestore').name('Hay restored').listen();
        folder.add(this.scene, 'deliveredHales').name('Delivered bales').listen();
        folder.add(this.scene, 'scoreTime').name('Score time').listen();
        folder.add(this.scene, 'dropZoneStatus').name('Drop zone').listen();

        folder.open();
    }

    addSceneControls() {
        const folder = this.gui.addFolder('Scene');

        folder.add(this.scene, 'panoramaSize', 100, 300)
            .name('Panorama size')
            .onChange(() => this.scene.updatePanoramaSize());

        folder.add(this.scene, 'terrainHeightScale', 0, 25)
            .name('Terrain height')
            .onChange(() => this.scene.updateTerrainHeight());

        folder.add(this.scene, 'showTerrain')
            .name('Terrain');

        folder.add(this.scene, 'showRocks')
            .name('Rocks');

        folder.add(this.scene, 'rockCount', 0, 220, 1)
            .name('Rock density')
            .onChange(() => this.scene.regenerateRocks());

        folder.add(this.scene, 'rockSeed', 1, 999, 1)
            .name('Rock seed')
            .onChange(() => this.scene.regenerateRocks());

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

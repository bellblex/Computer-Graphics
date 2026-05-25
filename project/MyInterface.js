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
        this.addSunControls();
        this.addSceneControls();

        return true;
    }

    addViewControls() {
        const folder = this.gui.addFolder('View');

        folder.add(this.scene, 'cameraView', ['Orbit', 'Atmosphere', 'Ground', 'Top'])
            .name('Preset')
            .onChange((view) => this.scene.setCameraView(view));

        folder.add(this.scene, 'resetCamera')
            .name('Reset preset');

        folder.add(this.scene, 'groundYaw', -180, 180)
            .name('Ground yaw')
            .onChange(() => this.scene.setGroundLook());

        folder.add(this.scene, 'groundPitch', -85, 85)
            .name('Ground pitch')
            .onChange(() => this.scene.setGroundLook());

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

    addSceneControls() {
        const folder = this.gui.addFolder('Scene');

        folder.add(this.scene, 'panoramaSize', 100, 300)
            .name('Panorama size')
            .onChange(() => this.scene.updatePanoramaSize());

        folder.add(this.scene, 'terrainHeightScale', 0, 25)
            .name('Terrain height')
            .onChange(() => this.scene.updateTerrainHeight());

        folder.add(this.scene, 'undersideHeightScale', 0, 80)
            .name('Underside height')
            .onChange(() => this.scene.updateUndersideHeight());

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

        folder.add(this.scene, 'rockMinScale', 0.2, 2)
            .name('Rock min size')
            .onChange(() => this.scene.regenerateRocks());

        folder.add(this.scene, 'rockMaxScale', 0.5, 5)
            .name('Rock max size')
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

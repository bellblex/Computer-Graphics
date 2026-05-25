import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';
import { MySun } from './MySun.js';
import { MyHalfSphere } from './MyHalfSphere.js';
import { MyPlane } from './MyPlane.js';
import { MyWagon } from './MyWagon.js';
import { MyBarn } from './MyBarn.js';
import { MyHale } from './MyHale.js';
import { MyFence } from './MyFence.js';

const DEG_TO_RAD = Math.PI / 180;
const GROUND_TEXTURE_PATH = 'textures/terrain_color.png';
const GROUND_HEIGHT_MAP_PATH = 'textures/terrain_height.png';

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

export class MyScene extends CGFscene {
    constructor() {
        super();
        this.wagonHasHale = false;
    }

    init(application) {
        super.init(application);

        this.initSettings();
        this.initCamera();
        this.initLights();
        this.initGlState();
        this.initObjects();
        this.initMaterials();
        this.initShaders();

        this.setCameraView(this.cameraView);
        this.updateSunPosition();
        this.setUpdatePeriod(16);

        this.axis = new CGFaxis(this);
    }

    initSettings() {
        this.displayAxis = false;
        this.displayGround = true;

        this.panoramaSize = 100;
        this.terrainHeightScale = 5;
        this.sunSize = 10;
        this.sunAngle = 0;
        this.sunPosition = vec3.create();
        this.lightMode = 'Directional';

        this.cameraView = 'Orbit';
        this.groundYaw = 0;
        this.groundPitch = 18;
        this.resetCamera = this.resetCamera.bind(this);

        this.keys = {};
        this.lastTime = 0;
        document.addEventListener('keydown', (e) => this.keys[e.code] = true);
        document.addEventListener('keyup', (e) => this.keys[e.code] = false);
    }

    initCamera() {
        this.camera = new CGFcamera(
            Math.PI / 4,
            0.1,
            this.getCameraFarPlane(),
            vec3.fromValues(0, 0, 1),
            vec3.fromValues(0, 0, 0)
        );
    }

    initLights() {
        this.setGlobalAmbientLight(0.34, 0.34, 0.30, 1.0);
        this.updateSunLight();
    }

    initGlState() {
        this.enableTextures(true);

        this.gl.clearColor(0.02, 0.03, 0.06, 1.0);
        this.gl.clearDepth(1.0);

        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.enable(this.gl.CULL_FACE);
        this.gl.cullFace(this.gl.BACK);
        this.gl.frontFace(this.gl.CCW);

        this.gl.enable(this.gl.BLEND);
        this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);
    }

    initObjects() {
        this.sun = new MySun(this, this.sunSize, 48, 64);
        this.updateDomes();
        this.ground = new MyPlane(this, this.panoramaSize * 2, 160, GROUND_HEIGHT_MAP_PATH, this.terrainHeightScale);
        this.wagon = new MyWagon(this);
        this.barn = new MyBarn(this);
        this.fence = new MyFence(this);
        this.hale = [];
        const numHales = 15;
        for (let i = 0; i < numHales; i++) {
            const x = Math.random() * this.panoramaSize * 0.8 - this.panoramaSize * 0.4;
            const z = Math.random() * this.panoramaSize * 0.8 - this.panoramaSize * 0.4;
            this.hale.push({ obj: new MyHale(this), x, z, isPickedUp: false });
        }
    }

    initMaterials() {
        this.skyMaterial = new CGFappearance(this);
        this.skyMaterial.setAmbient(1, 1, 1, 1);
        this.skyMaterial.setDiffuse(1, 1, 1, 1);
        this.skyMaterial.setSpecular(0, 0, 0, 1);
        this.skyMaterial.setEmission(1, 1, 1, 1);
        this.skyMaterial.setShininess(1);
        this.skyMaterial.setTexture(new CGFtexture(this, 'textures/sky2.jpg'));
        this.skyMaterial.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');

        this.cloudMaterial = new CGFappearance(this);
        this.cloudMaterial.setAmbient(1, 1, 1, 1);
        this.cloudMaterial.setDiffuse(1, 1, 1, 1);
        this.cloudMaterial.setSpecular(0, 0, 0, 1);
        this.cloudMaterial.setEmission(0, 0, 0, 1);
        this.cloudMaterial.setShininess(1);
        this.cloudMaterial.setTexture(new CGFtexture(this, 'textures/clouds.png'));
        this.cloudMaterial.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');

        this.groundMaterial = new CGFappearance(this);
        this.groundMaterial.setAmbient(0.90, 0.95, 0.84, 1);
        this.groundMaterial.setDiffuse(0.95, 1.00, 0.88, 1);
        this.groundMaterial.setSpecular(0.08, 0.08, 0.06, 1);
        this.groundMaterial.setEmission(0.10, 0.13, 0.08, 1);
        this.groundMaterial.setShininess(8);
        this.groundMaterial.setTexture(new CGFtexture(this, GROUND_TEXTURE_PATH));
        this.groundMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    initShaders() {
        this.cloudShader = new CGFshader(
            this.gl,
            'shaders/cloud_vert.glsl',
            'shaders/cloud_frag.glsl'
        );
        this.cloudShader.setUniformsValues({ timeFactor: 0 });
    }

    getCameraFarPlane() {
        return Math.max(1000, this.panoramaSize * 8);
    }

    updateCameraClipping() {
        this.camera.near = 0.1;
        this.camera.far = this.getCameraFarPlane();
    }

    setCameraView(view = this.cameraView) {
        this.cameraView = view;
        this.updateCameraClipping();

        if (view === 'Ground') {
            this.setGroundLook();
            return;
        }

        const size = this.panoramaSize;
        const views = {
            Orbit: {
                position: vec3.fromValues(size * 1.45, size * 0.78, size * 1.45),
                target: vec3.fromValues(0, size * 0.22, 0)
            },
            Atmosphere: {
                position: vec3.fromValues(size * 0.45, size * 0.62, size * 1.45),
                target: vec3.fromValues(0, size * 0.35, 0)
            },
            Top: {
                position: vec3.fromValues(size * 0.02, size * 2.15, size * 0.02),
                target: vec3.fromValues(0, 0, 0)
            }
        };

        const selectedView = views[view] || views.Orbit;
        this.camera.setPosition(selectedView.position);
        this.camera.setTarget(selectedView.target);
    }

    resetCamera() {
        this.setCameraView(this.cameraView);
    }

    setGroundLook() {
        this.cameraView = 'Ground';
        this.updateCameraClipping();

        const size = this.panoramaSize;
        const eyeHeight = this.getGroundCameraHeight();
        const lookDistance = size * 0.6;
        const yaw = this.groundYaw * DEG_TO_RAD;
        const pitch = this.groundPitch * DEG_TO_RAD;

        const position = vec3.fromValues(0, eyeHeight, 0);
        const direction = vec3.fromValues(
            Math.sin(yaw) * Math.cos(pitch),
            Math.sin(pitch),
            -Math.cos(yaw) * Math.cos(pitch)
        );
        const target = vec3.fromValues(
            position[0] + direction[0] * lookDistance,
            position[1] + direction[1] * lookDistance,
            position[2] + direction[2] * lookDistance
        );

        this.camera.setPosition(position);
        this.camera.setTarget(target);
    }

    updateSunPosition() {
        const radius = Math.max(1, this.panoramaSize - this.sunSize - 2);
        const minSunY = this.getMaxTerrainHeight() + this.sunSize + 2;
        const minCos = clamp(minSunY / radius, 0, 1);
        const maxAngle = Math.acos(minCos) / DEG_TO_RAD;
        const angle = clamp(this.sunAngle, -maxAngle, maxAngle) * DEG_TO_RAD;

        this.sunPosition = vec3.fromValues(
            radius * Math.sin(angle),
            radius * Math.cos(angle),
            0
        );

        this.updateSunLight();
    }

    updateSunLight() {
        if (!this.lights || this.lights.length === 0) {
            return;
        }

        const sunLight = this.lights[0];
        const lightRayDirection = vec3.fromValues(
            -this.sunPosition[0],
            -this.sunPosition[1],
            -this.sunPosition[2]
        );

        if (this.lightMode === 'Directional') {
            sunLight.setPosition(
                lightRayDirection[0],
                lightRayDirection[1],
                lightRayDirection[2],
                0
            );
            sunLight.setAmbient(0.42, 0.38, 0.28, 1);
        }
        else {
            sunLight.setPosition(
                this.sunPosition[0],
                this.sunPosition[1],
                this.sunPosition[2],
                1
            );
            sunLight.setAmbient(0.22, 0.20, 0.15, 1);
        }

        sunLight.setDiffuse(1.15, 1.05, 0.78, 1);
        sunLight.setSpecular(0.62, 0.54, 0.38, 1);
        sunLight.setSpotDirection(
            lightRayDirection[0],
            lightRayDirection[1],
            lightRayDirection[2]
        );
        sunLight.setSpotCutOff(180);
        sunLight.setSpotExponent(0);
        sunLight.enable();
        sunLight.update();
    }

    updatePanoramaSize() {
        this.panoramaSize = Math.max(100, this.panoramaSize);

        this.updateDomes();
        this.updateGroundSize();

        this.setCameraView(this.cameraView);
        this.updateSunPosition();
    }

    updateTerrainHeight() {
        this.terrainHeightScale = Math.max(0, this.terrainHeightScale);

        if (this.ground) {
            this.ground.setHeightScale(this.terrainHeightScale);
        }

        this.updateDomes();

        if (this.cameraView === 'Ground') {
            this.setGroundLook();
        }

        this.updateSunPosition();
    }

    updateSunSize() {
        this.sunSize = Math.max(1, this.sunSize);
        this.sun = new MySun(this, this.sunSize, 48, 64);
        this.updateSunPosition();
    }

    getDomeGroundOverlap() {
        return Math.max(2, this.terrainHeightScale * 0.6);
    }

    getMaxTerrainHeight() {
        return this.terrainHeightScale * 0.5;
    }

    getGroundCameraHeight() {
        return Math.max(this.panoramaSize * 0.018, this.getMaxTerrainHeight() + 1.5);
    }

    updateDomes() {
        const overlap = this.getDomeGroundOverlap();

        this.sky = new MyHalfSphere(this, this.panoramaSize, 100, 100, overlap);
        this.cloudLayer = new MyHalfSphere(this, this.panoramaSize - 1, 100, 100, overlap);
    }

    updateGroundSize() {
        if (this.ground) {
            this.ground.setSize(this.panoramaSize * 2);
            return;
        }

        this.ground = new MyPlane(this, this.panoramaSize * 2, 160, GROUND_HEIGHT_MAP_PATH, this.terrainHeightScale);
    }

    update(t) {
        const deltaTime = t - this.lastTime;
        this.lastTime = t;

        if (deltaTime > 200) return;

        this.wagon.update(deltaTime, this.keys, this.hale);
    }

    display() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();
        this.updateSunLight();

        if (this.displayAxis) {
            this.axis.display();
        }

        this.displaySky();
        this.displayClouds();
        this.displayGroundPlane();
        this.displaySun();
        this.displayWagon();
        this.displayBarn();
        this.displayHales();
        this.displayFences();
    }

    displaySky() {
        this.pushMatrix();
        this.skyMaterial.apply();
        this.sky.display();
        this.popMatrix();
    }

    displayClouds() {
        this.pushMatrix();
        this.setActiveShader(this.cloudShader);
        this.cloudShader.setUniformsValues({
            timeFactor: performance.now() / 2000
        });
        this.cloudMaterial.apply();
        this.cloudLayer.display();
        this.setActiveShader(this.defaultShader);
        this.popMatrix();
    }

    displayGroundPlane() {
        if (!this.displayGround) {
            return;
        }

        this.pushMatrix();
        this.groundMaterial.apply();
        this.ground.display();
        this.popMatrix();
    }

    displaySun() {
        this.pushMatrix();
        this.translate(
            this.sunPosition[0],
            this.sunPosition[1],
            this.sunPosition[2]
        );
        this.sun.display();
        this.popMatrix();
    }

    displayWagon() {
        this.wagon.display();
    }

    displayBarn() {
        this.pushMatrix();
        this.translate(-25, 1.3, 15); 
        this.scale(1.8, 1.8, 1.8); 
        this.barn.display();
        this.barn.posX = -30.0;
        this.barn.posY = -1.0;
        this.barn.posZ = 0.0;
        this.barn.rotationY = Math.PI / 2;
        this.barn.scaleFactor = 1.5;
        this.popMatrix();
    }

    displayHales() {
        for (const haleData of this.hale) {
            if (haleData.isPickedUp) continue;
            this.pushMatrix();
            this.translate(haleData.x, -2, haleData.z);
            haleData.obj.display();
            this.popMatrix();
        }
    }

    displayFences() {
        // Base center matching your barn translations exactly
        let barnX = -78;
        let barnY = 1.3; 
        let barnZ = 40;

        // LEFT SIDE FENCE LINE 
        // Adjust the start/end offsets depending on how wide your barn is
        for (let zOffset = -6; zOffset <= 3; zOffset += 2) {
            this.pushMatrix();
            this.translate(barnX - 8, barnY - 1.3, barnZ + zOffset); 
            this.rotate(Math.PI / 2, 0, 1, 0); 
            this.fence.display();
            this.popMatrix();
        }

        // RIGHT SIDE FENCE LINE 
        for (let zOffset = -6; zOffset <= 3; zOffset += 2) {
            this.pushMatrix();
            this.translate(barnX + 8, barnY - 1.3, barnZ + zOffset);
            this.rotate(Math.PI / 2, 0, 1, 0);
            this.fence.display();
            this.popMatrix();
        }

        // FRONT FENCE 
        for (let xOffset = -10.5; xOffset <= 3; xOffset += 2) {
            this.pushMatrix();
            this.translate(barnX + xOffset + 4.5, barnY - 1.3, barnZ + 4);
            this.fence.display();
            this.popMatrix();
        }
    }
}

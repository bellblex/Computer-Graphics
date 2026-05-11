import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';
import { MySun } from './MySun.js';
import { MyHalfSphere } from './MyHalfSphere.js';
import { MyPlane } from './MyPlane.js';

const DEG_TO_RAD = Math.PI / 180;
const GROUND_TEXTURE_PATH = 'textures/terrain_color.png';
const GROUND_HEIGHT_MAP_PATH = 'textures/terrain_height.png';

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

export class MyScene extends CGFscene {
    constructor() {
        super();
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
        this.setGlobalAmbientLight(0.18, 0.17, 0.14, 1.0);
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
        this.sky = new MyHalfSphere(this, this.panoramaSize, 100, 100);
        this.cloudLayer = new MyHalfSphere(this, this.panoramaSize - 1, 100, 100);
        this.ground = new MyPlane(this, this.panoramaSize * 2, 160, GROUND_HEIGHT_MAP_PATH, this.terrainHeightScale);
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
        this.groundMaterial.setAmbient(0.56, 0.73, 0.42, 1);
        this.groundMaterial.setDiffuse(0.58, 0.76, 0.42, 1);
        this.groundMaterial.setSpecular(0.03, 0.04, 0.03, 1);
        this.groundMaterial.setEmission(0.04, 0.07, 0.035, 1);
        this.groundMaterial.setShininess(5);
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
        const eyeHeight = size * 0.018;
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
        const maxAngle = 90 - Math.asin(this.sunSize / radius) / DEG_TO_RAD;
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

        if (this.lightMode === 'Directional') {
            sunLight.setPosition(
                -this.sunPosition[0],
                -this.sunPosition[1],
                -this.sunPosition[2],
                0
            );
            sunLight.setAmbient(0.30, 0.27, 0.20, 1);
        }
        else {
            sunLight.setPosition(
                this.sunPosition[0],
                this.sunPosition[1],
                this.sunPosition[2],
                1
            );
            sunLight.setAmbient(0.12, 0.10, 0.07, 1);
        }

        sunLight.setDiffuse(1.0, 0.92, 0.68, 1);
        sunLight.setSpecular(0.55, 0.48, 0.34, 1);
        sunLight.setSpotDirection(
            -this.sunPosition[0],
            -this.sunPosition[1],
            -this.sunPosition[2]
        );
        sunLight.setSpotCutOff(180);
        sunLight.setSpotExponent(0);
        sunLight.enable();
        sunLight.update();
    }

    updatePanoramaSize() {
        this.panoramaSize = Math.max(100, this.panoramaSize);

        this.sky = new MyHalfSphere(this, this.panoramaSize, 100, 100);
        this.cloudLayer = new MyHalfSphere(this, this.panoramaSize - 1, 100, 100);
        this.ground = new MyPlane(this, this.panoramaSize * 2, 160, GROUND_HEIGHT_MAP_PATH, this.terrainHeightScale);

        this.setCameraView(this.cameraView);
        this.updateSunPosition();
    }

    updateTerrainHeight() {
        this.terrainHeightScale = Math.max(0, this.terrainHeightScale);

        if (this.ground) {
            this.ground.setHeightScale(this.terrainHeightScale);
        }
    }

    updateSunSize() {
        this.sunSize = Math.max(1, this.sunSize);
        this.sun = new MySun(this, this.sunSize, 48, 64);
        this.updateSunPosition();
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
}

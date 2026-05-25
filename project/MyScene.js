import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';
import { MySun } from './MySun.js';
import { MyHalfSphere } from './MyHalfSphere.js';
import { MyPlane } from './MyPlane.js';
import { MyRock } from './MyRock.js';
import { MyFlower } from './MyFlower.js';
import { MyGrassPatch } from './MyGrassPatch.js';
import { MyPath, PATH_CONTROL_POINTS } from './MyPath.js';
import { MyWagon } from './MyWagon.js';
import { MyBarn } from './MyBarn.js';
import { MyHale } from './MyHale.js';

const DEG_TO_RAD = Math.PI / 180;

const SKY_TEXTURE_PATH = 'textures/sky.jpg';
const CLOUD_TEXTURE_PATH = 'textures/clouds.png';
const TOP_TERRAIN_TEXTURE_PATH = 'textures/terrain_color.png';
const TOP_TERRAIN_HEIGHT_MAP_PATH = 'textures/terrain_height.png';
const UNDERSIDE_TEXTURE_PATH = 'textures/ground_bottom.svg';
const UNDERSIDE_HEIGHT_MAP_PATH = 'textures/Mountain%20Range%208k%20Height%20Map/Mountain%20Range%20Height%20Map%20PNG.png';
const ROCK_TEXTURE_SETS = [
    {
        diffuse: 'textures/rock_elem/mossy_rock_diff_4k.jpg',
        height: 'textures/rock_elem/mossy_rock_disp_4k.png'
    },
    {
        diffuse: 'textures/rock_elem2/rocks_ground_06_diff_4k.jpg',
        height: 'textures/rock_elem2/rocks_ground_06_disp_4k.png'
    }
];

const TERRAIN_DIVISIONS = 160;
const CAMERA_TERRAIN_CLEARANCE = 2.5;
const ROCK_VARIANT_COUNT = 10;
const PATH_HEIGHT_OFFSET = 0.08;
const PLANT_HEIGHT_OFFSET = 0.03;
const CONTROL_POINT_HEIGHT_OFFSET = 0.12;
const REFERENCE_PANORAMA_SIZE = 100;
const BASE_FLOWER_COUNT = 130;
const BASE_GRASS_PATCH_COUNT = 140;
const MAX_FLOWER_COUNT = 620;
const MAX_GRASS_PATCH_COUNT = 620;
const MAX_ROCK_COUNT = 420;
const HALE_COUNT = 15;
const WAGON_HEIGHT_OFFSET = 2.1;
const WAGON_SLOPE_HALF_LENGTH = 2.6;
const WAGON_SLOPE_HALF_WIDTH = 1.5;
const WAGON_MAX_TILT = 0.38;
const HALE_HEIGHT_OFFSET = 0.15;
const BARN_X = -25;
const BARN_Z = 15;

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function createRandom(seed) {
    let state = seed >>> 0;

    return function random() {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
    };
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
        this.initTextures();
        this.initMaterials();
        this.initShaders();
        this.initObjects();

        this.setCameraView(this.cameraView);
        this.updateSunPosition();
        this.setUpdatePeriod(16);

        this.axis = new CGFaxis(this);
    }

    // ── deterministic pseudo-random (0,1) ────────────────────────────────────
    randHash(i, salt) {
        const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
        return s - Math.floor(s);
    }

    // ── init ──────────────────────────────────────────────────────────────────

    initSettings() {
        this.displayAxis = false;
        this.showTerrain = true;

        this.panoramaSize = 100;
        this.terrainHeightScale = 25;
        this.undersideHeightScale = 0;
        this.sunSize = 10;
        this.sunAngle = 25;
        this.sunPosition = vec3.create();
        this.lightMode = 'Directional';
        this.displayTexturedClouds = true;
        this.displayCloudFog = true;
        this.cloudTextureOpacity = 0.1;
        this.cloudDensity = 1.59;
        this.cloudCoverage = 0.94;
        this.cloudHeightRatio = 0;
        this.cloudThicknessRatio = 1;
        this.cloudEdgeSoftness = 1.5;
        this.cloudSeparation = 1;
        this.cloudIntensityVariation = 1.5;
        this.showRocks = true;
        this.rockCount = 65;
        this.rockSeed = 37;
        this.rockMinScale = 0.35;
        this.rockMaxScale = 1.55;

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

        this.gl.clearColor(0.1, 0.1, 0.1, 1.0);
        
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
        this.terrain = this.createTerrain();
        this.updateTerrainBoundObjects();
        this.rockVariants = this.createRockVariants();
        this.generateRocks();
        this.wagon = new MyWagon(this);
        this.barn = new MyBarn(this);
        this.generateHales();
    }

    initTextures() {
        this.textures = {
            sky: new CGFtexture(this, SKY_TEXTURE_PATH),
            clouds: new CGFtexture(this, CLOUD_TEXTURE_PATH),
            terrainTop: new CGFtexture(this, TOP_TERRAIN_TEXTURE_PATH),
            terrainUnderside: new CGFtexture(this, UNDERSIDE_TEXTURE_PATH),
            rocks: ROCK_TEXTURE_SETS.map((textureSet) => new CGFtexture(this, textureSet.diffuse))
        };

        this.initPath();
        this.initFlowers();
        this.initGrass();

        this.controlPointMarker = new MyHalfSphere(this, 0.3, 8, 4, 0);
    }

    initFlowers() {
        const palette = [
            { petal: [1.00, 0.38, 0.60], center: [1.00, 0.85, 0.30] }, 
            { petal: [1.00, 0.50, 0.18], center: [1.00, 0.80, 0.00] }, 
        ];

        this.flowers = [];
        const N = this.getScaledElementCount(BASE_FLOWER_COUNT, MAX_FLOWER_COUNT);
        for (let i = 0; i < N; i++) {
            const t0 = this.randHash(i, 10);
            const t1 = this.randHash(i, 11);
            const t2 = this.randHash(i, 12);
            const t3 = this.randHash(i, 13);
            const t4 = this.randHash(i, 14);

            const angle  = t0 * 2 * Math.PI;
            const minRadius = 3;
            const maxRadius = this.panoramaSize * 0.82;
            const radius = minRadius + Math.sqrt(t1) * (maxRadius - minRadius);
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);

            if (this.isOnPath(x, z, 0.5)) continue;

            const col = palette[Math.floor(t4 * palette.length)];

            this.flowers.push({
                flower: new MyFlower(this, {
                    stemHeight: 0.8 + t2 * 1.2,
                    scale:      0.9 + t3 * 1.2, 
                    petalCount: 5 + Math.floor(t4 * 4),
                    petalColor:  col.petal,
                    centerColor: col.center,
                }),
                x, z,
                rotY: t0 * Math.PI * 2,
            });
        }
    }

    initPath() {
        this.path = new MyPath(this, PATH_CONTROL_POINTS, 4.0, 24);
    }

    getTerrainHeightAt(x, z) {
        return this.terrain
            ? this.terrain.getHeightAtWorld(x, z)
            : 0;
    }

    updateTerrainBoundObjects() {
        if (this.path) {
            this.path.setHeightProvider(
                (x, z) => this.getTerrainHeightAt(x, z),
                PATH_HEIGHT_OFFSET
            );
        }
    }

    getPanoramaAreaScale() {
        const radiusScale = this.panoramaSize / REFERENCE_PANORAMA_SIZE;
        return radiusScale * radiusScale;
    }

    getScaledElementCount(baseCount, maxCount) {
        return Math.min(maxCount, Math.max(0, Math.round(baseCount * this.getPanoramaAreaScale())));
    }

    isOnPath(x, z, buffer = 0) {
        const threshold = 2.0 + buffer;
        const thrSq = threshold * threshold;
        for (const pt of this.path.centerline) {
            const dx = x - pt.x;
            const dz = z - pt.z;
            if (dx * dx + dz * dz < thrSq) return true;
        }
        return false;
    }

    initGrass() {
        this.grassPatches = [];
        const N = this.getScaledElementCount(BASE_GRASS_PATCH_COUNT, MAX_GRASS_PATCH_COUNT);
        for (let i = 0; i < N; i++) {
            const t0 = this.randHash(i, 20);
            const t1 = this.randHash(i, 21);
            const t2 = this.randHash(i, 22);
            const t3 = this.randHash(i, 23);

            const angle  = t0 * 2 * Math.PI;
            const minRadius = 2;
            const maxRadius = this.panoramaSize * 0.86;
            const radius = minRadius + Math.sqrt(t1) * (maxRadius - minRadius);
            const spread = 4.5 + t3 * 4.5; 
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);

            if (this.isOnPath(x, z, spread * 0.5)) continue;

            const isDead = t2 < 0.22; 

            this.grassPatches.push({
                patch: new MyGrassPatch(this, {
                    bladeCount: 22 + Math.floor(t3 * 16), 
                    spread,
                    height:  0.70 + t3 * 0.85,            
                    isDead,
                    seed: i * 13,
                }),
                x, z,
                isDead,
            });
        }
    }

    generateHales() {
        this.hale = [];

        for (let i = 0; i < HALE_COUNT; i++) {
            const t0 = this.randHash(i, 40);
            const t1 = this.randHash(i, 41);
            const angle = t0 * 2 * Math.PI;
            const distance = Math.sqrt(t1) * this.panoramaSize * 0.48;
            const x = Math.cos(angle) * distance;
            const z = Math.sin(angle) * distance;

            this.hale.push({ obj: new MyHale(this), x, z, isPickedUp: false });
        }
    }

    updateWagonTerrainPose() {
        if (!this.wagon) {
            return;
        }

        const yaw = this.wagon.orientation;
        const forwardX = Math.sin(yaw);
        const forwardZ = Math.cos(yaw);
        const rightX = Math.cos(yaw);
        const rightZ = -Math.sin(yaw);
        const x = this.wagon.position.x;
        const z = this.wagon.position.z;

        const frontHeight = this.getTerrainHeightAt(
            x + forwardX * WAGON_SLOPE_HALF_LENGTH,
            z + forwardZ * WAGON_SLOPE_HALF_LENGTH
        );
        const backHeight = this.getTerrainHeightAt(
            x - forwardX * WAGON_SLOPE_HALF_LENGTH,
            z - forwardZ * WAGON_SLOPE_HALF_LENGTH
        );
        const rightHeight = this.getTerrainHeightAt(
            x + rightX * WAGON_SLOPE_HALF_WIDTH,
            z + rightZ * WAGON_SLOPE_HALF_WIDTH
        );
        const leftHeight = this.getTerrainHeightAt(
            x - rightX * WAGON_SLOPE_HALF_WIDTH,
            z - rightZ * WAGON_SLOPE_HALF_WIDTH
        );

        const pitch = Math.atan2(backHeight - frontHeight, WAGON_SLOPE_HALF_LENGTH * 2);
        const roll = Math.atan2(leftHeight - rightHeight, WAGON_SLOPE_HALF_WIDTH * 2);

        this.wagon.position.y = this.getTerrainHeightAt(x, z) + WAGON_HEIGHT_OFFSET;
        this.wagon.pitch = clamp(pitch, -WAGON_MAX_TILT, WAGON_MAX_TILT);
        this.wagon.roll = clamp(roll, -WAGON_MAX_TILT, WAGON_MAX_TILT);
    }

    initMaterials() {
        this.materials = {
            sky: this.createMaterial({
                ambient: [1, 1, 1, 1],
                diffuse: [1, 1, 1, 1],
                specular: [0, 0, 0, 1],
                emission: [1, 1, 1, 1],
                shininess: 1,
                texture: this.textures.sky,
                wrapS: 'REPEAT',
                wrapT: 'CLAMP_TO_EDGE'
            }),
            clouds: this.createMaterial({
                ambient: [1, 1, 1, 1],
                diffuse: [1, 1, 1, 1],
                specular: [0, 0, 0, 1],
                emission: [1, 1, 1, 1],
                shininess: 1,
                texture: this.textures.clouds,
                wrapS: 'REPEAT',
                wrapT: 'CLAMP_TO_EDGE'
            }),
            terrainTop: this.createMaterial({
                ambient: [0.90, 0.95, 0.84, 1],
                diffuse: [0.95, 1.00, 0.88, 1],
                specular: [0.08, 0.08, 0.06, 1],
                emission: [0.10, 0.13, 0.08, 1],
                shininess: 8,
                texture: this.textures.terrainTop,
                wrapS: 'REPEAT',
                wrapT: 'REPEAT'
            }),
            terrainUnderside: this.createMaterial({
                ambient: [0.42, 0.38, 0.32, 1],
                diffuse: [0.72, 0.66, 0.56, 1],
                specular: [0.07, 0.065, 0.055, 1],
                emission: [0.06, 0.045, 0.03, 1],
                shininess: 10,
                texture: this.textures.terrainUnderside,
                wrapS: 'CLAMP_TO_EDGE',
                wrapT: 'CLAMP_TO_EDGE'
            }),
            rocks: this.textures.rocks.map((texture, index) => this.createMaterial({
                ambient: index === 2 ? [0.50, 0.56, 0.42, 1] : [0.52, 0.50, 0.46, 1],
                diffuse: index === 1 ? [0.95, 0.91, 0.84, 1] : [0.82, 0.79, 0.70, 1],
                specular: [0.035, 0.035, 0.03, 1],
                emission: [0.045, 0.04, 0.032, 1],
                shininess: 5,
                texture,
                wrapS: 'REPEAT',
                wrapT: 'REPEAT'
            })),
            path: this.createMaterial({
                ambient: [1, 1, 1, 1],
                diffuse: [1, 1, 1, 1],
                specular: [0, 0, 0, 1],
                emission: [0, 0, 0, 1],
                shininess: 1,
                texture: new CGFtexture(this, 'textures/road.png'),
                wrapS: 'REPEAT',
                wrapT: 'REPEAT'
            }),
            controlPoint: this.createMaterial({
                ambient: [0, 0, 0, 1],
                diffuse: [0, 0, 0, 1],
                specular: [0, 0, 0, 1],
                emission: [0, 0, 0, 1],
                shininess: 1
            })
        };
    }

    createMaterial({
        ambient,
        diffuse,
        specular,
        emission,
        shininess,
        texture,
        wrapS = 'REPEAT',
        wrapT = 'REPEAT'
    }) {
        const material = new CGFappearance(this);

        material.setAmbient(...ambient);
        material.setDiffuse(...diffuse);
        material.setSpecular(...specular);
        material.setEmission(...emission);
        material.setShininess(shininess);

        if (texture) {
            material.setTexture(texture);
            material.setTextureWrap(wrapS, wrapT);
        }

        return material;
    }

    initShaders() {
        this.cloudShader = new CGFshader(
            this.gl,
            'shaders/cloud_vert.glsl',
            'shaders/cloud_frag.glsl'
        );
        this.updateCloudShaderUniforms(0);
        this.cloudShader.setUniformsValues({ timeFactor: 0 });

        this.grassShader = new CGFshader(
            this.gl,
            'shaders/grass_vert.glsl',
            'shaders/grass_frag.glsl'
        );
        this.grassShader.setUniformsValues({ uTime: 0, uIsDead: 0.0 });
    }

    // ── camera ────────────────────────────────────────────────────────────────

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
                target:   vec3.fromValues(0, size * 0.22, 0)
            },
            Atmosphere: {
                position: vec3.fromValues(size * 0.45, size * 0.62, size * 1.45),
                target:   vec3.fromValues(0, size * 0.35, 0)
            },
            Top: {
                position: vec3.fromValues(size * 0.02, size * 2.15, size * 0.02),
                target:   vec3.fromValues(0, 0, 0)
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

        const size        = this.panoramaSize;
        const eyeHeight   = this.getGroundCameraHeight();
        const lookDistance = size * 0.6;
        const yaw   = this.groundYaw   * DEG_TO_RAD;
        const pitch = this.groundPitch * DEG_TO_RAD;

        const position  = vec3.fromValues(0, eyeHeight, 0);
        const direction = vec3.fromValues(
            Math.sin(yaw)  * Math.cos(pitch),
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

    // ── sun / lighting ────────────────────────────────────────────────────────

    updateSunPosition() {
        const radius   = Math.max(1, this.panoramaSize - this.sunSize - 2);
        const minSunY  = this.getMaxTerrainHeight() + this.sunSize + 2;
        const minCos   = clamp(minSunY / radius, 0, 1);
        const maxAngle = Math.acos(minCos) / DEG_TO_RAD;
        const angle    = clamp(this.sunAngle, -maxAngle, maxAngle) * DEG_TO_RAD;

        this.sunPosition = vec3.fromValues(
            radius * Math.sin(angle),
            radius * Math.cos(angle),
            0
        );

        this.updateSunLight();
    }

    updateSunLight() {
        if (!this.lights || this.lights.length === 0) return;

        const sunLight = this.lights[0];
        const lightRayDirection = vec3.fromValues(
            -this.sunPosition[0],
            -this.sunPosition[1],
            -this.sunPosition[2]
        );

        if (this.lightMode === 'Directional') {
            sunLight.setPosition(
                lightRayDirection[0], lightRayDirection[1], lightRayDirection[2], 0
            );
            sunLight.setAmbient(0.42, 0.38, 0.28, 1);
        } else {
            sunLight.setPosition(
                this.sunPosition[0], this.sunPosition[1], this.sunPosition[2], 1
            );
            sunLight.setAmbient(0.22, 0.20, 0.15, 1);
        }

        sunLight.setDiffuse(1.15, 1.05, 0.78, 1);
        sunLight.setSpecular(0.62, 0.54, 0.38, 1);
        sunLight.setSpotDirection(
            lightRayDirection[0], lightRayDirection[1], lightRayDirection[2]
        );
        sunLight.setSpotCutOff(180);
        sunLight.setSpotExponent(0);
        sunLight.enable();
        sunLight.update();
    }

    // ── panorama / terrain update helpers ─────────────────────────────────────

    updatePanoramaSize() {
        this.panoramaSize = Math.max(100, this.panoramaSize);
        this.updateDomes();
        this.updateTerrainSize();
        this.generateRocks();
        this.initFlowers();
        this.initGrass();
        this.generateHales();

        this.setCameraView(this.cameraView);
        this.updateSunPosition();
    }

    updateTerrainHeight() {
        this.terrainHeightScale = Math.max(0, this.terrainHeightScale);

        if (this.terrain) {
            this.terrain.setHeightScale(this.terrainHeightScale);
            this.updateTerrainBoundObjects();
        }

        this.updateDomes();
        if (this.cameraView === 'Ground') this.setGroundLook();
        this.updateSunPosition();
    }

    updateUndersideHeight() {
        this.undersideHeightScale = Math.max(0, this.undersideHeightScale);

        if (this.terrain) {
            this.terrain.setUndersideHeightScale(this.undersideHeightScale);
        }
    }

    updateSunSize() {
        this.sunSize = Math.max(1, this.sunSize);
        this.sun = new MySun(this, this.sunSize, 48, 64);
        this.updateSunPosition();
    }

    getDomeGroundOverlap() {
        return this.terrainHeightScale * 0.6;
    }

    getMaxTerrainHeight() {
        return this.terrainHeightScale * 0.5;
    }

    getGroundCameraHeight() {
        return Math.max(this.panoramaSize * 0.018, this.getMaxTerrainHeight() + 1.5);
    }

    updateDomes() {
        const overlap = this.getDomeGroundOverlap();

        this.sky        = new MyHalfSphere(this, this.panoramaSize,     100, 100, overlap);
        this.cloudLayer = new MyHalfSphere(this, this.panoramaSize - 1, 100, 100, overlap);
    }

    updateTerrainSize() {
        if (this.terrain) {
            this.terrain.setSize(this.panoramaSize * 2);
            this.terrain.setCircularRadius(this.panoramaSize);
            this.updateTerrainBoundObjects();
            return;
        }

        this.terrain = this.createTerrain();
        this.updateTerrainBoundObjects();
    }

    createTerrain() {
        const terrain = new MyPlane(
            this,
            this.panoramaSize * 2,
            TERRAIN_DIVISIONS,
            TOP_TERRAIN_HEIGHT_MAP_PATH,
            this.terrainHeightScale,
            this.panoramaSize,
            UNDERSIDE_HEIGHT_MAP_PATH,
            this.undersideHeightScale
        );

        terrain.onHeightDataChanged = () => this.updateTerrainBoundObjects();

        return terrain;
    }

    createRockVariants() {
        const variants = [];

        for (let i = 0; i < ROCK_VARIANT_COUNT; i++) {
            const textureSetIndex = i % ROCK_TEXTURE_SETS.length;
            const textureSet = ROCK_TEXTURE_SETS[textureSetIndex];

            variants.push({
                mesh: new MyRock(this, 500 + i * 97, 18, 10, textureSet.height, 0.34),
                materialIndex: textureSetIndex
            });
        }

        return variants;
    }

    regenerateRocks() {
        this.rockCount = Math.max(0, Math.round(this.rockCount));
        this.rockSeed = Math.max(1, Math.round(this.rockSeed));
        this.rockMinScale = Math.max(0.1, this.rockMinScale);
        this.rockMaxScale = Math.max(this.rockMinScale, this.rockMaxScale);
        this.generateRocks();
    }

    generateRocks() {
        const random = createRandom(this.rockSeed);
        const radius = this.panoramaSize * 0.93;
        const centerGap = this.panoramaSize * 0.08;
        const rockCount = this.getScaledElementCount(this.rockCount, MAX_ROCK_COUNT);

        this.rocks = [];

        for (let i = 0; i < rockCount; i++) {
            const angle = random() * Math.PI * 2;
            const distance = centerGap + Math.sqrt(random()) * (radius - centerGap);
            const baseScale = this.rockMinScale + random() * (this.rockMaxScale - this.rockMinScale);

            this.rocks.push({
                x: Math.cos(angle) * distance,
                z: Math.sin(angle) * distance,
                rotation: random() * Math.PI * 2,
                tiltX: (random() - 0.5) * 0.08,
                tiltZ: (random() - 0.5) * 0.08,
                scaleX: baseScale * (0.65 + random() * 0.65),
                scaleY: baseScale * (0.42 + random() * 0.58),
                scaleZ: baseScale * (0.62 + random() * 0.70),
                variantIndex: Math.floor(random() * this.rockVariants.length)
            });
        }
    }

    // ── display ───────────────────────────────────────────────────────────────

    update(t) {
        const deltaTime = t - this.lastTime;
        this.lastTime = t;

        if (deltaTime > 200) return;

        this.wagon.update(deltaTime, this.keys, this.hale);
        this.updateWagonTerrainPose();
    }

    display() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

        this.updateProjectionMatrix();
        this.loadIdentity();
        this.keepCameraOutsideTerrain();
        this.applyViewMatrix();
        this.updateSunLight();

        if (this.displayAxis) this.axis.display();

        this.displaySky();
        this.displayTerrain();
        this.displayRocks();
        this.displaySun();
        this.displayClouds();
        this.displayPath();
        this.displayFlowers();
        this.displayGrass();
        this.displayWagon();
        this.displayBarn();
        this.displayHales();
    }

    displaySky() {
        this.pushMatrix();
        this.materials.sky.apply();
        this.sky.display();
        this.popMatrix();
    }

    keepCameraOutsideTerrain() {
        if (!this.showTerrain || !this.terrain || !this.camera || !this.camera.position) {
            return;
        }

        const position = this.camera.position;
        const distanceFromCenter = Math.sqrt(position[0] * position[0] + position[2] * position[2]);

        if (distanceFromCenter > this.panoramaSize) {
            return;
        }

        const terrainY = this.terrain.getHeightAtWorld(position[0], position[2]);
        const minimumY = terrainY + CAMERA_TERRAIN_CLEARANCE;

        if (position[1] >= minimumY) {
            return;
        }

        const yOffset = minimumY - position[1];
        const target = this.camera.target || vec3.fromValues(0, 0, 0);

        this.camera.setPosition(vec3.fromValues(
            position[0],
            minimumY,
            position[2]
        ));
        this.camera.setTarget(vec3.fromValues(
            target[0],
            target[1] + yOffset,
            target[2]
        ));
    }

    updateCloudShaderUniforms(timeFactor) {
        const cameraPosition = this.camera && this.camera.position
            ? this.camera.position
            : [0, 0, 0];

        this.cloudShader.setUniformsValues({
            timeFactor,
            uPanoramaSize: this.panoramaSize,
            uTextureCloudsEnabled: this.displayTexturedClouds ? 1 : 0,
            uTextureCloudOpacity: this.cloudTextureOpacity,
            uFogEnabled: this.displayCloudFog ? 1 : 0,
            uCloudDensity: this.cloudDensity,
            uCloudCoverage: this.cloudCoverage,
            uCloudHeight: this.panoramaSize * this.cloudHeightRatio,
            uCloudThickness: this.panoramaSize * this.cloudThicknessRatio,
            uCloudEdgeSoftness: this.cloudEdgeSoftness,
            uCloudSeparation: this.cloudSeparation,
            uCloudIntensityVariation: this.cloudIntensityVariation,
            uCameraPosition: [cameraPosition[0], cameraPosition[1], cameraPosition[2]],
            uSunPosition: [this.sunPosition[0], this.sunPosition[1], this.sunPosition[2]]
        });
    }

    displayClouds() {
        if (!this.displayTexturedClouds && !this.displayCloudFog) {
            return;
        }

        this.pushMatrix();
        this.setActiveShader(this.cloudShader);
        this.updateCloudShaderUniforms(performance.now() / 2000);
        this.materials.clouds.apply();
        this.cloudLayer.display();
        this.setActiveShader(this.defaultShader);
        this.popMatrix();
    }

    displayPath() {
        this.gl.disable(this.gl.CULL_FACE);
        this.materials.path.apply();
        this.pushMatrix();
        this.path.display();
        this.popMatrix();

        this.materials.controlPoint.apply();
        for (const pt of PATH_CONTROL_POINTS) {
            const y = this.getTerrainHeightAt(pt.x, pt.z) + CONTROL_POINT_HEIGHT_OFFSET;

            this.pushMatrix();
            this.translate(pt.x, y, pt.z);
            this.controlPointMarker.display();
            this.popMatrix();
        }

        this.gl.enable(this.gl.CULL_FACE);
    }

    displayTerrain() {
        if (!this.showTerrain) {
            return;
        }

        this.pushMatrix();
        const wasBlending = this.gl.isEnabled(this.gl.BLEND);
        this.gl.disable(this.gl.BLEND);
        this.materials.terrainTop.apply();
        this.terrain.displayTop();
        this.materials.terrainUnderside.apply();
        this.terrain.displayUnderside();
        if (wasBlending) {
            this.gl.enable(this.gl.BLEND);
        }
        this.popMatrix();
    }

    displayRocks() {
        if (!this.showRocks || !this.showTerrain || !this.terrain || !this.rocks) {
            return;
        }

        const wasBlending = this.gl.isEnabled(this.gl.BLEND);
        const wasCulling = this.gl.isEnabled(this.gl.CULL_FACE);
        this.gl.disable(this.gl.BLEND);
        this.gl.disable(this.gl.CULL_FACE);

        try {
            for (const rock of this.rocks) {
                const variant = this.rockVariants[rock.variantIndex];
                const material = this.materials.rocks[variant.materialIndex] || this.materials.rocks[0];
                const y = this.terrain.getHeightAtWorld(rock.x, rock.z);

                this.pushMatrix();
                this.translate(rock.x, y + Math.max(0.12, rock.scaleY * 0.30), rock.z);
                this.rotate(rock.rotation, 0, 1, 0);
                this.rotate(rock.tiltX, 1, 0, 0);
                this.rotate(rock.tiltZ, 0, 0, 1);
                this.scale(rock.scaleX, rock.scaleY, rock.scaleZ);
                material.apply();
                variant.mesh.display();
                this.popMatrix();
            }
        }
        finally {
            if (wasBlending) {
                this.gl.enable(this.gl.BLEND);
            }

            if (wasCulling) {
                this.gl.enable(this.gl.CULL_FACE);
            }
        }
    }

    displaySun() {
        this.pushMatrix();
        this.translate(this.sunPosition[0], this.sunPosition[1], this.sunPosition[2]);
        this.sun.display();
        this.popMatrix();
    }

    displayFlowers() {
        for (const item of this.flowers) {
            const y = this.getTerrainHeightAt(item.x, item.z) + PLANT_HEIGHT_OFFSET;

            this.pushMatrix();
            this.translate(item.x, y, item.z);
            this.rotate(item.rotY, 0, 1, 0);
            item.flower.display();
            this.popMatrix();
        }
    }

    displayGrass() {
        const now = performance.now() / 1000.0;
        this.setActiveShader(this.grassShader);
        this.grassShader.setUniformsValues({ uTime: now });
        this.gl.disable(this.gl.CULL_FACE);

        for (const item of this.grassPatches) {
            this.grassShader.setUniformsValues({ uIsDead: item.isDead ? 1.0 : 0.0 });
            const y = this.getTerrainHeightAt(item.x, item.z) + PLANT_HEIGHT_OFFSET;

            this.pushMatrix();
            this.translate(item.x, y, item.z);
            item.patch.display();
            this.popMatrix();
        }

        this.gl.enable(this.gl.CULL_FACE);
        this.setActiveShader(this.defaultShader);
    }
    
    displayWagon() {
        if (!this.wagon) {
            return;
        }

        this.updateWagonTerrainPose();

        this.wagon.display();
    }

    displayBarn() {
        const y = this.getTerrainHeightAt(BARN_X, BARN_Z) + 1.3;

        this.pushMatrix();
        this.translate(BARN_X, y, BARN_Z); 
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
            const y = this.getTerrainHeightAt(haleData.x, haleData.z) + HALE_HEIGHT_OFFSET;

            this.pushMatrix();
            this.translate(haleData.x, y, haleData.z);
            haleData.obj.display();
            this.popMatrix();
        }
    }
}

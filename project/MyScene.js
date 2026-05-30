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
import { MyFence } from './MyFence.js';
import { MyDropZone } from './MyDropZone.js';
import { MyUnitCubeQuad } from '../tp4/MyUnitCubeQuad.js';

const DEG_TO_RAD = Math.PI / 180;

const SKY_TEXTURE_PATH = 'textures/sky.jpg';
const CLOUD_TEXTURE_PATH = 'textures/clouds.png';
const TOP_TERRAIN_TEXTURE_PATH = 'textures/terrain_color.png';
const TOP_TERRAIN_HEIGHT_MAP_PATH = 'textures/terrain_height.png';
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

const BRANCH_CONTROL_POINTS = [
    { x: -56, z: 55 },
    { x: -30, z: 40 },
    { x: -20, z: -10 },
    { x: 22, z: 10 },
    { x: 48, z: -5 }
];

const BRANCH_AX_CONTROL_POINTS = [
    { x: 8, z: 82 },
    { x: -5, z: 68 },
    { x: -30, z: 40 },
    { x: -43, z: 26 }
];

const BRANCH_XY_CONTROL_POINTS = [
    { x: -56, z: 55 },
    { x: -30, z: 40 },
    { x: 22, z: 10 },
    { x: 48, z: -5 }
];

const BRANCH_Z_CONTROL_POINTS = [
    { x: -25, z: 20 },
    { x: -20, z: -10 },
    { x: -10, z: -70 },
    { x: -5, z: -100 }
];

const TERRAIN_DIVISIONS = 120;
const CAMERA_TERRAIN_CLEARANCE = 2.5;
const ROCK_VARIANT_COUNT = 10;
const PATH_HEIGHT_OFFSET = 0.18;
const PATH_STEPS_PER_SEGMENT = 36;
const PATH_WIDTH_SEGMENTS = 12;
const PLANT_HEIGHT_OFFSET = 0.16;
const CONTROL_POINT_HEIGHT_OFFSET = 0.12;
const REFERENCE_PANORAMA_SIZE = 100;
const BASE_FLOWER_COUNT = 180;
const BASE_GRASS_PATCH_COUNT = 260;
const BASE_GRASS_CLUSTER_COUNT = 38;
const MAX_FLOWER_COUNT = 700;
const MAX_GRASS_PATCH_COUNT = 1100;
const MAX_GRASS_CLUSTER_COUNT = 130;
const MAX_ROCK_COUNT = 180;
const HALE_COUNT = 30;
const WAGON_HEIGHT_OFFSET = 2.1;
const WAGON_SLOPE_HALF_LENGTH = 2.6;
const WAGON_SLOPE_HALF_WIDTH = 1.5;
const WAGON_MAX_TILT = 0.38;
const HALE_HEIGHT_OFFSET = 0.15;
const DROP_ZONE_RADIUS = 8;
const DROP_ZONE_HEIGHT_OFFSET = 1;
const BARN_X = -25;
const BARN_Z = 15;
const BARN_SCALE = 1.8;

// tune these two values until the grey concrete matches the barn base
const BARN_MODEL_WIDTH = 9.2;
const BARN_MODEL_DEPTH = 6.6;

const BARN_FOOTPRINT_WIDTH = BARN_MODEL_WIDTH * BARN_SCALE;
const BARN_FOOTPRINT_DEPTH = BARN_MODEL_DEPTH * BARN_SCALE;

const BARN_FOUNDATION_MARGIN = 0.0;
const BARN_FOUNDATION_CLEARANCE = 0.08;
const BARN_FOUNDATION_MIN_THICKNESS = 0.45;
const BARN_DOOR_WIDTH = 3.6 * BARN_SCALE;
const BARN_WAGON_COLLISION_RADIUS = 0.45;
const BARN_WALL_COLLISION_THICKNESS = 0.35;
const DROP_ZONE_X = BARN_X + BARN_FOOTPRINT_WIDTH * 0.1;
const DROP_ZONE_Z = BARN_Z + BARN_FOOTPRINT_DEPTH / 2 + DROP_ZONE_RADIUS * 1.5;
const WAGON_BARN_COLLISION_POINTS = [
    { x: -2.2, z: -3.2 },
    { x:  2.2, z: -3.2 },
    { x: -2.2, z:  0.5 },
    { x:  2.2, z:  0.5 },
    { x: -2.2, z:  3.4 },
    { x:  2.2, z:  3.4 },
    { x: -1.5, z:  6.4 },
    { x:  1.5, z:  6.4 },
    { x: -1.5, z:  8.5 },
    { x:  1.5, z:  8.5 }
];
const FEATURE_FLOWER_SPOTS = [
    { x: 8, z: -28 },
    { x: 13, z: -31 },
    { x: 18, z: -26 },
    { x: 24, z: -32 },
    { x: 30, z: -24 },
    { x: 34, z: -30 },
    { x: 40, z: -26 },
    { x: 45, z: -32 }
];
const FEATURE_GRASS_SPOTS = [
    { x: 6, z: -34 },
    { x: 14, z: -38 },
    { x: 22, z: -36 },
    { x: 30, z: -39 },
    { x: 38, z: -36 },
    { x: 46, z: -39 }
];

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
        this.setUpdatePeriod(33);

        this.axis = new CGFaxis(this);
    }

    randHash(i, salt) {
        const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
        return s - Math.floor(s);
    }

    initSettings() {
        this.displayAxis = false;
        this.showTerrain = true;
        this.showRocks = true;

        this.panoramaSize = 100;
        this.terrainHeightScale = 25;
        this.sunSize = 10;
        this.sunAngle = 25;
        this.sunPosition = vec3.create();
        this.lightMode = 'Directional';
        this.displayTexturedClouds = true;
        this.displayCloudFog = false;
        this.cloudTextureOpacity = 0.45;
        this.cloudDensity = 0.85;
        this.cloudCoverage = 0.94;
        this.cloudHeightRatio = 0;
        this.cloudThicknessRatio = 1;
        this.cloudEdgeSoftness = 1.5;
        this.cloudSeparation = 1;
        this.cloudIntensityVariation = 1.5;
        this.rockCount = 35;
        this.rockSeed = 37;
        this.rockMinScale = 0.35;
        this.rockMaxScale = 1.55;

        this.cameraView = 'Orbit';
        this.groundYaw = 0;
        this.groundPitch = 18;
        this.resetCamera = this.resetCamera.bind(this);

        this.keys = {};
        this.lastTime = 0;
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;

            if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyP', 'KeyL'].includes(e.code)) {
                if (document.activeElement && document.activeElement.blur) {
                    document.activeElement.blur();
                }
            }
        });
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

    initTextures() {
        this.textures = {
            sky: new CGFtexture(this, SKY_TEXTURE_PATH),
            clouds: new CGFtexture(this, CLOUD_TEXTURE_PATH),
            terrainTop: new CGFtexture(this, TOP_TERRAIN_TEXTURE_PATH),
            path: new CGFtexture(this, 'textures/road.png'),
            rock: new CGFtexture(this, 'textures/rock.png'),
            rocks: ROCK_TEXTURE_SETS.map((textureSet) => new CGFtexture(this, textureSet.diffuse))
        };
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
            terrainBase: this.createMaterial({
                ambient: [0.36, 0.31, 0.25, 1],
                diffuse: [0.56, 0.49, 0.38, 1],
                specular: [0.04, 0.035, 0.03, 1],
                emission: [0.035, 0.03, 0.025, 1],
                shininess: 6
            }),
            foundation: this.createMaterial({
                ambient: [0.46, 0.46, 0.44, 1],
                diffuse: [0.72, 0.71, 0.68, 1],
                specular: [0.10, 0.10, 0.09, 1],
                emission: [0.025, 0.025, 0.023, 1],
                shininess: 18
            }),
            path: this.createMaterial({
                ambient: [1, 1, 1, 1],
                diffuse: [1, 1, 1, 1],
                specular: [0, 0, 0, 1],
                emission: [0, 0, 0, 1],
                shininess: 1,
                texture: this.textures.path,
                wrapS: 'REPEAT',
                wrapT: 'REPEAT'
            }),
            controlPoint: this.createMaterial({
                ambient: [0, 0, 0, 1],
                diffuse: [0, 0, 0, 1],
                specular: [0, 0, 0, 1],
                emission: [0, 0, 0, 1],
                shininess: 1
            }),
            dropZone: this.createMaterial({
                ambient: [1, 0, 0, 1],
                diffuse: [1, 0, 0, 1],
                specular: [0.2, 0, 0, 1],
                emission: [0.6, 0, 0, 1],
                shininess: 10
            }),
            rocks: this.textures.rocks.map((texture, index) => this.createMaterial({
                ambient: index === 0 ? [0.50, 0.56, 0.42, 1] : [0.52, 0.50, 0.46, 1],
                diffuse: index === 1 ? [0.95, 0.91, 0.84, 1] : [0.82, 0.79, 0.70, 1],
                specular: [0.035, 0.035, 0.03, 1],
                emission: [0.045, 0.04, 0.032, 1],
                shininess: 5,
                texture,
                wrapS: 'REPEAT',
                wrapT: 'REPEAT'
            }))
        };

        this.pathMaterial = this.materials.path;
        this.controlPointMaterial = this.materials.controlPoint;
        this.dropZoneMaterial = this.materials.dropZone;
        this.rockMaterial = this.createMaterial({
            ambient: [0.55, 0.50, 0.45, 1],
            diffuse: [0.70, 0.65, 0.58, 1],
            specular: [0.15, 0.15, 0.15, 1],
            emission: [0.08, 0.07, 0.06, 1],
            shininess: 12,
            texture: this.textures.rock,
            wrapS: 'REPEAT',
            wrapT: 'REPEAT'
        });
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

        this.grassShader = new CGFshader(
            this.gl,
            'shaders/grass_vert.glsl',
            'shaders/grass_frag.glsl'
        );
        this.grassShader.setUniformsValues({ uTime: 0, uIsDead: 0.0 });
    }

    initObjects() {
        this.sun = new MySun(this, this.sunSize, 48, 64);
        this.updateDomes();
        this.terrain = this.createTerrain();

        this.initPath();
        this.updateTerrainBoundObjects();
        this.rockVariants = this.createRockVariants();
        this.generateRocks();
        this.initFlowers();
        this.initGrass();
        this.generateHales();

        this.wagon = new MyWagon(this);
        this.barn = new MyBarn(this);
        this.barnFoundation = new MyUnitCubeQuad(this);
        this.fence = new MyFence(this);
        this.dropZone = new MyDropZone(this, DROP_ZONE_RADIUS, 64, 0.72);
        this.updateTerrainBoundObjects();
        this.controlPointMarker = new MyHalfSphere(this, 0.3, 8, 4, 0);
    }

    initPath() {
        this.path = new MyPath(this, PATH_CONTROL_POINTS, 7.0, PATH_STEPS_PER_SEGMENT, true, PATH_HEIGHT_OFFSET, PATH_WIDTH_SEGMENTS);
        this.pathBranch = new MyPath(this, BRANCH_CONTROL_POINTS, 7.0, PATH_STEPS_PER_SEGMENT, false, PATH_HEIGHT_OFFSET, PATH_WIDTH_SEGMENTS);
        this.pathBranchAX = new MyPath(this, BRANCH_AX_CONTROL_POINTS, 7.0, PATH_STEPS_PER_SEGMENT, false, PATH_HEIGHT_OFFSET, PATH_WIDTH_SEGMENTS);
        this.pathBranchXY = new MyPath(this, BRANCH_XY_CONTROL_POINTS, 7.0, PATH_STEPS_PER_SEGMENT, false, PATH_HEIGHT_OFFSET, PATH_WIDTH_SEGMENTS);
        this.pathBranchZ = new MyPath(this, BRANCH_Z_CONTROL_POINTS, 7.0, PATH_STEPS_PER_SEGMENT, false, PATH_HEIGHT_OFFSET, PATH_WIDTH_SEGMENTS);
    }

    getTerrainHeightAt(x, z) {
        return this.terrain ? this.terrain.getHeightAtWorld(x, z) : 0;
    }

    getTerrainFootprintStats(centerX, centerZ, width, depth, samples = 5) {
        let minHeight = Infinity;
        let maxHeight = -Infinity;
        const count = Math.max(2, samples);

        for (let ix = 0; ix < count; ix++) {
            const x = centerX - width / 2 + (width * ix) / (count - 1);

            for (let iz = 0; iz < count; iz++) {
                const z = centerZ - depth / 2 + (depth * iz) / (count - 1);
                const height = this.getTerrainHeightAt(x, z);
                minHeight = Math.min(minHeight, height);
                maxHeight = Math.max(maxHeight, height);
            }
        }

        if (!Number.isFinite(minHeight) || !Number.isFinite(maxHeight)) {
            minHeight = 0;
            maxHeight = 0;
        }

        return { minHeight, maxHeight };
    }

    getBarnFoundationStats() {
        return this.getTerrainFootprintStats(
            BARN_X,
            BARN_Z,
            BARN_FOOTPRINT_WIDTH,
            BARN_FOOTPRINT_DEPTH,
            6
        );
    }

    getBarnFoundationTopY() {
        return this.getBarnFoundationStats().maxHeight + BARN_FOUNDATION_CLEARANCE;
    }

    isOnBarnFoundation(x, z) {
        const halfWidth = BARN_FOOTPRINT_WIDTH / 2 + BARN_FOUNDATION_MARGIN;
        const halfDepth = BARN_FOOTPRINT_DEPTH / 2 + BARN_FOUNDATION_MARGIN;

        return (
            x >= BARN_X - halfWidth &&
            x <= BARN_X + halfWidth &&
            z >= BARN_Z - halfDepth &&
            z <= BARN_Z + halfDepth
        );
    }

    getDriveSurfaceHeightAt(x, z) {
        if (this.isOnBarnFoundation(x, z)) {
            return this.getBarnFoundationTopY();
        }

        return this.getTerrainHeightAt(x, z);
    }

    updateTerrainBoundObjects() {
        for (const path of this.getPaths()) {
            if (path && typeof path.setHeightProvider === 'function') {
                path.setHeightProvider((x, z) => this.getTerrainHeightAt(x, z), PATH_HEIGHT_OFFSET);
            }
        }

        if (this.dropZone && typeof this.dropZone.setHeightProvider === 'function') {
            this.dropZone.setHeightProvider(
                (x, z) => this.getTerrainHeightAt(x, z),
                DROP_ZONE_X,
                DROP_ZONE_Z,
                DROP_ZONE_HEIGHT_OFFSET
            );
        }
    }

    getPaths() {
        return [
            this.path,
            this.pathBranch,
            this.pathBranchAX,
            this.pathBranchXY,
            this.pathBranchZ
        ].filter(Boolean);
    }

    getPanoramaAreaScale() {
        const radiusScale = this.panoramaSize / REFERENCE_PANORAMA_SIZE;
        return radiusScale * radiusScale;
    }

    getScaledElementCount(baseCount, maxCount) {
        return Math.min(maxCount, Math.max(0, Math.round(baseCount * this.getPanoramaAreaScale())));
    }

    initFlowers() {
        const palette = [
            { petal: [1.00, 0.38, 0.60], center: [1.00, 0.85, 0.30] },
            { petal: [1.00, 0.50, 0.18], center: [1.00, 0.80, 0.00] }
        ];

        this.flowers = [];
        const count = this.getScaledElementCount(BASE_FLOWER_COUNT, MAX_FLOWER_COUNT);

        for (let i = 0; i < count; i++) {
            const t0 = this.randHash(i, 10);
            const t1 = this.randHash(i, 11);
            const t2 = this.randHash(i, 12);
            const t3 = this.randHash(i, 13);
            const t4 = this.randHash(i, 14);
            const angle = t0 * 2 * Math.PI;
            const minRadius = 3;
            const maxRadius = this.panoramaSize * 0.82;
            const radius = minRadius + t1 * (maxRadius - minRadius);
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);

            if (this.isOnPath(x, z, 0.5)) continue;

            const col = palette[Math.floor(t4 * palette.length)];
            this.flowers.push({
                flower: new MyFlower(this, {
                    stemHeight: 0.4 + t2 * 0.6,
                    scale: 0.30 + t3 * 0.45,
                    petalCount: 5 + Math.floor(t4 * 4),
                    petalColor: col.petal,
                    centerColor: col.center
                }),
                x,
                z,
                rotY: t0 * Math.PI * 2
            });
        }

        for (let i = 0; i < FEATURE_FLOWER_SPOTS.length; i++) {
            const spot = FEATURE_FLOWER_SPOTS[i];
            const col = palette[i % palette.length];
            this.flowers.push({
                flower: new MyFlower(this, {
                    stemHeight: 0.75,
                    scale: 0.9,
                    petalCount: 7,
                    petalColor: col.petal,
                    centerColor: col.center
                }),
                x: spot.x,
                z: spot.z,
                rotY: i * 0.7
            });
        }
    }

    initGrass() {
        this.grassPatches = [];
        const scatteredCount = this.getScaledElementCount(BASE_GRASS_PATCH_COUNT, MAX_GRASS_PATCH_COUNT);
        const clusterCount = this.getScaledElementCount(BASE_GRASS_CLUSTER_COUNT, MAX_GRASS_CLUSTER_COUNT);

        const addGrassPatch = (x, z, seed, t2, t3, spreadScale = 1) => {
            const spread = (2.0 + t3 * 2.4) * spreadScale;

            if (this.isOnPath(x, z, spread * 0.45)) return;
            if (Math.hypot(x - DROP_ZONE_X, z - DROP_ZONE_Z) < DROP_ZONE_RADIUS + spread) return;
            if (this.isOnBarnFoundation(x, z)) return;

            const isDead = t2 < 0.22;
            this.grassPatches.push({
                patch: new MyGrassPatch(this, {
                    bladeCount: 24 + Math.floor(t3 * 20),
                    spread,
                    height: 0.35 + t3 * 0.45,
                    isDead,
                    seed
                }),
                x,
                z,
                isDead
            });
        };

        for (let i = 0; i < scatteredCount; i++) {
            const t0 = this.randHash(i, 20);
            const t1 = this.randHash(i, 21);
            const t2 = this.randHash(i, 22);
            const t3 = this.randHash(i, 23);
            const angle = t0 * 2 * Math.PI;
            const minRadius = 2;
            const maxRadius = this.panoramaSize * 0.86;
            const radius = minRadius + t1 * (maxRadius - minRadius);
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);

            addGrassPatch(x, z, i * 13, t2, t3);
        }

        for (let c = 0; c < clusterCount; c++) {
            const t0 = this.randHash(c, 120);
            const t1 = this.randHash(c, 121);
            const t2 = this.randHash(c, 122);
            const angle = t0 * 2 * Math.PI;
            const radius = 4 + t1 * this.panoramaSize * 0.80;
            const centerX = Math.cos(angle) * radius;
            const centerZ = Math.sin(angle) * radius;
            const patchesInCluster = 3 + Math.floor(this.randHash(c, 123) * 5);
            const clusterRadius = 2.0 + this.randHash(c, 124) * 5.5;

            for (let j = 0; j < patchesInCluster; j++) {
                const seed = c * 97 + j * 17;
                const localAngle = this.randHash(seed, 125) * Math.PI * 2;
                const localRadius = Math.sqrt(this.randHash(seed, 126)) * clusterRadius;
                const x = centerX + Math.cos(localAngle) * localRadius;
                const z = centerZ + Math.sin(localAngle) * localRadius;
                addGrassPatch(x, z, 2000 + seed, t2, this.randHash(seed, 127), 0.72);
            }
        }

        for (let i = 0; i < FEATURE_GRASS_SPOTS.length; i++) {
            const spot = FEATURE_GRASS_SPOTS[i];
            addGrassPatch(spot.x, spot.z, 1000 + i * 17, 0.5, 0.95, 0.9);
        }
    }

    generateHales() {
        this.hale = [];

        for (let i = 0, attempts = 0; i < HALE_COUNT && attempts < HALE_COUNT * 8; attempts++) {
            const t0 = this.randHash(attempts, 40);
            const t1 = this.randHash(attempts, 41);
            const angle = t0 * 2 * Math.PI;
            const distance = Math.sqrt(t1) * this.panoramaSize * 0.48;
            const x = Math.cos(angle) * distance;
            const z = Math.sin(angle) * distance;

            if (this.isOnPath(x, z, 1.5)) continue;
            if (this.isOnBarnFoundation(x, z)) continue;
            if (Math.hypot(x - DROP_ZONE_X, z - DROP_ZONE_Z) < DROP_ZONE_RADIUS + 2.0) continue;

            this.hale.push({ obj: new MyHale(this), x, z, isPickedUp: false });
            i++;
        }
    }

    isOnPath(x, z, buffer = 0) {
        const threshold = 3.5 + buffer;
        const thrSq = threshold * threshold;

        for (const path of this.getPaths()) {
            if (!path.centerline) continue;

            for (const pt of path.centerline) {
                const dx = x - pt.x;
                const dz = z - pt.z;
                if (dx * dx + dz * dz < thrSq) return true;
            }
        }

        return false;
    }

    isInDropZone() {
        if (!this.wagon) return false;

        const dx = this.wagon.position.x - DROP_ZONE_X;
        const dz = this.wagon.position.z - DROP_ZONE_Z;
        return Math.sqrt(dx * dx + dz * dz) <= DROP_ZONE_RADIUS;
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
            const x = Math.cos(angle) * distance;
            const z = Math.sin(angle) * distance;

            if (this.isOnPath(x, z, baseScale)) continue;

            this.rocks.push({
                x,
                z,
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

    checkRockCollisions() {
        if (!this.rocks || !this.wagon) return;

        for (const rock of this.rocks) {
            const collisionRadius = Math.max(rock.scaleX, rock.scaleZ) * 1.1;
            const dx = this.wagon.position.x - rock.x;
            const dz = this.wagon.position.z - rock.z;
            const dist = Math.sqrt(dx * dx + dz * dz);

            if (dist > 0 && dist < collisionRadius) {
                const nx = dx / dist;
                const nz = dz / dist;
                this.wagon.position.x = rock.x + nx * collisionRadius;
                this.wagon.position.z = rock.z + nz * collisionRadius;

                if (typeof this.wagon.onRockCollision === 'function') {
                    this.wagon.onRockCollision();
                }
            }
        }
    }

    getWagonBarnCollisionWorldPoints(pose = this.wagon) {
        const poseX = pose.x ?? pose.position?.x ?? 0;
        const poseZ = pose.z ?? pose.position?.z ?? 0;
        const sin = Math.sin(pose.orientation);
        const cos = Math.cos(pose.orientation);

        return WAGON_BARN_COLLISION_POINTS.map((point) => ({
            x: poseX + point.x * cos + point.z * sin,
            z: poseZ - point.x * sin + point.z * cos
        }));
    }

    crossesBarnWall(prevPoint, currentPoint, halfWidth, halfDepth, doorHalfWidth) {
        const prevX = prevPoint.x - BARN_X;
        const prevZ = prevPoint.z - BARN_Z;
        const currentX = currentPoint.x - BARN_X;
        const currentZ = currentPoint.z - BARN_Z;
        const dx = currentX - prevX;
        const dz = currentZ - prevZ;
        const walls = [
            { axis: 'z', value: halfDepth, door: true },
            { axis: 'z', value: -halfDepth, door: false },
            { axis: 'x', value: halfWidth, door: false },
            { axis: 'x', value: -halfWidth, door: false }
        ];

        for (const wall of walls) {
            const delta = wall.axis === 'x' ? dx : dz;
            if (Math.abs(delta) < 0.0001) continue;

            const start = wall.axis === 'x' ? prevX : prevZ;
            const end = wall.axis === 'x' ? currentX : currentZ;
            const crosses = (start - wall.value) * (end - wall.value) <= 0;
            if (!crosses) continue;

            const t = (wall.value - start) / delta;
            if (t < 0 || t > 1) continue;

            const crossX = prevX + dx * t;
            const crossZ = prevZ + dz * t;
            const withinWallSpan = wall.axis === 'x'
                ? Math.abs(crossZ) <= halfDepth
                : Math.abs(crossX) <= halfWidth;

            if (!withinWallSpan) continue;
            if (wall.door && Math.abs(crossX) <= doorHalfWidth) continue;

            return true;
        }

        return false;
    }

    checkBarnCollision(previousWagonPose = null) {
        if (!this.wagon) return;

        const halfWidth = BARN_FOOTPRINT_WIDTH / 2;
        const halfDepth = BARN_FOOTPRINT_DEPTH / 2;
        const radius = BARN_WAGON_COLLISION_RADIUS;
        const wallBand = BARN_WALL_COLLISION_THICKNESS + radius;
        const doorHalfWidth = Math.max(0, BARN_DOOR_WIDTH / 2 - radius);
        let correctionX = 0;
        let correctionZ = 0;

        if (previousWagonPose) {
            const previousPoints = this.getWagonBarnCollisionWorldPoints(previousWagonPose);
            const currentPoints = this.getWagonBarnCollisionWorldPoints({
                x: this.wagon.position.x,
                z: this.wagon.position.z,
                orientation: this.wagon.orientation
            });
            const crossedBlockedWall = currentPoints.some((point, index) => (
                this.crossesBarnWall(previousPoints[index], point, halfWidth, halfDepth, doorHalfWidth)
            ));

            if (crossedBlockedWall) {
                this.wagon.position.x = previousWagonPose.x;
                this.wagon.position.z = previousWagonPose.z;

                if (typeof this.wagon.onRockCollision === 'function') {
                    this.wagon.onRockCollision();
                }
                return;
            }
        }

        for (const point of this.getWagonBarnCollisionWorldPoints({
            x: this.wagon.position.x,
            z: this.wagon.position.z,
            orientation: this.wagon.orientation
        })) {
            const worldX = point.x;
            const worldZ = point.z;
            const localX = worldX - BARN_X;
            const localZ = worldZ - BARN_Z;

            if (
                Math.abs(localX) > halfWidth + radius ||
                Math.abs(localZ) > halfDepth + radius
            ) {
                continue;
            }

            const nearFrontWall = localZ > halfDepth - wallBand;
            const nearBackWall = localZ < -halfDepth + wallBand;
            const nearRightWall = localX > halfWidth - wallBand;
            const nearLeftWall = localX < -halfWidth + wallBand;
            const alignedWithDoor = Math.abs(localX) <= doorHalfWidth;

            if (nearFrontWall && !alignedWithDoor) {
                correctionZ = Math.min(correctionZ, halfDepth + radius - localZ);
            } else if (nearBackWall) {
                correctionZ = Math.max(correctionZ, -halfDepth - radius - localZ);
            } else if (nearRightWall) {
                correctionX = Math.min(correctionX, halfWidth + radius - localX);
            } else if (nearLeftWall) {
                correctionX = Math.max(correctionX, -halfWidth - radius - localX);
            }
        }

        if (correctionX === 0 && correctionZ === 0) return;

        this.wagon.position.x += correctionX;
        this.wagon.position.z += correctionZ;

        if (typeof this.wagon.onRockCollision === 'function') {
            this.wagon.onRockCollision();
        }
    }

    updateWagonTerrainPose() {
        if (!this.wagon) return;

        const yaw = this.wagon.orientation;
        const forwardX = Math.sin(yaw);
        const forwardZ = Math.cos(yaw);
        const rightX = Math.cos(yaw);
        const rightZ = -Math.sin(yaw);
        const x = this.wagon.position.x;
        const z = this.wagon.position.z;
        const frontHeight = this.getDriveSurfaceHeightAt(
            x + forwardX * WAGON_SLOPE_HALF_LENGTH,
            z + forwardZ * WAGON_SLOPE_HALF_LENGTH
        );
        const backHeight = this.getDriveSurfaceHeightAt(
            x - forwardX * WAGON_SLOPE_HALF_LENGTH,
            z - forwardZ * WAGON_SLOPE_HALF_LENGTH
        );
        const rightHeight = this.getDriveSurfaceHeightAt(
            x + rightX * WAGON_SLOPE_HALF_WIDTH,
            z + rightZ * WAGON_SLOPE_HALF_WIDTH
        );
        const leftHeight = this.getDriveSurfaceHeightAt(
            x - rightX * WAGON_SLOPE_HALF_WIDTH,
            z - rightZ * WAGON_SLOPE_HALF_WIDTH
        );
        const pitch = Math.atan2(backHeight - frontHeight, WAGON_SLOPE_HALF_LENGTH * 2);
        const roll = Math.atan2(leftHeight - rightHeight, WAGON_SLOPE_HALF_WIDTH * 2);

        this.wagon.position.y = this.getDriveSurfaceHeightAt(x, z) + WAGON_HEIGHT_OFFSET;
        this.wagon.pitch = clamp(pitch, -WAGON_MAX_TILT, WAGON_MAX_TILT);
        this.wagon.roll = clamp(roll, -WAGON_MAX_TILT, WAGON_MAX_TILT);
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

        if (view === 'Driver') {
            this.updateDriverCamera();
            return;
        }

        if (view === 'Chase') {
            this.updateChaseCamera();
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

    updateDriverCamera() {
        if (this.cameraView !== 'Driver' || !this.wagon) return;

        const angle = this.wagon.orientation;
        const seatOffsetZ = 3.5;
        const seatOffsetY = 2.5;
        const driverX = this.wagon.position.x + Math.sin(angle) * seatOffsetZ;
        const driverY = this.wagon.position.y + seatOffsetY;
        const driverZ = this.wagon.position.z + Math.cos(angle) * seatOffsetZ;
        const lookDistance = 10.0;
        const targetX = driverX + Math.sin(angle) * lookDistance;
        const targetY = driverY - 0.5;
        const targetZ = driverZ + Math.cos(angle) * lookDistance;

        this.camera.setPosition(vec3.fromValues(driverX, driverY, driverZ));
        this.camera.setTarget(vec3.fromValues(targetX, targetY, targetZ));
    }

    updateChaseCamera() {
        if (this.cameraView !== 'Chase' || !this.wagon) return;

        const angle = this.wagon.orientation;
        const distanceBehind = 12.0;
        const heightAbove = 4.5;
        const cameraX = this.wagon.position.x - Math.sin(angle) * distanceBehind;
        const cameraY = this.wagon.position.y + heightAbove;
        const cameraZ = this.wagon.position.z - Math.cos(angle) * distanceBehind;
        const lookAhead = 2.0;
        const targetX = this.wagon.position.x + Math.sin(angle) * lookAhead;
        const targetY = this.wagon.position.y + 1.5;
        const targetZ = this.wagon.position.z + Math.cos(angle) * lookAhead;

        this.camera.setPosition(vec3.fromValues(cameraX, cameraY, cameraZ));
        this.camera.setTarget(vec3.fromValues(targetX, targetY, targetZ));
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
        if (!this.lights || this.lights.length === 0) return;

        const sunLight = this.lights[0];
        const lightRayDirection = vec3.fromValues(
            -this.sunPosition[0],
            -this.sunPosition[1],
            -this.sunPosition[2]
        );

        if (this.lightMode === 'Directional') {
            sunLight.setPosition(lightRayDirection[0], lightRayDirection[1], lightRayDirection[2], 0);
            sunLight.setAmbient(0.42, 0.38, 0.28, 1);
        } else {
            sunLight.setPosition(this.sunPosition[0], this.sunPosition[1], this.sunPosition[2], 1);
            sunLight.setAmbient(0.22, 0.20, 0.15, 1);
        }

        sunLight.setDiffuse(1.15, 1.05, 0.78, 1);
        sunLight.setSpecular(0.62, 0.54, 0.38, 1);
        sunLight.setSpotDirection(lightRayDirection[0], lightRayDirection[1], lightRayDirection[2]);
        sunLight.setSpotCutOff(180);
        sunLight.setSpotExponent(0);
        sunLight.enable();
        sunLight.update();
    }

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
        this.sky = new MyHalfSphere(this, this.panoramaSize, 100, 100, overlap);
        this.cloudLayer = new MyHalfSphere(this, this.panoramaSize - 1, 64, 40, overlap);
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
            this.panoramaSize
        );

        terrain.onHeightDataChanged = () => this.updateTerrainBoundObjects();
        return terrain;
    }

    update(t) {
        const deltaTime = t - this.lastTime;
        this.lastTime = t;

        if (deltaTime > 200 || !this.wagon) return;

        const onPath = this.isOnPath(this.wagon.position.x, this.wagon.position.z);
        const speedMult = onPath ? 1.6 : 1.0;
        const previousWagonPose = {
            x: this.wagon.position.x,
            z: this.wagon.position.z,
            orientation: this.wagon.orientation
        };
        this.wagon.update(deltaTime, this.keys, this.hale, speedMult, this.isInDropZone());
        this.checkRockCollisions();
        this.checkBarnCollision(previousWagonPose);
        this.updateWagonTerrainPose();
        this.updateDriverCamera();
        this.updateChaseCamera();

        for (const haleItem of this.hale) {
            haleItem.obj.update(t);
        }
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
        this.displayPath();
        this.displayFlowers();
        this.displayGrass();
        this.displayRocks();
        this.displaySun();
        this.displayWagon();
        this.displayBarn();
        this.displayHales();
        this.displayFences();
        this.displayDropZone();
        this.displayClouds();
    }

    displaySky() {
        this.pushMatrix();
        const wasCulling = this.gl.isEnabled(this.gl.CULL_FACE);
        this.gl.depthMask(false);
        this.gl.disable(this.gl.CULL_FACE);
        this.materials.sky.apply();
        this.sky.display();
        if (wasCulling) {
            this.gl.enable(this.gl.CULL_FACE);
        }
        this.gl.depthMask(true);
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

        this.camera.setPosition(vec3.fromValues(position[0], minimumY, position[2]));
        this.camera.setTarget(vec3.fromValues(target[0], target[1] + yOffset, target[2]));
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
        this.updateCloudShaderUniforms(performance.now() / 1000);
        this.materials.clouds.apply();

        const wasCulling = this.gl.isEnabled(this.gl.CULL_FACE);
        this.gl.depthMask(false);
        this.gl.disable(this.gl.CULL_FACE);
        this.cloudLayer.display();
        if (wasCulling) {
            this.gl.enable(this.gl.CULL_FACE);
        }
        this.gl.depthMask(true);

        this.setActiveShader(this.defaultShader);
        this.popMatrix();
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
        this.materials.terrainBase.apply();
        this.terrain.displayUnderside();

        if (wasBlending) {
            this.gl.enable(this.gl.BLEND);
        }
        this.popMatrix();
    }

    displayPath() {
        this.gl.disable(this.gl.CULL_FACE);
        this.materials.path.apply();

        this.gl.enable(this.gl.POLYGON_OFFSET_FILL);
        this.gl.polygonOffset(-2, -4);

        for (const branch of [this.pathBranch, this.pathBranchAX, this.pathBranchXY, this.pathBranchZ]) {
            if (!branch) continue;
            this.pushMatrix();
            branch.display();
            this.popMatrix();
        }

        this.pushMatrix();
        this.path.display();
        this.popMatrix();

        this.gl.disable(this.gl.POLYGON_OFFSET_FILL);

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
        } finally {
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

    displayWagon() {
        if (!this.wagon) return;

        this.updateWagonTerrainPose();
        this.wagon.display();
    }

    displayBarn() {
        const footprint = this.getBarnFoundationStats();
        const foundationTopY = footprint.maxHeight + BARN_FOUNDATION_CLEARANCE;
        const foundationBottomY = Math.min(
            footprint.minHeight - 0.12,
            foundationTopY - BARN_FOUNDATION_MIN_THICKNESS
        );
        const foundationHeight = foundationTopY - foundationBottomY;
        const y = foundationTopY;

        this.barn.posX = 0;
        this.barn.posY = 0;
        this.barn.posZ = 0;
        this.barn.rotationY = 0;
        this.barn.scaleFactor = 1;

        if (this.barnFoundation) {
            this.pushMatrix();
            this.materials.foundation.apply();
            this.translate(BARN_X, foundationBottomY + foundationHeight / 2, BARN_Z);
            this.scale(
                BARN_FOOTPRINT_WIDTH,
                foundationHeight,
                BARN_FOOTPRINT_DEPTH
            );
            this.barnFoundation.display();
            this.popMatrix();
        }

        this.pushMatrix();
        this.translate(BARN_X, y, BARN_Z);
        this.scale(BARN_SCALE, BARN_SCALE, BARN_SCALE);
        this.barn.display();
        this.popMatrix();
    }

    displayHales() {
        for (const haleData of this.hale) {
            if (haleData.isPickedUp) continue;
            const y = this.getTerrainHeightAt(haleData.x, haleData.z) + HALE_HEIGHT_OFFSET;

            this.pushMatrix();
            this.translate(haleData.x, y, haleData.z);
            haleData.obj.display(haleData.isPickedUp);
            this.popMatrix();
        }
    }
displayFences() {
    if (!this.fence) return;

    const foundationTopY = this.getBarnFoundationTopY();

    // Barn/concrete edges
    const barnLeftX = BARN_X - BARN_FOOTPRINT_WIDTH / 2;
    const barnBackZ = BARN_Z - BARN_FOOTPRINT_DEPTH / 2;
    const barnFrontZ = BARN_Z + BARN_FOOTPRINT_DEPTH / 2;

    // Fence pen dimensions
    const fenceWidth = 14;
    const spacing = 2;

    // The fence is attached to the left side of the barn/concrete
    const rightX = barnLeftX;
    const leftX = barnLeftX - fenceWidth;

    const backZ = barnBackZ;
    const frontZ = barnFrontZ;

    // Outer left side
    for (let z = backZ; z <= frontZ; z += spacing) {
        this.pushMatrix();
        this.translate(leftX, this.getTerrainHeightAt(leftX, z), z);
        this.rotate(Math.PI / 2, 0, 1, 0);
        this.fence.display();
        this.popMatrix();
    }

    // Front side, attached to barn/concrete front corner
    for (let x = leftX; x <= rightX; x += spacing) {
        this.pushMatrix();

        const y = x === rightX
            ? foundationTopY
            : this.getTerrainHeightAt(x, frontZ);

        this.translate(x, y, frontZ);
        this.fence.display();
        this.popMatrix();
    }

    // Back side, attached to barn/concrete back corner
    for (let x = leftX; x <= rightX; x += spacing) {
        this.pushMatrix();

        const y = x === rightX
            ? foundationTopY
            : this.getTerrainHeightAt(x, backZ);

        this.translate(x, y, backZ);
        this.fence.display();
        this.popMatrix();
    }
}

    displayFlowers() {
        this.setActiveShader(this.defaultShader);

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

    displayDropZone() {
        if (!this.dropZone) return;

        const wasCulling = this.gl.isEnabled(this.gl.CULL_FACE);

        this.pushMatrix();
        this.gl.disable(this.gl.CULL_FACE);
        this.gl.enable(this.gl.POLYGON_OFFSET_FILL);
        this.gl.polygonOffset(-2, -4);
        this.materials.dropZone.apply();
        this.translate(DROP_ZONE_X, 0, DROP_ZONE_Z);
        this.dropZone.display();
        this.gl.disable(this.gl.POLYGON_OFFSET_FILL);
        if (wasCulling) {
            this.gl.enable(this.gl.CULL_FACE);
        }
        this.popMatrix();
    }
}

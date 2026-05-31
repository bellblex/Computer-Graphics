import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';
import { MySun } from './MySun.js';
import { MyHalfSphere } from './MyHalfSphere.js';
import { MyPlane } from './MyPlane.js';
import { MyPath, PATH_CONTROL_POINTS } from './MyPath.js';
import { MyWagon } from './MyWagon.js';
import { MyBarn } from './MyBarn.js';
import { MyFence } from './MyFence.js';
import { MySafeZone } from './MySafeZone.js';
import { MyFloraField } from './MyFloraField.js';
import { MyHaleField } from './MyHaleField.js';
import { MyRockField } from './MyRockField.js';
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
const AUDIO_PATHS = {
    pickHay: 'audio/pick-hay.mp3',
    rockCollision: 'audio/rock-collision.mp3',
    healed: 'audio/healed.mp3',
    gameOver: 'audio/game-over.mp3',
    ambiance: 'audio/ambiance.mp3'
};
const GAMEPLAY_SOUND_VOLUME = 0.25;
const AMBIANCE_MUSIC_VOLUME = 0.08;
const SOUND_EFFECT_POOL_SIZE = 3;
const AUDIO_VOLUMES = {
    pickHay: GAMEPLAY_SOUND_VOLUME,
    rockCollision: GAMEPLAY_SOUND_VOLUME,
    healed: GAMEPLAY_SOUND_VOLUME,
    gameOver: GAMEPLAY_SOUND_VOLUME,
    ambiance: AMBIANCE_MUSIC_VOLUME
};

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

const TERRAIN_DIVISIONS = 160;
const CAMERA_TERRAIN_CLEARANCE = 2.5;
const PASSIVE_DRAIN_INTERVAL = 3.0;
const SAFE_ZONE_HEAL_INTERVAL = 1.0;
const SAFE_ZONE_HEAL_AMOUNT = 5;
const ROCK_VARIANT_COUNT = 10;
const ROCK_COUNT = 140;
const ROCK_MIN_SCALE = 0.45;
const ROCK_MAX_SCALE = 1.75;
const ROCK_COLLISION_PADDING = 0.55;
const ROCK_VISIBILITY_LIFT = 0.22;
const PATH_HEIGHT_OFFSET = 0.18;
const PATH_STEPS_PER_SEGMENT = 36;
const PATH_WIDTH_SEGMENTS = 12;
const PLANT_HEIGHT_OFFSET = 0.16;
const CONTROL_POINT_HEIGHT_OFFSET = 0.12;
const PANORAMA_SIZE = 100;
const TERRAIN_HEIGHT_SCALE = 10;
const FLOWER_COUNT = 500;
const GRASS_PATCH_COUNT = 3000;
const HALE_COUNT = 10;
const WAGON_HEIGHT_OFFSET = 2.1;
const WAGON_SLOPE_HALF_LENGTH = 2.6;
const WAGON_SLOPE_HALF_WIDTH = 1.5;
const WAGON_MAX_TILT = 0.38;
const WAGON_CAMERA_FOCUS_HEIGHT = 2.4;
const HALE_HEIGHT_OFFSET = 0.15;
const FENCE_WIDTH = 14;
const FENCE_SPACING = 2;
const FENCE_GATE_WIDTH = 8.5;
const FENCE_BARN_GAP = 2.0;
const FENCE_ROAD_CLEARANCE = 0.0;
const FENCE_FORWARD_OFFSET = -1.0;
const FENCE_HEIGHT_OFFSET = 0.08;
const FENCE_WAGON_COLLISION_RADIUS = 0.45;
const FENCE_WALL_COLLISION_THICKNESS = 0.45;
const BARN_FENCE_SAFE_ZONE_MARGIN = 1.25;
const DROP_ZONE_HEIGHT_OFFSET = 0.16;
const BARN_X = -36;
const BARN_Z = 8;
const SAFE_ZONE_ROTATION_Y = -10 * DEG_TO_RAD;
const BARN_ROTATION_Y = Math.PI / 2 + SAFE_ZONE_ROTATION_Y;
const BARN_SCALE = 1.8;
const BARN_MODEL_WIDTH = 9.2;
const BARN_MODEL_DEPTH = 6.6;
const BARN_FOOTPRINT_WIDTH = BARN_MODEL_WIDTH * BARN_SCALE;
const BARN_FOOTPRINT_DEPTH = BARN_MODEL_DEPTH * BARN_SCALE;
const BARN_FOUNDATION_MARGIN = 0.0;
const BARN_FOUNDATION_CLEARANCE = 0.08;
const BARN_FOUNDATION_MIN_THICKNESS = 0.45;
const BARN_DOOR_WIDTH = 3.6 * BARN_SCALE;
const BARN_DOOR_COLLISION_CLEARANCE = 3.2;
const BARN_WAGON_COLLISION_RADIUS = 0.45;
const BARN_WALL_COLLISION_THICKNESS = 0.24;
const BARN_COLLISION_WALL_INSET = 0;
const BARN_OBSTACLE_BACKOFF_DISTANCE = 0.25;
const WAGON_OBSTACLE_BACKOFF_DISTANCE = 1.35;
const WAGON_BARN_RESET_LOCAL_Z = -1.0;
const DROP_ZONE_LOCAL_X = FENCE_FORWARD_OFFSET;
const DROP_ZONE_LOCAL_Z = -BARN_FOOTPRINT_WIDTH / 2 - FENCE_BARN_GAP - FENCE_ROAD_CLEARANCE - FENCE_WIDTH / 2;
const DROP_ZONE_X = BARN_X + DROP_ZONE_LOCAL_X * Math.cos(SAFE_ZONE_ROTATION_Y) + DROP_ZONE_LOCAL_Z * Math.sin(SAFE_ZONE_ROTATION_Y);
const DROP_ZONE_Z = BARN_Z - DROP_ZONE_LOCAL_X * Math.sin(SAFE_ZONE_ROTATION_Y) + DROP_ZONE_LOCAL_Z * Math.cos(SAFE_ZONE_ROTATION_Y);
const DROP_ZONE_RADIUS = Math.max(BARN_FOOTPRINT_WIDTH, FENCE_WIDTH) / 2;
const WAGON_START_X = DROP_ZONE_X;
const WAGON_START_Z = DROP_ZONE_Z;
const WAGON_START_ORIENTATION = Math.PI / 2 + SAFE_ZONE_ROTATION_Y;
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
    { x:  1.5, z:  8.5 }, 
    { x: -1.5, z: 10.5 },
    { x:  1.5, z: 10.5 }
];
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
        this.initTextures();
        this.initAudio();
        this.initMaterials();
        this.initShaders();
        this.initObjects();

        this.setCameraView(this.cameraView);
        this.updateSunPosition();
        this.setUpdatePeriod(33);

        this.axis = new CGFaxis(this);
        this.initHUD();
        this.initInstructionsUI();
        this.initWorldLabels();
        this.displayStartScreen();
    }

    randHash(i, salt) {
        const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
        return s - Math.floor(s);
    }

    initSettings() {
        this.displayAxis = false;
        this.showTerrain = true;
        this.showRocks = true;

        this.panoramaSize = PANORAMA_SIZE;
        this.terrainHeightScale = TERRAIN_HEIGHT_SCALE;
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
        this.rockSeed = Math.floor(Math.random() * 1000000) + 1;
        this.haleSeed = Math.floor(Math.random() * 1000000) + 1;
        this.healthPoints = 100;
        this.lastRockDamage = 0;
        this.lastHaleRestore = 0;
        this.gameStarted = false;
        this.gameOver = false;
        this.gameWon = false;
        this.deliveredHales = 0;
        this.scoreTime = 0;
        this.dropZoneActive = false;
        this.dropZoneStatus = 'Outside';
        this.instructionsOpen = false;
        this.audioUnlocked = false;
        this.lastSoundTimes = {};
        this.allSoundsEnabled = true;
        this.soundEffectsEnabled = true;
        this.ambianceMusicEnabled = true;
        this.barnFoundationStats = null;

        this.cameraView = 'Chase';
        this.cameraYaw = 0;
        this.cameraPitch = 0;
        this.cameraLookDistance = 80;
        this.cameraLookCustomized = false;
        this.cameraYawOffset = 0;
        this.cameraPitchOffset = 0;
        this.groundYaw = 0;
        this.groundPitch = 18;
        this.resetCamera = this.resetCamera.bind(this);

        this.keys = {};
        this.prevRpressed = false;
        this.lastTime = 0;
        document.addEventListener('keydown', (e) => {
            if (this.instructionsOpen) {
                e.preventDefault();

                if (e.code === 'Escape') {
                    this.hideInstructionsScreen();
                }

                return;
            }

            this.keys[e.code] = true;

            if (!this.gameStarted && !this.gameOver && ['Enter', 'Space'].includes(e.code)) {
                e.preventDefault();
                this.startGame();
                return;
            }

            if ([
                'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyP', 'KeyL', 'KeyR','KeyF', 'KeyC', 'KeyO',
                'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
            ].includes(e.code)) {
                e.preventDefault();

                if (document.activeElement && document.activeElement.blur) {
                    document.activeElement.blur();
                }
            }
            if (e.code === 'KeyF') {
                this.setCameraView('Driver');
            }

            if (e.code === 'KeyC') {
                this.setCameraView('Chase');
            }

            if (e.code === 'KeyO') {
                this.setCameraView('Orbit');
            }

        });
        
        document.addEventListener('keyup', (e) => this.keys[e.code] = false);
    }

    updateCameraLookControls(deltaTime) {
        const dt = deltaTime / 1000;
        const lookSpeed = 65; // degrees per second

        let changed = false;

        const useRelativeOffsets = ['Driver', 'Chase'].includes(this.cameraView);

        if (this.keys['ArrowLeft']) {
            if (useRelativeOffsets) {
                this.cameraYawOffset -= lookSpeed * dt;
            } else {
                this.cameraYaw -= lookSpeed * dt;
            }
            changed = true;
        }

        if (this.keys['ArrowRight']) {
            if (useRelativeOffsets) {
                this.cameraYawOffset += lookSpeed * dt;
            } else {
                this.cameraYaw += lookSpeed * dt;
            }
            changed = true;
        }

        if (this.keys['ArrowUp']) {
            if (useRelativeOffsets) {
                this.cameraPitchOffset += lookSpeed * dt;
            } else {
                this.cameraPitch += lookSpeed * dt;
            }
            changed = true;
        }

        if (this.keys['ArrowDown']) {
            if (useRelativeOffsets) {
                this.cameraPitchOffset -= lookSpeed * dt;
            } else {
                this.cameraPitch -= lookSpeed * dt;
            }
            changed = true;
        }

        this.cameraPitch = clamp(this.cameraPitch, -85, 85);
        this.cameraPitchOffset = clamp(this.cameraPitchOffset, -80, 80);

        if (changed) {
            this.cameraLookCustomized = true;
            if (useRelativeOffsets) {
                this.updateCameraForCurrentView();
            } else {
                this.applyCameraLookFromAngles();
            }
        }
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

    initAudio() {
        this.sounds = {};
        this.soundPools = {};
        this.soundPoolIndexes = {};

        for (const [name, path] of Object.entries(AUDIO_PATHS)) {
            const createAudio = () => {
                const audio = new Audio(path);
                audio.preload = 'auto';
                audio.volume = AUDIO_VOLUMES[name] ?? 0.35;
                audio.loop = name === 'ambiance';
                return audio;
            };

            if (name === 'ambiance') {
                this.sounds[name] = createAudio();
                continue;
            }

            const pool = Array.from({ length: SOUND_EFFECT_POOL_SIZE }, createAudio);
            this.soundPools[name] = pool;
            this.soundPoolIndexes[name] = 0;
            this.sounds[name] = pool[0];
        }
    }

    unlockAudio() {
        if (this.audioUnlocked || !this.sounds) return;

        this.audioUnlocked = true;
        for (const pool of Object.values(this.soundPools || {})) {
            for (const audio of pool) {
                audio.load();
            }
        }

        for (const audio of Object.values(this.sounds)) {
            audio.load();
            audio.muted = true;
            audio.play()
                .then(() => {
                    audio.pause();
                    audio.currentTime = 0;
                    audio.muted = false;
                })
                .catch(() => {
                    audio.muted = false;
            });
        }

        this.updateAmbianceMusic();
    }

    playSound(name, cooldownMs = 0) {
        if (!this.allSoundsEnabled) return;
        if (!this.soundEffectsEnabled) return;
        if (!this.audioUnlocked || !this.sounds?.[name]) return;

        const now = performance.now();
        if (cooldownMs > 0 && now - (this.lastSoundTimes[name] || 0) < cooldownMs) return;

        this.lastSoundTimes[name] = now;
        const pool = this.soundPools?.[name];
        let audio = this.sounds[name];

        if (pool) {
            const index = this.soundPoolIndexes[name] % pool.length;
            audio = pool[index];
            this.soundPoolIndexes[name] = (index + 1) % pool.length;
        }

        audio.pause();
        audio.currentTime = 0;
        audio.play().catch(() => {});
    }

    stopSound(name) {
        const pool = this.soundPools?.[name];

        if (pool) {
            for (const audio of pool) {
                audio.pause();
                audio.currentTime = 0;
            }

            return;
        }

        const audio = this.sounds?.[name];
        if (!audio) return;
        audio.pause();
        audio.currentTime = 0;
    }

    updateAmbianceMusic() {
        const audio = this.sounds?.ambiance;
        if (!audio) return;

        audio.volume = AMBIANCE_MUSIC_VOLUME;

        if (
            this.ambianceMusicEnabled &&
            this.allSoundsEnabled &&
            this.audioUnlocked &&
            this.gameStarted &&
            !this.gameOver &&
            !this.gameWon
        ) {
            if (audio.paused) {
                audio.play().catch(() => {});
            }
        } else {
            audio.pause();
        }
    }

    updateSoundEffects() {
        if (this.soundEffectsEnabled) return;

        for (const name of Object.keys(this.sounds || {})) {
            if (name !== 'ambiance') {
                this.stopSound(name);
            }
        }
    }

    updateAllSounds() {
        this.soundEffectsEnabled = this.allSoundsEnabled;
        this.ambianceMusicEnabled = this.allSoundsEnabled;

        this.updateSoundEffects();
        this.updateAmbianceMusic();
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
                ambient: [0.08, 0.70, 0.22, 0.35],
                diffuse: [0.12, 0.95, 0.35, 0.35],
                specular: [0.08, 0.20, 0.08, 0.35],
                emission: [0.02, 0.35, 0.10, 0.35],
                shininess: 10
            }),
            dropZoneActive: this.createMaterial({
                ambient: [0.10, 0.85, 0.28, 0.50],
                diffuse: [0.18, 1.0, 0.45, 0.50],
                specular: [0.16, 0.45, 0.16, 0.50],
                emission: [0.04, 0.55, 0.16, 0.50],
                shininess: 14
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
        this.rockField = new MyRockField(this, {
            variantCount: ROCK_VARIANT_COUNT,
            textureSets: ROCK_TEXTURE_SETS,
            count: ROCK_COUNT,
            minScale: ROCK_MIN_SCALE,
            maxScale: ROCK_MAX_SCALE,
            collisionPadding: ROCK_COLLISION_PADDING,
            visibilityLift: ROCK_VISIBILITY_LIFT
        });
        this.floraField = new MyFloraField(this, {
            plantHeightOffset: PLANT_HEIGHT_OFFSET,
            flowerCount: FLOWER_COUNT,
            grassPatchCount: GRASS_PATCH_COUNT,
            dropZoneX: DROP_ZONE_X,
            dropZoneZ: DROP_ZONE_Z,
            dropZoneRadius: DROP_ZONE_RADIUS
        });
        this.haleField = new MyHaleField(this, {
            count: HALE_COUNT,
            heightOffset: HALE_HEIGHT_OFFSET,
            visibilityRadius: 12.0,
            dropZoneX: DROP_ZONE_X,
            dropZoneZ: DROP_ZONE_Z,
            dropZoneRadius: DROP_ZONE_RADIUS
        });
        this.generateRocks();
        this.initFlowers();
        this.initGrass();
        this.generateHales();

        this.wagon = new MyWagon(this);
        this.setInitialWagonPose();
        this.barn = new MyBarn(this);
        this.barnFoundation = new MyUnitCubeQuad(this);
        this.fence = new MyFence(this);
        this.dropZone = new MySafeZone(this, BARN_FOOTPRINT_DEPTH, FENCE_WIDTH, 18);
        this.updateTerrainBoundObjects();
        this.updateDropZoneState();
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
        if (this.barnFoundationStats) {
            return this.barnFoundationStats;
        }

        this.barnFoundationStats = this.getTerrainFootprintStats(
            BARN_X,
            BARN_Z,
            BARN_FOOTPRINT_WIDTH,
            BARN_FOOTPRINT_DEPTH,
            6
        );

        return this.barnFoundationStats;
    }

    getBarnFoundationTopY() {
        return this.getBarnFoundationStats().maxHeight + BARN_FOUNDATION_CLEARANCE;
    }

    toBarnLocalPoint(x, z) {
        const dx = x - BARN_X;
        const dz = z - BARN_Z;
        const sin = Math.sin(BARN_ROTATION_Y);
        const cos = Math.cos(BARN_ROTATION_Y);

        return {
            x: dx * cos - dz * sin,
            z: dx * sin + dz * cos
        };
    }

    barnLocalVectorToWorld(x, z) {
        const sin = Math.sin(BARN_ROTATION_Y);
        const cos = Math.cos(BARN_ROTATION_Y);

        return {
            x: x * cos + z * sin,
            z: -x * sin + z * cos
        };
    }

    barnLayoutPointToWorld(x, z) {
        const dx = x - BARN_X;
        const dz = z - BARN_Z;
        const sin = Math.sin(SAFE_ZONE_ROTATION_Y);
        const cos = Math.cos(SAFE_ZONE_ROTATION_Y);

        return {
            x: BARN_X + dx * cos + dz * sin,
            z: BARN_Z - dx * sin + dz * cos
        };
    }

    worldToBarnLayoutPoint(x, z) {
        const dx = x - BARN_X;
        const dz = z - BARN_Z;
        const sin = Math.sin(SAFE_ZONE_ROTATION_Y);
        const cos = Math.cos(SAFE_ZONE_ROTATION_Y);

        return {
            x: BARN_X + dx * cos - dz * sin,
            z: BARN_Z + dx * sin + dz * cos
        };
    }

    barnLayoutVectorToWorld(x, z) {
        const sin = Math.sin(SAFE_ZONE_ROTATION_Y);
        const cos = Math.cos(SAFE_ZONE_ROTATION_Y);

        return {
            x: x * cos + z * sin,
            z: -x * sin + z * cos
        };
    }

    isOnBarnFoundation(x, z) {
        const halfWidth = BARN_FOOTPRINT_WIDTH / 2 + BARN_FOUNDATION_MARGIN;
        const halfDepth = BARN_FOOTPRINT_DEPTH / 2 + BARN_FOUNDATION_MARGIN;
        const local = this.toBarnLocalPoint(x, z);

        return (
            local.x >= -halfWidth &&
            local.x <= halfWidth &&
            local.z >= -halfDepth &&
            local.z <= halfDepth
        );
    }

    getBarnFenceSafeZoneBounds(buffer = 0) {
        const barnLeftX = BARN_X - BARN_FOOTPRINT_DEPTH / 2 + FENCE_FORWARD_OFFSET;
        const barnRightX = BARN_X + BARN_FOOTPRINT_DEPTH / 2 + FENCE_FORWARD_OFFSET;
        const barnBackZ = BARN_Z - BARN_FOOTPRINT_WIDTH / 2;
        const barnFrontZ = BARN_Z + BARN_FOOTPRINT_WIDTH / 2;
        const fenceBackZ = barnBackZ - FENCE_BARN_GAP - FENCE_ROAD_CLEARANCE - FENCE_WIDTH;
        const margin = BARN_FENCE_SAFE_ZONE_MARGIN + buffer;

        return {
            minX: barnLeftX - margin,
            maxX: barnRightX + margin,
            minZ: fenceBackZ - margin,
            maxZ: barnFrontZ + margin
        };
    }

    isInBarnFenceSafeZone(x, z, buffer = 0) {
        const local = this.worldToBarnLayoutPoint(x, z);
        const bounds = this.getBarnFenceSafeZoneBounds(buffer);

        return (
            local.x >= bounds.minX &&
            local.x <= bounds.maxX &&
            local.z >= bounds.minZ &&
            local.z <= bounds.maxZ
        );
    }

    isInRockSafeArea(x, z, buffer = 0) {
        return this.isInBarnFenceSafeZone(x, z, buffer);
    }

    getFenceLayoutBounds() {
        const leftX = BARN_X - BARN_FOOTPRINT_DEPTH / 2 + FENCE_FORWARD_OFFSET;
        const rightX = BARN_X + BARN_FOOTPRINT_DEPTH / 2 + FENCE_FORWARD_OFFSET;
        const backZ = BARN_Z - BARN_FOOTPRINT_WIDTH / 2 - FENCE_BARN_GAP - FENCE_ROAD_CLEARANCE - FENCE_WIDTH;
        const frontZ = backZ + FENCE_WIDTH;

        return {
            leftX,
            rightX,
            backZ,
            frontZ
        };
    }

    getFencedSafeZoneBounds(buffer = 0) {
        const halfWidth = BARN_FOOTPRINT_DEPTH / 2 + buffer;
        const halfDepth = FENCE_WIDTH / 2 + buffer;

        return {
            minX: BARN_X + DROP_ZONE_LOCAL_X - halfWidth,
            maxX: BARN_X + DROP_ZONE_LOCAL_X + halfWidth,
            minZ: BARN_Z + DROP_ZONE_LOCAL_Z - halfDepth,
            maxZ: BARN_Z + DROP_ZONE_LOCAL_Z + halfDepth
        };
    }

    isInFencedSafeZone() {
        if (!this.wagon) return false;

        const local = this.worldToBarnLayoutPoint(this.wagon.position.x, this.wagon.position.z);
        const bounds = this.getFencedSafeZoneBounds();

        return (
            local.x >= bounds.minX &&
            local.x <= bounds.maxX &&
            local.z >= bounds.minZ &&
            local.z <= bounds.maxZ
        );
    }

    getDriveSurfaceHeightAt(x, z) {
        if (this.isOnBarnFoundation(x, z)) {
            return this.getBarnFoundationTopY();
        }

        return this.getTerrainHeightAt(x, z);
    }

    setInitialWagonPose() {
        if (!this.wagon) return;

        this.setWagonPose(WAGON_START_X, WAGON_START_Z, WAGON_START_ORIENTATION);
    }

    setWagonBarnResetPose() {
        if (!this.wagon) return;

        const resetOffset = this.barnLocalVectorToWorld(0, WAGON_BARN_RESET_LOCAL_Z);
        this.setWagonPose(BARN_X + resetOffset.x, BARN_Z + resetOffset.z, BARN_ROTATION_Y);
    }

    setWagonPose(x, z, orientation) {
        if (!this.wagon) return;

        this.wagon.position.x = x;
        this.wagon.position.z = z;
        this.wagon.orientation = orientation;
        this.wagon.speed = 0;
        this.wagon.frontWheelSteer = 0;
        this.wagon.pitch = 0;
        this.wagon.roll = 0;
        this.updateWagonTerrainPose();
        this.updateCameraForCurrentView();
    }

    updateWagonResetControl() {
        if (!this.wagon) return false;

        const pressed = !!this.keys['KeyR'];
        const isInBarn = this.isOnBarnFoundation(this.wagon.position.x, this.wagon.position.z);
        const canResetWagon = isInBarn || this.isInDropZone() || this.isInFencedSafeZone();

        if (pressed && !this.prevRpressed && canResetWagon) {
            if (isInBarn) {
                this.setWagonBarnResetPose();
            } else {
                this.setInitialWagonPose();
            }

            if (this.cameraView === 'Chase') {
                this.setCameraView('Driver');
            }

            this.keys['KeyR'] = false;
            this.prevRpressed = false;
            return true;
        }

        this.prevRpressed = pressed;
        return false;
    }

    updateTerrainBoundObjects() {
        this.barnFoundationStats = this.getTerrainFootprintStats(
            BARN_X,
            BARN_Z,
            BARN_FOOTPRINT_WIDTH,
            BARN_FOOTPRINT_DEPTH,
            6
        );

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

        if (this.rockField && typeof this.rockField.updateTerrainHeights === 'function') {
            this.rockField.updateTerrainHeights();
        }

        if (this.floraField && typeof this.floraField.updateTerrainHeights === 'function') {
            this.floraField.updateTerrainHeights();
        }

        if (this.haleField && typeof this.haleField.updateTerrainHeights === 'function') {
            this.haleField.updateTerrainHeights();
        }

        if (this.wagon) {
            this.updateWagonTerrainPose();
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

    initFlowers() {
        if (!this.floraField) return;

        this.floraField.initFlowers();
        this.flowers = this.floraField.flowers;
    }

    initGrass() {
        if (!this.floraField) return;

        this.floraField.initGrass();
        this.grassPatches = this.floraField.grassPatches;
    }

    generateHales() {
        this.haleSeed = Math.floor(Math.random() * 1000000) + 1;
        this.hale = this.haleField ? this.haleField.regenerate() : [];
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

        const local = this.worldToBarnLayoutPoint(this.wagon.position.x, this.wagon.position.z);
        const bounds = this.getFencedSafeZoneBounds();

        return (
            local.x >= bounds.minX &&
            local.x <= bounds.maxX &&
            local.z >= bounds.minZ &&
            local.z <= bounds.maxZ
        );
    }

    updateDropZoneState() {
        this.dropZoneActive = this.isInFencedSafeZone();
        this.dropZoneStatus = this.dropZoneActive ? 'Safe' : 'Outside';
    }

    getTargetHale(interactionRadius = 4.0) {
        return this.haleField ? this.haleField.getTarget(this.wagon, interactionRadius) : null;
    }

    generateRocks() {
        this.rocks = this.rockField ? this.rockField.regenerate() : [];
    }

    checkRockCollisions() {
        if (!this.rockField || !this.wagon) return;

        this.rockField.checkCollisions(
            this.wagon,
            (pose) => this.getWagonBarnCollisionWorldPoints(pose),
            () => {this.wagon.onRockCollision();
                    this.playSound('rockCollision', 450);
                    this.takeDamage(20);
            }
        );
    }

    checkBoundaryCollision() {
        if (!this.wagon) return;

        const boundary = this.panoramaSize;

        const horseFront = this.wagon.getHorseFrontWorld();
        const distFromCenter = Math.sqrt(horseFront.x * horseFront.x + horseFront.z * horseFront.z);

        if (distFromCenter > boundary) {
            const x = this.wagon.position.x;
            const z = this.wagon.position.z;
            const centerDist = Math.sqrt(x * x + z * z);
            const nx = x / centerDist;
            const nz = z / centerDist;

            const overshoot = distFromCenter - boundary;
            this.wagon.position.x -= nx * overshoot;
            this.wagon.position.z -= nz * overshoot;
            this.wagon.speed = -Math.sign(this.wagon.speed) * Math.min(Math.abs(this.wagon.speed) * 0.9, 6.0);
        }
    }

    takeDamage(amount = 20) {
        if (this.gameOver) return;

        this.healthPoints = clamp(this.healthPoints - amount, 0, 100);
        if (this.healthPoints === 0) {
            this.triggerGameOver();
        }
    }

    restoreHealth(amount = 25) {
        if (this.gameOver) return;

        this.healthPoints = clamp(this.healthPoints + amount, 0, 100);
    }

    triggerGameOver() {
        this.gameOver = true;
        this.wagon.speed = 0;
        this.keys = {};
        this.updateAmbianceMusic();
        this.playSound('gameOver');
        this.updateHUDVisibility();
    }

    checkWinCondition() {
        if (this.gameOver || this.gameWon) return;
        if (this.hale.length === 0) return;

        if (this.deliveredHales >= this.hale.length) {
            this.gameWon = true;
            this.wagon.speed = 0;
            this.keys = {};
            this.updateAmbianceMusic();
            this.updateHUDVisibility();
            this.displayWinScreen();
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

    pushWagonBackFromObstacle(previousWagonPose, backoffDistance = WAGON_OBSTACLE_BACKOFF_DISTANCE) {
        if (!this.wagon || !previousWagonPose) return;

        const currentX = this.wagon.position.x;
        const currentZ = this.wagon.position.z;
        let backX = previousWagonPose.x - currentX;
        let backZ = previousWagonPose.z - currentZ;
        const distance = Math.sqrt(backX * backX + backZ * backZ);

        if (distance > 0.0001) {
            backX /= distance;
            backZ /= distance;
        } else {
            backX = -Math.sin(this.wagon.orientation);
            backZ = -Math.cos(this.wagon.orientation);
        }

        this.wagon.position.x = previousWagonPose.x + backX * backoffDistance;
        this.wagon.position.z = previousWagonPose.z + backZ * backoffDistance;
        this.wagon.speed = 0;
    }

    crossesBarnWall(prevPoint, currentPoint, halfWidth, halfDepth, doorHalfWidth, vehicleCenterX) {
        const prevLocal = this.toBarnLocalPoint(prevPoint.x, prevPoint.z);
        const currentLocal = this.toBarnLocalPoint(currentPoint.x, currentPoint.z);
        const vehicleCenterLocal = this.toBarnLocalPoint(vehicleCenterX, this.wagon.position.z);
        const prevX = prevLocal.x;
        const prevZ = prevLocal.z;
        const currentX = currentLocal.x;
        const currentZ = currentLocal.z;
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
            if (
                wall.door &&
                Math.abs(crossX) <= doorHalfWidth &&
                Math.abs(vehicleCenterLocal.x) <= doorHalfWidth
            ) {
                continue;
            }

            return true;
        }

        return false;
    }

    checkBarnCollision(previousWagonPose = null) {
        if (!this.wagon) return;

        const halfWidth = BARN_FOOTPRINT_WIDTH / 2 - BARN_COLLISION_WALL_INSET;
        const halfDepth = BARN_FOOTPRINT_DEPTH / 2 - BARN_COLLISION_WALL_INSET;
        const radius = BARN_WAGON_COLLISION_RADIUS;
        const wallBand = BARN_WALL_COLLISION_THICKNESS + radius;
        const doorHalfWidth = Math.max(0, BARN_DOOR_WIDTH / 2 + BARN_DOOR_COLLISION_CLEARANCE);
        const vehicleCenterX = this.wagon.position.x;
        const vehicleCenterLocal = this.toBarnLocalPoint(this.wagon.position.x, this.wagon.position.z);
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
                this.crossesBarnWall(previousPoints[index], point, halfWidth, halfDepth, doorHalfWidth, vehicleCenterX)
            ));

            if (crossedBlockedWall) {
                this.pushWagonBackFromObstacle(previousWagonPose, BARN_OBSTACLE_BACKOFF_DISTANCE);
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
            const localPoint = this.toBarnLocalPoint(worldX, worldZ);
            const localX = localPoint.x;
            const localZ = localPoint.z;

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
            const alignedWithDoor = (
                Math.abs(localX) <= doorHalfWidth &&
                Math.abs(vehicleCenterLocal.x) <= doorHalfWidth
            );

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

        const worldCorrection = this.barnLocalVectorToWorld(correctionX, correctionZ);
        this.wagon.position.x += worldCorrection.x;
        this.wagon.position.z += worldCorrection.z;
        this.wagon.speed = -Math.sign(this.wagon.speed) * Math.min(Math.abs(this.wagon.speed) * 0.6, 3.0);;
    }

    crossesFenceWall(prevPoint, currentPoint, bounds) {
        const prevLocal = this.worldToBarnLayoutPoint(prevPoint.x, prevPoint.z);
        const currentLocal = this.worldToBarnLayoutPoint(currentPoint.x, currentPoint.z);
        const dx = currentLocal.x - prevLocal.x;
        const dz = currentLocal.z - prevLocal.z;
        const walls = [
            { axis: 'z', value: bounds.backZ, gate: false },
            { axis: 'z', value: bounds.frontZ, gate: false },
            { axis: 'x', value: bounds.leftX, gate: false }
        ];

        for (const wall of walls) {
            const delta = wall.axis === 'x' ? dx : dz;
            if (Math.abs(delta) < 0.0001) continue;

            const start = wall.axis === 'x' ? prevLocal.x : prevLocal.z;
            const end = wall.axis === 'x' ? currentLocal.x : currentLocal.z;
            const crosses = (start - wall.value) * (end - wall.value) <= 0;
            if (!crosses) continue;

            const t = (wall.value - start) / delta;
            if (t < 0 || t > 1) continue;

            const crossX = prevLocal.x + dx * t;
            const crossZ = prevLocal.z + dz * t;
            const withinWallSpan = wall.axis === 'x'
                ? crossZ >= bounds.backZ && crossZ <= bounds.frontZ
                : crossX >= bounds.leftX && crossX <= bounds.rightX;

            if (!withinWallSpan) continue;
            return true;
        }

        return false;
    }

    checkFenceCollision(previousWagonPose = null) {
        if (!this.wagon) return;

        const bounds = this.getFenceLayoutBounds();
        const radius = FENCE_WAGON_COLLISION_RADIUS;
        const wallBand = FENCE_WALL_COLLISION_THICKNESS + radius;
        const centerLocal = this.worldToBarnLayoutPoint(this.wagon.position.x, this.wagon.position.z);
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
                this.crossesFenceWall(previousPoints[index], point, bounds)
            ));

            if (crossedBlockedWall) {
                this.pushWagonBackFromObstacle(previousWagonPose);
                return;
            }
        }

        for (const point of this.getWagonBarnCollisionWorldPoints({
            x: this.wagon.position.x,
            z: this.wagon.position.z,
            orientation: this.wagon.orientation
        })) {
            const local = this.worldToBarnLayoutPoint(point.x, point.z);

            if (
                local.x < bounds.leftX - wallBand ||
                local.x > bounds.rightX + wallBand ||
                local.z < bounds.backZ - wallBand ||
                local.z > bounds.frontZ + wallBand
            ) {
                continue;
            }

            const nearLeftWall = Math.abs(local.x - bounds.leftX) <= wallBand;
            const nearBackWall = Math.abs(local.z - bounds.backZ) <= wallBand;
            const nearFrontWall = Math.abs(local.z - bounds.frontZ) <= wallBand;

            if (nearLeftWall) {
                const correction = centerLocal.x >= bounds.leftX
                    ? bounds.leftX + radius - local.x
                    : bounds.leftX - radius - local.x;
                correctionX = centerLocal.x >= bounds.leftX
                    ? Math.max(correctionX, correction)
                    : Math.min(correctionX, correction);
            } else if (nearFrontWall) {
                const correction = centerLocal.z <= bounds.frontZ
                    ? bounds.frontZ - radius - local.z
                    : bounds.frontZ + radius - local.z;
                correctionZ = centerLocal.z <= bounds.frontZ
                    ? Math.min(correctionZ, correction)
                    : Math.max(correctionZ, correction);
            } else if (nearBackWall) {
                const correction = centerLocal.z >= bounds.backZ
                    ? bounds.backZ + radius - local.z
                    : bounds.backZ - radius - local.z;
                correctionZ = centerLocal.z >= bounds.backZ
                    ? Math.max(correctionZ, correction)
                    : Math.min(correctionZ, correction);
            }
        }

        if (correctionX === 0 && correctionZ === 0) return;

        const worldCorrection = this.barnLayoutVectorToWorld(correctionX, correctionZ);
        this.wagon.position.x += worldCorrection.x;
        this.wagon.position.z += worldCorrection.z;
        this.wagon.speed = 0;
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

        const supportHeight = Math.max(
            this.getDriveSurfaceHeightAt(x, z),
            frontHeight,
            backHeight,
            rightHeight,
            leftHeight
        );

        this.wagon.position.y = supportHeight + WAGON_HEIGHT_OFFSET;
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
        this.cameraLookCustomized = false;
        this.cameraYawOffset = 0;
        this.cameraPitchOffset = 0;
        this.updateCameraClipping();

        if (view === 'Ground') {
            const size = this.panoramaSize;
            const eyeHeight = this.getGroundCameraHeight();

            this.camera.setPosition(vec3.fromValues(0, eyeHeight, 0));
            this.camera.setTarget(vec3.fromValues(0, eyeHeight, -size * 0.6));

            this.syncCameraAnglesFromCurrentView();
            return;
        }

        if (view === 'Driver') {
            this.updateDriverCamera();
            this.syncCameraAnglesFromCurrentView();
            return;
        }

        if (view === 'Chase') {
            this.updateChaseCamera();
            this.syncCameraAnglesFromCurrentView();
            return;
        }

        if (this.updateFollowCameraView(view, true)) {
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
        this.syncCameraAnglesFromCurrentView();
    }

    resetCamera() {
        this.setCameraView(this.cameraView);
    }

    getWagonCameraFocus() {
        if (!this.wagon) {
            return vec3.fromValues(0, this.getMaxTerrainHeight() + WAGON_CAMERA_FOCUS_HEIGHT, 0);
        }

        return vec3.fromValues(
            this.wagon.position.x,
            this.wagon.position.y + WAGON_CAMERA_FOCUS_HEIGHT,
            this.wagon.position.z
        );
    }

    updateFollowCameraView(view = this.cameraView, syncAngles = false) {
        if (!this.wagon || !['Orbit', 'Atmosphere', 'Top'].includes(view)) {
            return false;
        }

        const size = this.panoramaSize;
        const focus = this.getWagonCameraFocus();
        const offsets = {
            Orbit: vec3.fromValues(size * 0.95, size * 0.44, size * 0.95),
            Atmosphere: vec3.fromValues(size * 0.35, size * 0.52, size * 0.95),
            Top: vec3.fromValues(size * 0.02, size * 1.25, size * 0.02)
        };
        const offset = offsets[view];

        this.camera.setPosition(vec3.fromValues(
            focus[0] + offset[0],
            focus[1] + offset[1],
            focus[2] + offset[2]
        ));
        this.camera.setTarget(focus);

        if (syncAngles) {
            this.syncCameraAnglesFromCurrentView();
        } else {
            this.applyCameraLookFromAngles();
        }

        return true;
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
        const seatOffsetY = 2.0;
        const driverX = this.wagon.position.x + Math.sin(angle) * seatOffsetZ;
        const driverY = this.wagon.position.y + seatOffsetY;
        const driverZ = this.wagon.position.z + Math.cos(angle) * seatOffsetZ;
        const lookDistance = 10.0;
        const targetX = driverX + Math.sin(angle) * lookDistance;
        const targetY = driverY - 0.5;
        const targetZ = driverZ + Math.cos(angle) * lookDistance;

        this.camera.setPosition(vec3.fromValues(driverX, driverY, driverZ));
        this.applyRelativeCameraLook(vec3.fromValues(targetX, targetY, targetZ));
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
        this.applyRelativeCameraLook(vec3.fromValues(targetX, targetY, targetZ));
    }

    updateCameraForCurrentView() {
        if (this.cameraView === 'Driver') {
            this.updateDriverCamera();
            return;
        }

        if (this.cameraView === 'Chase') {
            this.updateChaseCamera();
            return;
        }

        this.updateFollowCameraView(this.cameraView);
    }

    syncCameraAnglesFromCurrentView() {
        if (!this.camera || !this.camera.position || !this.camera.target) return;

        const angles = this.getCameraAnglesBetween(this.camera.position, this.camera.target);
        this.cameraYaw = angles.yaw;
        this.cameraPitch = angles.pitch;
        this.cameraLookDistance = angles.distance;
    }

    getCameraAnglesBetween(position, target) {
        const dx = target[0] - position[0];
        const dy = target[1] - position[1];
        const dz = target[2] - position[2];
        const horizontalDistance = Math.sqrt(dx * dx + dz * dz);

        return {
            yaw: Math.atan2(dx, -dz) / DEG_TO_RAD,
            pitch: Math.atan2(dy, horizontalDistance) / DEG_TO_RAD,
            distance: Math.max(10, Math.sqrt(dx * dx + dy * dy + dz * dz))
        };
    }

    applyRelativeCameraLook(defaultTarget) {
        if (!this.camera || !this.camera.position) return;

        const defaultAngles = this.getCameraAnglesBetween(this.camera.position, defaultTarget);

        if (!this.cameraLookCustomized) {
            this.camera.setTarget(defaultTarget);
            this.cameraYaw = defaultAngles.yaw;
            this.cameraPitch = defaultAngles.pitch;
            this.cameraLookDistance = defaultAngles.distance;
            return;
        }

        const yaw = defaultAngles.yaw + this.cameraYawOffset;
        const pitch = clamp(defaultAngles.pitch + this.cameraPitchOffset, -85, 85);
        this.cameraYaw = yaw;
        this.cameraPitch = pitch;
        this.cameraLookDistance = defaultAngles.distance;
        this.applyCameraLookFromAngles(yaw, pitch, defaultAngles.distance);
    }

    applyCameraLookFromAngles(
        yawDegrees = this.cameraYaw,
        pitchDegrees = this.cameraPitch,
        distance = this.cameraLookDistance || 80
    ) {
        if (!this.camera || !this.camera.position) return;

        const yaw = yawDegrees * DEG_TO_RAD;
        const pitch = pitchDegrees * DEG_TO_RAD;

        const position = this.camera.position;

        const directionX = Math.sin(yaw) * Math.cos(pitch);
        const directionY = Math.sin(pitch);
        const directionZ = -Math.cos(yaw) * Math.cos(pitch);

        const target = vec3.fromValues(
            position[0] + directionX * distance,
            position[1] + directionY * distance,
            position[2] + directionZ * distance
        );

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

        if (!this.gameStarted) {
            this.updateHUD();
            return;
        }

        if (this.instructionsOpen) {
            this.updateHUD();
            return;
        }

        if (this.gameOver || this.gameWon) return;

        if (deltaTime > 200 || !this.wagon) return;

        const onPath = this.isOnPath(this.wagon.position.x, this.wagon.position.z);
        const speedMult = onPath ? 1.6 : 1.0;
        const previousWagonPose = {
            x: this.wagon.position.x,
            z: this.wagon.position.z,
            orientation: this.wagon.orientation
        };
        const wasInDropZone = this.isInDropZone();
        const carriedHalesBefore = this.wagon.carriedHale.length;

        if (this.updateWagonResetControl()) {
            this.updateCameraForCurrentView();
            this.updateDropZoneState();
            this.updateHUD();
            return;
        }

        this.wagon.update(deltaTime, this.keys, this.hale, speedMult, wasInDropZone);

        const carriedHalesAfter = this.wagon.carriedHale.length;
        if (carriedHalesAfter > carriedHalesBefore) {
            this.playSound('pickHay');
        }

        const deliveredNow = Math.max(0, carriedHalesBefore - carriedHalesAfter);
        if (wasInDropZone && deliveredNow > 0) {
            this.deliveredHales += deliveredNow;
            this.restoreHealth(deliveredNow * 25);
            this.playSound('healed');
        }

        this.checkRockCollisions();
        this.checkBarnCollision(previousWagonPose);
        this.checkFenceCollision(previousWagonPose);
        this.checkBoundaryCollision();
        this.updateWagonTerrainPose();
        this.updateCameraForCurrentView();
        this.updateCameraLookControls(deltaTime);
        this.updateDropZoneState();
        this.scoreTime += deltaTime / 1000;

        const passiveDrainInterval = PASSIVE_DRAIN_INTERVAL;
        const drainTicks = Math.floor(this.scoreTime / passiveDrainInterval) - 
                        Math.floor((this.scoreTime - deltaTime / 1000) / passiveDrainInterval);
        if (drainTicks > 0) {
            this.takeDamage(drainTicks);
        } 

        if (this.haleField) {
            this.haleField.update(t);
        }

        this.checkWinCondition();
        this.updateHUD();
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
        this.updateWorldLabels();

        if (this.gameOver) {
            this.displayGameOverScreen();
        }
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
        if (this.rockField) {
            this.rockField.display(this.materials.rocks);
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
        this.barn.rotationY = BARN_ROTATION_Y;
        this.barn.scaleFactor = BARN_SCALE;

        if (this.barnFoundation) {
            this.pushMatrix();
            this.materials.foundation.apply();
            this.translate(BARN_X, foundationBottomY + foundationHeight / 2, BARN_Z);
            this.rotate(BARN_ROTATION_Y, 0, 1, 0);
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
        this.barn.display();
        this.popMatrix();
    }

    displayHales() {
        if (this.haleField) {
            this.haleField.display(this.wagon);
        }
    }

    displayFences() {
        if (!this.fence) return;

        const spacing = FENCE_SPACING;
        const leftX = BARN_X - BARN_FOOTPRINT_DEPTH / 2 + FENCE_FORWARD_OFFSET;
        const rightX = BARN_X + BARN_FOOTPRINT_DEPTH / 2 + FENCE_FORWARD_OFFSET;
        const backZ = BARN_Z - BARN_FOOTPRINT_WIDTH / 2 - FENCE_BARN_GAP - FENCE_ROAD_CLEARANCE - FENCE_WIDTH;
        const frontZ = backZ + FENCE_WIDTH;
        const getPositions = (start, end) => {
            const count = Math.max(1, Math.round(Math.abs(end - start) / spacing));
            const positions = [];

            for (let i = 0; i <= count; i++) {
                positions.push(start + (end - start) * (i / count));
            }

            return positions;
        };
        const displayFenceAt = (localX, localZ, rotationY = 0) => {
            const pos = this.barnLayoutPointToWorld(localX, localZ);

            this.pushMatrix();
            this.translate(pos.x, this.getTerrainHeightAt(pos.x, pos.z) + FENCE_HEIGHT_OFFSET, pos.z);
            this.rotate(rotationY, 0, 1, 0);
            this.fence.display();
            this.popMatrix();
        };

        for (const x of getPositions(leftX, rightX)) {
            displayFenceAt(x, backZ, SAFE_ZONE_ROTATION_Y);
        }

        for (const x of getPositions(leftX, rightX)) {
            displayFenceAt(x, frontZ, SAFE_ZONE_ROTATION_Y);
        }

        for (const z of getPositions(backZ, frontZ)) {
            displayFenceAt(leftX, z, Math.PI / 2 + SAFE_ZONE_ROTATION_Y);
        }
    }

    displayFlowers() {
        if (this.floraField) {
            this.floraField.displayFlowers();
        }
    }

    displayGrass() {
        if (this.floraField) {
            this.floraField.displayGrass(this.grassShader);
        }
    }

    displayDropZone() {
        if (!this.dropZone || !this.dropZoneActive) return;

        const wasCulling = this.gl.isEnabled(this.gl.CULL_FACE);
        const wasBlending = this.gl.isEnabled(this.gl.BLEND);

        this.pushMatrix();
        this.gl.enable(this.gl.BLEND);
        this.gl.disable(this.gl.CULL_FACE);
        this.gl.enable(this.gl.POLYGON_OFFSET_FILL);
        this.gl.polygonOffset(-2, -4);
        this.materials.dropZoneActive.apply();
        this.translate(DROP_ZONE_X, 0, DROP_ZONE_Z);
        this.rotate(SAFE_ZONE_ROTATION_Y, 0, 1, 0);
        this.dropZone.display();
        this.gl.disable(this.gl.POLYGON_OFFSET_FILL);
        if (!wasBlending) {
            this.gl.disable(this.gl.BLEND);
        }
        if (wasCulling) {
            this.gl.enable(this.gl.CULL_FACE);
        }
        this.popMatrix();
    }

    initHUD() {
        const hud = document.createElement('div');
        hud.id = 'game-hud';
        hud.style.cssText = `
            position: fixed;
            top: 16px;
            left: 16px;
            font-family: sans-serif;
            color: white;
            z-index: 999;
            pointer-events: none;
            text-shadow: 1px 1px 3px rgba(0,0,0,0.9);
            user-select: none;
            background: rgba(0,0,0,0.52);
            border: 1px solid rgba(255,255,255,0.22);
            border-radius: 8px;
            padding: 12px 14px;
            box-shadow: 0 8px 24px rgba(0,0,0,0.28);
        `;
        hud.innerHTML = `
            <div style="margin-bottom:6px; font-size:0.85rem; font-weight:bold; letter-spacing:1px;">
                HP
            </div>
            <div style="
                width: 180px;
                height: 18px;
                background: rgba(0,0,0,0.45);
                border: 2px solid rgba(255,255,255,0.35);
                border-radius: 4px;
                overflow: hidden;
                margin-bottom: 4px;
            ">
                <div id="hud-hp-bar" style="
                    height: 100%;
                    width: 100%;
                    background: #4caf50;
                    transition: width 0.2s, background 0.3s;
                "></div>
            </div>
            <div id="hud-hp-text" style="font-size:0.8rem; margin-bottom:10px;">100 / 100</div>
            <div id="hud-hales" style="font-size:0.85rem; margin-bottom:4px;">🌾 0 / 2</div>
            <div id="hud-delivered" style="font-size:0.85rem; margin-bottom:4px;">📦 Entregues: 0</div>
            <div id="hud-time" style="font-size:0.85rem;">⏱ 0s</div>
        `;
        document.body.appendChild(hud);
        this._hud = {
            bar:       document.getElementById('hud-hp-bar'),
            text:      document.getElementById('hud-hp-text'),
            hales:     document.getElementById('hud-hales'),
            delivered: document.getElementById('hud-delivered'),
            time:      document.getElementById('hud-time'),
        };
        this.updateHUDVisibility();
    }

    updateHUDVisibility() {
        const hud = document.getElementById('game-hud');
        if (hud) {
            hud.style.display = this.gameStarted ? 'block' : 'none';
        }

        if (this._instructionsButton) {
            this._instructionsButton.style.display = (
                this.gameStarted &&
                !this.gameOver &&
                !this.gameWon &&
                !this.instructionsOpen
            ) ? 'block' : 'none';
        }
    }

    initInstructionsUI() {
        const button = document.createElement('button');
        button.id = 'instructions-button';
        button.textContent = 'Instructions';
        button.style.cssText = `
            position: fixed;
            top: 16px;
            left: 240px;
            z-index: 1000;
            display: none;
            padding: 0.65rem 1rem;
            font-family: sans-serif;
            font-size: 0.9rem;
            font-weight: bold;
            color: white;
            background: rgba(0,0,0,0.62);
            border: 1px solid rgba(255,255,255,0.28);
            border-radius: 8px;
            cursor: pointer;
            box-shadow: 0 8px 24px rgba(0,0,0,0.28);
        `;
        button.addEventListener('click', () => this.showInstructionsScreen());
        document.body.appendChild(button);

        this._instructionsButton = button;
        this.updateHUDVisibility();
    }

    showInstructionsScreen() {
        this.instructionsOpen = true;
        this.keys = {};

        if (!this._instructionsDiv) {
            const div = document.createElement('div');
            div.id = 'instructions-overlay';
            div.style.cssText = `
                position: fixed;
                inset: 0;
                z-index: 9999;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 24px;
                box-sizing: border-box;
                font-family: sans-serif;
                color: white;
                background: rgba(8, 12, 9, 0.82);
                user-select: none;
            `;
            div.innerHTML = `
                <div style="
                    width: min(560px, 100%);
                    background: rgba(0,0,0,0.68);
                    border: 1px solid rgba(255,255,255,0.22);
                    border-radius: 8px;
                    padding: 28px;
                    box-shadow: 0 18px 48px rgba(0,0,0,0.45);
                ">
                    <h1 style="font-size:2rem; margin:0 0 1rem;">Instructions</h1>
                    <p style="font-size:1rem; line-height:1.5; margin:0 0 1.2rem;">
                        Collect hay bales with the wagon, bring them to the fenced drop zone, and avoid rocks to keep your HP above zero.
                    </p>
                    <h2 style="font-size:1.05rem; margin:1.2rem 0 0.5rem;">Gameplay</h2>
                    <ul style="line-height:1.7; margin:0 0 1rem 1.2rem; padding:0;">
                        <li>Deliver all hay bales to win.</li>
                        <li>Rocks damage the wagon.</li>
                        <li>Dropping hay in the safe zone restores HP.</li>
                    </ul>
                    <h2 style="font-size:1.05rem; margin:1.2rem 0 0.5rem;">Commands</h2>
                    <ul style="line-height:1.7; margin:0 0 1.4rem 1.2rem; padding:0;">
                        <li>W: accelerate</li>
                        <li>S: slow down</li>
                        <li>A / D: steer</li>
                        <li>P: pick up hay</li>
                        <li>L: drop hay in the safe zone</li>
                        <li>R: reposition in the barn or safe zone</li>
                        <li>F / C / O: driver, chase, and orbit cameras</li>
                        <li>Arrow keys: look around</li>
                    </ul>
                    <button id="close-instructions-btn" style="
                        padding: 0.75rem 1.4rem;
                        font-size: 1rem;
                        font-weight: bold;
                        color: white;
                        background: #4caf50;
                        border: none;
                        border-radius: 8px;
                        cursor: pointer;
                    ">Back to Game</button>
                </div>
            `;
            document.body.appendChild(div);
            this._instructionsDiv = div;
            document.getElementById('close-instructions-btn').addEventListener('click', () => {
                this.hideInstructionsScreen();
            });
        }

        this._instructionsDiv.style.display = 'flex';
        this.updateHUDVisibility();
    }

    hideInstructionsScreen() {
        this.instructionsOpen = false;
        this.keys = {};

        if (this._instructionsDiv) {
            this._instructionsDiv.style.display = 'none';
        }

        this.updateHUDVisibility();
    }

    updateHUD() {
        if (!this._hud) return;
        const hp  = Math.max(0, Math.round(this.healthPoints));
        const pct = hp;
        const color = hp > 50 ? '#4caf50' : hp > 25 ? '#ff9800' : '#f44336';
        this._hud.bar.style.width     = pct + '%';
        this._hud.bar.style.background = color;
        this._hud.text.textContent    = hp + ' / 100';
        const carried = this.wagon ? this.wagon.carriedHale.length : 0;
        this._hud.hales.textContent     = '🌾 ' + carried + ' / 2';
        this._hud.delivered.textContent = '📦 Entregues: ' + this.deliveredHales;
        this._hud.time.textContent      = '⏱ ' + Math.floor(this.scoreTime) + 's';
    }

    initWorldLabels() {
        const createLabel = (text) => {
            const label = document.createElement('div');
            label.textContent = text;
            label.style.cssText = `
                position: fixed;
                transform: translate(-50%, -100%);
                padding: 0.35rem 0.65rem;
                border-radius: 999px;
                background: rgba(64, 16, 42, 0.82);
                border: 1px solid rgba(255, 89, 191, 0.75);
                color: rgb(255, 89, 191);
                font-family: sans-serif;
                font-size: 0.78rem;
                font-weight: bold;
                letter-spacing: 0.02em;
                text-shadow: 1px 1px 2px rgba(0,0,0,0.8);
                pointer-events: none;
                user-select: none;
                z-index: 998;
                white-space: nowrap;
            `;
            document.body.appendChild(label);
            return label;
        };

        this._worldLabels = {
            safeZone: createLabel('Drop the Hay Here!')
        };
    }

    projectWorldToScreen(x, y, z) {
        if (!this.camera || !this.camera.position || !this.camera.target || !this.gl?.canvas) {
            return null;
        }

        const canvas = this.gl.canvas;
        const rect = canvas.getBoundingClientRect();
        const cam = this.camera.position;
        const target = this.camera.target;
        const forward = vec3.fromValues(target[0] - cam[0], target[1] - cam[1], target[2] - cam[2]);
        const forwardLength = vec3.length(forward);

        if (forwardLength <= 0.0001) return null;
        vec3.scale(forward, forward, 1 / forwardLength);

        const worldUp = vec3.fromValues(0, 1, 0);
        let right = vec3.create();
        vec3.cross(right, forward, worldUp);

        if (vec3.length(right) <= 0.0001) {
            right = vec3.fromValues(1, 0, 0);
        } else {
            vec3.normalize(right, right);
        }

        const up = vec3.create();
        vec3.cross(up, right, forward);
        vec3.normalize(up, up);

        const toPoint = vec3.fromValues(x - cam[0], y - cam[1], z - cam[2]);
        const depth = vec3.dot(toPoint, forward);

        if (depth <= 0.1) return null;

        const aspect = canvas.width / Math.max(1, canvas.height);
        const fov = this.camera.fov || Math.PI / 4;
        const halfViewHeight = Math.tan(fov / 2) * depth;
        const halfViewWidth = halfViewHeight * aspect;
        const cameraX = vec3.dot(toPoint, right);
        const cameraY = vec3.dot(toPoint, up);
        const ndcX = cameraX / halfViewWidth;
        const ndcY = cameraY / halfViewHeight;

        if (Math.abs(ndcX) > 1.25 || Math.abs(ndcY) > 1.25) return null;

        return {
            x: rect.left + ((ndcX + 1) / 2) * rect.width,
            y: rect.top + ((1 - ndcY) / 2) * rect.height
        };
    }

    updateWorldLabel(label, worldPoint) {
        if (!label) return;

        const screenPoint = this.projectWorldToScreen(worldPoint.x, worldPoint.y, worldPoint.z);
        const visible = !!screenPoint && this.gameStarted && !this.gameOver;

        label.style.display = visible ? 'block' : 'none';
        if (!visible) return;

        label.style.left = screenPoint.x + 'px';
        label.style.top = screenPoint.y + 'px';
    }

    updateWorldLabels() {
        if (!this._worldLabels) return;

        const barnY = this.getBarnFoundationTopY() + BARN_SCALE * 8.5;
        const safeZoneY = this.getTerrainHeightAt(DROP_ZONE_X, DROP_ZONE_Z) + 3.0;

        this.updateWorldLabel(this._worldLabels.barn, {
            x: BARN_X,
            y: barnY,
            z: BARN_Z
        });
        this.updateWorldLabel(this._worldLabels.safeZone, {
            x: DROP_ZONE_X,
            y: safeZoneY,
            z: DROP_ZONE_Z
        });
    }

    displayStartScreen() {
        if (!this._startDiv) {
            const div = document.createElement('div');
            div.id = 'start-game-overlay';
            div.style.cssText = `
                position: fixed;
                inset: 0;
                background: linear-gradient(rgba(12,18,13,0.72), rgba(12,18,13,0.84));
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                font-family: sans-serif;
                color: white;
                z-index: 9999;
                text-align: center;
                user-select: none;
            `;
            div.innerHTML = `
                <h1 style="font-size:3rem; margin:0 0 0.75rem;">Barn Run</h1>
                <p style="font-size:1.1rem; line-height:1.5; max-width:520px; margin:0 0 2rem;">
                    Collect hay, deliver it to the fenced safe zone, and keep the wagon away from rocks.
                </p>
                <button id="start-game-btn" style="
                    padding: 0.8rem 2.4rem;
                    font-size: 1.15rem;
                    font-weight: bold;
                    background: #4caf50;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    box-shadow: 0 8px 24px rgba(0,0,0,0.35);
                ">Start Game</button>
                <p style="font-size:0.85rem; margin-top:1rem; opacity:0.8;">Press Enter or Space</p>
            `;
            document.body.appendChild(div);
            this._startDiv = div;

            document.getElementById('start-game-btn').addEventListener('click', () => {
                this.startGame();
            });
        }

        this._startDiv.style.display = this.gameStarted ? 'none' : 'flex';
        this.updateHUDVisibility();
    }

    displayWinScreen() {
        if (!this._winDiv) {
            const div = document.createElement('div');
            div.id = 'win-overlay';
            div.style.cssText = `
                position: fixed;
                inset: 0;
                background: linear-gradient(rgba(12,18,13,0.72), rgba(12,18,13,0.84));
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                font-family: sans-serif;
                color: white;
                z-index: 9999;
                text-align: center;
                user-select: none;
            `;
            div.innerHTML = `
                <h1 style="font-size:3rem; margin:0 0 0.75rem;">🎉 You Won!</h1>
                <p style="font-size:1.1rem; line-height:1.5; max-width:520px; margin:0 0 0.5rem;">
                    All hay has been delivered!
                </p>
                <p id="win-time" style="font-size:1.3rem; font-weight:bold; margin:0 0 2rem;">
                    Time: 0s
                </p>
                <button id="win-restart-btn" style="
                    padding: 0.8rem 2.4rem;
                    font-size: 1.15rem;
                    font-weight: bold;
                    background: #4caf50;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                    box-shadow: 0 8px 24px rgba(0,0,0,0.35);
                ">Play Again</button>
            `;
            document.body.appendChild(div);
            this._winDiv = div;

            document.getElementById('win-restart-btn').addEventListener('click', () => {
                this.resetGame();
            });
        }

        document.getElementById('win-time').textContent = `Time: ${Math.floor(this.scoreTime)}s`;
        this._winDiv.style.display = 'flex';
    }

    startGame() {
        if (this.gameStarted || this.gameOver) return;

        this.unlockAudio();
        this.gameStarted = true;
        this.keys = {};
        this.lastTime = 0;
        this.updateAmbianceMusic();

        if (this._startDiv) {
            this._startDiv.style.display = 'none';
        }

        this.updateHUDVisibility();
    }

    displayGameOverScreen() {
        if (!this._gameOverDiv) {
            const div = document.createElement('div');
            div.id = 'game-over-overlay';
            div.style.cssText = `
                position: fixed;
                inset: 0;
                background: rgba(0,0,0,0.72);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                font-family: sans-serif;
                color: white;
                z-index: 9999;
            `;
            div.innerHTML = `
                <h1 style="font-size:3rem; margin-bottom:0.5rem;">Game Over</h1>
                <p style="font-size:1.2rem; margin-bottom:2rem;">You didn't complete the mission Try again.</p>
                <button id="restart-btn" style="
                    padding: 0.75rem 2rem;
                    font-size: 1.1rem;
                    background: #e33;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                ">Restart</button>
            `;
            document.body.appendChild(div);
            this._gameOverDiv = div;

            document.getElementById('restart-btn').addEventListener('click', () => {
                this.resetGame();
            });
        }

        this._gameOverDiv.style.display = 'flex';
    }

    resetGame() {
        this.stopSound('gameOver');
        this.healthPoints = 100;
        this.gameStarted = true;
        this.gameOver = false;
        this.gameWon = false;
        this.deliveredHales = 0;
        this.scoreTime = 0;
        this.lastHaleRestore = 0;
        this.keys = {};
        this.prevRpressed = false;
        this.wagonHasHale = false;

        this.setInitialWagonPose();
        this.wagon.carriedHale = [];
        this.wagon.speed = 0;
        this.updateAmbianceMusic();

        this.generateRocks();
        this.generateHales();

        if (this._gameOverDiv) {
            this._gameOverDiv.style.display = 'none';
        }

        if (this._startDiv) {
            this._startDiv.style.display = 'none';
        }

        if (this._winDiv) {
            this._winDiv.style.display = 'none';
        }

        this.updateHUDVisibility();
    }
}

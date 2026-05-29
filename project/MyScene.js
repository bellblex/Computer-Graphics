import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';
import { MySun } from './MySun.js';
import { MyHalfSphere } from './MyHalfSphere.js';
import { MyPlane } from './MyPlane.js';
import { MyWagon } from './MyWagon.js';
import { MyBarn } from './MyBarn.js';
import { MyHale } from './MyHale.js';
import { MyFence } from './MyFence.js';
import { MyFlower } from './MyFlower.js';
import { MyGrassPatch } from './MyGrassPatch.js';
import { MyDropZone } from './MyDropZone.js';
import { MyRock } from './MyRock.js';
import { MyPath, PATH_CONTROL_POINTS, BRANCH_CONTROL_POINTS, BRANCH_AX_CONTROL_POINTS, BRANCH_XY_CONTROL_POINTS, BRANCH_Z_CONTROL_POINTS } from './MyPath.js';

const DEG_TO_RAD = Math.PI / 180;

const SKY_TEXTURE_PATH = 'textures/sky.jpg';
const CLOUD_TEXTURE_PATH = 'textures/clouds.png';
const TOP_TERRAIN_TEXTURE_PATH = 'textures/terrain_color.png';
const TOP_TERRAIN_HEIGHT_MAP_PATH = 'textures/terrain_height.png';
const UNDERSIDE_TEXTURE_PATH = 'textures/ground_bottom.svg';
const UNDERSIDE_HEIGHT_MAP_PATH = 'textures/Mountain%20Range%208k%20Height%20Map/Mountain%20Range%20Height%20Map%20PNG.png';

const TERRAIN_DIVISIONS = 160;
const CAMERA_TERRAIN_CLEARANCE = 2.5;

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
        this.initMaterials();
        this.initShaders();
        this.initObjects();

        this.setCameraView(this.cameraView);
        this.updateSunPosition();
        this.setUpdatePeriod(16);

        this.axis = new CGFaxis(this);
    }

    randHash(i, salt) {
        const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
        return s - Math.floor(s);
    }

    initSettings() {
        this.displayAxis = false;
        this.showTerrain = true;

        this.panoramaSize = 100;
        this.terrainHeightScale = 25;
        this.undersideHeightScale = 80;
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
            terrainUnderside: new CGFtexture(this, UNDERSIDE_TEXTURE_PATH),
            path: new CGFtexture(this, 'textures/road.png'),
            rock: new CGFtexture(this, 'textures/rock.png')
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
            terrainUnderside: this.createMaterial({
                ambient: [0.42, 0.38, 0.32, 1],
                diffuse: [0.72, 0.66, 0.56, 1],
                specular: [0.07, 0.065, 0.055, 1],
                emission: [0.06, 0.045, 0.03, 1],
                shininess: 10,
                texture: this.textures.terrainUnderside,
                wrapS: 'CLAMP_TO_EDGE',
                wrapT: 'CLAMP_TO_EDGE'
            })
        };

        this.pathMaterial = this.createMaterial({
            ambient: [1, 1, 1, 1],
            diffuse: [1, 1, 1, 1],
            specular: [0, 0, 0, 1],
            emission: [0, 0, 0, 1],
            shininess: 1,
            texture: this.textures.path,
            wrapS: 'REPEAT',
            wrapT: 'REPEAT'
        });

        this.controlPointMaterial = this.createMaterial({
            ambient: [0, 0, 0, 1],
            diffuse: [0, 0, 0, 1],
            specular: [0, 0, 0, 1],
            emission: [0, 0, 0, 1],
            shininess: 1
        });

        this.dropZoneMaterial = this.createMaterial({
            ambient: [1, 0, 0, 1],
            diffuse: [1, 0, 0, 1],
            specular: [0.2, 0, 0, 1],
            emission: [0.6, 0, 0, 1],
            shininess: 10
        });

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
        this.wagon = new MyWagon(this);
        this.barn = new MyBarn(this);
        this.fence = new MyFence(this);

        this.initPath();
        this.initHales();
        this.initFlowers();
        this.initGrass();
        this.initRocks();

        this.dropZone = new MyDropZone(this, 8, 64, 0.72);
        this.controlPointMarker = new MyHalfSphere(this, 0.3, 8, 4, 0);
    }

    initHales() {
        this.hale = [];
        const numHales = 30;

        for (let i = 0; i < numHales; i++) {
            const x = Math.random() * this.panoramaSize * 0.8 - this.panoramaSize * 0.4;
            const z = Math.random() * this.panoramaSize * 0.8 - this.panoramaSize * 0.4;
            this.hale.push({ obj: new MyHale(this), x, z, isPickedUp: false });
        }
    }

    initPath() {
        this.path = new MyPath(this, PATH_CONTROL_POINTS, 7.0, 24, true, 0.01);
        this.pathBranch = new MyPath(this, BRANCH_CONTROL_POINTS, 7.0, 24, false, 0.01);
        this.pathBranchAX = new MyPath(this, BRANCH_AX_CONTROL_POINTS, 7.0, 24, false, 0.01);
        this.pathBranchXY = new MyPath(this, BRANCH_XY_CONTROL_POINTS, 7.0, 24, false, 0.01);
        this.pathBranchZ = new MyPath(this, BRANCH_Z_CONTROL_POINTS, 7.0, 24, false, 0.01);
    }

    initFlowers() {
        const palette = [
            { petal: [1.00, 0.38, 0.60], center: [1.00, 0.85, 0.30] },
            { petal: [1.00, 0.50, 0.18], center: [1.00, 0.80, 0.00] }
        ];

        this.flowers = [];
        const N = 500;

        for (let i = 0; i < N; i++) {
            const t0 = this.randHash(i, 10);
            const t1 = this.randHash(i, 11);
            const t2 = this.randHash(i, 12);
            const t3 = this.randHash(i, 13);
            const t4 = this.randHash(i, 14);

            const angle = t0 * 2 * Math.PI;
            const radius = 3 + t1 * this.panoramaSize * 0.82;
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
    }

    initGrass() {
        this.grassPatches = [];
        const N = 3000;

        for (let i = 0; i < N; i++) {
            const t0 = this.randHash(i, 20);
            const t1 = this.randHash(i, 21);
            const t2 = this.randHash(i, 22);
            const t3 = this.randHash(i, 23);

            const angle = t0 * 2 * Math.PI;
            const radius = 2 + t1 * this.panoramaSize * 0.86;
            const spread = 2.25 + t3 * 2.25;
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);

            if (this.isOnPath(x, z, spread * 0.5)) continue;

            const isDead = t2 < 0.22;
            this.grassPatches.push({
                patch: new MyGrassPatch(this, {
                    bladeCount: 22 + Math.floor(t3 * 16),
                    spread,
                    height: 0.35 + t3 * 0.425,
                    isDead,
                    seed: i * 13
                }),
                x,
                z,
                isDead
            });
        }
    }

    initRocks() {
        this.rocks = [];
        const N = 40;

        for (let i = 0; i < N; i++) {
            const t0 = this.randHash(i, 30);
            const t1 = this.randHash(i, 31);
            const t2 = this.randHash(i, 32);
            const t3 = this.randHash(i, 33);

            const angle = t0 * 2 * Math.PI;
            const radius = 3 + t1 * this.panoramaSize * 0.82;
            const x = radius * Math.cos(angle);
            const z = radius * Math.sin(angle);

            if (this.isOnPath(x, z, 1.0)) continue;

            this.rocks.push({
                rock: new MyRock(this, Math.floor(t2 * 10000), 18, 10),
                x,
                z,
                scale: 0.8 + t3 * 1.2,
                rotY: t0 * Math.PI * 2
            });
        }
    }

    isOnPath(x, z, buffer = 0) {
        const threshold = 3.5 + buffer;
        const thrSq = threshold * threshold;
        const centerlines = [
            this.path.centerline,
            this.pathBranch.centerline,
            this.pathBranchAX.centerline,
            this.pathBranchXY.centerline,
            this.pathBranchZ.centerline
        ];

        for (const centerline of centerlines) {
            for (const pt of centerline) {
                const dx = x - pt.x;
                const dz = z - pt.z;
                if (dx * dx + dz * dz < thrSq) return true;
            }
        }

        return false;
    }

    isInDropZone() {
        const dx = this.wagon.position.x - (-60);
        const dz = this.wagon.position.z - 15;
        return Math.sqrt(dx * dx + dz * dz) <= 8;
    }

    checkRockCollisions() {
        if (!this.rocks || !this.wagon) return;

        for (const item of this.rocks) {
            const collisionRadius = item.scale * 1.1;
            const dx = this.wagon.position.x - item.x;
            const dz = this.wagon.position.z - item.z;
            const dist = Math.sqrt(dx * dx + dz * dz);

            if (dist > 0 && dist < collisionRadius) {
                const nx = dx / dist;
                const nz = dz / dist;
                this.wagon.position.x = item.x + nx * collisionRadius;
                this.wagon.position.z = item.z + nz * collisionRadius;
                this.wagon.onRockCollision();
            }
        }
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
        this.setCameraView(this.cameraView);
        this.updateSunPosition();
    }

    updateTerrainHeight() {
        this.terrainHeightScale = Math.max(0, this.terrainHeightScale);

        if (this.terrain) {
            this.terrain.setHeightScale(this.terrainHeightScale);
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
        this.sky = new MyHalfSphere(this, this.panoramaSize, 100, 100, overlap);
        this.cloudLayer = new MyHalfSphere(this, this.panoramaSize - 1, 120, 80, overlap);
    }

    updateTerrainSize() {
        if (this.terrain) {
            this.terrain.setSize(this.panoramaSize * 2);
            this.terrain.setCircularRadius(this.panoramaSize);
            return;
        }

        this.terrain = this.createTerrain();
    }

    createTerrain() {
        return new MyPlane(
            this,
            this.panoramaSize * 2,
            TERRAIN_DIVISIONS,
            TOP_TERRAIN_HEIGHT_MAP_PATH,
            this.terrainHeightScale,
            this.panoramaSize,
            UNDERSIDE_HEIGHT_MAP_PATH,
            this.undersideHeightScale
        );
    }

    update(t) {
        const deltaTime = t - this.lastTime;
        this.lastTime = t;

        if (deltaTime > 200 || !this.wagon) return;

        const onPath = this.isOnPath(this.wagon.position.x, this.wagon.position.z);
        const speedMult = onPath ? 1.6 : 1.0;
        this.wagon.update(deltaTime, this.keys, this.hale, speedMult, this.isInDropZone());
        this.checkRockCollisions();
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
        this.displaySun();
        this.displayCloudVolume();
        this.displayWagon();
        this.displayBarn();
        this.displayHales();
        this.displayFences();
        this.displayFlowers();
        this.displayGrass();
        this.displayDropZone();
        this.displayRocks();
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

    displayCloudVolume() {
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
        this.materials.terrainUnderside.apply();
        this.terrain.displayUnderside();
        if (wasBlending) {
            this.gl.enable(this.gl.BLEND);
        }
        this.popMatrix();
    }

    displayPath() {
        this.gl.disable(this.gl.CULL_FACE);
        this.pathMaterial.apply();

        this.gl.enable(this.gl.POLYGON_OFFSET_FILL);
        this.gl.polygonOffset(1, 1);
        this.pushMatrix(); this.pathBranch.display(); this.popMatrix();
        this.pushMatrix(); this.pathBranchAX.display(); this.popMatrix();
        this.pushMatrix(); this.pathBranchXY.display(); this.popMatrix();
        this.pushMatrix(); this.pathBranchZ.display(); this.popMatrix();
        this.gl.disable(this.gl.POLYGON_OFFSET_FILL);

        this.pushMatrix(); this.path.display(); this.popMatrix();

        this.gl.enable(this.gl.CULL_FACE);
    }

    displaySun() {
        this.pushMatrix();
        this.translate(this.sunPosition[0], this.sunPosition[1], this.sunPosition[2]);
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
        for (const haleItem of this.hale) {
            if (!haleItem.isPickedUp) {
                this.pushMatrix();
                this.translate(haleItem.x, 0, haleItem.z);
                haleItem.obj.display(haleItem.isPickedUp);
                this.popMatrix();
            }
        }
    }

    displayFlowers() {
        for (const item of this.flowers) {
            this.pushMatrix();
            this.translate(item.x, 0, item.z);
            this.rotate(item.rotY, 0, 1, 0);
            item.flower.display();
            this.popMatrix();
        }
    }

    displayFences() {
        const barnX = -78;
        const barnY = 1.3;
        const barnZ = 40;

        for (let zOffset = -6; zOffset <= 3; zOffset += 2) {
            this.pushMatrix();
            this.translate(barnX - 8, barnY - 1.3, barnZ + zOffset);
            this.rotate(Math.PI / 2, 0, 1, 0);
            this.fence.display();
            this.popMatrix();
        }

        for (let zOffset = -6; zOffset <= 3; zOffset += 2) {
            this.pushMatrix();
            this.translate(barnX + 8, barnY - 1.3, barnZ + zOffset);
            this.rotate(Math.PI / 2, 0, 1, 0);
            this.fence.display();
            this.popMatrix();
        }

        for (let xOffset = -10.5; xOffset <= 3; xOffset += 2) {
            this.pushMatrix();
            this.translate(barnX + xOffset + 4.5, barnY - 1.3, barnZ + 4);
            this.fence.display();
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
            this.pushMatrix();
            this.translate(item.x, 0, item.z);
            item.patch.display();
            this.popMatrix();
        }

        this.gl.enable(this.gl.CULL_FACE);
        this.setActiveShader(this.defaultShader);
    }

    displayRocks() {
        if (!this.rocks || !this.rockMaterial) return;

        this.setActiveShader(this.defaultShader);
        this.gl.disable(this.gl.CULL_FACE);
        this.gl.disable(this.gl.BLEND);

        for (const item of this.rocks) {
            this.rockMaterial.apply();
            this.pushMatrix();
            this.translate(item.x, 0, item.z);
            this.rotate(item.rotY, 0, 1, 0);
            this.scale(item.scale, item.scale, item.scale);
            item.rock.display();
            this.popMatrix();
        }

        this.gl.enable(this.gl.BLEND);
        this.gl.enable(this.gl.CULL_FACE);
    }

    displayDropZone() {
        this.pushMatrix();
        this.gl.enable(this.gl.POLYGON_OFFSET_FILL);
        this.gl.polygonOffset(-1, -1);
        this.dropZoneMaterial.apply();
        this.translate(-60, 0, 15);
        this.dropZone.display();
        this.gl.disable(this.gl.POLYGON_OFFSET_FILL);
        this.popMatrix();
    }
}

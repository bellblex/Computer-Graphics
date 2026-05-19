import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';
import { MySun } from './MySun.js';
import { MyHalfSphere } from './MyHalfSphere.js';
import { MyPlane } from './MyPlane.js';
import { MyRock } from './MyRock.js';
import { MyFlower } from './MyFlower.js';
import { MyGrassPatch } from './MyGrassPatch.js';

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

    // ── deterministic pseudo-random (0,1) ────────────────────────────────────
    randHash(i, salt) {
        const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
        return s - Math.floor(s);
    }

    // ── init ──────────────────────────────────────────────────────────────────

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

        this.initRocks();
        this.initFlowers();
        this.initGrass();
    }

    initRocks() {
        // 5 colour presets for visual variety (week 9: multiple textures → multiple colours)
        const rockColors = [
            [0.70, 0.68, 0.64], // light gray
            [0.55, 0.52, 0.48], // medium gray
            [0.65, 0.58, 0.44], // warm sandstone
            [0.40, 0.38, 0.36], // dark basalt
            [0.72, 0.64, 0.50], // beige limestone
        ];

        this.rocks = [];
        const N = 28;
        for (let i = 0; i < N; i++) {
            const t0 = this.randHash(i, 0);
            const t1 = this.randHash(i, 1);
            const t2 = this.randHash(i, 2);
            const t3 = this.randHash(i, 3);
            const t4 = this.randHash(i, 4);

            const angle  = t0 * 2 * Math.PI;
            const radius = 6 + t1 * this.panoramaSize * 0.78;
            const scale  = 0.8 + t2 * 1.7; // 0.8–2.5 (visible from orbit)
            const [r, g, b] = rockColors[Math.floor(t4 * rockColors.length)];

            const mat = new CGFappearance(this);
            mat.setAmbient(r * 0.28, g * 0.28, b * 0.28, 1);
            mat.setDiffuse(r, g, b, 1);
            mat.setSpecular(0.10, 0.10, 0.10, 1);
            mat.setShininess(8);

            this.rocks.push({
                mesh: new MyRock(this, 1, 6, 5, i * 37 + 5), // low-poly → angular facets
                mat,
                x:    radius * Math.cos(angle),
                z:    radius * Math.sin(angle),
                rotY: t3 * Math.PI * 2,
                scale,
            });
        }
    }

    initFlowers() {
        const palette = [
            { petal: [1.00, 0.92, 0.10], center: [1.00, 0.55, 0.00] }, // yellow
            { petal: [1.00, 0.38, 0.60], center: [1.00, 0.85, 0.30] }, // pink
            { petal: [0.72, 0.38, 1.00], center: [1.00, 0.90, 0.20] }, // purple
            { petal: [0.95, 0.95, 0.95], center: [1.00, 0.85, 0.00] }, // white
            { petal: [0.38, 0.68, 1.00], center: [1.00, 0.95, 0.80] }, // blue
            { petal: [1.00, 0.50, 0.18], center: [1.00, 0.80, 0.00] }, // orange
        ];

        this.flowers = [];
        const N = 130;
        for (let i = 0; i < N; i++) {
            const t0 = this.randHash(i, 10);
            const t1 = this.randHash(i, 11);
            const t2 = this.randHash(i, 12);
            const t3 = this.randHash(i, 13);
            const t4 = this.randHash(i, 14);

            const angle  = t0 * 2 * Math.PI;
            const radius = 3 + t1 * this.panoramaSize * 0.82;
            const col    = palette[Math.floor(t4 * palette.length)];

            this.flowers.push({
                flower: new MyFlower(this, {
                    stemHeight: 0.8 + t2 * 1.2,
                    scale:      0.9 + t3 * 1.2, // 0.9–2.1 (visible from orbit)
                    petalCount: 5 + Math.floor(t4 * 4),
                    petalColor:  col.petal,
                    centerColor: col.center,
                }),
                x:    radius * Math.cos(angle),
                z:    radius * Math.sin(angle),
                rotY: t0 * Math.PI * 2,
            });
        }
    }

    initGrass() {
        this.grassPatches = [];
        // Fewer patches but each is large and dense (baked geometry = one draw call each)
        const N = 140;
        for (let i = 0; i < N; i++) {
            const t0 = this.randHash(i, 20);
            const t1 = this.randHash(i, 21);
            const t2 = this.randHash(i, 22);
            const t3 = this.randHash(i, 23);

            const angle  = t0 * 2 * Math.PI;
            const radius = 2 + t1 * this.panoramaSize * 0.86;
            const isDead = t2 < 0.22; // ~22 % of patches are dead/dry

            this.grassPatches.push({
                patch: new MyGrassPatch(this, {
                    bladeCount: 22 + Math.floor(t3 * 16), // 22–38 blades per patch
                    spread:  4.5 + t3 * 4.5,              // 4.5–9 unit wide area
                    height:  0.70 + t3 * 0.85,            // 0.70–1.55 units tall
                    isDead,
                    seed: i * 13,
                }),
                x:    radius * Math.cos(angle),
                z:    radius * Math.sin(angle),
                isDead,
            });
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
        this.updateGroundSize();
        this.setCameraView(this.cameraView);
        this.updateSunPosition();
    }

    updateTerrainHeight() {
        this.terrainHeightScale = Math.max(0, this.terrainHeightScale);
        if (this.ground) this.ground.setHeightScale(this.terrainHeightScale);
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
        this.sky        = new MyHalfSphere(this, this.panoramaSize,     100, 100, overlap);
        this.cloudLayer = new MyHalfSphere(this, this.panoramaSize - 1, 100, 100, overlap);
    }

    updateGroundSize() {
        if (this.ground) {
            this.ground.setSize(this.panoramaSize * 2);
            return;
        }
        this.ground = new MyPlane(this, this.panoramaSize * 2, 160, GROUND_HEIGHT_MAP_PATH, this.terrainHeightScale);
    }

    // ── display ───────────────────────────────────────────────────────────────

    display() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();
        this.updateSunLight();

        if (this.displayAxis) this.axis.display();

        this.displaySky();
        this.displayClouds();
        this.displayGroundPlane();
        this.displaySun();
        this.displayRocks();
        this.displayFlowers();
        this.displayGrass();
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
        this.cloudShader.setUniformsValues({ timeFactor: performance.now() / 2000 });
        this.cloudMaterial.apply();
        this.cloudLayer.display();
        this.setActiveShader(this.defaultShader);
        this.popMatrix();
    }

    displayGroundPlane() {
        if (!this.displayGround) return;
        this.pushMatrix();
        this.groundMaterial.apply();
        this.ground.display();
        this.popMatrix();
    }

    displaySun() {
        this.pushMatrix();
        this.translate(this.sunPosition[0], this.sunPosition[1], this.sunPosition[2]);
        this.sun.display();
        this.popMatrix();
    }

    displayRocks() {
        for (const rock of this.rocks) {
            rock.mat.apply();
            this.pushMatrix();
            // Translate so the rock sits slightly into the ground (looks more natural)
            this.translate(rock.x, rock.scale * 0.38, rock.z);
            this.rotate(rock.rotY, 0, 1, 0);
            // Slightly flatten on Y so rocks look like they're resting on the ground
            this.scale(rock.scale, rock.scale * 0.68, rock.scale);
            rock.mesh.display();
            this.popMatrix();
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
}

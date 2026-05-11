import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';
import { MySun } from './MySun.js';
import { MyHalfSphere } from './MyHalfSphere.js';
import { MyPlane } from './MyPlane.js';

export class MyScene extends CGFscene {

    constructor() {
        super();
    }

    updateSunPosition() {
        const radius = Math.max(
            1,
            this.panoramaSize - this.sunSize - 2
        );
        const maxAngle = 90 - Math.asin(this.sunSize / radius) * 180 / Math.PI;
        const clampedAngle = Math.max(-maxAngle, Math.min(maxAngle, this.sunAngle));
        const angle = clampedAngle * Math.PI / 180;

        this.sunPosition = vec3.fromValues(
            radius * Math.sin(angle),
            radius * Math.cos(angle),
            0
        );

        this.updateSunLight();
    }

    updateSunLight() {
        if (this.lightMode === "Directional") {
            // WebCGF's directional light vector points from the source
            // towards the scene, so it is the inverse of the sun position.
            this.lights[0].setPosition(
                -this.sunPosition[0],
                -this.sunPosition[1],
                -this.sunPosition[2],
                0.0
            );

            this.lights[0].setAmbient(0.25, 0.22, 0.18, 1.0);
            this.lights[0].setDiffuse(1.0, 0.95, 0.75, 1.0);
            this.lights[0].setSpecular(1.0, 0.95, 0.75, 1.0);

            this.lights[0].setSpotCutOff(180);
            this.lights[0].setSpotExponent(0);
        }
        else if (this.lightMode === "Spotlight") {
            // Positional light at the visible sun. With the current scene,
            // this makes the sun translation visible on the ground plane.
            this.lights[0].setPosition(
                this.sunPosition[0],
                this.sunPosition[1],
                this.sunPosition[2],
                1.0
            );

            this.lights[0].setAmbient(0.08, 0.07, 0.05, 1.0);
            this.lights[0].setDiffuse(1.0, 0.95, 0.75, 1.0);
            this.lights[0].setSpecular(1.0, 0.95, 0.75, 1.0);

            this.lights[0].setSpotDirection(
                -this.sunPosition[0],
                -this.sunPosition[1],
                -this.sunPosition[2]
            );

            this.lights[0].setSpotCutOff(180);
            this.lights[0].setSpotExponent(0);
        }

        this.lights[0].enable();
        this.lights[0].update();
    }

    updatePanoramaSize() {
        const size = Math.max(100, this.panoramaSize);
        this.panoramaSize = size;

        this.sky = new MyHalfSphere(this, size, 100, 100);
        this.cloudLayer = new MyHalfSphere(this, size - 1, 100, 100);
        this.ground = new MyPlane(this, size * 2);

        this.updateSunPosition();
    }

    updateSunSize() {
        const size = Math.max(1, this.sunSize);
        this.sunSize = size;

        this.sun = new MySun(this, size, 48, 64);
        this.updateSunPosition();
    }

    init(application) {
        super.init(application);
        this.panoramaSize = 100;
        this.sunSize = 10;
        this.sunAngle = 0;
        this.lightMode = "Directional";

        this.camera = new CGFcamera(
            Math.PI / 4,
            0.1,
            500,
            vec3.fromValues(5, 3, 8),
            vec3.fromValues(0, 0, 0)
        );

        this.sunPosition = vec3.create();
        this.updateSunPosition();

        // Lighting - directional light simulating the sun
        this.setGlobalAmbientLight(0.1, 0.1, 0.1, 1.0);
        this.updateSunLight();

        // Axis
        this.axis = new CGFaxis(this);
        this.displayAxis = false;

        // GL options
        this.enableTextures(true);
        this.gl.clearColor(0.0, 0.0, 0.05, 1.0);
        this.gl.clearDepth(1.0);
        this.gl.enable(this.gl.DEPTH_TEST);

        this.gl.enable(this.gl.CULL_FACE);
        this.gl.cullFace(this.gl.BACK);
        this.gl.frontFace(this.gl.CCW);
        
        this.gl.enable(this.gl.BLEND);
        this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);

        // Scene objects
        this.sun = new MySun(this, this.sunSize, 48, 64);
        this.sky = new MyHalfSphere(this, this.panoramaSize, 100, 100);
        this.cloudLayer = new MyHalfSphere(this, this.panoramaSize - 1, 100, 100);
        this.ground = new MyPlane(this, this.panoramaSize * 2);

        // Scene materials and textures
        // Sky
        this.skyMaterial = new CGFappearance(this);
        this.skyMaterial.setAmbient(1, 1, 1, 1);
        this.skyMaterial.setDiffuse(1, 1, 1, 1);
        this.skyMaterial.setSpecular(0, 0, 0, 1);
        this.skyMaterial.setEmission(1, 1, 1, 1);
        this.skyMaterial.setShininess(1);

        this.skyTexture = new CGFtexture(this, "textures/sky2.jpg");
        this.skyMaterial.setTexture(this.skyTexture);
        this.skyMaterial.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');
        
        // Cloud layer
        this.cloudMaterial = new CGFappearance(this);
        this.cloudMaterial.setAmbient(1, 1, 1, 1);
        this.cloudMaterial.setDiffuse(1, 1, 1, 1);
        this.cloudMaterial.setSpecular(0, 0, 0, 1);
        this.cloudMaterial.setEmission(0, 0, 0, 1);
        this.cloudMaterial.setShininess(1);

        this.cloudTexture = new CGFtexture(this, "textures/clouds.png");
        this.cloudMaterial.setTexture(this.cloudTexture);
        this.cloudMaterial.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');

        // Ground
        this.groundMaterial = new CGFappearance(this);
        this.groundMaterial.setAmbient(0.486, 0.659, 0.357, 1);
        this.groundMaterial.setDiffuse(0.486, 0.659, 0.357, 1);
        this.groundMaterial.setSpecular(0.05, 0.05, 0.05, 1);
        this.groundMaterial.setEmission(0.02, 0.04, 0.02, 1);
        this.groundMaterial.setShininess(5);
                
        // Shaders
        this.cloudShader = new CGFshader(
            this.gl,
            "shaders/cloud_vert.glsl",
            "shaders/cloud_frag.glsl"
        );

        this.cloudShader.setUniformsValues({
            timeFactor: 0
        });

    }

    updateLights() {
        for (var i = 0; i < this.lights.length; i++)
            this.lights[i].update();
    }

    display() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();

        if (this.displayAxis) {
            this.axis.display();
        }
        this.updateSunLight();

        this.pushMatrix();
        this.skyMaterial.apply();
        this.sky.display();
        this.popMatrix();

        this.pushMatrix();
            this.setActiveShader(this.cloudShader);

            this.cloudShader.setUniformsValues({
                timeFactor: performance.now() / 2000.0
            });

            this.cloudMaterial.apply();
            this.cloudLayer.display();

            this.setActiveShader(this.defaultShader);
        this.popMatrix();

        this.pushMatrix();
            this.groundMaterial.apply();
            this.ground.display();
        this.popMatrix();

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

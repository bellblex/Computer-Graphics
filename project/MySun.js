import { CGFobject, CGFappearance, CGFshader } from "../lib/CGF.js";

/**
 * MySun
 * A UV sphere rendered with a custom GLSL shader that simulates:
 *   - animated solar plasma (FBM noise)
 *   - limb darkening
 *   - sunspot
 *
 * Shaders are loaded from:
 *   shaders/sun_vert.glsl
 *   shaders/sun_frag.glsl
 */
export class MySun extends CGFobject {

  constructor(scene, radius, stacks, slices) {
    super(scene);
    this.radius = radius;
    this.stacks = stacks;
    this.slices = slices;

    this.initBuffers();
    this.initShader();
    this.initAppearance();
  }

  // Sphere 
  initBuffers() {
    this.vertices  = [];
    this.normals   = [];
    this.texCoords = [];
    this.indices   = [];

    for (let i = 0; i <= this.stacks; i++) {
      const phi  = Math.PI * i / this.stacks;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      for (let j = 0; j <= this.slices; j++) {
        const theta = 2 * Math.PI * j / this.slices;
        const x = sinP * Math.cos(theta);
        const y = cosP;
        const z = sinP * Math.sin(theta);

        this.vertices .push(this.radius * x, this.radius * y, this.radius * z);
        this.normals  .push(x, y, z);
        this.texCoords.push(j / this.slices, i / this.stacks);
      }
    }

    for (let i = 0; i < this.stacks; i++) {
      for (let j = 0; j < this.slices; j++) {
        const a = (this.slices + 1) * i + j;
        this.indices.push(a,     a + 1,               a + this.slices + 1);
        this.indices.push(a + 1, a + this.slices + 2, a + this.slices + 1);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }

  // Shader
  initShader() {
    this.shader = new CGFshader(
      this.scene.gl,
      "shaders/sun_vert.glsl",
      "shaders/sun_frag.glsl"
    );
  }

  // Appearance
  initAppearance() {
    this.appearance = new CGFappearance(this.scene);
    this.appearance.setEmission(1.0, 0.95, 0.75, 1.0);
    this.appearance.setAmbient (0.0, 0.0, 0.0, 1.0);
    this.appearance.setDiffuse (0.0, 0.0, 0.0, 1.0);
    this.appearance.setSpecular(0.0, 0.0, 0.0, 1.0);
    this.appearance.setShininess(0);
  }

  // Display
  display() {
    this.scene.setActiveShader(this.shader);
    this.shader.setUniformsValues({ uTime: performance.now() / 1000.0 });

    this.appearance.apply();
    super.display();

    // Always restore default shader after custom drawing
    this.scene.setActiveShader(this.scene.defaultShader);
  }
}

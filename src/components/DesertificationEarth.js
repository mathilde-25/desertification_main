import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * DesertificationEarth
 * Renders a central 3D Earth with a procedural + cracked-earth desertification texture
 * for the open editorial Verified Global Data section.
 */
export class DesertificationEarth {
  constructor(containerId = 'stats-earth-canvas') {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.width = this.container.clientWidth || 420;
    this.height = this.container.clientHeight || 420;

    this.initScene();
    this.createEarth();
    this.createAtmosphere();
    this.setupResize();
    this.animate();
  }

  initScene() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(38, this.width / this.height, 0.1, 100);
    this.camera.position.set(0, 1.4, 15.8);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.45;

    // Warm sunlit desert lighting matching editorial palette
    const ambientLight = new THREE.AmbientLight(0xEAD8BE, 1.15);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFFF6E6, 2.1);
    sunLight.position.set(12, 8, 14);
    this.scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xD69A55, 0.85);
    rimLight.position.set(-14, -6, -10);
    this.scene.add(rimLight);
  }

  drawContinentPaths(ctx, w, h) {
    // Equirectangular continent silhouettes (x: 0..1 lon, y: 0..1 lat)
    const drawPoly = (pts) => {
      ctx.beginPath();
      pts.forEach(([lx, ly], idx) => {
        const px = lx * w;
        const py = ly * h;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
    };

    // Africa
    drawPoly([
      [0.47, 0.31], [0.52, 0.30], [0.56, 0.32], [0.59, 0.39],
      [0.63, 0.43], [0.60, 0.51], [0.57, 0.62], [0.54, 0.69],
      [0.51, 0.68], [0.50, 0.57], [0.47, 0.51], [0.44, 0.46],
      [0.44, 0.38]
    ]);

    // Madagascar
    drawPoly([
      [0.61, 0.58], [0.625, 0.57], [0.62, 0.64], [0.605, 0.63]
    ]);

    // Europe
    drawPoly([
      [0.46, 0.28], [0.48, 0.23], [0.51, 0.17], [0.56, 0.16],
      [0.60, 0.19], [0.58, 0.26], [0.54, 0.29], [0.49, 0.29]
    ]);

    // UK & Ireland
    drawPoly([[0.47, 0.20], [0.485, 0.19], [0.485, 0.23], [0.47, 0.23]]);

    // Asia & Middle East
    drawPoly([
      [0.57, 0.30], [0.62, 0.32], [0.65, 0.38], [0.61, 0.41],
      [0.66, 0.40], [0.71, 0.46], [0.75, 0.40], [0.79, 0.46],
      [0.83, 0.42], [0.87, 0.35], [0.91, 0.27], [0.94, 0.20],
      [0.85, 0.15], [0.72, 0.14], [0.60, 0.16], [0.58, 0.25]
    ]);

    // Southeast Asia / Indonesia
    drawPoly([[0.77, 0.49], [0.81, 0.50], [0.80, 0.54], [0.76, 0.52]]);
    drawPoly([[0.82, 0.52], [0.86, 0.53], [0.85, 0.56], [0.81, 0.55]]);

    // Australia
    drawPoly([
      [0.81, 0.60], [0.87, 0.59], [0.91, 0.63], [0.90, 0.70],
      [0.84, 0.71], [0.80, 0.67]
    ]);

    // North America
    drawPoly([
      [0.10, 0.18], [0.18, 0.15], [0.28, 0.15], [0.35, 0.20],
      [0.33, 0.27], [0.27, 0.33], [0.25, 0.40], [0.22, 0.43],
      [0.19, 0.36], [0.15, 0.29], [0.11, 0.24]
    ]);

    // Greenland
    drawPoly([[0.36, 0.08], [0.43, 0.07], [0.44, 0.15], [0.38, 0.17]]);

    // South America
    drawPoly([
      [0.26, 0.45], [0.31, 0.46], [0.36, 0.52], [0.35, 0.61],
      [0.31, 0.71], [0.28, 0.79], [0.26, 0.74], [0.26, 0.60],
      [0.24, 0.51]
    ]);
  }

  buildEarthTexture(crackedImg = null) {
    const w = 2048;
    const h = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // Muted slate-blue / warm grey ocean matching reference image
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
    oceanGrad.addColorStop(0, '#586266');
    oceanGrad.addColorStop(0.5, '#465257');
    oceanGrad.addColorStop(1, '#586266');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, w, h);

    // Offscreen landmass mask
    const landCanvas = document.createElement('canvas');
    landCanvas.width = w;
    landCanvas.height = h;
    const lctx = landCanvas.getContext('2d');

    lctx.fillStyle = '#9A825B';
    this.drawContinentPaths(lctx, w, h);

    // Subtle olive-sage vegetation in northern/temperate belts
    lctx.globalCompositeOperation = 'source-atop';
    const vegGrad = lctx.createLinearGradient(0, 0, 0, h);
    vegGrad.addColorStop(0.0, '#8A8968');
    vegGrad.addColorStop(0.24, '#7E8255');
    vegGrad.addColorStop(0.36, '#C59261');
    vegGrad.addColorStop(0.54, '#CE9B69');
    vegGrad.addColorStop(0.68, '#B68456');
    vegGrad.addColorStop(1.0, '#8A846B');
    lctx.fillStyle = vegGrad;
    lctx.fillRect(0, 0, w, h);

    // Blend cracked-earth texture onto the dryland continents
    if (crackedImg) {
      lctx.globalAlpha = 0.72;
      lctx.globalCompositeOperation = 'source-atop';
      const pattern = lctx.createPattern(crackedImg, 'repeat');
      if (pattern) {
        lctx.fillStyle = pattern;
        lctx.fillRect(0, 0, w, h);
      }
      lctx.globalAlpha = 1;
    }

    // Warm desert highlight over Sahara, Sahel, Middle East, Central Asia, Australia
    lctx.globalCompositeOperation = 'source-atop';
    const desertSpots = [
      [0.52, 0.39, 0.11, 0.08],
      [0.62, 0.36, 0.08, 0.06],
      [0.73, 0.32, 0.09, 0.06],
      [0.85, 0.65, 0.06, 0.05],
      [0.21, 0.32, 0.06, 0.05]
    ];
    desertSpots.forEach(([cx, cy, rx, ry]) => {
      const grad = lctx.createRadialGradient(
        cx * w, cy * h, 10,
        cx * w, cy * h, rx * w
      );
      grad.addColorStop(0, 'rgba(218, 162, 108, 0.55)');
      grad.addColorStop(1, 'rgba(218, 162, 108, 0)');
      lctx.fillStyle = grad;
      lctx.beginPath();
      lctx.ellipse(cx * w, cy * h, rx * w, ry * h, 0, 0, Math.PI * 2);
      lctx.fill();
    });

    // Composite landmass onto ocean
    ctx.drawImage(landCanvas, 0, 0);

    // Soft atmospheric wisps / cloud haze
    ctx.fillStyle = 'rgba(245, 236, 220, 0.09)';
    for (let i = 0; i < 18; i++) {
      const cx = ((i * 173) % w);
      const cy = ((i * 97) % (h * 0.8)) + h * 0.1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 140 + (i % 4) * 45, 22 + (i % 3) * 12, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }

  createEarth() {
    this.earthRadius = 4.55;
    const geometry = new THREE.SphereGeometry(this.earthRadius, 64, 64);

    const initialTexture = this.buildEarthTexture(null);
    this.earthMaterial = new THREE.MeshStandardMaterial({
      map: initialTexture,
      roughness: 0.86,
      metalness: 0.04,
      bumpScale: 0.08
    });

    this.earthMesh = new THREE.Mesh(geometry, this.earthMaterial);
    // Start facing Africa / Europe / Middle East like reference image
    this.earthMesh.rotation.y = -Math.PI * 0.54;
    this.earthMesh.rotation.x = 0.16;
    this.scene.add(this.earthMesh);

    // Load cracked-earth.jpg and apply it to the drylands + bump map
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const updatedTexture = this.buildEarthTexture(img);
      this.earthMaterial.map = updatedTexture;
      const bumpTex = new THREE.Texture(img);
      bumpTex.wrapS = THREE.RepeatWrapping;
      bumpTex.wrapT = THREE.RepeatWrapping;
      bumpTex.needsUpdate = true;
      this.earthMaterial.bumpMap = bumpTex;
      this.earthMaterial.needsUpdate = true;
    };
    img.src = `${import.meta.env.BASE_URL}cracked-earth.jpg`;
  }

  createAtmosphere() {
    const vertexShader = `
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    const fragmentShader = `
      varying vec3 vNormal;
      varying vec3 vPosition;
      uniform vec3 uColor;
      void main() {
        vec3 viewDir = normalize(-vPosition);
        float intensity = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 3.4);
        gl_FragColor = vec4(uColor, intensity * 0.45);
      }
    `;

    const atmoGeo = new THREE.SphereGeometry(this.earthRadius * 1.06, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uColor: { value: new THREE.Color(0xE8D4B4) }
      },
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true
    });

    this.atmosphereMesh = new THREE.Mesh(atmoGeo, atmoMat);
    this.scene.add(this.atmosphereMesh);
  }

  setupResize() {
    const onResize = () => {
      if (!this.container) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (!w || !h) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (this.controls) {
      this.controls.update();
    }
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }
}

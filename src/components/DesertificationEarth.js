import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * DesertificationEarth
 * Renders an interactive 3D Earth in Three.js using the uploaded globe image
 * projected onto a sphere, preserving size and OrbitControls interactivity.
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
    this.renderer.toneMappingExposure = 1.05;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.45;

    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 1.55);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFFF8EC, 1.25);
    sunLight.position.set(12, 8, 14);
    this.scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xA6C8EB, 0.45);
    rimLight.position.set(-14, -6, -10);
    this.scene.add(rimLight);
  }

  /**
   * Projects the circular globe photo onto an equirectangular canvas texture
   * so it wraps seamlessly around the 3D SphereGeometry without white edges.
   */
  projectGlobeToEquirectangular(img) {
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = srcW;
    srcCanvas.height = srcH;
    const sctx = srcCanvas.getContext('2d');
    sctx.drawImage(img, 0, 0, srcW, srcH);
    const srcData = sctx.getImageData(0, 0, srcW, srcH).data;

    // Globe circle center and radius in public/earth-globe.jpg (1024x682)
    const cx = srcW * (504 / 1024);
    const cy = srcH * (345 / 682);
    const radius = Math.min(srcW * (288 / 1024), srcH * (288 / 682));

    const dstW = 1024;
    const dstH = 512;
    const dstCanvas = document.createElement('canvas');
    dstCanvas.width = dstW;
    dstCanvas.height = dstH;
    const dctx = dstCanvas.getContext('2d');
    const dstImage = dctx.createImageData(dstW, dstH);
    const dstData = dstImage.data;

    for (let py = 0; py < dstH; py++) {
      const lat = (0.5 - py / dstH) * Math.PI;
      const cosLat = Math.cos(lat);
      const sinLat = Math.sin(lat);

      for (let px = 0; px < dstW; px++) {
        const lon = (px / dstW - 0.5) * 2 * Math.PI;
        const sx = cosLat * Math.sin(lon);
        const sy = sinLat;

        const u = Math.max(0, Math.min(srcW - 1, Math.round(cx + sx * radius)));
        const v = Math.max(0, Math.min(srcH - 1, Math.round(cy - sy * radius)));

        const srcIdx = (v * srcW + u) * 4;
        const dstIdx = (py * dstW + px) * 4;

        dstData[dstIdx] = srcData[srcIdx];
        dstData[dstIdx + 1] = srcData[srcIdx + 1];
        dstData[dstIdx + 2] = srcData[srcIdx + 2];
        dstData[dstIdx + 3] = 255;
      }
    }

    dctx.putImageData(dstImage, 0, 0);

    const texture = new THREE.CanvasTexture(dstCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;
    return texture;
  }

  createEarth() {
    this.earthRadius = 4.55;
    const geometry = new THREE.SphereGeometry(this.earthRadius, 64, 64);

    this.earthMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.05
    });

    this.earthMesh = new THREE.Mesh(geometry, this.earthMaterial);
    // Align u = 0.5 (front hemisphere of globe image) toward +Z camera
    this.earthMesh.rotation.y = -Math.PI / 2;
    this.scene.add(this.earthMesh);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.earthMaterial.map = this.projectGlobeToEquirectangular(img);
      this.earthMaterial.needsUpdate = true;
    };
    img.src = `${import.meta.env.BASE_URL}earth-globe.jpg`;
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
        float intensity = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 3.6);
        gl_FragColor = vec4(uColor, intensity * 0.42);
      }
    `;

    const atmoGeo = new THREE.SphereGeometry(this.earthRadius * 1.055, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uColor: { value: new THREE.Color(0x9BC7F0) }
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

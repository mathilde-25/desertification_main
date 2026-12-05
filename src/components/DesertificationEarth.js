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

  createEarth() {
    this.earthRadius = 4.55;
    const geometry = new THREE.SphereGeometry(this.earthRadius, 64, 64);

    this.earthMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.05
    });

    this.earthMesh = new THREE.Mesh(geometry, this.earthMaterial);
    // Align u = 0.5 (Prime Meridian / Atlantic-Africa) toward +Z camera
    this.earthMesh.rotation.y = -Math.PI / 2;
    this.scene.add(this.earthMesh);

    const loader = new THREE.TextureLoader();
    loader.load(`${import.meta.env.BASE_URL}earth-globe.jpg`, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      this.earthMaterial.map = texture;
      this.earthMaterial.needsUpdate = true;
    });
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

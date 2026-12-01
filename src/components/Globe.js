import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { HOTSPOT_COUNTRIES } from '../data/desertificationData.js';
import anim from '../utils/anim.js';

export class DesertificationGlobe {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.options = Object.assign({
      onSelectCountry: () => {},
      onHoverCountry: () => {}
    }, options);

    this.width = this.container.clientWidth;
    this.height = this.container.clientHeight;
    this.activeYear = '2019'; // '2015' or '2019'
    this.hotspots = [];
    this.arcs = [];
    this.hoveredHotspot = null;
    this.selectedHotspot = null;
    this.isTransitioning = false;

    this.mouse = new THREE.Vector2(-1000, -1000);
    this.targetMouse = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();

    this.initScene();
    this.createAtmosphere();
    this.createEarth();
    this.createStarfield();
    this.createHotspots();
    this.createConnectingArcs();
    this.setupEvents();
    this.animate();
  }

  initScene() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 1000);
    this.camera.position.set(0, 5, 24);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.container.appendChild(this.renderer.domElement);

    // Orbit Controls with smooth damping (Ventaris fluidity)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enablePan = false;
    this.controls.minDistance = 11;
    this.controls.maxDistance = 35;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.6;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x403224, 1.4);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFFF3DB, 2.2);
    sunLight.position.set(20, 15, 20);
    this.scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xE5B887, 1.5);
    rimLight.position.set(-20, -10, -15);
    this.scene.add(rimLight);
  }

  // Generate procedural high-detail Earth texture
  generateEarthTextures() {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Deep ocean base
    const oceanGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    oceanGradient.addColorStop(0, '#040A18');
    oceanGradient.addColorStop(0.5, '#07152B');
    oceanGradient.addColorStop(1, '#040A18');
    ctx.fillStyle = oceanGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Stylized continental landmasses with drylands highlighted
    ctx.fillStyle = '#0F2547'; // General land
    
    // Draw continents simplified representation with land contours
    const continents = [
      // Africa
      { x: 950, y: 350, w: 260, h: 380 },
      // Eurasia
      { x: 920, y: 150, w: 680, h: 320 },
      // North America
      { x: 250, y: 160, w: 420, h: 300 },
      // South America
      { x: 480, y: 480, w: 240, h: 390 },
      // Australia
      { x: 1580, y: 580, w: 240, h: 220 }
    ];

    continents.forEach(c => {
      ctx.beginPath();
      ctx.ellipse(c.x + c.w / 2, c.y + c.h / 2, c.w / 2, c.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw arid / desertification belts in warm sand ochre
    ctx.fillStyle = '#C2844D'; // Arid zone sand
    const drylandZones = [
      // Sahara & Sahel
      { x: 960, y: 360, w: 240, h: 110 },
      // Middle East & Central Asia
      { x: 1160, y: 300, w: 240, h: 100 },
      // Gobi Desert
      { x: 1420, y: 260, w: 180, h: 80 },
      // Australian Outback
      { x: 1620, y: 620, w: 180, h: 130 },
      // Atacama & Patagonian Steppe
      { x: 530, y: 640, w: 80, h: 190 },
      // North American Southwest / Sonora
      { x: 340, y: 320, w: 120, h: 90 }
    ];

    drylandZones.forEach(z => {
      ctx.beginPath();
      ctx.ellipse(z.x + z.w / 2, z.y + z.h / 2, z.w / 2, z.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Add longitudinal & latitudinal grid lines (subtle telemetry aesthetic)
    ctx.strokeStyle = 'rgba(229, 184, 135, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }

  createEarth() {
    this.earthRadius = 8;
    const geometry = new THREE.SphereGeometry(this.earthRadius, 64, 64);

    const earthTexture = this.generateEarthTextures();

    const material = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.65,
      metalness: 0.25,
      bumpScale: 0.08
    });

    this.earthMesh = new THREE.Mesh(geometry, material);
    this.scene.add(this.earthMesh);

    // Glowing equator coordinate ring
    const ringGeo = new THREE.RingGeometry(this.earthRadius + 0.02, this.earthRadius + 0.06, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xE5B887,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.2
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    this.earthMesh.add(ringMesh);
  }

  createAtmosphere() {
    // Custom GLSL Fresnel Atmospheric Rim Glow Shader
    const atmosphereVertexShader = `
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const atmosphereFragmentShader = `
      varying vec3 vNormal;
      varying vec3 vPosition;
      uniform vec3 uColor;
      void main() {
        vec3 viewDir = normalize(-vPosition);
        float intensity = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 3.2);
        gl_FragColor = vec4(uColor, intensity * 0.85);
      }
    `;

    const atmosphereGeometry = new THREE.SphereGeometry(8.5, 64, 64);
    const atmosphereMaterial = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      uniforms: {
        uColor: { value: new THREE.Color(0xE5B887) } // Sand gold atmosphere rim
      },
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true
    });

    this.atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    this.scene.add(this.atmosphereMesh);
  }

  createStarfield() {
    const starCount = 800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const radius = 60 + Math.random() * 80;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      // Mix warm amber and dust motes
      const isWarm = Math.random() > 0.4;
      colors[i * 3] = isWarm ? 0.75 : 0.6;
      colors[i * 3 + 1] = isWarm ? 0.55 : 0.48;
      colors[i * 3 + 2] = isWarm ? 0.32 : 0.28;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 1.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.35
    });

    this.starfield = new THREE.Points(geometry, material);
    this.scene.add(this.starfield);
  }

  // Convert lat/lng to 3D Cartesian coordinates
  latLngToVector3(lat, lng, radius = this.earthRadius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  }

  createHotspots() {
    this.hotspotGroup = new THREE.Group();
    this.earthMesh.add(this.hotspotGroup);

    HOTSPOT_COUNTRIES.forEach((country) => {
      const position = this.latLngToVector3(country.lat, country.lng, this.earthRadius);
      const normal = position.clone().normalize();

      // Pin Container
      const pinObj = new THREE.Group();
      pinObj.position.copy(position);
      pinObj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      pinObj.userData = { country };

      // Base pulsing ring
      const ringGeo = new THREE.RingGeometry(0.12, 0.28, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(country.color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      pinObj.add(ringMesh);

      // Light Pillar Stem
      const stemHeight = 0.8;
      const stemGeo = new THREE.CylinderGeometry(0.02, 0.02, stemHeight, 8);
      const stemMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(country.color),
        transparent: true,
        opacity: 0.75
      });
      const stemMesh = new THREE.Mesh(stemGeo, stemMat);
      stemMesh.position.y = stemHeight / 2;
      pinObj.add(stemMesh);

      // Beacon Top Sphere
      const beaconGeo = new THREE.SphereGeometry(0.1, 16, 16);
      const beaconMat = new THREE.MeshBasicMaterial({
        color: 0xFFFFFF
      });
      const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
      beaconMesh.position.y = stemHeight;
      pinObj.add(beaconMesh);

      // Clickable Hitbox (Invisible enlarged sphere for effortless picking)
      const hitGeo = new THREE.SphereGeometry(0.45, 8, 8);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = stemHeight / 2;
      hitMesh.userData = { country, parentPin: pinObj };
      pinObj.add(hitMesh);

      this.hotspotGroup.add(pinObj);
      this.hotspots.push({
        pinObj,
        hitMesh,
        ringMesh,
        stemMesh,
        country,
        baseScale: 1
      });
    });
  }

  // 3D Connecting Arcs showing transnational degradation pathways
  createConnectingArcs() {
    const arcConnections = [
      { from: 'niger-sahel', to: 'chad-basin', color: 0xE06D53 },
      { from: 'mali', to: 'niger-sahel', color: 0xE06D53 },
      { from: 'sudan', to: 'chad-basin', color: 0xE8A355 },
      { from: 'uzbekistan-aral', to: 'iran', color: 0xE06D53 },
      { from: 'spain-med', to: 'mali', color: 0xE8A355 }
    ];

    arcConnections.forEach(conn => {
      const fromCountry = HOTSPOT_COUNTRIES.find(c => c.id === conn.from);
      const toCountry = HOTSPOT_COUNTRIES.find(c => c.id === conn.to);
      if (!fromCountry || !toCountry) return;

      const p1 = this.latLngToVector3(fromCountry.lat, fromCountry.lng, this.earthRadius);
      const p2 = this.latLngToVector3(toCountry.lat, toCountry.lng, this.earthRadius);

      // Compute midpoint elevated above surface
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      const distance = p1.distanceTo(p2);
      mid.normalize().multiplyScalar(this.earthRadius + distance * 0.28);

      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const points = curve.getPoints(50);
      const geometry = new THREE.BufferGeometry().setFromPoints(points);

      const material = new THREE.LineBasicMaterial({
        color: conn.color,
        transparent: true,
        opacity: 0.45,
        linewidth: 1.5
      });

      const line = new THREE.Line(geometry, material);
      this.earthMesh.add(line);
      this.arcs.push({ curve, line });
    });
  }

  // Smooth camera fly-to a target country (Ventaris signature transition)
  flyToCountry(country) {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    this.controls.autoRotate = false;

    const targetPos = this.latLngToVector3(country.lat, country.lng, this.earthRadius);
    const cameraTarget = targetPos.clone().normalize().multiplyScalar(17);

    // Animate camera position smoothly
    anim({
      targets: this.camera.position,
      x: cameraTarget.x,
      y: cameraTarget.y,
      z: cameraTarget.z,
      duration: 1800,
      ease: 'inOutCubic',
      update: () => {
        this.camera.lookAt(0, 0, 0);
      },
      complete: () => {
        this.isTransitioning = false;
        this.selectedHotspot = country;
        if (this.options.onSelectCountry) {
          this.options.onSelectCountry(country);
        }
      }
    });

    // Animate controls target to center
    anim({
      targets: this.controls.target,
      x: 0,
      y: 0,
      z: 0,
      duration: 1800,
      ease: 'inOutCubic'
    });
  }

  resetGlobalView() {
    this.selectedHotspot = null;
    this.controls.autoRotate = true;

    anim({
      targets: this.camera.position,
      x: 0,
      y: 5,
      z: 24,
      duration: 1500,
      ease: 'inOutCubic',
      complete: () => {
        if (this.options.onSelectCountry) {
          this.options.onSelectCountry(null);
        }
      }
    });
  }

  setActiveYear(year) {
    this.activeYear = year;
    const is2019 = year === '2019';

    this.hotspots.forEach(h => {
      const percentage = is2019 ? parseInt(h.country.degraded2019) : parseInt(h.country.degraded2015);
      const targetScale = (percentage / 50) * 1.25;

      anim({
        targets: h.ringMesh.scale,
        x: targetScale,
        y: targetScale,
        z: targetScale,
        duration: 800,
        ease: 'outElastic(1, .6)'
      });

      anim({
        targets: h.stemMesh.scale,
        y: is2019 ? 1.4 : 0.9,
        duration: 800,
        ease: 'outBack'
      });
    });
  }

  setupEvents() {
    window.addEventListener('resize', () => {
      this.width = this.container.clientWidth;
      this.height = this.container.clientHeight;
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.width, this.height);
    });

    this.container.addEventListener('mousemove', (e) => {
      const rect = this.container.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / this.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / this.height) * 2 + 1;

      // Parallax mouse tilt
      this.targetMouse.x = this.mouse.x * 0.3;
      this.targetMouse.y = this.mouse.y * 0.3;

      this.checkRaycast(e);
    });

    this.container.addEventListener('click', (e) => {
      const rect = this.container.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / this.width) * 2 - 1,
        -((e.clientY - rect.top) / this.height) * 2 + 1
      );
      this.raycaster.setFromCamera(mouse, this.camera);
      const hitObjects = this.hotspots.map(h => h.hitMesh);
      const intersects = this.raycaster.intersectObjects(hitObjects);

      if (intersects.length > 0) {
        const country = intersects[0].object.userData.country;
        this.flyToCountry(country);
      }
    });

    // Pause auto-rotation when user actively interacts
    this.controls.addEventListener('start', () => {
      this.controls.autoRotate = false;
    });
  }

  checkRaycast(e) {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const hitObjects = this.hotspots.map(h => h.hitMesh);
    const intersects = this.raycaster.intersectObjects(hitObjects);

    if (intersects.length > 0) {
      const country = intersects[0].object.userData.country;
      if (this.hoveredHotspot !== country) {
        this.hoveredHotspot = country;
        this.container.style.cursor = 'pointer';
        if (this.options.onHoverCountry) {
          this.options.onHoverCountry(country, e.clientX, e.clientY);
        }
      }
    } else {
      if (this.hoveredHotspot) {
        this.hoveredHotspot = null;
        this.container.style.cursor = 'grab';
        if (this.options.onHoverCountry) {
          this.options.onHoverCountry(null);
        }
      }
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const time = performance.now() * 0.001;

    // Pulse hotspot rings
    this.hotspots.forEach((h, index) => {
      const pulse = 1 + Math.sin(time * 3 + index) * 0.15;
      h.ringMesh.scale.x = pulse * h.baseScale;
      h.ringMesh.scale.y = pulse * h.baseScale;
    });

    // Starfield gentle rotation
    if (this.starfield) {
      this.starfield.rotation.y = time * 0.02;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

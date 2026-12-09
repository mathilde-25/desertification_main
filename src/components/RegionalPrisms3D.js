import * as THREE from 'three';

/**
 * RegionalPrisms3D
 * Renders UNCCD regional land degradation statistics as 3D rectangular prisms
 * ordered from lowest (left) to highest (right) with smooth height & position
 * transitions synchronized to the 2015–2019 timeline.
 */
export class RegionalPrisms3D {
  constructor(containerId, labelsLayerId, data, onSelectRegion) {
    this.container = document.getElementById(containerId);
    this.labelsLayer = document.getElementById(labelsLayerId);
    if (!this.container || !this.labelsLayer) return;

    this.data = data;
    this.onSelectRegion = onSelectRegion;
    this.currentYear = 2015;
    this.selectedIndex = 2; // Sub-Saharan Africa default
    this.maxScalePct = 26;
    this.maxPrismHeight = 5.9;
    this.minPrismHeight = 0.85;

    this.width = this.container.clientWidth || 1000;
    this.height = this.container.clientHeight || 460;

    // Color ramp aligned with the site's warm natural palette (lowest -> highest)
    this.rankPalette = [
      0x64734d, // sage
      0x7c8653, // olive sage
      0xb68a4c, // warm ochre
      0xd69a55, // sand
      0xc47b43, // amber terracotta
      0xb3693b, // terracotta
      0x8f4725  // deep terracotta
    ];

    this.initScene();
    this.createPrisms();
    this.setYear(2015, true);
    this.setupResize();
    this.animate();
  }

  initScene() {
    this.scene = new THREE.Scene();

    const aspect = this.width / this.height;
    this.camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 100);
    this.updateCameraForAspect(aspect);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Subtle three-point lighting for crisp front / side / top face separation
    const ambient = new THREE.AmbientLight(0xfff6e5, 1.35);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.55);
    keyLight.position.set(8, 14, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const sideLight = new THREE.DirectionalLight(0xf6eac4, 0.65);
    sideLight.position.set(-12, 6, 4);
    this.scene.add(sideLight);

    const rimLight = new THREE.DirectionalLight(0xd69a55, 0.45);
    rimLight.position.set(0, 4, -10);
    this.scene.add(rimLight);

    // Subtle ground shadow receiver
    const groundGeo = new THREE.PlaneGeometry(26, 10);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.14 });
    this.ground = new THREE.Mesh(groundGeo, groundMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = 0;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);
  }

  createPrisms() {
    this.prisms = [];
    // Base unit box shifted up by 0.5 so scale.y grows upward from y = 0
    const baseGeo = new THREE.BoxGeometry(1.42, 1, 1.42);
    baseGeo.translate(0, 0.5, 0);

    this.data.forEach((item, dataIdx) => {
      const material = new THREE.MeshStandardMaterial({
        color: this.rankPalette[0],
        roughness: 0.36,
        metalness: 0.08
      });

      const mesh = new THREE.Mesh(baseGeo, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      // Subtle crisp edge highlight on top/sides
      const edgesGeo = new THREE.EdgesGeometry(baseGeo);
      const edgesMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.22
      });
      const edges = new THREE.LineSegments(edgesGeo, edgesMat);
      mesh.add(edges);

      // Create corresponding HTML callout label above the prism
      const labelEl = document.createElement('button');
      labelEl.type = 'button';
      labelEl.className = `prism-callout ${dataIdx === this.selectedIndex ? 'is-selected' : ''}`;
      labelEl.dataset.index = String(dataIdx);
      labelEl.innerHTML = `
        <span class="prism-callout-pct">0%</span>
        <span class="prism-callout-name">${this.formatShortName(item.region)}</span>
        <span class="prism-callout-stem" aria-hidden="true"></span>
      `;
      labelEl.addEventListener('click', () => {
        this.selectRegion(dataIdx);
      });
      this.labelsLayer.appendChild(labelEl);

      // Base rank badge on front floor
      const rankEl = document.createElement('span');
      rankEl.className = 'prism-rank-badge';
      rankEl.textContent = '01';
      this.labelsLayer.appendChild(rankEl);

      this.prisms.push({
        dataIdx,
        item,
        mesh,
        material,
        labelEl,
        pctEl: labelEl.querySelector('.prism-callout-pct'),
        rankEl,
        currentX: 0,
        targetX: 0,
        currentHeight: 1,
        targetHeight: 1,
        currentPct: item.y2015,
        targetPct: item.y2015,
        currentColor: new THREE.Color(this.rankPalette[0]),
        targetColor: new THREE.Color(this.rankPalette[0]),
        rank: 0
      });
    });
  }

  formatShortName(region) {
    // Preserve full dataset names cleanly in two-line compact labels
    return region;
  }

  selectRegion(dataIdx) {
    this.selectedIndex = dataIdx;
    this.prisms.forEach((p) => {
      p.labelEl.classList.toggle('is-selected', p.dataIdx === dataIdx);
    });
    if (this.onSelectRegion) {
      this.onSelectRegion(dataIdx);
    }
  }

  getSlotSpacing() {
    if (this.width >= 640) return 2.75;
    return Math.min(1.95, Math.max(0.9, (1.95 * this.width) / 350));
  }

  setYear(year, immediate = false) {
    this.currentYear = year;
    const progress = Math.min(1, Math.max(0, (year - 2015) / 4));

    // Compute exact interpolated value for each region and sort lowest -> highest
    const entries = this.prisms.map((p) => {
      const pct = p.item.y2015 + (p.item.y2019 - p.item.y2015) * progress;
      return { prism: p, pct };
    });

    entries.sort((a, b) => a.pct - b.pct);

    const spacing = this.getSlotSpacing();
    const halfSpan = ((entries.length - 1) * spacing) / 2;

    entries.forEach((entry, rankIdx) => {
      const { prism, pct } = entry;
      const height =
        this.minPrismHeight +
        (pct / this.maxScalePct) * (this.maxPrismHeight - this.minPrismHeight);

      prism.rank = rankIdx;
      prism.targetX = rankIdx * spacing - halfSpan;
      prism.targetHeight = height;
      prism.targetPct = pct;
      prism.targetColor.setHex(this.rankPalette[rankIdx] || 0xa65f37);
      prism.rankEl.textContent = String(rankIdx + 1).padStart(2, '0');

      if (immediate) {
        prism.currentX = prism.targetX;
        prism.currentHeight = prism.targetHeight;
        prism.currentPct = prism.targetPct;
        prism.currentColor.copy(prism.targetColor);
        prism.mesh.position.x = prism.currentX;
        prism.mesh.scale.y = prism.currentHeight;
        prism.material.color.copy(prism.currentColor);
      }
    });
  }

  updateLabels() {
    const tempVec = new THREE.Vector3();
    const baseVec = new THREE.Vector3();

    this.prisms.forEach((p) => {
      // Top-center of the prism for callout label
      tempVec.set(p.mesh.position.x, p.currentHeight + 0.14, 0);
      tempVec.project(this.camera);

      const x = (tempVec.x * 0.5 + 0.5) * this.width;
      const y = (-tempVec.y * 0.5 + 0.5) * this.height;
      const labelX = this.width < 640
        ? THREE.MathUtils.clamp(x, p.labelEl.offsetWidth / 2, this.width - p.labelEl.offsetWidth / 2)
        : x;

      // Alternate slight stem offset on adjacent columns on narrow screens to avoid label collision
      const stemBoost = this.width < 640
        ? (p.rank % 3) * 26
        : (p.rank % 2 === 1 && p.currentHeight < 2.6 ? 18 : 0);

      p.labelEl.style.transform = `translate(${labelX}px, ${y - stemBoost}px) translate(-50%, -100%)`;
      p.pctEl.textContent = `${p.currentPct.toFixed(2).replace(/\.00$/, '')}%`;

      // Base-front position for rank number (01..07)
      baseVec.set(p.mesh.position.x, 0.25, 0.74);
      baseVec.project(this.camera);
      const bx = (baseVec.x * 0.5 + 0.5) * this.width;
      const by = (-baseVec.y * 0.5 + 0.5) * this.height;
      p.rankEl.style.transform = `translate(${bx}px, ${by}px) translate(-50%, -50%)`;
    });
  }

  updateCameraForAspect(aspect) {
    if (aspect < 1.35) {
      const zDist = Math.min(34, 20.6 * (1.42 / Math.max(0.68, aspect)));
      const xOffset = aspect < 1.0 ? -2.4 : -4.2;
      this.camera.position.set(xOffset, 5.6, zDist);
      this.camera.lookAt(0, 2.55, 0);
    } else {
      this.camera.position.set(-5.4, 5.8, 20.6);
      this.camera.lookAt(0, 2.35, 0);
    }
  }

  setupResize() {
    const onResize = () => {
      if (!this.container) return;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (!w || !h) return;
      this.width = w;
      this.height = h;
      this.camera.aspect = w / h;
      this.updateCameraForAspect(w / h);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.setYear(this.currentYear, false);
    };
    window.addEventListener('resize', onResize, { passive: true });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const ease = 0.11;
    this.prisms.forEach((p) => {
      p.currentX += (p.targetX - p.currentX) * ease;
      p.currentHeight += (p.targetHeight - p.currentHeight) * ease;
      p.currentPct += (p.targetPct - p.currentPct) * ease;
      p.currentColor.lerp(p.targetColor, ease);

      p.mesh.position.x = p.currentX;
      p.mesh.scale.y = p.currentHeight;
      p.material.color.copy(p.currentColor);
    });

    this.updateLabels();
    this.renderer.render(this.scene, this.camera);
  }
}

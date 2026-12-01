import anim from '../utils/anim.js';

export class FlowMap {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.nodes = [];
    this.connections = [];
    this.currentStep = 0;
    this.time = 0;

    this.resize();
    this.initGraph();
    this.initParticles();
    this.setupEvents();
    this.animate();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height || 520;
    this.canvas.width = this.width * window.devicePixelRatio;
    this.canvas.height = this.height * window.devicePixelRatio;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }

  initGraph() {
    const w = this.width;
    const h = this.height;

    // Defined ecological and geographic nodes across transboundary corridors
    this.nodes = [
      { id: 'rainforest', name: 'Intact Savannah / Grassland', x: w * 0.18, y: h * 0.35, r: 14, type: 'healthy' },
      { id: 'arable', name: 'Rain-fed Croplands', x: w * 0.42, y: h * 0.28, r: 16, type: 'vulnerable' },
      { id: 'dryland-frontier', name: 'Arid Transition Fringe', x: w * 0.62, y: h * 0.48, r: 18, type: 'degraded' },
      { id: 'desert', name: 'Expanding Hyper-Arid Core', x: w * 0.82, y: h * 0.38, r: 22, type: 'hyper-arid' },
      { id: 'aquifer', name: 'Subsurface Aquifer Basin', x: w * 0.35, y: h * 0.75, r: 15, type: 'water' },
      { id: 'city', name: 'Urban & Displacement Hub', x: w * 0.78, y: h * 0.78, r: 16, type: 'settlement' }
    ];

    // Transnational border lines (represented as stylized dashed barriers)
    this.borders = [
      { x1: w * 0.52, y1: h * 0.1, x2: w * 0.52, y2: h * 0.9, label: 'National Frontier Alpha' },
      { x1: w * 0.72, y1: h * 0.08, x2: w * 0.70, y2: h * 0.92, label: 'Cross-Border Arid Belt' }
    ];

    // Flow pathways connecting nodes
    this.connections = [
      { from: 'rainforest', to: 'arable', curve: -0.15, primary: true },
      { from: 'arable', to: 'dryland-frontier', curve: 0.12, primary: true },
      { from: 'dryland-frontier', to: 'desert', curve: -0.2, primary: true },
      { from: 'aquifer', to: 'arable', curve: 0.18, primary: false },
      { from: 'arable', to: 'city', curve: 0.25, primary: false },
      { from: 'dryland-frontier', to: 'city', curve: -0.1, primary: true }
    ];
  }

  initParticles() {
    this.particles = [];
    const count = 120;

    for (let i = 0; i < count; i++) {
      const conn = this.connections[Math.floor(Math.random() * this.connections.length)];
      this.particles.push({
        conn,
        progress: Math.random(),
        speed: 0.002 + Math.random() * 0.004,
        size: 1.5 + Math.random() * 2.5,
        alpha: 0.4 + Math.random() * 0.6,
        type: Math.random() > 0.5 ? 'sand' : 'moisture' // sand vs moisture
      });
    }
  }

  setStep(stepIndex) {
    if (this.currentStep === stepIndex) return;
    this.currentStep = stepIndex;

    // Animate node radii and states using Anime.js
    const targetDegradedR = stepIndex >= 2 ? 30 : 18;
    const targetDesertR = stepIndex >= 2 ? 36 : 22;

    anim({
      targets: this.nodes.find(n => n.id === 'dryland-frontier'),
      r: targetDegradedR,
      duration: 1000,
      ease: 'outElastic(1, .8)'
    });

    anim({
      targets: this.nodes.find(n => n.id === 'desert'),
      r: targetDesertR,
      duration: 1000,
      ease: 'outElastic(1, .8)'
    });
  }

  setupEvents() {
    window.addEventListener('resize', () => {
      this.resize();
      this.initGraph();
      this.initParticles();
    });
  }

  // Calculate coordinates along quadratic bezier curve
  getPointOnCurve(p0, p1, curveFactor, t) {
    const mx = (p0.x + p1.x) / 2;
    const my = (p0.y + p1.y) / 2;
    // Normal vector
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const cx = mx - dy * curveFactor;
    const cy = my + dx * curveFactor;

    // Quadratic bezier: (1-t)^2 * p0 + 2(1-t)t * c + t^2 * p1
    const x = Math.pow(1 - t, 2) * p0.x + 2 * (1 - t) * t * cx + Math.pow(t, 2) * p1.x;
    const y = Math.pow(1 - t, 2) * p0.y + 2 * (1 - t) * t * cy + Math.pow(t, 2) * p1.y;
    return { x, y };
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Draw stylized background grid
    this.ctx.strokeStyle = 'rgba(229, 184, 135, 0.05)';
    this.ctx.lineWidth = 1;
    for (let x = 0; x < this.width; x += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.height);
      this.ctx.stroke();
    }
    for (let y = 0; y < this.height; y += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.width, y);
      this.ctx.stroke();
    }

    // Draw International Borders (Shirley Wu data crossing aesthetics)
    this.borders.forEach(b => {
      this.ctx.beginPath();
      this.ctx.setLineDash([6, 6]);
      this.ctx.strokeStyle = 'rgba(229, 184, 135, 0.3)';
      this.ctx.lineWidth = 1.5;
      this.ctx.moveTo(b.x1, b.y1);
      this.ctx.lineTo(b.x2, b.y2);
      this.ctx.stroke();
      this.ctx.setLineDash([]);

      // Label on border
      this.ctx.fillStyle = 'rgba(229, 184, 135, 0.5)';
      this.ctx.font = '10px "Space Mono", monospace';
      this.ctx.fillText(b.label, b.x1 + 6, b.y1 + 20);
    });

    // Draw connection lines
    this.connections.forEach(conn => {
      const fromNode = this.nodes.find(n => n.id === conn.from);
      const toNode = this.nodes.find(n => n.id === conn.to);
      if (!fromNode || !toNode) return;

      const p0 = { x: fromNode.x, y: fromNode.y };
      const p1 = { x: toNode.x, y: toNode.y };
      const mx = (p0.x + p1.x) / 2;
      const my = (p0.y + p1.y) / 2;
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const cx = mx - dy * conn.curve;
      const cy = my + dx * conn.curve;

      this.ctx.beginPath();
      this.ctx.moveTo(p0.x, p0.y);
      this.ctx.quadraticCurveTo(cx, cy, p1.x, p1.y);
      this.ctx.strokeStyle = 'rgba(12, 30, 61, 0.8)';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();

      // Subtle glow overlay on lines
      this.ctx.strokeStyle = 'rgba(229, 184, 135, 0.15)';
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
    });

    // Update and draw flowing data particles moving across borders
    this.particles.forEach(p => {
      p.progress += p.speed;
      if (p.progress > 1) {
        p.progress = 0;
        p.conn = this.connections[Math.floor(Math.random() * this.connections.length)];
      }

      const fromNode = this.nodes.find(n => n.id === p.conn.from);
      const toNode = this.nodes.find(n => n.id === p.conn.to);
      if (!fromNode || !toNode) return;

      const pt = this.getPointOnCurve(fromNode, toNode, p.conn.curve, p.progress);

      // Color shifts according to current step and particle type
      let particleColor = 'rgba(229, 184, 135, ';
      if (this.currentStep >= 1 && p.type === 'sand') {
        particleColor = 'rgba(224, 109, 83, '; // Alert terra cotta sand
      } else if (p.type === 'moisture') {
        particleColor = this.currentStep >= 1 ? 'rgba(148, 163, 184, ' : 'rgba(56, 189, 248, ';
      }

      this.ctx.beginPath();
      this.ctx.arc(pt.x, pt.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = particleColor + p.alpha + ')';
      this.ctx.shadowColor = particleColor + '0.8)';
      this.ctx.shadowBlur = 8;
      this.ctx.fill();
      this.ctx.shadowBlur = 0; // reset
    });

    // Draw Nodes with Pulse
    this.nodes.forEach((node, i) => {
      const pulse = Math.sin(this.time * 2 + i) * 2;
      const currentRadius = node.r + pulse;

      // Glow halo
      let haloColor = 'rgba(229, 184, 135, 0.15)';
      let coreColor = '#E5B887';

      if (node.type === 'degraded' || node.type === 'hyper-arid') {
        haloColor = 'rgba(224, 109, 83, 0.25)';
        coreColor = '#E06D53';
      } else if (node.type === 'water') {
        haloColor = 'rgba(56, 189, 248, 0.2)';
        coreColor = '#38BDF8';
      }

      // Outer Halo
      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, currentRadius + 8, 0, Math.PI * 2);
      this.ctx.fillStyle = haloColor;
      this.ctx.fill();

      // Middle Ring
      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, currentRadius, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(10, 24, 46, 0.9)';
      this.ctx.strokeStyle = coreColor;
      this.ctx.lineWidth = 2;
      this.ctx.fill();
      this.ctx.stroke();

      // Core point
      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
      this.ctx.fillStyle = coreColor;
      this.ctx.fill();

      // Label
      this.ctx.fillStyle = '#FAF5EE';
      this.ctx.font = '11px "Plus Jakarta Sans", sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(node.name, node.x, node.y + currentRadius + 16);
    });

    // Step-specific visual annotation
    this.drawStepHUD();
  }

  drawStepHUD() {
    this.ctx.save();
    this.ctx.fillStyle = 'rgba(7, 18, 36, 0.85)';
    this.ctx.strokeStyle = 'rgba(229, 184, 135, 0.2)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.roundRect(16, 16, 260, 48, 8);
    this.ctx.fill();
    this.ctx.stroke();

    const stepTitles = [
      "Phase 01: Moisture Depletion (WEF 75%)",
      "Phase 02: Topsoil Organic Carbon Stripping",
      "Phase 03: 1/5th Earth Degraded (UN Fact)",
      "Phase 04: 3.2 Billion Population Pressure"
    ];

    this.ctx.fillStyle = '#E5B887';
    this.ctx.font = '11px "Space Mono", monospace';
    this.ctx.fillText("LIVE ECOLOGICAL SIMULATION", 28, 34);

    this.ctx.fillStyle = '#FAF5EE';
    this.ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
    this.ctx.fillText(stepTitles[this.currentStep] || stepTitles[0], 28, 52);
    this.ctx.restore();
  }

  animate() {
    this.time += 0.02;
    this.draw();
    requestAnimationFrame(() => this.animate());
  }
}

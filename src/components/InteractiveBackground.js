/**
 * InteractiveBackground.js
 * p5.js-powered interactive cracked-earth background module.
 * Deforms the cracked earth pattern elastically in response to mouse flow movement.
 */

export class InteractiveBackground {
  constructor(containerId = 'p5-canvas-container', imagePath = `${import.meta.env.BASE_URL}cracked-earth.jpg`) {
    this.containerId = containerId;
    this.imagePath = imagePath;
    this.container = document.getElementById(containerId);
    
    // Mouse flow telemetry
    this.mouse = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      prevX: window.innerWidth / 2,
      prevY: window.innerHeight / 2,
      flowX: 0,
      flowY: 0,
      speed: 0,
      isMoving: false,
      lastMoveTime: Date.now()
    };

    this.initEvents();
    this.initP5();
  }

  initEvents() {
    let moveTimeout;
    const handleMove = (clientX, clientY) => {
      const rawFlowX = clientX - this.mouse.prevX;
      const rawFlowY = clientY - this.mouse.prevY;
      
      // Smooth flow vector
      this.mouse.flowX = this.mouse.flowX * 0.65 + rawFlowX * 0.35;
      this.mouse.flowY = this.mouse.flowY * 0.65 + rawFlowY * 0.35;
      this.mouse.speed = Math.hypot(this.mouse.flowX, this.mouse.flowY);

      this.mouse.prevX = clientX;
      this.mouse.prevY = clientY;
      this.mouse.x = clientX;
      this.mouse.y = clientY;
      this.mouse.isMoving = true;
      this.mouse.lastMoveTime = Date.now();

      clearTimeout(moveTimeout);
      moveTimeout = setTimeout(() => {
        this.mouse.isMoving = false;
      }, 100);
    };

    window.addEventListener('mousemove', (e) => {
      handleMove(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
  }

  initP5() {
    if (!this.container) return;

    const startSketch = () => {
      if (!window.p5) {
        console.warn('p5.js not yet loaded, retrying...');
        setTimeout(startSketch, 200);
        return;
      }

      new window.p5((p) => {
        let crackedImg;
        let grid = [];
        const cols = 38;
        const rows = 26;
        let dustParticles = [];

        p.preload = () => {
          crackedImg = p.loadImage(this.imagePath);
        };

        const buildGrid = () => {
          grid = [];
          const w = p.width;
          const h = p.height;
          const imgAspect = crackedImg && crackedImg.width ? crackedImg.width / crackedImg.height : 1.5;
          const canvasAspect = w / h;

          let uMin = 0, uMax = 1, vMin = 0, vMax = 1;
          if (canvasAspect > imgAspect) {
            const scale = imgAspect / canvasAspect;
            const offset = (1 - scale) / 2;
            vMin = offset;
            vMax = 1 - offset;
          } else {
            const scale = canvasAspect / imgAspect;
            const offset = (1 - scale) / 2;
            uMin = offset;
            uMax = 1 - offset;
          }

          for (let r = 0; r <= rows; r++) {
            grid[r] = [];
            for (let c = 0; c <= cols; c++) {
              const baseX = -w / 2 + (c / cols) * w;
              const baseY = -h / 2 + (r / rows) * h;
              const u = uMin + (c / cols) * (uMax - uMin);
              const v = vMin + (r / rows) * (vMax - vMin);

              grid[r][c] = {
                baseX,
                baseY,
                x: baseX,
                y: baseY,
                z: 0,
                vx: 0,
                vy: 0,
                vz: 0,
                u,
                v
              };
            }
          }
        };

        const initDust = () => {
          dustParticles = Array.from({ length: 65 }, () => ({
            x: (Math.random() - 0.5) * p.width,
            y: (Math.random() - 0.5) * p.height,
            vx: (Math.random() - 0.2) * 0.6,
            vy: (Math.random() - 0.5) * 0.4,
            size: Math.random() * 2.2 + 0.8,
            alpha: Math.random() * 140 + 70
          }));
        };

        p.setup = () => {
          const renderer = p.createCanvas(p.windowWidth, p.windowHeight, p.WEBGL);
          renderer.parent(this.containerId);
          p.textureMode(p.NORMAL);
          p.noStroke();

          buildGrid();
          initDust();
        };

        p.windowResized = () => {
          p.resizeCanvas(p.windowWidth, p.windowHeight);
          buildGrid();
        };

        p.draw = () => {
          p.clear();

          // Gradually decay flow vector when mouse stops
          if (!this.mouse.isMoving) {
            this.mouse.flowX *= 0.85;
            this.mouse.flowY *= 0.85;
            this.mouse.speed *= 0.85;
          }

          // Map mouse to WebGL origin (-w/2, -h/2)
          const targetMX = this.mouse.x - p.width / 2;
          const targetMY = this.mouse.y - p.height / 2;
          const radius = 280;
          const radiusSq = radius * radius;
          const time = p.millis() * 0.0015;

          // Update elastic vertex physics with mouse flow
          for (let r = 0; r <= rows; r++) {
            for (let c = 0; c <= cols; c++) {
              const pt = grid[r][c];

              const dx = pt.x - targetMX;
              const dy = pt.y - targetMY;
              const distSq = dx * dx + dy * dy;

              if (distSq < radiusSq) {
                const dist = Math.sqrt(distSq);
                const normDist = dist / radius;
                // Cosine smooth bell-curve falloff
                const influence = Math.cos(normDist * Math.PI * 0.5);

                // Mouse flow impulse (moves in the direction of mouse movement)
                pt.vx += this.mouse.flowX * influence * 0.32;
                pt.vy += this.mouse.flowY * influence * 0.32;

                // Subtle outward wave displacement
                const pushMag = influence * Math.min(this.mouse.speed, 8) * 0.22;
                pt.vx += (dx / (dist + 0.001)) * pushMag;
                pt.vy += (dy / (dist + 0.001)) * pushMag;

                // Gentle tactile 3D relief displacement
                pt.vz += influence * Math.min(this.mouse.speed, 8) * 2.2;
              }

              // Subtle ambient breathing oscillation (living dryland soil)
              const breath = Math.sin(time + (pt.baseX * 0.005) + (pt.baseY * 0.005)) * 0.8;

              // Elastic spring physics restoring towards rest anchor
              const springStiffness = 0.052;
              const damping = 0.84;

              pt.vx += (pt.baseX - pt.x) * springStiffness;
              pt.vy += (pt.baseY - pt.y + breath) * springStiffness;
              pt.vz += (0 - pt.z) * springStiffness;

              pt.vx *= damping;
              pt.vy *= damping;
              pt.vz *= damping;

              pt.x += pt.vx;
              pt.y += pt.vy;
              pt.z += pt.vz;
            }
          }

          // Render deformed textured cracked earth mesh
          if (crackedImg) {
            p.texture(crackedImg);
            for (let r = 0; r < rows; r++) {
              p.beginShape(p.TRIANGLE_STRIP);
              for (let c = 0; c <= cols; c++) {
                const v1 = grid[r][c];
                const v2 = grid[r + 1][c];
                p.vertex(v1.x, v1.y, v1.z, v1.u, v1.v);
                p.vertex(v2.x, v2.y, v2.z, v2.u, v2.v);
              }
              p.endShape();
            }
          }

          // Render interactive airborne dust motes reacting to mouse flow
          p.noStroke();
          const hw = p.width / 2;
          const hh = p.height / 2;

          for (let i = 0; i < dustParticles.length; i++) {
            const d = dustParticles[i];

            // Dust particles catch mouse flow wind
            const ddx = d.x - targetMX;
            const ddy = d.y - targetMY;
            const dist = Math.hypot(ddx, ddy);
            if (dist < 220) {
              const wind = (1 - dist / 220) * 0.4;
              d.vx += this.mouse.flowX * wind;
              d.vy += this.mouse.flowY * wind;
            }

            d.x += d.vx;
            d.y += d.vy;
            d.vx *= 0.95;
            d.vy *= 0.95;

            // Natural drift
            d.x += 0.2;
            d.y += Math.sin(time + i) * 0.15;

            // Wrap around edges
            if (d.x < -hw) d.x = hw;
            if (d.x > hw) d.x = -hw;
            if (d.y < -hh) d.y = hh;
            if (d.y > hh) d.y = -hh;

            p.fill(165, 110, 45, d.alpha);
            p.ellipse(d.x, d.y, d.size, d.size);
          }
        };
      });
    };

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      startSketch();
    } else {
      window.addEventListener('DOMContentLoaded', startSketch);
    }
  }
}

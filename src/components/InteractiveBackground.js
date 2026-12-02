/**
 * InteractiveBackground.js
 * p5.js-powered cracked-earth background module.
 * Renders the cracked earth texture and subtle ambient dust motes without cursor-linked distortion.
 */

export class InteractiveBackground {
  constructor(containerId = 'p5-canvas-container', imagePath = `${import.meta.env.BASE_URL}cracked-earth.jpg`) {
    this.containerId = containerId;
    this.imagePath = imagePath;
    this.container = document.getElementById(containerId);

    this.initP5();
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

          const time = p.millis() * 0.0015;

          // Render static textured cracked earth mesh
          if (crackedImg) {
            p.texture(crackedImg);
            for (let r = 0; r < rows; r++) {
              p.beginShape(p.TRIANGLE_STRIP);
              for (let c = 0; c <= cols; c++) {
                const v1 = grid[r][c];
                const v2 = grid[r + 1][c];
                p.vertex(v1.baseX, v1.baseY, 0, v1.u, v1.v);
                p.vertex(v2.baseX, v2.baseY, 0, v2.u, v2.v);
              }
              p.endShape();
            }
          }

          // Render subtle ambient airborne dust motes
          p.noStroke();
          const hw = p.width / 2;
          const hh = p.height / 2;

          for (let i = 0; i < dustParticles.length; i++) {
            const d = dustParticles[i];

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

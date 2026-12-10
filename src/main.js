import anime from 'animejs';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DesertificationEarth } from './components/DesertificationEarth.js';
import { RegionalPrisms3D } from './components/RegionalPrisms3D.js';
import {
  HERO_STATS,
  UNCCD_WORLD_SUMMARY,
  UNCCD_REGIONAL_DATA,
  CAUSES_CARDS,
  UN_SECTION_CONTENT
} from './data/verifiedSourcesData.js';

gsap.registerPlugin(ScrollTrigger);

class DesertificationApp {
  constructor() {
    this.currentYear = 2015;
    this.selectedRegionIndex = 2; // Default highlight: Sub-Saharan Africa
    this.heroEntranceComplete = false;
    this.vaporiseState = 'idle'; // 'idle' | 'animating' | 'done'
    this.pendingVaporise = false;

    this.initHeroEntrance();
    this.initHeroVaporise();
    this.initBackToTopLinks();
    this.renderStatistics();
    this.renderRegionalExplorer();
    this.renderCausesCards();
    this.renderUnitedNationsSection();
    this.initJoinButtonReveal();
    this.initScrollAnimations();
  }

  initBackToTopLinks() {
    document.querySelectorAll('.nav-brand').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  initHeroEntrance() {
    const letters = document.querySelectorAll('.impact-letter');
    if (!letters.length) return;

    // 1-second initial delay + subtle irregular stagger per letter
    const baseDelay = 1.0;
    const staggers = [0.0, 0.12, 0.06, 0.21, 0.15, 0.27];

    // Higher elevated starting positions for a noticeable, weighty fall
    const startYs = [-240, -285, -225, -270, -255, -295];
    const startXs = [-10, 6, -4, 12, -8, 8];
    const startRots = [-14, 11, -8, 16, -12, 9];

    // Heavy overshoot on impact
    const overshootYs = [8, 10, 7, 9, 8, 10];

    // Natural, slightly chaotic resting positions.
    // 'P' (idx 2) and 'A' (idx 3) lean toward each other and rest side-by-side.
    const settleYs = [1, 2.5, 3, 2, 0.5, 2];
    const settleXs = [-2, 1, 5, -6, 2, -3];
    const settleRots = [-3.2, 1.8, 9.5, -8.5, 4.2, -5.5];

    let completedCount = 0;
    letters.forEach((letter, idx) => {
      const i = idx % staggers.length;
      const tl = gsap.timeline({
        delay: baseDelay + staggers[i],
        onComplete: () => {
          completedCount += 1;
          if (completedCount === letters.length) {
            this.heroEntranceComplete = true;
            if (this.pendingVaporise && this.vaporiseState === 'idle') {
              this.pendingVaporise = false;
              this.startHeroVaporise();
            }
          }
        }
      });

      tl.fromTo(
        letter,
        {
          x: startXs[i],
          y: startYs[i],
          opacity: 0,
          rotation: startRots[i]
        },
        {
          x: settleXs[i] * 0.7,
          y: overshootYs[i],
          opacity: 1,
          rotation: settleRots[i] * 1.25,
          duration: 0.68,
          ease: 'power3.in'
        }
      ).to(letter, {
        x: settleXs[i],
        y: settleYs[i],
        rotation: settleRots[i],
        duration: 0.42,
        ease: 'power2.out'
      });
    });
  }

  initHeroVaporise() {
    const heroTitle = document.getElementById('hero-title');
    if (!heroTitle) {
      this.vaporiseState = 'done';
      return;
    }

    // Wrap each character of "YOU CAN SEE" in a span for per-letter erosion
    const subline = heroTitle.querySelector('.hero-title-subline');
    if (subline && !subline.querySelector('.subline-letter')) {
      const text = subline.textContent || '';
      subline.textContent = '';
      for (const ch of text) {
        if (ch === ' ') {
          subline.appendChild(document.createTextNode(' '));
        } else {
          const span = document.createElement('span');
          span.className = 'subline-letter';
          span.textContent = ch;
          subline.appendChild(span);
        }
      }
    }

    let touchStartY = 0;

    const handleDownwardAttempt = () => {
      if (this.vaporiseState === 'done') return;

      if (!this.heroEntranceComplete) {
        this.pendingVaporise = true;
      } else if (this.vaporiseState === 'idle') {
        this.startHeroVaporise();
      }
    };

    this._vaporiseHandlers = {
      wheel: (e) => {
        if (this.vaporiseState === 'idle' && e.deltaY > 0) {
          handleDownwardAttempt();
        }
      },
      touchstart: (e) => {
        if (e.touches && e.touches.length) {
          touchStartY = e.touches[0].clientY;
        }
      },
      touchmove: (e) => {
        if (this.vaporiseState !== 'idle') return;
        const currentY = e.touches && e.touches.length ? e.touches[0].clientY : touchStartY;
        if (touchStartY - currentY > 4) {
          handleDownwardAttempt();
        }
      },
      keydown: (e) => {
        if (this.vaporiseState === 'done') return;
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        const downKeys = ['ArrowDown', 'PageDown', ' ', 'Spacebar', 'End'];
        if (this.vaporiseState === 'idle' && downKeys.includes(e.key)) {
          handleDownwardAttempt();
        }
      }
    };

    window.addEventListener('wheel', this._vaporiseHandlers.wheel, { passive: true });
    window.addEventListener('touchstart', this._vaporiseHandlers.touchstart, { passive: true });
    window.addEventListener('touchmove', this._vaporiseHandlers.touchmove, { passive: true });
    window.addEventListener('keydown', this._vaporiseHandlers.keydown);

    // Gently restore title if user scrolls back to the very top after leaving the hero
    let leftHero = false;
    window.addEventListener('scroll', () => {
      if (this.vaporiseState !== 'done') return;
      if (window.scrollY > 140) {
        leftHero = true;
      } else if (leftHero && window.scrollY <= 2) {
        leftHero = false;
        this.restoreHeroTitle();
      }
    }, { passive: true });
  }

  unlockScrollAfterVaporise() {
    this.vaporiseState = 'done';
    if (!this._vaporiseHandlers) return;
    window.removeEventListener('wheel', this._vaporiseHandlers.wheel);
    window.removeEventListener('touchstart', this._vaporiseHandlers.touchstart);
    window.removeEventListener('touchmove', this._vaporiseHandlers.touchmove);
    window.removeEventListener('keydown', this._vaporiseHandlers.keydown);
    this._vaporiseHandlers = null;
  }

  sampleHeroTitleParticles(heroTitle) {
    const titleRect = heroTitle.getBoundingClientRect();
    const width = Math.max(1, Math.ceil(titleRect.width));
    const height = Math.max(1, Math.ceil(titleRect.height));

    const offCanvas = document.createElement('canvas');
    offCanvas.width = width;
    offCanvas.height = height;
    const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
    if (!offCtx) return { particles: [], letterCount: 0 };

    // Use a separate color channel (red = letter index + 1) so each particle knows which letter burst it belongs to
    const letters = Array.from(heroTitle.querySelectorAll('.impact-letter, .subline-letter'));
    letters.forEach((el, letterIdx) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const style = window.getComputedStyle(el);
      const cx = rect.left - titleRect.left + rect.width / 2;
      const cy = rect.top - titleRect.top + rect.height / 2;

      let angle = 0;
      if (style.transform && style.transform !== 'none') {
        const matrix = new DOMMatrix(style.transform);
        angle = Math.atan2(matrix.b, matrix.a);
      }

      offCtx.save();
      offCtx.translate(cx, cy);
      if (angle) offCtx.rotate(angle);
      offCtx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      offCtx.fillStyle = `rgb(${Math.min(255, letterIdx + 1)}, 255, 255)`;
      offCtx.textAlign = 'center';
      offCtx.textBaseline = 'middle';
      offCtx.fillText(el.textContent || '', 0, 0);
      offCtx.restore();
    });

    const imageData = offCtx.getImageData(0, 0, width, height).data;
    let opaqueCount = 0;
    for (let i = 3; i < imageData.length; i += 4) {
      if (imageData[i] > 60) opaqueCount += 1;
    }

    const targetParticles = 2000;
    const step = Math.max(2, Math.round(Math.sqrt(opaqueCount / targetParticles)));

    const particles = [];
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const idx = (y * width + x) * 4;
        if (imageData[idx + 3] <= 60) continue;

        const letterIdx = Math.max(0, imageData[idx] - 1);
        const startX = titleRect.left + x;
        const startY = titleRect.top + y;

        const erosionX = startX + (Math.random() - 0.5) * 32;
        const erosionY = startY + 10 + Math.random() * 30;
        const driftX = erosionX + (Math.random() - 0.5) * 36;
        const driftY = erosionY + 70 + Math.random() * 90;

        particles.push({
          letterIdx,
          x: startX,
          y: startY,
          erosionX,
          erosionY,
          driftX,
          driftY,
          r: 1.6 + Math.random() * 2.5,
          t: 0,
          targetAlpha: 0.92 + Math.random() * 0.08,
          erosionDelay: letterIdx * 110 + Math.random() * 150,
          totalDuration: 2400 + Math.random() * 900
        });
      }
    }

    return { particles, letterCount: letters.length };
  }

  startHeroVaporise() {
    if (this.vaporiseState !== 'idle') return;
    this.vaporiseState = 'animating';

    const heroTitle = document.getElementById('hero-title');
    if (!heroTitle) {
      this.unlockScrollAfterVaporise();
      return;
    }

    const letters = Array.from(heroTitle.querySelectorAll('.impact-letter, .subline-letter'));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      anime({
        targets: heroTitle,
        opacity: 0,
        duration: 300,
        easing: 'easeOutQuad',
        complete: () => this.unlockScrollAfterVaporise()
      });
      return;
    }

    const { particles } = this.sampleHeroTitleParticles(heroTitle);
    if (!particles.length) {
      anime({
        targets: heroTitle,
        opacity: 0,
        duration: 450,
        easing: 'easeOutQuad',
        complete: () => this.unlockScrollAfterVaporise()
      });
      return;
    }

    const creamHex = getComputedStyle(document.documentElement).getPropertyValue('--cream').trim();
    const creamMatch = /^#([0-9a-f]{6})$/i.exec(creamHex);
    if (!creamMatch) {
      throw new Error('Expected --cream to be a six-digit hex color for the title particle transition.');
    }
    const creamRgb = [0, 2, 4].map((offset) => Number.parseInt(creamMatch[1].slice(offset, offset + 2), 16));

    const canvas = document.createElement('canvas');
    canvas.className = 'hero-vaporise-canvas';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const smoothStep = (t) => t * t * (3 - 2 * t);

    const drawParticles = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.t <= 0.001 || p.t >= 1) continue;

        let px;
        let py;
        let pr;
        let pAlpha;

        const fallProgress = smoothStep(p.t);
        py = p.y + (p.driftY - p.y) * fallProgress;

        if (p.t < 0.22) {
          const k = smoothStep(p.t / 0.22);
          px = p.x + (p.erosionX - p.x) * k;
          pr = p.r * (1 - 0.08 * k);
          pAlpha = p.targetAlpha * smoothStep(Math.min(1, p.t / 0.12));
        } else {
          const k = smoothStep((p.t - 0.22) / 0.78);
          px = p.erosionX + (p.driftX - p.erosionX) * k;
          pr = p.r * (0.92 - 0.58 * k);
          pAlpha = p.targetAlpha * (1 - k);
        }

        if (pAlpha <= 0.01 || pr <= 0.1) continue;
        ctx.globalAlpha = pAlpha;
        const colorMix = Math.min(1, p.t / 0.08);
        const r = Math.round(255 + (creamRgb[0] - 255) * colorMix);
        const g = Math.round(255 + (creamRgb[1] - 255) * colorMix);
        const b = Math.round(255 + (creamRgb[2] - 255) * colorMix);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    // Master choreographed anime.js timeline (~5s total)
    const tl = anime.timeline({
      complete: () => {
        canvas.remove();
        this.unlockScrollAfterVaporise();
      }
    });

    // 1. Fade each letter as its erosion particles begin to drift away
    tl.add({
      targets: letters,
      opacity: [1, 0],
      filter: ['blur(0px)', 'blur(5px)'],
      delay: anime.stagger(110),
      duration: 260,
      easing: 'easeInQuad'
    }, 0);

    // 2. Ease the particles through a gradual erosion and fade
    tl.add({
      targets: particles,
      t: 1,
      delay: (p) => p.erosionDelay,
      duration: (p) => p.totalDuration,
      easing: 'linear',
      update: drawParticles
    }, 0);
  }

  restoreHeroTitle() {
    const heroTitle = document.getElementById('hero-title');
    if (!heroTitle) return;
    const letters = heroTitle.querySelectorAll('.impact-letter, .subline-letter');
    anime.remove(letters);
    anime({
      targets: letters,
      opacity: 1,
      filter: 'blur(0px)',
      duration: 450,
      easing: 'easeOutQuad'
    });
  }

  initJoinButtonReveal() {
    const button = document.querySelector('.un-join-button');
    if (!button || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    button.classList.add('is-particle-building');
    button.inert = true;

    if (typeof IntersectionObserver === 'undefined') {
      button.classList.remove('is-particle-building');
      button.inert = false;
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      this.animateJoinButtonReveal(button);
    }, { threshold: 0.15 });

    observer.observe(button);
  }

  animateJoinButtonReveal(button) {
    const rect = button.getBoundingClientRect();
    const width = Math.max(1, Math.ceil(rect.width));
    const height = Math.max(1, Math.ceil(rect.height));
    const targetCanvas = document.createElement('canvas');
    targetCanvas.width = width;
    targetCanvas.height = height;

    const targetContext = targetCanvas.getContext('2d', { willReadFrequently: true });
    if (!targetContext) {
      console.error('Could not create the Join button particle target canvas.');
      button.classList.remove('is-particle-building');
      button.inert = false;
      return;
    }

    const buttonStyle = window.getComputedStyle(button);
    const borderWidth = parseFloat(buttonStyle.borderTopWidth) || 0;
    const inset = borderWidth / 2;
    const shapeWidth = Math.max(0, width - borderWidth);
    const shapeHeight = Math.max(0, height - borderWidth);
    const radius = Math.min(
      parseFloat(buttonStyle.borderTopLeftRadius) || 0,
      shapeWidth / 2,
      shapeHeight / 2
    );

    targetContext.beginPath();
    targetContext.moveTo(inset + radius, inset);
    targetContext.lineTo(inset + shapeWidth - radius, inset);
    targetContext.quadraticCurveTo(inset + shapeWidth, inset, inset + shapeWidth, inset + radius);
    targetContext.lineTo(inset + shapeWidth, inset + shapeHeight - radius);
    targetContext.quadraticCurveTo(
      inset + shapeWidth,
      inset + shapeHeight,
      inset + shapeWidth - radius,
      inset + shapeHeight
    );
    targetContext.lineTo(inset + radius, inset + shapeHeight);
    targetContext.quadraticCurveTo(inset, inset + shapeHeight, inset, inset + shapeHeight - radius);
    targetContext.lineTo(inset, inset + radius);
    targetContext.quadraticCurveTo(inset, inset, inset + radius, inset);
    targetContext.closePath();
    targetContext.fillStyle = buttonStyle.backgroundColor;
    targetContext.fill();

    if (borderWidth > 0) {
      targetContext.lineWidth = borderWidth;
      targetContext.strokeStyle = buttonStyle.borderTopColor;
      targetContext.stroke();
    }

    const label = button.querySelector('span');
    if (label) {
      const labelRect = label.getBoundingClientRect();
      const labelStyle = window.getComputedStyle(label);
      targetContext.font = `${labelStyle.fontStyle} ${labelStyle.fontWeight} ${labelStyle.fontSize} ${labelStyle.fontFamily}`;
      targetContext.fillStyle = labelStyle.color;
      targetContext.textAlign = 'center';
      targetContext.textBaseline = 'middle';
      if ('letterSpacing' in targetContext) {
        targetContext.letterSpacing = labelStyle.letterSpacing;
      }
      targetContext.fillText(
        label.textContent.trim(),
        labelRect.left - rect.left + labelRect.width / 2,
        labelRect.top - rect.top + labelRect.height / 2
      );
    }

    const imageData = targetContext.getImageData(0, 0, width, height).data;
    const sampleStep = Math.max(2.2, Math.sqrt((width * height) / 2800));
    const particles = [];

    for (let y = sampleStep / 2; y < height; y += sampleStep) {
      for (let x = sampleStep / 2; x < width; x += sampleStep) {
        const pixelIndex = (Math.floor(y) * width + Math.floor(x)) * 4;
        const alpha = imageData[pixelIndex + 3] / 255;
        if (alpha <= 0.08) continue;

        const angle = Math.random() * Math.PI * 2;
        const distance = 90 + Math.random() * 130;
        particles.push({
          x: rect.left + x,
          y: rect.top + y,
          startX: rect.left + x + Math.cos(angle) * distance,
          startY: rect.top + y + Math.sin(angle) * distance,
          red: imageData[pixelIndex],
          green: imageData[pixelIndex + 1],
          blue: imageData[pixelIndex + 2],
          alpha,
          radius: sampleStep * (0.38 + Math.random() * 0.16),
          swirl: 6 + Math.random() * 12,
          phase: Math.random() * Math.PI * 2,
          progress: 0,
          delay: Math.random() * 850,
          duration: 2500 + Math.random() * 700
        });
      }
    }

    if (!particles.length) {
      console.error('Could not sample particles from the Join button.');
      button.classList.remove('is-particle-building');
      button.inert = false;
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'join-particle-canvas';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    const context = canvas.getContext('2d');

    if (!context) {
      console.error('Could not create the Join button particle canvas.');
      button.classList.remove('is-particle-building');
      button.inert = false;
      return;
    }

    document.body.appendChild(canvas);
    context.scale(dpr, dpr);

    const smoothStep = (value) => value * value * (3 - 2 * value);
    const drawParticles = () => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const currentRect = button.getBoundingClientRect();
      const offsetX = currentRect.left - rect.left;
      const offsetY = currentRect.top - rect.top;

      particles.forEach((particle) => {
        const easedProgress = 1 - Math.pow(1 - particle.progress, 3);
        const drift = Math.sin(particle.progress * Math.PI * 2 + particle.phase)
          * particle.swirl * (1 - particle.progress);
        const x = particle.startX
          + (particle.x - particle.startX) * easedProgress
          + drift + offsetX;
        const y = particle.startY
          + (particle.y - particle.startY) * easedProgress
          + drift * 0.45 + offsetY;
        const opacity = particle.alpha * (0.22 + 0.78 * smoothStep(particle.progress));

        context.fillStyle = `rgba(${particle.red}, ${particle.green}, ${particle.blue}, ${opacity})`;
        context.beginPath();
        context.arc(x, y, particle.radius * (0.8 + easedProgress * 0.2), 0, Math.PI * 2);
        context.fill();
      });
    };

    let revealTimeline;
    const settleButtonOnResize = () => {
      if (revealTimeline) revealTimeline.pause();
      canvas.remove();
      button.classList.remove('is-particle-building');
      button.inert = false;
      button.style.removeProperty('opacity');
    };
    window.addEventListener('resize', settleButtonOnResize, { once: true });

    drawParticles();
    revealTimeline = anime({
      targets: particles,
      progress: 1,
      delay: (particle) => particle.delay,
      duration: (particle) => particle.duration,
      easing: 'easeInOutCubic',
      update: drawParticles,
      complete: () => {
        drawParticles();
        button.style.opacity = '0';
        revealTimeline = anime.timeline({
          complete: () => {
            window.removeEventListener('resize', settleButtonOnResize);
            canvas.remove();
            button.classList.remove('is-particle-building');
            button.inert = false;
            button.style.removeProperty('opacity');
          }
        });

        revealTimeline.add({
          targets: button,
          opacity: [0, 1],
          duration: 1200,
          easing: 'easeInOutSine',
          complete: () => {
            button.classList.remove('is-particle-building');
            button.inert = false;
            button.style.removeProperty('opacity');
          }
        }, 0).add({
          targets: canvas,
          opacity: [1, 0],
          duration: 1200,
          easing: 'easeInOutSine'
        }, 0);
      }
    });
  }

  /* ============================================================
     Section 2: Verified Statistics + Count-Up + Regional Explorer
     ============================================================ */
  renderStatistics() {
    const grid = document.getElementById('stats-grid');
    if (!grid) return;

    const byId = Object.fromEntries(HERO_STATS.map((s) => [s.id, s]));
    const leftStats = [byId['land-degraded'], byId['directly-exposed']].filter(Boolean);
    const rightStats = [byId['people-impacted'], byId['economic-cost']].filter(Boolean);

    const renderStatItem = (stat, slotClass) => {
      const hasUpTo = stat.id === 'land-degraded';
      const prefix = hasUpTo ? '' : stat.prefix;
      const kickerHtml = hasUpTo ? `<span class="stat-kicker">Up to</span>` : '';
      const valueHtml = stat.suffix === ' Billion'
        ? `<span class="stat-count-val">${prefix}0</span><span class="stat-unit">${stat.suffix}</span>`
        : `<span class="stat-count-val">${prefix}0${stat.suffix}</span>`;

      return `
        <article class="stat-editorial-item ${slotClass}" data-accent="${stat.accent}" data-stat-id="${stat.id}">
          ${kickerHtml}
          <div
            class="stat-number"
            data-prefix="${prefix}"
            data-target="${stat.value}"
            data-decimals="${stat.decimals}"
            data-suffix="${stat.suffix}"
          >${valueHtml}</div>
          <h3 class="stat-title">${stat.title}</h3>
          <div class="stat-underline ${stat.accent}" aria-hidden="true"></div>
        </article>
      `;
    };

    grid.className = 'stats-editorial-stage';
    grid.innerHTML = `
      ${leftStats[0] ? renderStatItem(leftStats[0], 'slot-top-left') : ''}
      ${rightStats[0] ? renderStatItem(rightStats[0], 'slot-top-right') : ''}
      <div class="stats-earth-stage">
        <div id="stats-earth-canvas" class="stats-earth-canvas" aria-label="Interactive 3D Earth with desertification texture"></div>
      </div>
      ${leftStats[1] ? renderStatItem(leftStats[1], 'slot-bottom-left') : ''}
      ${rightStats[1] ? renderStatItem(rightStats[1], 'slot-bottom-right') : ''}
    `;

    this.statsEarth = new DesertificationEarth('stats-earth-canvas');
  }

  renderRegionalExplorer() {
    const worldNote = document.getElementById('regional-world-note');
    const summaryStrip = document.getElementById('regional-summary-strip');
    const insightEl = document.getElementById('regional-active-insight');
    const timelineTrack = document.getElementById('ix-timeline-track');

    if (!summaryStrip) return;

    if (worldNote) {
      worldNote.textContent = UNCCD_WORLD_SUMMARY.estimatesNote;
    }

    summaryStrip.innerHTML = `
      <div class="summary-chip">
        <span class="summary-chip-label">Reported Degraded Land (World)</span>
        <span
          class="summary-chip-val stat-number"
          data-target="${UNCCD_WORLD_SUMMARY.reportedDegradedHa.value}"
          data-decimals="2"
        >
          <span class="stat-count-val">0.00</span>
          <span class="stat-unit">${UNCCD_WORLD_SUMMARY.reportedDegradedHa.unit}</span>
        </span>
      </div>
      <div class="summary-chip">
        <span class="summary-chip-label">Share of Reported Land Area</span>
        <span class="summary-chip-val">${UNCCD_WORLD_SUMMARY.reportedDegradedPercent}</span>
      </div>
      <div class="summary-chip">
        <span class="summary-chip-label">Reporting Coverage (2022)</span>
        <span class="summary-chip-val">131 Parties</span>
      </div>
    `;

    const updateInsight = (regionIdx) => {
      this.selectedRegionIndex = regionIdx;
      const activeRegion = UNCCD_REGIONAL_DATA[regionIdx];
      if (insightEl && activeRegion) {
        insightEl.textContent = `${activeRegion.region}: ${activeRegion.note}`;
      }
    };

    this.regionalPrisms = new RegionalPrisms3D(
      'regional-prisms-canvas',
      'regional-prisms-labels',
      UNCCD_REGIONAL_DATA,
      updateInsight
    );

    updateInsight(this.selectedRegionIndex);

    this.setTimelineYear = (yearFloat, scrollTrack = true) => {
      const clamped = Math.min(2019, Math.max(2015, yearFloat));
      this.currentYear = clamped;
      const activeYear = Math.round(clamped);

      if (this.regionalPrisms) {
        this.regionalPrisms.setYear(clamped);
      }

      if (timelineTrack) {
        const items = timelineTrack.querySelectorAll('.ix-year-item');
        items.forEach((btn) => {
          btn.classList.toggle('is-active', Number(btn.dataset.year) === activeYear);
        });
        if (scrollTrack) {
          const itemWidth = items[0] ? items[0].offsetWidth : 200;
          const offsetPx = -(clamped - 2015) * itemWidth;
          gsap.set(timelineTrack, { x: offsetPx });
        }
      }
    };

    if (timelineTrack) {
      timelineTrack.querySelectorAll('.ix-year-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetYear = Number(btn.dataset.year);
          this.setTimelineYear(targetYear, true);
        });
      });
    }

    this.setTimelineYear(2015, true);
    window.addEventListener('resize', () => {
      this.setTimelineYear(this.currentYear, true);
    }, { passive: true });
  }

  /* ============================================================
     Section 3: Four Interactive 3D Causes Cards
     ============================================================ */
  renderCausesCards() {
    const grid = document.getElementById('causes-grid');
    if (!grid) return;

    grid.innerHTML = CAUSES_CARDS.map((card) => {
      const secondaryLink = card.secondarySource
        ? `<a href="${card.secondarySource.url}" target="_blank" rel="noopener noreferrer" class="source-link">${card.secondarySource.shortLabel} ↗</a>`
        : '';

      return `
        <div class="cause-card-perspective">
          <div
            class="cause-card-tilt"
            role="button"
            tabindex="0"
            aria-pressed="false"
            aria-label="${card.title}: click or tap to flip card"
          >
            <div class="cause-card-inner">
              <!-- Front Face -->
              <div class="cause-card-face cause-card-front">
                <img
                  src="${card.image}"
                  alt="${card.imageAlt}"
                  class="cause-card-img"
                  loading="lazy"
                />
                <div class="cause-card-overlay"></div>
                <div class="cause-card-front-content">
                  <span class="cause-number">${card.number}</span>
                  <h3 class="cause-front-title">${card.title}</h3>
                  <p class="cause-front-sub">${card.subtitle}</p>
                  <span class="cause-flip-hint">click to flip ↻</span>
                </div>
              </div>

              <!-- Back Face -->
              <div class="cause-card-face cause-card-back">
                <div>
                  <div class="cause-back-head">
                    <span class="cause-number">${card.number}</span>
                    <span class="flip-return">← Flip back</span>
                  </div>
                  <h3 class="cause-back-title">${card.title}</h3>
                  <p class="cause-back-summary">${card.summary}</p>
                  <div class="cause-effects-label">Effects on Land &amp; Environment</div>
                  <ul class="cause-effects-list">
                    ${card.effects.map((eff) => `<li>${eff}</li>`).join('')}
                  </ul>
                </div>

                <div class="cause-back-footer">
                  <div class="flex flex-wrap gap-1.5">
                    <a href="${card.source.url}" target="_blank" rel="noopener noreferrer" class="source-link">
                      ${card.source.shortLabel} ↗
                    </a>
                    ${secondaryLink}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    this.init3DCardInteractions();
  }

  init3DCardInteractions() {
    const canHoverTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cards = document.querySelectorAll('.cause-card-tilt');

    cards.forEach((card) => {
      // Click / tap flip (avoid flipping when clicking an external source link)
      const toggleFlip = (e) => {
        if (e.target.closest('a')) return;
        const flipped = card.classList.toggle('is-flipped');
        card.setAttribute('aria-pressed', String(flipped));
      };

      card.addEventListener('click', toggleFlip);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleFlip(e);
        }
      });

      // Mouse-tracking 3D tilt using CSS rotateX() and rotateY()
      if (canHoverTilt) {
        let rafId = null;
        card.addEventListener('mousemove', (e) => {
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;   // 0 -> 1
            const py = (e.clientY - rect.top) / rect.height;   // 0 -> 1
            const rotateY = (px - 0.5) * 18;                   // -9deg to +9deg
            const rotateX = (0.5 - py) * 18;                   // -9deg to +9deg
            card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
          });
        });

        card.addEventListener('mouseleave', () => {
          if (rafId) cancelAnimationFrame(rafId);
          card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
      }
    });
  }

  /* ============================================================
     Section 4: United Nations Section
     ============================================================ */
  renderUnitedNationsSection() {
    const introEl = document.getElementById('un-content');

    if (introEl) {
      introEl.innerHTML = `
        <span class="section-eyebrow">03 // ${UN_SECTION_CONTENT.eyebrow}</span>
        <p class="section-lead">${UN_SECTION_CONTENT.lead}</p>
      `;
    }

    this.renderSpiderDiagram();
  }

  renderSpiderDiagram() {
    const container = document.getElementById('un-spider-diagram');
    if (!container) return;

    const initiatives = UN_SECTION_CONTENT.initiatives;
    const nodesConfig = [
      { pos: 'left', item: initiatives[0] },
      { pos: 'center', item: initiatives[2] },
      { pos: 'right', item: initiatives[1] }
    ];

    container.innerHTML = `
      <div class="un-spider-stage" id="un-spider-stage">
        <svg class="un-spider-lines" id="un-spider-lines" aria-hidden="true">
          ${nodesConfig.map((n) => `
            <line class="un-spider-line" data-line-pos="${n.pos}" />
            <line class="un-spider-line-active" data-line-active-pos="${n.pos}" />
            <line class="un-spider-image-line" data-image-line-pos="${n.pos}" />
          `).join('')}
        </svg>

        <div class="un-spider-hub" id="un-spider-hub">
          <img
            src="${UN_SECTION_CONTENT.unLogo}"
            alt="${UN_SECTION_CONTENT.unLogoAlt}"
            class="un-spider-hub-logo"
          />
          <a
            href="${initiatives[0].source.url}"
            target="_blank"
            rel="noopener noreferrer"
            class="source-link un-hub-source"
          >
            ${initiatives[0].source.shortLabel} ↗
          </a>
        </div>

        ${nodesConfig.map(({ pos, item }) => `
          <div
            role="button"
            tabindex="0"
            class="un-spider-node un-spider-node--${pos}"
            data-node-pos="${pos}"
            aria-expanded="false"
            aria-label="${item.title}"
          >
            <span class="un-node-default">
              <span class="un-node-title">${item.title}</span>
            </span>
            <span class="un-node-clip">
              <span class="un-node-fill" aria-hidden="true"></span>
              <span class="un-node-reveal" aria-hidden="true">
                <span class="un-node-desc">${item.description}</span>
              </span>
            </span>
          </div>
        `).join('')}

        <div class="un-spider-preview" id="un-spider-preview">
          ${nodesConfig.map(({ pos, item }) => `
            <img
              src="${item.image}"
              alt="${item.imageAlt}"
              class="un-spider-preview-img"
              data-preview-pos="${pos}"
              loading="lazy"
            />
          `).join('')}
        </div>
      </div>
    `;

    const stage = document.getElementById('un-spider-stage');
    const hub = document.getElementById('un-spider-hub');
    const nodes = Array.from(stage.querySelectorAll('.un-spider-node'));
    const lines = Array.from(stage.querySelectorAll('.un-spider-line'));
    const activeLines = Array.from(stage.querySelectorAll('.un-spider-line-active'));
    const imageLines = Array.from(stage.querySelectorAll('.un-spider-image-line'));
    const previewWrap = document.getElementById('un-spider-preview');
    const previewImgs = Array.from(stage.querySelectorAll('.un-spider-preview-img'));

    const updateLines = () => {
      const stageRect = stage.getBoundingClientRect();
      const hubRect = hub.getBoundingClientRect();
      const isPhoneLayout = window.matchMedia('(max-width: 680px)').matches;

      nodes.forEach((node, index) => {
        const pos = node.dataset.nodePos;
        const line = lines.find((l) => l.dataset.linePos === pos);
        const activeLine = activeLines.find((l) => l.dataset.lineActivePos === pos);
        if (!line) return;

        const source = isPhoneLayout && index > 0 ? nodes[index - 1] : hub;
        const sourceRect = source.getBoundingClientRect();
        const sourceX = sourceRect.left - stageRect.left + sourceRect.width / 2;
        const sourceY = sourceRect.top - stageRect.top + sourceRect.height / 2;
        const rect = node.getBoundingClientRect();
        const nodeX = rect.left - stageRect.left + rect.width / 2;
        const nodeY = rect.top - stageRect.top + rect.height / 2;
        const dx = nodeX - sourceX;
        const dy = nodeY - sourceY;
        const centerDistance = Math.hypot(dx, dy);
        if (centerDistance === 0) return;

        const sourceRadius = isPhoneLayout
          ? Math.min(sourceRect.width, sourceRect.height) / 2
          : Math.min(hub.offsetWidth, hub.offsetHeight) / 2;
        const nodeRadius = isPhoneLayout
          ? Math.min(rect.width, rect.height) / 2
          : Math.min(node.offsetWidth, node.offsetHeight) / 2;
        const length = Math.max(0, centerDistance - sourceRadius - nodeRadius);
        const lineStartX = sourceX + (dx / centerDistance) * sourceRadius;
        const lineStartY = sourceY + (dy / centerDistance) * sourceRadius;
        const lineEndX = length > 0
          ? nodeX - (dx / centerDistance) * nodeRadius
          : lineStartX;
        const lineEndY = length > 0
          ? nodeY - (dy / centerDistance) * nodeRadius
          : lineStartY;

        [line, activeLine].forEach((el) => {
          if (!el) return;
          el.setAttribute('x1', lineStartX.toFixed(1));
          el.setAttribute('y1', lineStartY.toFixed(1));
          el.setAttribute('x2', lineEndX.toFixed(1));
          el.setAttribute('y2', lineEndY.toFixed(1));
        });

        if (activeLine) {
          activeLine.dataset.length = length.toFixed(1);
          activeLine.style.strokeDasharray = `${length.toFixed(1)}`;
          if (!node._isOpen) {
            activeLine.style.strokeDashoffset = `${length.toFixed(1)}`;
          }
        }

        const imageLine = imageLines.find((l) => l.dataset.imageLinePos === pos);
        const previewImg = previewImgs.find((img) => img.dataset.previewPos === pos);
        const imageTarget = isPhoneLayout ? previewImg : previewWrap;
        if (imageLine && imageTarget) {
          const imageRect = imageTarget.getBoundingClientRect();
          const imageLeft = imageRect.left - stageRect.left;
          const imageRight = imageRect.right - stageRect.left;
          const imageTop = imageRect.top - stageRect.top;
          const imageBottom = imageRect.bottom - stageRect.top;
          const imageX = Math.max(imageLeft, Math.min(nodeX, imageRight));
          const imageY = Math.max(imageTop, Math.min(nodeY, imageBottom));
          const imageDx = imageX - nodeX;
          const imageDy = imageY - nodeY;
          const imageDistance = Math.hypot(imageDx, imageDy);

          if (imageDistance > 0) {
            const imageNodeRadius = Math.min(rect.width, rect.height) / 2;
            const imageStartX = nodeX + (imageDx / imageDistance) * imageNodeRadius;
            const imageStartY = nodeY + (imageDy / imageDistance) * imageNodeRadius;
            const imageLineLength = Math.hypot(imageX - imageStartX, imageY - imageStartY);

            imageLine.setAttribute('x1', imageStartX.toFixed(1));
            imageLine.setAttribute('y1', imageStartY.toFixed(1));
            imageLine.setAttribute('x2', imageX.toFixed(1));
            imageLine.setAttribute('y2', imageY.toFixed(1));
            imageLine.dataset.length = imageLineLength.toFixed(1);
            imageLine.style.strokeDasharray = `${imageLineLength.toFixed(1)}`;
            if (!imageLine._isVisible) {
              imageLine.style.strokeDashoffset = `${imageLineLength.toFixed(1)}`;
            }
          }
        }
      });
    };

    const animateImageLine = (line, shouldShow) => {
      if (line._isVisible === shouldShow) return;

      const lineLength = parseFloat(line.dataset.length || '0');
      if (lineLength <= 0) return;

      line._isVisible = shouldShow;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      anime.remove(line);
      anime({
        targets: line,
        strokeDashoffset: shouldShow ? 0 : lineLength,
        opacity: shouldShow ? 1 : 0,
        duration: reduced ? 1 : (shouldShow ? 900 : 650),
        easing: 'cubicBezier(0.16, 1, 0.3, 1)'
      });
    };

    const animateNode = (node, shouldOpen) => {
      if (node._isOpen === shouldOpen) return;
      node._isOpen = shouldOpen;

      const pos = node.dataset.nodePos;
      const activeLine = activeLines.find((l) => l.dataset.lineActivePos === pos);
      const fillEl = node.querySelector('.un-node-fill');
      const revealEl = node.querySelector('.un-node-reveal');
      if (!fillEl || !revealEl) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      anime.remove([fillEl, revealEl, activeLine].filter(Boolean));

      const lineLen = activeLine ? parseFloat(activeLine.dataset.length || '0') : 0;

      if (shouldOpen) {
        if (activeLine && lineLen > 0) {
          anime({
            targets: activeLine,
            strokeDashoffset: 0,
            opacity: 1,
            duration: reduced ? 1 : 900,
            easing: 'cubicBezier(0.16, 1, 0.3, 1)'
          });
        }
        anime({
          targets: fillEl,
          translateY: '0%',
          duration: reduced ? 1 : 1050,
          easing: 'cubicBezier(0.16, 1, 0.3, 1)'
        });
        anime({
          targets: revealEl,
          opacity: 1,
          translateY: 0,
          duration: reduced ? 1 : 750,
          delay: reduced ? 0 : 420,
          easing: 'cubicBezier(0.16, 1, 0.3, 1)'
        });
      } else {
        if (activeLine && lineLen > 0) {
          anime({
            targets: activeLine,
            strokeDashoffset: lineLen,
            opacity: 0,
            duration: reduced ? 1 : 650,
            easing: 'cubicBezier(0.16, 1, 0.3, 1)'
          });
        }
        anime({
          targets: revealEl,
          opacity: 0,
          translateY: 28,
          duration: reduced ? 1 : 360,
          easing: 'easeOutQuad'
        });
        anime({
          targets: fillEl,
          translateY: '102%',
          duration: reduced ? 1 : 950,
          delay: reduced ? 0 : 80,
          easing: 'cubicBezier(0.16, 1, 0.3, 1)'
        });
      }
    };

    const syncHighlights = () => {
      let activePos = null;
      let hoveredNode = null;
      nodes.forEach((node) => {
        const pos = node.dataset.nodePos;
        const line = lines.find((l) => l.dataset.linePos === pos);
        const active = node.classList.contains('is-active') || node.matches(':hover') || node.matches(':focus-visible');
        if (node.matches(':hover') || node.matches(':focus-visible')) hoveredNode = node;
        if (active) activePos = pos;
        if (line) {
          line.classList.toggle('is-highlighted', active);
        }
        animateNode(node, active);
      });

      if (previewWrap) {
        previewWrap.classList.toggle('has-active', Boolean(activePos));
      }
      previewImgs.forEach((img) => {
        img.classList.toggle('is-visible', img.dataset.previewPos === activePos);
      });
      updateLines();
      imageLines.forEach((line) => {
        animateImageLine(line, Boolean(hoveredNode && line.dataset.imageLinePos === hoveredNode.dataset.nodePos));
      });
    };

    const setActiveNode = (targetNode) => {
      nodes.forEach((node) => {
        const shouldActivate = node === targetNode;
        node.classList.toggle('is-active', shouldActivate);
        node.setAttribute('aria-expanded', shouldActivate ? 'true' : 'false');
        const reveal = node.querySelector('.un-node-reveal');
        if (reveal) {
          reveal.setAttribute('aria-hidden', shouldActivate ? 'false' : 'true');
        }
      });
      syncHighlights();
    };

    nodes.forEach((node) => {
      const sourceBtn = node.querySelector('.un-node-source');
      if (sourceBtn) {
        sourceBtn.addEventListener('click', (e) => {
          e.stopPropagation();
        });
      }

      node.addEventListener('click', (e) => {
        e.stopPropagation();
        const isAlreadyActive = node.classList.contains('is-active');
        setActiveNode(isAlreadyActive ? null : node);
      });

      node.addEventListener('keydown', (e) => {
        if (e.target !== node) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const isAlreadyActive = node.classList.contains('is-active');
          setActiveNode(isAlreadyActive ? null : node);
        }
      });

      node.addEventListener('mouseenter', syncHighlights);
      node.addEventListener('mouseleave', syncHighlights);
      node.addEventListener('focus', syncHighlights);
      node.addEventListener('blur', syncHighlights);
    });

    document.addEventListener('click', (e) => {
      if (!stage.contains(e.target)) {
        setActiveNode(null);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setActiveNode(null);
      }
    });

    const scheduleLineUpdate = () => {
      requestAnimationFrame(updateLines);
      clearTimeout(this._lineUpdateTimer);
      this._lineUpdateTimer = setTimeout(updateLines, 120);
    };

    updateLines();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(scheduleLineUpdate);
      ro.observe(stage);
      ro.observe(hub);
      nodes.forEach((n) => ro.observe(n));
    }
    window.addEventListener('resize', scheduleLineUpdate);

    // Soft, slow random floating & bumping animation for the three circles
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && nodes.length) {
      const bodies = nodes.map((node, idx) => {
        const angle = (idx * 2.1) + Math.random() * Math.PI * 2;
        const speed = 13 + Math.random() * 7;
        return {
          node,
          ox: 0,
          oy: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          wanderAngle: angle
        };
      });

      let lastTime = performance.now();
      let stageInView = true;

      if (typeof IntersectionObserver !== 'undefined') {
        const io = new IntersectionObserver(
          (entries) => {
            stageInView = entries[0] ? entries[0].isIntersecting : true;
            if (stageInView) lastTime = performance.now();
          },
          { rootMargin: '120px 0px' }
        );
        io.observe(stage);
      }

      const tickFloat = (now) => {
        requestAnimationFrame(tickFloat);
        if (!stageInView) return;

        const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const isMobile = window.innerWidth <= 680;
        const maxSpeed = isMobile ? 10 : 22;
        const maxWander = isMobile ? 14 : 38;

        const paused = bodies.map(
          (b) => b.node.matches(':hover') || b.node.classList.contains('is-active') || b.node.matches(':focus-visible')
        );

        bodies.forEach((b, i) => {
          if (paused[i]) {
            b.vx = 0;
            b.vy = 0;
            return;
          }

          b.wanderAngle += (Math.random() - 0.5) * 1.6 * dt;
          const ax = Math.cos(b.wanderAngle) * 10 - b.ox * 0.42;
          const ay = Math.sin(b.wanderAngle) * 10 - b.oy * 0.42;

          b.vx += ax * dt;
          b.vy += ay * dt;

          const spd = Math.hypot(b.vx, b.vy);
          if (spd > maxSpeed) {
            b.vx = (b.vx / spd) * maxSpeed;
            b.vy = (b.vy / spd) * maxSpeed;
          }

          b.ox = Math.max(-maxWander, Math.min(maxWander, b.ox + b.vx * dt));
          b.oy = Math.max(-maxWander, Math.min(maxWander, b.oy + b.vy * dt));
        });

        // Apply offsets before measuring for soft circle-to-circle bumps
        bodies.forEach((b) => {
          b.node.style.setProperty('--float-x', `${b.ox.toFixed(2)}px`);
          b.node.style.setProperty('--float-y', `${b.oy.toFixed(2)}px`);
        });

        // Pairwise soft bumping between the 3 circles
        const stageRect = stage.getBoundingClientRect();
        const rects = bodies.map((b) => b.node.getBoundingClientRect());

        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const rA = rects[i].width / 2;
            const rB = rects[j].width / 2;
            const cxA = rects[i].left - stageRect.left + rA;
            const cyA = rects[i].top - stageRect.top + rA;
            const cxB = rects[j].left - stageRect.left + rB;
            const cyB = rects[j].top - stageRect.top + rB;

            const dx = cxB - cxA;
            const dy = cyB - cyA;
            const dist = Math.hypot(dx, dy);
            const minDist = rA + rB + 6;

            if (dist < minDist) {
              const nx = dist > 0.01 ? dx / dist : 0;
              const ny = dist > 0.01 ? dy / dist : 1;
              const overlap = minDist - dist;

              const a = bodies[i];
              const b = bodies[j];
              const pA = paused[i];
              const pB = paused[j];

              if (!pA && !pB) {
                a.ox -= nx * overlap * 0.5;
                a.oy -= ny * overlap * 0.5;
                b.ox += nx * overlap * 0.5;
                b.oy += ny * overlap * 0.5;
              } else if (!pA && pB) {
                a.ox -= nx * overlap;
                a.oy -= ny * overlap;
              } else if (pA && !pB) {
                b.ox += nx * overlap;
                b.oy += ny * overlap;
              }

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;

              if (velAlongNormal < 0) {
                const restitution = 0.85;
                const jImpulse = -(1 + restitution) * velAlongNormal;
                const tx = -ny;
                const ty = nx;
                const nudge = (Math.random() - 0.5) * 4;

                if (!pA && !pB) {
                  a.vx -= jImpulse * 0.5 * nx + tx * nudge;
                  a.vy -= jImpulse * 0.5 * ny + ty * nudge;
                  b.vx += jImpulse * 0.5 * nx - tx * nudge;
                  b.vy += jImpulse * 0.5 * ny - ty * nudge;
                } else if (!pA && pB) {
                  a.vx -= jImpulse * nx + tx * nudge;
                  a.vy -= jImpulse * ny + ty * nudge;
                } else if (pA && !pB) {
                  b.vx += jImpulse * nx - tx * nudge;
                  b.vy += jImpulse * ny - ty * nudge;
                }
              }

              a.node.style.setProperty('--float-x', `${a.ox.toFixed(2)}px`);
              a.node.style.setProperty('--float-y', `${a.oy.toFixed(2)}px`);
              b.node.style.setProperty('--float-x', `${b.ox.toFixed(2)}px`);
              b.node.style.setProperty('--float-y', `${b.oy.toFixed(2)}px`);
            }
          }
        }

        updateLines();
      };

      requestAnimationFrame(tickFloat);
    }
  }

  /* ============================================================
     GSAP + ScrollTrigger Animations
     ============================================================ */
  initScrollAnimations() {
    // 1. Pinned Hero Scroll Cue (keep background image and title completely static)
    const heroTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: '+=95%',
        pin: true,
        pinSpacing: true,
        scrub: 0.65,
        invalidateOnRefresh: true
      }
    });

    heroTl
      .to(
        '#hero-scroll-cue',
        { opacity: 0, y: 18, ease: 'none' },
        0
      );

    // 2. Section Title Headers Gradually Move Into View on Scroll
    const animateHeaderOnScroll = (target, trigger) => {
      gsap.fromTo(
        target,
        { y: 64, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger,
            start: 'top 95%',
            end: 'top 48%',
            scrub: 0.6
          }
        }
      );
    };

    animateHeaderOnScroll('#stats-intro', '#statistics');
    animateHeaderOnScroll('.regional-header', '#regional-panel');

    // 3. Statistic Items Reveal & Number Count-Up Animations
    gsap.from('.stat-editorial-item', {
      y: 34,
      opacity: 0,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power3.out',
      force3D: true,
      scrollTrigger: {
        trigger: '#stats-grid',
        start: 'top 84%',
        once: true
      }
    });

    gsap.from('.stats-earth-stage', {
      scale: 0.92,
      opacity: 0,
      duration: 0.95,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#stats-grid',
        start: 'top 84%',
        once: true
      }
    });

    document.querySelectorAll('.stat-number').forEach((el) => {
      const target = parseFloat(el.dataset.target || '0');
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const countEl = el.querySelector('.stat-count-val');
      const counter = { val: 0 };

      gsap.to(counter, {
        val: target,
        duration: 1.45,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        },
        onUpdate: () => {
          const formatted =
            decimals > 0
              ? counter.val.toFixed(decimals)
              : Math.round(counter.val).toLocaleString('en-US');
          if (countEl) {
            countEl.textContent = suffix === ' Billion'
              ? `${prefix}${formatted}`
              : `${prefix}${formatted}${suffix}`;
          } else if (suffix === ' Billion') {
            el.innerHTML = `${prefix}${formatted}<span class="stat-unit">${suffix}</span>`;
          } else {
            el.textContent = `${prefix}${formatted}${suffix}`;
          }
        }
      });
    });

    // 4. Scroll-driven Interactive 3D Columns + Webflow-style Horizontal Timeline (2015 -> 2019)
    const stageEl = document.getElementById('regional-interactive-stage');
    if (stageEl && this.setTimelineYear) {
      ScrollTrigger.create({
        trigger: stageEl,
        start: 'top 180px',
        end: '+=1100',
        pin: true,
        scrub: 0.45,
        onUpdate: (self) => {
          const yearFloat = 2015 + self.progress * 4;
          this.setTimelineYear(yearFloat, true);
        }
      });
    }

    // 5. Causes Section Header & Four 3D Causes Cards Reveal
    animateHeaderOnScroll('.section-header-split', '#causes');

    gsap.from('.cause-card-perspective', {
      y: 44,
      opacity: 0,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#causes-grid',
        start: 'top 84%',
        once: true
      }
    });

    // 6. United Nations Section Reveal
    gsap.from('#un-heading', {
      x: '55vw',
      opacity: 0,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '#un-heading',
        start: 'top 95%',
        end: 'top 15%',
        scrub: 1.5
      }
    });

    gsap.from('#un-content > *', {
      y: 36,
      opacity: 0,
      duration: 0.85,
      stagger: 0.14,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#united-nations',
        start: 'top 82%',
        once: true
      }
    });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.from('#un-spider-stage', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#un-spider-diagram',
          start: 'top 85%',
          once: true
        }
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new DesertificationApp();
});

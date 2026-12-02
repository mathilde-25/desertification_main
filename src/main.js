import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { InteractiveBackground } from './components/InteractiveBackground.js';
import { DesertificationEarth } from './components/DesertificationEarth.js';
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

    this.initBackground();
    this.initHeroEntrance();
    this.renderStatistics();
    this.renderRegionalExplorer();
    this.renderCausesCards();
    this.renderUnitedNationsSection();
    this.initScrollAnimations();
  }

  initBackground() {
    this.interactiveBg = new InteractiveBackground('p5-canvas-container');
  }

  initHeroEntrance() {
    const letters = document.querySelectorAll('.impact-letter');
    if (!letters.length) return;

    // 2-second initial delay + subtle irregular stagger per letter
    const baseDelay = 2.0;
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

    letters.forEach((letter, idx) => {
      const i = idx % staggers.length;
      const tl = gsap.timeline({ delay: baseDelay + staggers[i] });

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
      const unitHtml = stat.suffix === ' Billion'
        ? `<span class="stat-unit">${stat.suffix}</span>`
        : stat.suffix;

      return `
        <article class="stat-editorial-item ${slotClass}" data-accent="${stat.accent}" data-stat-id="${stat.id}">
          ${kickerHtml}
          <div
            class="stat-number"
            data-prefix="${prefix}"
            data-target="${stat.value}"
            data-decimals="${stat.decimals}"
            data-suffix="${stat.suffix}"
          >${prefix}0${unitHtml}</div>
          <h3 class="stat-title">${stat.title}</h3>
          <div class="stat-underline ${stat.accent}" aria-hidden="true"></div>
        </article>
      `;
    };

    grid.className = 'stats-editorial-stage';
    grid.innerHTML = `
      <div class="stats-col stats-col-left">
        ${leftStats.map((stat, idx) => renderStatItem(stat, idx === 0 ? 'slot-top-left' : 'slot-bottom-left')).join('')}
      </div>
      <div class="stats-earth-stage">
        <div id="stats-earth-canvas" class="stats-earth-canvas" aria-label="Interactive 3D Earth with desertification texture"></div>
      </div>
      <div class="stats-col stats-col-right">
        ${rightStats.map((stat, idx) => renderStatItem(stat, idx === 0 ? 'slot-top-right' : 'slot-bottom-right')).join('')}
      </div>
    `;

    this.statsEarth = new DesertificationEarth('stats-earth-canvas');
  }

  renderRegionalExplorer() {
    const worldNote = document.getElementById('regional-world-note');
    const summaryStrip = document.getElementById('regional-summary-strip');
    const barsContainer = document.getElementById('regional-bars');
    const insightEl = document.getElementById('regional-active-insight');

    if (!summaryStrip || !barsContainer) return;

    if (worldNote) {
      worldNote.textContent = UNCCD_WORLD_SUMMARY.estimatesNote;
    }

    summaryStrip.innerHTML = `
      <div class="summary-chip">
        <span class="summary-chip-label">Reported Degraded Land (World)</span>
        <span class="summary-chip-val">${UNCCD_WORLD_SUMMARY.reportedDegradedHa}</span>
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

    barsContainer.innerHTML = UNCCD_REGIONAL_DATA.map((item, idx) => `
      <div
        class="region-row ${idx === this.selectedRegionIndex ? 'is-selected' : ''}"
        data-index="${idx}"
        role="button"
        tabindex="0"
      >
        <div class="region-row-top">
          <span class="region-name">${item.region}</span>
          <span class="region-pct" id="region-val-${idx}">0%</span>
        </div>
        <div class="region-track">
          <div class="region-fill" id="region-fill-${idx}"></div>
        </div>
      </div>
    `).join('');

    const yearSlider = document.getElementById('year-slider');
    const yearDisplay = document.getElementById('year-slider-display');
    const periodButtons = document.querySelectorAll('.period-btn');

    const syncButtons = () => {
      periodButtons.forEach((b) => b.classList.remove('active'));
      if (Math.abs(this.currentYear - 2015) < 0.001) {
        document.querySelector('.period-btn[data-period="y2015"]')?.classList.add('active');
      } else if (Math.abs(this.currentYear - 2019) < 0.001) {
        document.querySelector('.period-btn[data-period="y2019"]')?.classList.add('active');
      }
    };

    const updateBars = () => {
      const maxScale = 28;
      const progress = Math.min(1, Math.max(0, (this.currentYear - 2015) / 4));

      if (yearDisplay) {
        const formattedYear =
          Math.abs(this.currentYear - Math.round(this.currentYear)) < 0.05
            ? String(Math.round(this.currentYear))
            : this.currentYear.toFixed(1);
        yearDisplay.textContent = formattedYear;
      }

      UNCCD_REGIONAL_DATA.forEach((item, idx) => {
        const valEl = document.getElementById(`region-val-${idx}`);
        const fillEl = document.getElementById(`region-fill-${idx}`);
        if (!valEl || !fillEl) return;

        const currentPct = item.y2015 + (item.y2019 - item.y2015) * progress;
        const diff = currentPct - item.y2015;
        const pctText = `${currentPct.toFixed(2).replace(/\.00$/, '')}%`;

        if (progress > 0.001) {
          valEl.innerHTML = `${pctText} <span class="region-delta">(+${diff.toFixed(2)} pts)</span>`;
        } else {
          valEl.textContent = pctText;
        }

        const numericWidth = (currentPct / maxScale) * 100;
        fillEl.style.width = `${Math.min(100, Math.max(4, numericWidth))}%`;
      });

      const activeRegion = UNCCD_REGIONAL_DATA[this.selectedRegionIndex];
      if (insightEl && activeRegion) {
        insightEl.textContent = `${activeRegion.region}: ${activeRegion.note}`;
      }
    };

    // Period toggle buttons
    periodButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.currentYear = btn.dataset.period === 'y2019' ? 2019 : 2015;
        if (yearSlider) {
          yearSlider.value = String(this.currentYear);
        }
        syncButtons();
        updateBars();
      });
    });

    // Horizontal timeline slider (2015 -> 2019)
    if (yearSlider) {
      yearSlider.addEventListener('input', () => {
        this.currentYear = parseFloat(yearSlider.value);
        syncButtons();
        updateBars();
      });
    }

    // Click/keyboard select on region rows
    barsContainer.querySelectorAll('.region-row').forEach((row) => {
      const selectRow = () => {
        this.selectedRegionIndex = Number(row.dataset.index);
        barsContainer.querySelectorAll('.region-row').forEach((r) => r.classList.remove('is-selected'));
        row.classList.add('is-selected');
        updateBars();
      };
      row.addEventListener('click', selectRow);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectRow();
        }
      });
    });

    updateBars();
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
                  <span class="cause-flip-hint">Click or tap to flip ↻</span>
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
    const heroGrid = document.getElementById('un-content');
    const initiativesGrid = document.getElementById('un-initiatives-grid');

    if (heroGrid) {
      heroGrid.innerHTML = `
        <div>
          <span class="section-eyebrow">03 // ${UN_SECTION_CONTENT.eyebrow}</span>
          <h2 class="section-heading" id="un-heading">${UN_SECTION_CONTENT.heading}</h2>
          <p class="section-lead">${UN_SECTION_CONTENT.lead}</p>

          <div class="un-pillars-list">
            ${UN_SECTION_CONTENT.pillars.map((pillar) => `
              <div class="un-pillar-card">
                <span class="un-pillar-tag">${pillar.tag}</span>
                <h3 class="un-pillar-title">${pillar.title}</h3>
                <p class="un-pillar-body">${pillar.body}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <figure class="un-media-frame">
          <img
            src="${UN_SECTION_CONTENT.image}"
            alt="${UN_SECTION_CONTENT.imageAlt}"
            class="un-media-img"
            loading="lazy"
          />
          <figcaption class="un-media-caption">
            <span class="un-media-kicker">UNCCD INTEGRATED ACTION</span>
            <p>
              Combating desertification requires long-term strategies focused on improving already degraded land, ongoing rehabilitation and conservation, and managing sustainable land and water resources.
            </p>
          </figcaption>
        </figure>
      `;
    }

    if (initiativesGrid) {
      initiativesGrid.innerHTML = UN_SECTION_CONTENT.initiatives.map((item) => `
        <article class="un-initiative-card">
          <div>
            <span class="un-initiative-badge">${item.badge}</span>
            <h3 class="un-initiative-title">${item.title}</h3>
            <p class="un-initiative-desc">${item.description}</p>
          </div>
          <div>
            <a href="${item.source.url}" target="_blank" rel="noopener noreferrer" class="source-link">
              ${item.source.shortLabel} ↗
            </a>
          </div>
        </article>
      `).join('');
    }
  }

  /* ============================================================
     GSAP + ScrollTrigger Animations
     ============================================================ */
  initScrollAnimations() {
    const mm = gsap.matchMedia();

    // 1. Pinned Hero Scale Animation (large -> small linked directly to scroll)
    const setupHeroPin = (startScale, endScale) => {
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
        .fromTo(
          '#hero-title',
          { scale: startScale },
          { scale: endScale, ease: 'none' },
          0
        )
        .fromTo(
          '#hero-photo',
          { scale: 1.08 },
          { scale: 1, ease: 'none' },
          0
        )
        .to(
          '#hero-scroll-cue',
          { opacity: 0, y: 18, ease: 'none' },
          0
        );
    };

    mm.add('(min-width: 769px)', () => {
      setupHeroPin(1.36, 0.62);
    });

    mm.add('(max-width: 768px)', () => {
      setupHeroPin(1.12, 0.72);
    });

    // 2. Next Section Text Gradually Moves Into View on Scroll
    gsap.fromTo(
      '#stats-intro',
      { y: 64, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#statistics',
          start: 'top 95%',
          end: 'top 48%',
          scrub: 0.6
        }
      }
    );

    // 3. Statistic Items Reveal & Number Count-Up Animations
    gsap.from('.stat-editorial-item', {
      y: 34,
      opacity: 0,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power3.out',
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
          if (suffix === ' Billion') {
            el.innerHTML = `${prefix}${formatted}<span class="stat-unit">${suffix}</span>`;
          } else {
            el.textContent = `${prefix}${formatted}${suffix}`;
          }
        }
      });
    });

    // 4. Regional Explorer Reveal
    gsap.from('#regional-panel', {
      y: 44,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#regional-panel',
        start: 'top 85%',
        once: true
      }
    });

    // 5. Four 3D Causes Cards Reveal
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

    gsap.from('.un-initiative-card', {
      y: 32,
      opacity: 0,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#un-initiatives-grid',
        start: 'top 86%',
        once: true
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new DesertificationApp();
});

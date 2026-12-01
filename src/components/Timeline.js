import { TEMPORAL_STAGES } from '../data/desertificationData.js';
import anim from '../utils/anim.js';

export class TemporalTimeline {
  constructor(containerId, options = {}) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.options = Object.assign({
      onYearChange: () => {}
    }, options);

    this.currentIndex = 1; // Default to 2019 (UNCCD key report)
    this.render();
    this.setupEvents();
    this.updateStage(this.currentIndex, false);
  }

  render() {
    this.container.innerHTML = `
      <div class="glass-panel p-8 md:p-10">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10 pb-6 border-b border-border-subtle">
          <div>
            <div class="flex items-center gap-3 mb-2">
              <span class="glass-pill text-xs">UNCCD TEMPORAL RECONSTRUCTION</span>
              <span class="text-xs font-mono text-sand-400">2015 – 2050 HORIZON</span>
            </div>
            <h3 class="text-2xl md:text-3xl font-display font-bold text-sand-50">
              The Escalating March of Degraded Land
            </h3>
          </div>

          <!-- Year Selector Buttons -->
          <div class="flex items-center gap-2 bg-blue-950/70 p-1.5 rounded-full border border-border-subtle">
            ${TEMPORAL_STAGES.map((stage, idx) => `
              <button class="year-btn px-4 py-2 rounded-full font-mono text-xs font-bold transition-all ${idx === this.currentIndex ? 'bg-sand-400 text-blue-900 shadow-md' : 'text-sand-300 hover:text-white'}" data-index="${idx}">
                ${stage.year}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Timeline Slider Bar -->
        <div class="relative mb-12 px-4">
          <input type="range" id="timeline-slider" min="0" max="${TEMPORAL_STAGES.length - 1}" step="1" value="${this.currentIndex}" class="w-full cursor-pointer">
          <div class="flex justify-between text-xs font-mono text-sand-400 mt-2 px-1">
            ${TEMPORAL_STAGES.map(s => `<span>${s.year}</span>`).join('')}
          </div>
        </div>

        <!-- Dynamic Year Showcase Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <!-- Left: Big Metric Cards -->
          <div class="lg:col-span-5 space-y-4">
            <div class="bg-blue-900/40 p-6 rounded-2xl border border-border-subtle">
              <span class="text-xs font-mono text-sand-400 block mb-1">TOTAL GLOBAL DEGRADED AREA</span>
              <div class="text-3xl md:text-4xl font-display font-bold gradient-text-sand mb-2" id="timeline-area-val">
                ${TEMPORAL_STAGES[this.currentIndex].degradedGlobalArea}
              </div>
              <p class="text-xs text-slate-300 font-mono" id="timeline-area-note">
                Equivalent to the landmass of India & Russia combined
              </p>
            </div>

            <div class="bg-blue-900/40 p-6 rounded-2xl border border-border-subtle">
              <span class="text-xs font-mono text-sand-400 block mb-1">POPULATION UNDER DIRECT THREAT</span>
              <div class="text-3xl md:text-4xl font-display font-bold text-sand-50 mb-2" id="timeline-pop-val">
                ${TEMPORAL_STAGES[this.currentIndex].affectedPeople}
              </div>
              <p class="text-xs text-terra font-mono" id="timeline-hotspot-val">
                ${TEMPORAL_STAGES[this.currentIndex].hotspotCount}
              </p>
            </div>
          </div>

          <!-- Right: Narrative Details & Visual Comparison Bar -->
          <div class="lg:col-span-7 bg-blue-950/60 p-8 rounded-2xl border border-border-subtle">
            <div class="flex items-center justify-between mb-4">
              <h4 class="text-xl font-bold text-sand-100" id="timeline-stage-title">
                ${TEMPORAL_STAGES[this.currentIndex].title}
              </h4>
              <span class="text-xs font-mono px-3 py-1 bg-sand-400/10 text-sand-300 border border-sand-400/30 rounded-full" id="timeline-year-badge">
                YEAR ${TEMPORAL_STAGES[this.currentIndex].year}
              </span>
            </div>

            <p class="text-sm md:text-base text-sand-200 leading-relaxed mb-6" id="timeline-stage-desc">
              ${TEMPORAL_STAGES[this.currentIndex].summary}
            </p>

            <!-- Visual Bar Comparison against Earth's Arable Land -->
            <div class="space-y-2">
              <div class="flex justify-between text-xs font-mono text-slate-400">
                <span>Planetary Arable Land Degraded Proportion</span>
                <span id="timeline-fraction-label" class="text-sand-300 font-bold">20% (1 in 5 hectares)</span>
              </div>
              <div class="w-full bg-blue-900 h-4 rounded-full overflow-hidden border border-border-subtle p-0.5">
                <div id="timeline-progress-bar" class="h-full rounded-full bg-gradient-to-r from-sand-400 via-amber-500 to-red-500 transition-all duration-700" style="width: 48%;"></div>
              </div>
              <div class="flex justify-between text-[11px] font-mono text-slate-500">
                <span>Baseline 2015</span>
                <span>2019 Expansion (+4.2M km²)</span>
                <span>2030 Neutrality Target</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  setupEvents() {
    const slider = this.container.querySelector('#timeline-slider');
    const buttons = this.container.querySelectorAll('.year-btn');

    if (slider) {
      slider.addEventListener('input', (e) => {
        this.updateStage(parseInt(e.target.value));
      });
    }

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index);
        this.updateStage(idx);
      });
    });
  }

  updateStage(index, animate = true) {
    this.currentIndex = index;
    const stage = TEMPORAL_STAGES[index];

    // Update Slider & Buttons
    const slider = this.container.querySelector('#timeline-slider');
    if (slider) slider.value = index;

    const buttons = this.container.querySelectorAll('.year-btn');
    buttons.forEach((btn, idx) => {
      if (idx === index) {
        btn.className = 'year-btn px-4 py-2 rounded-full font-mono text-xs font-bold transition-all bg-sand-400 text-blue-900 shadow-md';
      } else {
        btn.className = 'year-btn px-4 py-2 rounded-full font-mono text-xs font-bold transition-all text-sand-300 hover:text-white';
      }
    });

    // Content updates
    const titleEl = this.container.querySelector('#timeline-stage-title');
    const descEl = this.container.querySelector('#timeline-stage-desc');
    const yearBadge = this.container.querySelector('#timeline-year-badge');
    const areaVal = this.container.querySelector('#timeline-area-val');
    const popVal = this.container.querySelector('#timeline-pop-val');
    const hotspotVal = this.container.querySelector('#timeline-hotspot-val');
    const progressBar = this.container.querySelector('#timeline-progress-bar');
    const fractionLabel = this.container.querySelector('#timeline-fraction-label');

    if (titleEl) titleEl.textContent = stage.title;
    if (descEl) descEl.textContent = stage.summary;
    if (yearBadge) yearBadge.textContent = `YEAR ${stage.year}`;
    if (areaVal) areaVal.textContent = stage.degradedGlobalArea;
    if (popVal) popVal.textContent = stage.affectedPeople;
    if (hotspotVal) hotspotVal.textContent = stage.hotspotCount;

    // Progress bar and fraction label
    const progressWidths = ['38%', '52%', '68%', '90%'];
    const fractionLabels = [
      '18% of global drylands',
      '20% (1/5th) of Earth land (UNCCD)',
      '25% (Projected Baseline)',
      'Up to 50% under inaction'
    ];

    if (progressBar) progressBar.style.width = progressWidths[index];
    if (fractionLabel) fractionLabel.textContent = fractionLabels[index];

    if (animate) {
      anim({
        targets: [titleEl, descEl, areaVal, popVal],
        opacity: [0.3, 1],
        translateY: [8, 0],
        duration: 500,
        ease: 'outCubic'
      });
    }

    if (this.options.onYearChange) {
      this.options.onYearChange(stage.year);
    }
  }
}

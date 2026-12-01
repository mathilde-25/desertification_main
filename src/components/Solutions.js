export class SolutionsModule {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.canopy = 25; // %
    this.compost = 4; // tons/ha
    this.tillage = 'low'; // zero, low, high

    this.render();
    this.setupEvents();
    this.calculateImpact();
  }

  render() {
    this.container.innerHTML = `
      <div class="space-y-12">
        <!-- Hero Solution Spotlight: The Great Green Wall -->
        <div class="glass-panel p-8 md:p-12 relative overflow-hidden">
          <div class="absolute -right-20 -bottom-20 w-96 h-96 bg-sand-400/10 rounded-full blur-3xl pointer-events-none"></div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-7">
              <div class="flex items-center gap-3 mb-4">
                <span class="glass-pill text-xs">FLAGSHIP GLOBAL RESTORATION</span>
                <span class="text-xs font-mono text-sand-300">AFRICA UNION & UNCCD</span>
              </div>
              
              <h3 class="text-3xl md:text-4xl font-display font-bold text-sand-50 mb-4 leading-tight">
                The Great Green Wall: Reviving the Living Frontier
              </h3>
              
              <p class="text-sand-200 text-sm md:text-base leading-relaxed mb-6">
                Stretching 8,000 km across the entire width of Africa—from Senegal on the Atlantic to Djibouti on the Red Sea—this monumental initiative combats the southward creep of the Sahara. Rather than just planting trees, it empowers local communities to restore degraded soils, recharge aquifers, and build economic resilience.
              </p>

              <div class="grid grid-cols-3 gap-4 font-mono text-xs mb-6">
                <div class="bg-blue-950/70 p-3 rounded-xl border border-border-subtle">
                  <span class="text-slate-400 block text-[10px]">TARGET RESTORATION</span>
                  <span class="text-sand-300 font-bold text-lg">100M ha</span>
                  <span class="text-slate-400 text-[10px] block">By year 2030</span>
                </div>
                <div class="bg-blue-950/70 p-3 rounded-xl border border-border-subtle">
                  <span class="text-slate-400 block text-[10px]">CARBON SEQUESTERED</span>
                  <span class="text-sand-300 font-bold text-lg">250M t</span>
                  <span class="text-slate-400 text-[10px] block">Atmospheric CO₂</span>
                </div>
                <div class="bg-blue-950/70 p-3 rounded-xl border border-border-subtle">
                  <span class="text-slate-400 block text-[10px]">GREEN LIVELIHOODS</span>
                  <span class="text-sand-300 font-bold text-lg">10 Million</span>
                  <span class="text-slate-400 text-[10px] block">Rural jobs created</span>
                </div>
              </div>
            </div>

            <!-- Visual Blueprint Card -->
            <div class="lg:col-span-5 bg-blue-900/40 p-6 rounded-2xl border border-border-subtle space-y-4">
              <h4 class="text-sand-100 font-bold font-display text-lg mb-2">Key Agro-Ecological Techniques</h4>
              
              <div class="p-3 bg-blue-950/60 rounded-xl border border-border-subtle">
                <div class="font-bold text-xs text-sand-300 mb-1">1. Traditional Zaï Pits & Half-Moons</div>
                <p class="text-[12px] text-slate-300">Earthen micro-catchments that harvest seasonal rain runoff, concentrating organic compost directly into seed roots.</p>
              </div>

              <div class="p-3 bg-blue-950/60 rounded-xl border border-border-subtle">
                <div class="font-bold text-xs text-sand-300 mb-1">2. Farmer-Managed Natural Regeneration (FMNR)</div>
                <p class="text-[12px] text-slate-300">Pruning and protecting existing underground tree rootstocks (stumps) rather than planting vulnerable nursery seedlings.</p>
              </div>

              <div class="p-3 bg-blue-950/60 rounded-xl border border-border-subtle">
                <div class="font-bold text-xs text-sand-300 mb-1">3. Holistic Grazing Management</div>
                <p class="text-[12px] text-slate-300">Grouping livestock to break soil crusts with hooves while allowing pastures long recovery cycles to build root biomass.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Interactive Soil Regeneration Simulator -->
        <div class="glass-panel p-8 md:p-12">
          <div class="max-w-2xl mb-8">
            <span class="glass-pill text-xs mb-3">INTERACTIVE LAB</span>
            <h3 class="text-2xl md:text-3xl font-display font-bold text-sand-50 mb-2">
              Soil Sponge Simulator: Reversing Aridity
            </h3>
            <p class="text-sm text-sand-200">
              Degraded soils act like concrete: rain bounces off and evaporates. Healthy soils act like living sponges. Adjust the interventions below to see how regenerative stewardship restores water infiltration and halts desertification.
            </p>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <!-- Controls -->
            <div class="lg:col-span-6 space-y-6">
              <div>
                <div class="flex justify-between text-xs font-mono text-sand-300 mb-2">
                  <span>Agroforestry Tree Canopy Cover</span>
                  <span id="val-canopy" class="font-bold text-sand-100">25%</span>
                </div>
                <input type="range" id="input-canopy" min="0" max="60" value="25" class="w-full">
              </div>

              <div>
                <div class="flex justify-between text-xs font-mono text-sand-300 mb-2">
                  <span>Organic Compost & Mulch Application</span>
                  <span id="val-compost" class="font-bold text-sand-100">4 tons/ha</span>
                </div>
                <input type="range" id="input-compost" min="0" max="12" value="4" class="w-full">
              </div>

              <div>
                <div class="text-xs font-mono text-sand-300 mb-2">Soil Disturbance & Tillage Protocol</div>
                <div class="grid grid-cols-3 gap-2">
                  <button class="tillage-btn py-2 px-3 rounded-lg text-xs font-mono border border-border-subtle transition-all text-slate-300" data-val="high">Deep Till</button>
                  <button class="tillage-btn py-2 px-3 rounded-lg text-xs font-mono border border-sand-300 bg-sand-400/20 text-sand-50 transition-all" data-val="low">Minimum Till</button>
                  <button class="tillage-btn py-2 px-3 rounded-lg text-xs font-mono border border-border-subtle transition-all text-slate-300" data-val="zero">Zero-Till Cover</button>
                </div>
              </div>
            </div>

            <!-- Real-time Simulation Output Gauge -->
            <div class="lg:col-span-6 bg-blue-950/70 p-6 md:p-8 rounded-2xl border border-border-subtle">
              <div class="flex justify-between items-center mb-6">
                <span class="text-xs font-mono text-sand-400">SIMULATED SOIL HEALTH STATUS</span>
                <span id="sim-status-badge" class="text-xs font-mono px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  TRANSITIONAL RECOVERY
                </span>
              </div>

              <div class="space-y-4 font-mono text-xs">
                <div>
                  <div class="flex justify-between mb-1">
                    <span class="text-slate-400">Rainwater Infiltration Capacity</span>
                    <span id="sim-infiltration" class="text-sand-100 font-bold">48 mm/hour</span>
                  </div>
                  <div class="w-full bg-blue-900 h-2.5 rounded-full overflow-hidden">
                    <div id="bar-infiltration" class="h-full bg-sky-400 transition-all duration-500" style="width: 48%;"></div>
                  </div>
                </div>

                <div>
                  <div class="flex justify-between mb-1">
                    <span class="text-slate-400">Soil Organic Carbon (Living Sponge)</span>
                    <span id="sim-carbon" class="text-sand-100 font-bold">2.4% OM</span>
                  </div>
                  <div class="w-full bg-blue-900 h-2.5 rounded-full overflow-hidden">
                    <div id="bar-carbon" class="h-full bg-amber-400 transition-all duration-500" style="width: 40%;"></div>
                  </div>
                </div>

                <div>
                  <div class="flex justify-between mb-1">
                    <span class="text-slate-400">Drought Resistance Buffer</span>
                    <span id="sim-drought" class="text-emerald-400 font-bold">4.2 Months</span>
                  </div>
                  <div class="w-full bg-blue-900 h-2.5 rounded-full overflow-hidden">
                    <div id="bar-drought" class="h-full bg-emerald-400 transition-all duration-500" style="width: 55%;"></div>
                  </div>
                </div>
              </div>

              <div class="mt-6 pt-4 border-t border-border-subtle text-xs text-slate-300">
                <p id="sim-verdict">
                  Increasing soil organic matter by just 1% allows the ground to hold an additional 150,000 liters of water per hectare, effectively buffering crops against sudden rainfall shocks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  setupEvents() {
    const inputCanopy = this.container.querySelector('#input-canopy');
    const inputCompost = this.container.querySelector('#input-compost');
    const tillageBtns = this.container.querySelectorAll('.tillage-btn');

    if (inputCanopy) {
      inputCanopy.addEventListener('input', (e) => {
        this.canopy = parseInt(e.target.value);
        this.container.querySelector('#val-canopy').textContent = `${this.canopy}%`;
        this.calculateImpact();
      });
    }

    if (inputCompost) {
      inputCompost.addEventListener('input', (e) => {
        this.compost = parseInt(e.target.value);
        this.container.querySelector('#val-compost').textContent = `${this.compost} tons/ha`;
        this.calculateImpact();
      });
    }

    tillageBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tillageBtns.forEach(b => {
          b.className = 'tillage-btn py-2 px-3 rounded-lg text-xs font-mono border border-border-subtle transition-all text-slate-300';
        });
        btn.className = 'tillage-btn py-2 px-3 rounded-lg text-xs font-mono border border-sand-300 bg-sand-400/20 text-sand-50 transition-all';
        this.tillage = btn.dataset.val;
        this.calculateImpact();
      });
    });
  }

  calculateImpact() {
    let score = (this.canopy * 0.8) + (this.compost * 4.5);
    if (this.tillage === 'high') score *= 0.5;
    if (this.tillage === 'low') score *= 0.9;
    if (this.tillage === 'zero') score *= 1.25;

    const infiltration = Math.min(120, Math.round(15 + score * 0.9));
    const carbon = Math.min(5.5, (0.8 + score * 0.045)).toFixed(1);
    const drought = Math.min(9.0, (1.2 + score * 0.08)).toFixed(1);

    const infEl = this.container.querySelector('#sim-infiltration');
    const carEl = this.container.querySelector('#sim-carbon');
    const droEl = this.container.querySelector('#sim-drought');
    const barInf = this.container.querySelector('#bar-infiltration');
    const barCar = this.container.querySelector('#bar-carbon');
    const barDro = this.container.querySelector('#bar-drought');
    const badge = this.container.querySelector('#sim-status-badge');
    const verdict = this.container.querySelector('#sim-verdict');

    if (infEl) infEl.textContent = `${infiltration} mm/hour`;
    if (carEl) carEl.textContent = `${carbon}% OM`;
    if (droEl) droEl.textContent = `${drought} Months`;

    if (barInf) barInf.style.width = `${Math.min(100, (infiltration / 120) * 100)}%`;
    if (barCar) barCar.style.width = `${Math.min(100, (carbon / 5.5) * 100)}%`;
    if (barDro) barDro.style.width = `${Math.min(100, (drought / 9.0) * 100)}%`;

    if (score > 60) {
      if (badge) {
        badge.textContent = "CLIMATE-RESILIENT SPONGE";
        badge.className = "text-xs font-mono px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40";
      }
      if (verdict) verdict.textContent = "Outstanding restoration! Soil sponge fully active: flash floods are absorbed, groundwater tables recharge, and desertification is actively pushed backward.";
    } else if (score > 30) {
      if (badge) {
        badge.textContent = "TRANSITIONAL RECOVERY";
        badge.className = "text-xs font-mono px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40";
      }
      if (verdict) verdict.textContent = "Moderate resistance. Soil structure is slowly stabilizing, but prolonged dry spells may still cause surface cracking and topsoil wind blowoff.";
    } else {
      if (badge) {
        badge.textContent = "DEGRADED & EROSIVE";
        badge.className = "text-xs font-mono px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/40";
      }
      if (verdict) verdict.textContent = "High desertification hazard: Rainfall cannot penetrate the compacted crust and runs off as muddy floods, stripping remaining organic minerals.";
    }
  }
}

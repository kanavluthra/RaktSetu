document.addEventListener('DOMContentLoaded', () => {
  const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

  const COMPATIBILITY = {
    'O-':  { donateTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], receiveFrom: ['O-'], tag: 'Universal Donor' },
    'O+':  { donateTo: ['O+', 'A+', 'B+', 'AB+'], receiveFrom: ['O-', 'O+'] },
    'A-':  { donateTo: ['A-', 'A+', 'AB-', 'AB+'], receiveFrom: ['O-', 'A-'] },
    'A+':  { donateTo: ['A+', 'AB+'], receiveFrom: ['O-', 'O+', 'A-', 'A+'] },
    'B-':  { donateTo: ['B-', 'B+', 'AB-', 'AB+'], receiveFrom: ['O-', 'B-'] },
    'B+':  { donateTo: ['B+', 'AB+'], receiveFrom: ['O-', 'O+', 'B-', 'B+'] },
    'AB-': { donateTo: ['AB-', 'AB+'], receiveFrom: ['O-', 'A-', 'B-', 'AB-'] },
    'AB+': { donateTo: ['AB+'], receiveFrom: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], tag: 'Universal Recipient' }
  };

  const SAMPLE_APPEALS = [
    { id: 'APL-101', bloodGroup: 'O+',  urgency: 'Critical', hospital: 'AIIMS Bhopal',                area: 'Saket Nagar, Bhopal',   units: 2, distance: '1.4 km away', posted: '8 mins ago',  patientNote: 'Emergency trauma surgery in ICU-2' },
    { id: 'APL-102', bloodGroup: 'O+',  urgency: 'Urgent',   hospital: 'Bansal Hospital',             area: 'Shahpura, Bhopal',      units: 1, distance: '2.8 km away', posted: '26 mins ago', patientNote: 'Scheduled cardiac procedure' },
    { id: 'APL-103', bloodGroup: 'O+',  urgency: 'Standard', hospital: 'Hamidia Hospital',            area: 'Royal Market, Bhopal',  units: 2, distance: '4.1 km away', posted: '1 hr ago',    patientNote: 'Thalassemia transfusion support' },
    { id: 'APL-104', bloodGroup: 'A+',  urgency: 'Critical', hospital: 'Apollo Hospital',             area: 'Vijay Nagar, Indore',   units: 3, distance: '1.9 km away', posted: '12 mins ago', patientNote: 'Post-operative hemoglobin drop' },
    { id: 'APL-105', bloodGroup: 'A+',  urgency: 'Standard', hospital: 'Narmada Trauma Centre',       area: 'Arera Colony, Bhopal',  units: 1, distance: '3.2 km away', posted: '2 hrs ago',   patientNote: 'Orthopedic ward standby' },
    { id: 'APL-106', bloodGroup: 'A-',  urgency: 'Critical', hospital: 'Fortis Escorts Hospital',     area: 'Okhla Road, New Delhi', units: 2, distance: '2.1 km away', posted: '15 mins ago', patientNote: 'Rare negative type needed immediately' },
    { id: 'APL-107', bloodGroup: 'A-',  urgency: 'Urgent',   hospital: 'Chirayu Medical College',     area: 'Bairagarh, Bhopal',     units: 1, distance: '6.4 km away', posted: '50 mins ago', patientNote: 'Maternity ward requirement' },
    { id: 'APL-108', bloodGroup: 'B+',  urgency: 'Urgent',   hospital: 'Max Super Speciality',        area: 'Saket, New Delhi',      units: 2, distance: '1.7 km away', posted: '31 mins ago', patientNote: 'Oncology platelet & whole blood' },
    { id: 'APL-109', bloodGroup: 'B+',  urgency: 'Critical', hospital: 'Bombay Hospital',             area: 'Ring Road, Indore',     units: 2, distance: '3.5 km away', posted: '19 mins ago', patientNote: 'Emergency GI bleed stabilization' },
    { id: 'APL-110', bloodGroup: 'B+',  urgency: 'Standard', hospital: 'JK Hospital',                 area: 'Kolar Road, Bhopal',    units: 1, distance: '5.0 km away', posted: '3 hrs ago',   patientNote: 'Routine dialysis support' },
    { id: 'APL-111', bloodGroup: 'B-',  urgency: 'Critical', hospital: 'AIIMS Bhopal',                area: 'Saket Nagar, Bhopal',   units: 1, distance: '1.4 km away', posted: '6 mins ago',  patientNote: 'Neonatal ICU urgent request' },
    { id: 'APL-112', bloodGroup: 'B-',  urgency: 'Standard', hospital: 'Noble Multispeciality',       area: 'Misrod, Bhopal',        units: 2, distance: '7.2 km away', posted: '4 hrs ago',   patientNote: 'Planned surgery tomorrow morning' },
    { id: 'APL-113', bloodGroup: 'AB+', urgency: 'Urgent',   hospital: 'Bansal Hospital',             area: 'Shahpura, Bhopal',      units: 2, distance: '2.8 km away', posted: '42 mins ago', patientNote: 'Plasma & whole blood needed' },
    { id: 'APL-114', bloodGroup: 'AB+', urgency: 'Standard', hospital: 'Medanta Hospital',            area: 'Vijay Nagar, Indore',   units: 1, distance: '4.6 km away', posted: '2 hrs ago',   patientNote: 'Anemia management unit' },
    { id: 'APL-115', bloodGroup: 'AB-', urgency: 'Critical', hospital: 'Apollo Hospital',             area: 'Sarita Vihar, Delhi',   units: 1, distance: '2.3 km away', posted: '10 mins ago', patientNote: 'Rare AB- needed in Surgical ICU' },
    { id: 'APL-116', bloodGroup: 'AB-', urgency: 'Urgent',   hospital: 'Hamidia Hospital',            area: 'Royal Market, Bhopal',  units: 1, distance: '4.1 km away', posted: '1 hr ago',    patientNote: 'Hematology ward standby' },
    { id: 'APL-117', bloodGroup: 'O-',  urgency: 'Critical', hospital: 'Fortis Memorial',             area: 'Sector 44, Gurugram',   units: 2, distance: '1.1 km away', posted: '4 mins ago',  patientNote: 'Universal donor needed in ER' },
    { id: 'APL-118', bloodGroup: 'O-',  urgency: 'Urgent',   hospital: 'AIIMS Bhopal',                area: 'Saket Nagar, Bhopal',   units: 1, distance: '1.4 km away', posted: '38 mins ago', patientNote: 'Pediatric ward transfusion' }
  ];

  const URGENCY_STYLES = {
    Critical: { pill: 'bg-red-500/10 text-red-400 border-red-500/25',     dot: 'bg-red-500' },
    Urgent:   { pill: 'bg-amber-500/10 text-amber-300 border-amber-500/25', dot: 'bg-amber-400' },
    Standard: { pill: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/25',  dot: 'bg-zinc-400' }
  };

  const state = {
    bloodGroup: null,
    urgency: 'All',
    donorsReady: 148
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    bloodGrid: $('bloodGroupGrid'),
    appealsGrid: $('appealsGrid'),
    emptyState: $('emptyState'),
    selectedLabel: $('selectedGroupLabel'),
    statAppeals: $('statActiveAppeals'),
    statDonors: $('statDonorsReady'),
    dropWrap: $('urgencyDropdownContainer'),
    dropBtn: $('urgencyDropdownBtn'),
    dropMenu: $('urgencyDropdownMenu'),
    dropLabel: $('urgencyCurrentLabel'),
    dropChevron: $('urgencyChevron'),
    modalOverlay: $('modalOverlay'),
    modalContent: $('modalContent'),
    toast: $('toast'),
    toastMsg: $('toastMessage')
  };

  // --- Navigation helper (syncs with bottom capsule dock) ---
  function goToTab(tabName) {
    const dockBtn = $(`tab-${tabName}`);
    if (dockBtn) dockBtn.click();

    const targetPanel = $(`panel-${tabName}`);
    if (targetPanel && !targetPanel.classList.contains('active')) {
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      targetPanel.classList.add('active');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $('btnNeedBlood').addEventListener('click', () => goToTab('request'));
  $('btnDonorDashboard').addEventListener('click', () => goToTab('donate'));

  // --- Helpers ---
  function urgencyBadge(level) {
    const s = URGENCY_STYLES[level] || URGENCY_STYLES.Standard;
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${s.pill}">
      <span class="w-1.5 h-1.5 rounded-full ${s.dot}"></span>${level}
    </span>`;
  }

  let toastTimer;
  function showToast(msg) {
    els.toastMsg.textContent = msg;
    els.toast.classList.remove('opacity-0', 'translate-y-3');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.add('opacity-0', 'translate-y-3'), 3000);
  }

  function openModal(html) {
    els.modalContent.innerHTML = html;
    els.modalOverlay.classList.remove('hidden');
  }

  function closeModal() {
    els.modalOverlay.classList.add('hidden');
  }

  // --- Render Blood Group Cards & Appeals ---
  function render() {
    els.selectedLabel.textContent = state.bloodGroup || 'All';
    els.dropLabel.textContent = state.urgency;
    els.statAppeals.textContent = SAMPLE_APPEALS.length;
    els.statDonors.textContent = state.donorsReady;

    // 8 Blood Group Cards
    els.bloodGrid.innerHTML = BLOOD_GROUPS.map((group) => {
      const selected = state.bloodGroup === group;
      return `
        <button
          type="button"
          data-group="${group}"
          aria-pressed="${selected}"
          class="glass-panel glass-panel-hover rounded-2xl py-5 sm:py-6 px-2 flex items-center justify-center text-center min-h-[72px] sm:min-h-[88px] cursor-pointer focus:outline-none ${selected ? 'blood-card-selected' : ''}"
        >
          <span class="font-display text-xl sm:text-3xl font-bold tracking-tight ${selected ? 'text-white' : 'text-zinc-300'}">${group}</span>
        </button>`;
    }).join('');

    // Filtered Appeals
    const filtered = SAMPLE_APPEALS.filter((a) =>
      (!state.bloodGroup || a.bloodGroup === state.bloodGroup) &&
      (state.urgency === 'All' || a.urgency === state.urgency)
    );

    els.emptyState.classList.toggle('hidden', filtered.length > 0);
    els.appealsGrid.classList.toggle('hidden', filtered.length === 0);

    els.appealsGrid.innerHTML = filtered.map((a, i) => `
      <article class="glass-panel glass-panel-hover rounded-2xl p-5 flex flex-col justify-between animate-fade-up" style="animation-delay:${Math.min(i * 35, 220)}ms">
        <div>
          <div class="flex items-center justify-between gap-2 mb-4">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-1 rounded-lg bg-red-600/15 border border-red-500/30 font-display text-sm font-bold text-red-400">${a.bloodGroup}</span>
              <span class="text-xs font-medium text-zinc-400">${a.units} ${a.units === 1 ? 'Unit' : 'Units'}</span>
            </div>
            ${urgencyBadge(a.urgency)}
          </div>

          <div class="mb-3">
            <div class="flex items-center gap-1.5">
              <h3 class="font-display text-base font-semibold text-zinc-100 truncate">${a.hospital}</h3>
              <svg class="w-4 h-4 text-emerald-400 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-label="Verified">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd" />
              </svg>
            </div>
            <p class="text-xs text-zinc-400 mt-0.5">${a.area}</p>
          </div>

          <p class="text-xs text-zinc-500 leading-relaxed mb-5">${a.patientNote}</p>
        </div>

        <div class="pt-3.5 border-t border-white/[0.06] flex items-center justify-between gap-2">
          <div class="flex items-center gap-2 text-[11px] text-zinc-500">
            <span>${a.distance}</span><span>•</span><span>${a.posted}</span>
          </div>
          <button type="button" data-respond="${a.id}" class="px-3.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-red-600/20 border border-white/10 hover:border-red-500/40 text-xs font-medium text-zinc-200 hover:text-red-200 transition-all cursor-pointer">
            Respond
          </button>
        </div>
      </article>`
    ).join('');
  }

  // --- Quick Guide Modal + Interactive Compatibility ---
  function renderCompatibility(selectedGroup) {
    const info = COMPATIBILITY[selectedGroup];
    const buttonsHtml = BLOOD_GROUPS.map((g) => {
      const active = g === selectedGroup;
      return `
        <button
          type="button"
          data-compat-group="${g}"
          class="py-2 rounded-lg text-xs font-display font-bold border transition-all cursor-pointer ${
            active
              ? 'blood-card-selected text-white'
              : 'bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:border-white/20 hover:text-white'
          }"
        >${g}</button>`;
    }).join('');

    const pill = (g, highlight) => `
      <span class="px-2 py-0.5 rounded-md text-[11px] font-display font-semibold border ${
        highlight
          ? 'bg-red-600/15 border-red-500/35 text-red-300'
          : 'bg-white/[0.04] border-white/10 text-zinc-300'
      }">${g}</span>`;

    $('compatSelector').innerHTML = buttonsHtml;
    $('compatResult').innerHTML = `
      <div class="flex items-center justify-between mb-2.5">
        <span class="text-xs font-semibold text-white">Blood Group <span class="text-red-400">${selectedGroup}</span></span>
        ${info.tag ? `<span class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/30">${info.tag}</span>` : ''}
      </div>
      <div class="mb-2.5">
        <div class="text-[11px] text-zinc-400 mb-1.5">Can donate to</div>
        <div class="flex flex-wrap gap-1.5">${info.donateTo.map((g) => pill(g, true)).join('')}</div>
      </div>
      <div>
        <div class="text-[11px] text-zinc-400 mb-1.5">Can receive from</div>
        <div class="flex flex-wrap gap-1.5">${info.receiveFrom.map((g) => pill(g, false)).join('')}</div>
      </div>`;
  }

  function openGuideModal() {
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-display text-lg font-bold text-white">Quick Guide</h2>
        <button type="button" data-close-modal class="text-zinc-400 hover:text-white text-lg leading-none p-1 cursor-pointer">&times;</button>
      </div>

      <ol class="space-y-2.5 text-xs text-zinc-300 leading-relaxed">
        <li class="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
          <span class="font-semibold text-white block mb-0.5">1. Filter by Blood Group & Urgency</span>
          Select any of the 8 blood group cards to filter active requests, and refine by Critical, Urgent, or Standard priority.
        </li>
        <li class="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
          <span class="font-semibold text-white block mb-0.5">2. Post a Verified Appeal</span>
          Use <span class="text-red-400 font-medium">Need Blood</span> to jump to the Request section and broadcast a hospital appeal to nearby donors.
        </li>
        <li class="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
          <span class="font-semibold text-white block mb-0.5">3. Respond or Donate</span>
          Click <span class="text-zinc-100 font-medium">Respond</span> on any appeal to connect with the hospital, or open <span class="text-zinc-100 font-medium">Donor Dashboard</span> to manage your readiness.
        </li>
      </ol>

      <!-- Interactive Blood Compatibility -->
      <div class="mt-4 pt-4 border-t border-white/[0.08]">
        <div class="flex items-center justify-between mb-2.5">
          <h3 class="font-display text-sm font-bold text-white">Blood Compatibility</h3>
          <span class="text-[11px] text-zinc-500">Select a donor group</span>
        </div>
        <div id="compatSelector" class="grid grid-cols-4 gap-2 mb-3"></div>
        <div id="compatResult" class="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]"></div>
      </div>

      <button type="button" data-close-modal class="mt-4 w-full py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-zinc-200 cursor-pointer">
        Got it
      </button>
    `);

    renderCompatibility(state.bloodGroup || 'O-');
  }

  function openRespondModal(appeal) {
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-display text-lg font-bold text-white">Respond to Appeal</h2>
        <button type="button" data-close-modal class="text-zinc-400 hover:text-white text-lg leading-none p-1 cursor-pointer">&times;</button>
      </div>
      <div class="p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] space-y-2 mb-4">
        <div class="flex items-center justify-between">
          <span class="font-display text-base font-bold text-red-400">${appeal.bloodGroup} • ${appeal.units} ${appeal.units === 1 ? 'Unit' : 'Units'}</span>
          ${urgencyBadge(appeal.urgency)}
        </div>
        <div class="text-sm font-semibold text-white">${appeal.hospital}</div>
        <div class="text-xs text-zinc-400">${appeal.area} (${appeal.distance})</div>
        <p class="text-xs text-zinc-500 pt-1">${appeal.patientNote}</p>
      </div>
      <div class="flex items-center gap-2.5">
        <button type="button" data-close-modal class="flex-1 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs font-medium text-zinc-300 cursor-pointer">Cancel</button>
        <button type="button" data-confirm-respond="${appeal.hospital}" class="btn-crimson flex-1 py-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer">Confirm & Connect</button>
      </div>
    `);
  }

  // --- Event Listeners (Delegated & Minimal) ---
  els.bloodGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-group]');
    if (!btn) return;
    const g = btn.dataset.group;
    state.bloodGroup = state.bloodGroup === g ? null : g;
    render();
  });

  els.appealsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-respond]');
    if (!btn) return;
    const appeal = SAMPLE_APPEALS.find((a) => a.id === btn.dataset.respond);
    if (appeal) openRespondModal(appeal);
  });

  $('btnGuide').addEventListener('click', openGuideModal);

  $('btnResetFilters').addEventListener('click', () => {
    state.bloodGroup = null;
    state.urgency = 'All';
    render();
  });

  // Urgency dropdown
  const closeDropdown = () => {
    els.dropMenu.classList.add('hidden');
    els.dropBtn.setAttribute('aria-expanded', 'false');
    els.dropChevron.classList.remove('rotate-180');
  };

  els.dropBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = els.dropMenu.classList.toggle('hidden') === false;
    els.dropBtn.setAttribute('aria-expanded', String(open));
    els.dropChevron.classList.toggle('rotate-180', open);
  });

  els.dropMenu.addEventListener('click', (e) => {
    const opt = e.target.closest('[data-urgency]');
    if (!opt) return;
    state.urgency = opt.dataset.urgency;
    closeDropdown();
    render();
  });

  // Modal interactions (close, compatibility switcher, confirm respond)
  els.modalOverlay.addEventListener('click', (e) => {
    if (e.target === els.modalOverlay || e.target.closest('[data-close-modal]')) {
      closeModal();
      return;
    }
    const compatBtn = e.target.closest('[data-compat-group]');
    if (compatBtn) {
      renderCompatibility(compatBtn.dataset.compatGroup);
      return;
    }
    const confirmBtn = e.target.closest('[data-confirm-respond]');
    if (confirmBtn) {
      closeModal();
      showToast(`Connected with ${confirmBtn.dataset.confirmRespond} coordinator.`);
    }
  });

  document.addEventListener('click', (e) => {
    if (!els.dropWrap.contains(e.target)) closeDropdown();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeDropdown();
    }
  });

  render();
});

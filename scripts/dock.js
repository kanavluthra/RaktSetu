(function () {
    'use strict';

    const TAB_ORDER = ['appeals', 'request', 'donate'];
    let activeTab = 'appeals';

    const capsule = document.getElementById('liquidCapsule');
    const glowLayer = document.getElementById('capsuleGlowLayer');
    const rimLayer = document.getElementById('capsuleRimLayer');
    const sheen = document.getElementById('capsuleSheen');
    const track = document.getElementById('capsuleTrack');
    const liquidPill = document.getElementById('liquidPill');
    const navButtons = Array.from(track.querySelectorAll('.nav-btn'));
    const panels = {
    appeals: document.getElementById('panel-appeals'),
    request: document.getElementById('panel-request'),
    donate: document.getElementById('panel-donate')
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Center-pivot 3D spring state (scale + rotateX + rotateY around 50% 50%)
    const cap = {
    s: 1, vs: 0, ts: 1,
    rx: 0, vrx: 0, trx: 0,
    ry: 0, vry: 0, try_: 0
    };

    // Inner active pill state (zero-bounce exponential glide)
    const pill = {
    x: 0, vx: 0, tx: 0,
    w: 0, tw: 0
    };

    // Pointer & drag-to-scrub state
    let pointerActive = false;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartPillX = 0;
    let suppressNextClick = false;
    let rafId = null;
    let lastTime = 0;

    function getTabMetrics(index) {
    const btn = navButtons[index];
    return {
        x: btn ? btn.offsetLeft : 0,
        w: btn ? btn.offsetWidth : 0
    };
    }

    function ensureLoop() {
    if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
    }
    }

    function stepSpring(val, vel, target, stiffness, damping, dt) {
    const accel = (target - val) * stiffness - vel * damping;
    const nextVel = vel + accel * dt;
    const nextVal = val + nextVel * dt;
    return [nextVal, nextVel];
    }

    function renderVisuals() {
        // 1. Outer capsule 3D spring bounce — clear transform when idle so text/SVGs stay crisp
        const isCapIdle =
            !pointerActive &&
            Math.abs(cap.s - 1) < 0.0005 &&
            Math.abs(cap.rx) < 0.02 &&
            Math.abs(cap.ry) < 0.02;

        if (prefersReducedMotion || isCapIdle) {
            capsule.style.transform = '';
        } else {
            capsule.style.transform =
                'perspective(700px) ' +
                'rotateX(' + cap.rx.toFixed(2) + 'deg) ' +
                'rotateY(' + cap.ry.toFixed(2) + 'deg) ' +
                'scale(' + cap.s.toFixed(4) + ')';
        }

        // 2. Inner active pill zero-bounce glide + subtle velocity-linked horizontal stretch
        const speed = Math.abs(pill.vx);
        const isPillIdle = !isDragging && speed < 0.5 && Math.abs(pill.x - pill.tx) < 0.06;
        const stretch = (prefersReducedMotion || isPillIdle) ? 0 : Math.min(speed * 0.00012, 0.06);
        const pillSx = 1 + stretch;
        const pillSy = 1 - stretch * 0.8;

        liquidPill.style.width = Math.round(pill.w) + 'px';
        liquidPill.style.transform = isPillIdle
            ? 'translate3d(' + Math.round(pill.x) + 'px, 0, 0)'
            : 'translate3d(' + pill.x.toFixed(2) + 'px, 0, 0) scale(' + pillSx.toFixed(4) + ', ' + pillSy.toFixed(4) + ')';
    }

    function tick(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.033);
    lastTime = now;

    // Crisp center-pivot damped spring
    const stiffness = 420;
    const damping = 18;
    [cap.s, cap.vs] = stepSpring(cap.s, cap.vs, cap.ts, stiffness, damping, dt);
    [cap.rx, cap.vrx] = stepSpring(cap.rx, cap.vrx, cap.trx, stiffness, damping, dt);
    [cap.ry, cap.vry] = stepSpring(cap.ry, cap.vry, cap.try_, stiffness, damping, dt);

    // Silky 60/120fps exponential smoothing for active pill
    if (!isDragging) {
        const prevX = pill.x;
        const factor = 1 - Math.exp(-18 * dt);
        pill.x += (pill.tx - pill.x) * factor;
        pill.w += (pill.tw - pill.w) * factor;
        pill.vx = (pill.x - prevX) / dt;
    } else {
        pill.vx *= Math.exp(-14 * dt);
    }

    renderVisuals();

    const capSettled =
        !pointerActive &&
        Math.abs(cap.s - cap.ts) < 0.0004 && Math.abs(cap.vs) < 0.004 &&
        Math.abs(cap.rx - cap.trx) < 0.02 && Math.abs(cap.vrx) < 0.05 &&
        Math.abs(cap.ry - cap.try_) < 0.02 && Math.abs(cap.vry) < 0.05;

    const pillSettled =
        !isDragging &&
        Math.abs(pill.x - pill.tx) < 0.06 &&
        Math.abs(pill.w - pill.tw) < 0.06 &&
        Math.abs(pill.vx) < 0.5;

    if (capSettled && pillSettled) {
        cap.s = cap.ts; cap.rx = cap.trx; cap.ry = cap.try_;
        cap.vs = cap.vrx = cap.vry = 0;
        pill.x = pill.tx; pill.w = pill.tw; pill.vx = 0;
        renderVisuals();
        rafId = null;
        lastTime = 0;
        return;
    }

    rafId = requestAnimationFrame(tick);
    }

    /* Spawn neutral-white tap glow + border-masked rim flare at exact (x, y) */
    function spawnTapGlow(clientX, clientY) {
    const rect = capsule.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const bloom = document.createElement('span');
    bloom.className = 'tap-glow';
    bloom.style.left = x.toFixed(1) + 'px';
    bloom.style.top = y.toFixed(1) + 'px';
    glowLayer.appendChild(bloom);

    const flare = document.createElement('span');
    flare.className = 'rim-flare';
    flare.style.left = x.toFixed(1) + 'px';
    flare.style.top = y.toFixed(1) + 'px';
    rimLayer.appendChild(flare);

    bloom.addEventListener('animationend', function () {
        if (bloom.parentNode) bloom.parentNode.removeChild(bloom);
    }, { once: true });

    flare.addEventListener('animationend', function () {
        if (flare.parentNode) flare.parentNode.removeChild(flare);
    }, { once: true });
    }

    /* Switch Active Tab & Directional View Transition */
    function switchTab(tabName) {
    const prevIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(tabName);
    if (nextIdx === -1) return;

    const m = getTabMetrics(nextIdx);
    if (m.w > 0) {
        pill.tx = m.x;
        pill.tw = m.w;
        ensureLoop();
    }

    if (activeTab === tabName) return;

    const dirClass = nextIdx >= prevIdx ? 'slide-from-right' : 'slide-from-left';
    activeTab = tabName;

    navButtons.forEach(function (btn, idx) {
        btn.setAttribute('aria-selected', String(idx === nextIdx));
    });

    TAB_ORDER.forEach(function (key) {
        const panel = panels[key];
        panel.classList.remove('active', 'slide-from-right', 'slide-from-left');
        if (key === tabName) {
        panel.classList.add('active');
        if (!prefersReducedMotion) {
            void panel.offsetWidth;
            panel.classList.add(dirClass);
        }
        }
    });
    }

    /* Standard Click Handling */
    navButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
        if (suppressNextClick) {
        suppressNextClick = false;
        return;
        }
        switchTab(btn.dataset.tab);
    });
    });

    /* Pointer Down: Tap Glow + Center-Pivot Depression Impulse */
    capsule.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    spawnTapGlow(e.clientX, e.clientY);

    const rect = capsule.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));

    cap.ts = 0.955;
    cap.try_ = nx * 7.5;
    cap.trx = -ny * 4.5;
    cap.vs -= 0.42;
    cap.vry += nx * 42;
    cap.vrx -= ny * 26;

    pointerActive = true;
    isDragging = false;
    dragStartX = e.clientX;
    dragStartPillX = pill.x;

    ensureLoop();
    });

    /* Desktop Hover Sheen */
    capsule.addEventListener('pointermove', function (e) {
    const rect = capsule.getBoundingClientRect();
    const sx = e.clientX - rect.left - 56;
    const sy = e.clientY - rect.top - 56;
    sheen.style.transform = 'translate3d(' + sx.toFixed(1) + 'px, ' + sy.toFixed(1) + 'px, 0)';
    sheen.classList.add('visible');
    });

    capsule.addEventListener('pointerleave', function () {
    sheen.classList.remove('visible');
    if (pointerActive && !isDragging) {
        releasePointer();
    }
    });

    /* Horizontal Drag-to-Scrub (> 8px threshold) */
    window.addEventListener('pointermove', function (e) {
    if (!pointerActive) return;
    const dx = e.clientX - dragStartX;

    if (!isDragging && Math.abs(dx) > 8) {
        isDragging = true;
    }

    if (isDragging) {
        const minX = 4;
        const maxX = Math.max(minX, track.clientWidth - pill.w - 4);
        let nextX = dragStartPillX + dx;
        if (nextX < minX) nextX = minX + (nextX - minX) * 0.22;
        else if (nextX > maxX) nextX = maxX + (nextX - maxX) * 0.22;

        pill.vx = (nextX - pill.x) * 45;
        pill.x = nextX;
        ensureLoop();
    }
    });

    /* Release: Center-Pivot Spring Rebound + Snap to Nearest Tab */
    function releasePointer() {
    if (!pointerActive) return;
    pointerActive = false;

    cap.ts = 1;
    cap.trx = 0;
    cap.try_ = 0;
    cap.vs += 0.55;

    if (isDragging) {
        isDragging = false;
        suppressNextClick = true;
        setTimeout(function () { suppressNextClick = false; }, 60);

        const pillCenter = pill.x + pill.w * 0.5;
        let nearestIdx = 0;
        let bestDist = Infinity;
        navButtons.forEach(function (btn, idx) {
        const center = btn.offsetLeft + btn.offsetWidth * 0.5;
        const d = Math.abs(pillCenter - center);
        if (d < bestDist) {
            bestDist = d;
            nearestIdx = idx;
        }
        });
        switchTab(TAB_ORDER[nearestIdx]);
    }

    ensureLoop();
    }

    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);

    /* Keyboard Left / Right Navigation */
    track.addEventListener('keydown', function (e) {
    const idx = TAB_ORDER.indexOf(activeTab);
    if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = (idx + 1) % TAB_ORDER.length;
        switchTab(TAB_ORDER[next]);
        navButtons[next].focus();
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
        switchTab(TAB_ORDER[prev]);
        navButtons[prev].focus();
    }
    });

    /* Layout Sync on Init & Resize */
    function syncLayoutImmediate() {
    const idx = TAB_ORDER.indexOf(activeTab);
    const m = getTabMetrics(idx);
    if (m.w > 0) {
        pill.x = pill.tx = m.x;
        pill.w = pill.tw = m.w;
        renderVisuals();
    }
    }

    if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(function () {
        if (!isDragging) syncLayoutImmediate();
    });
    ro.observe(track);
    }

    window.addEventListener('resize', function () {
    if (!isDragging) syncLayoutImmediate();
    });

    window.addEventListener('load', syncLayoutImmediate);
    syncLayoutImmediate();
})();
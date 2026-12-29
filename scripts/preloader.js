(function () {
    "use strict";

    var htmlEl = document.documentElement;
    var bodyEl = document.body;
    var preloader = document.getElementById("gb-preloader");
    var canvas = document.getElementById("gb-canvas");
    var loadingPill = document.getElementById("gb-loading-pill");
    var app = document.getElementById("app");

    function unlockScroll() {
    htmlEl.classList.remove("gb-preload-lock");
    bodyEl.classList.remove("gb-preload-lock");
    }

    if (!preloader || !canvas) {
    unlockScroll();
    if (app) app.classList.add("gb-revealed");
    return;
    }

    var ctx = canvas.getContext("2d");
    if (!ctx) {
    preloader.remove();
    unlockScroll();
    if (app) app.classList.add("gb-revealed");
    return;
    }

    // 4-Stage Choreography Timings (ms)
    var TIMING = {
    whiteStart: 150,      // Stage 1: 0–150ms solid black
    whiteEnd: 800,        // Stage 2: 150–800ms bottom-to-top pure white wipe
    bloodStart: 360,      // Stage 3: 360–1450ms tight-chase dual-wave crimson fill
    bloodEnd: 1450,
    holdMs: 400,          // Minimum hold at 100% blood before exit
    exitDurationMs: 850,  // Matches #gb-preloader CSS transition
    safetyTimeoutMs: 4000 // Safety fallback so page load never stalls
    };

    var w = 1;
    var h = 1;
    var dpr = 1;
    var bubbles = [];
    var startTime = performance.now();
    var rafId = null;
    var pageLoaded = document.readyState === "complete";
    var pillShown = false;
    var isExiting = false;

    if (!pageLoaded) {
    window.addEventListener("load", function () {
        pageLoaded = true;
    }, { once: true });
    }

    var safetyTimer = setTimeout(function () {
    pageLoaded = true;
    }, TIMING.safetyTimeoutMs);

    function easeInOutCubic(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    // 16 minimal pre-positioned bubbles distributed across 3 depth layers
    function createBubbles() {
    bubbles = [];
    var cols = 4;
    var rows = 4;
    var cellW = w / cols;
    var cellH = h / rows;

    for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
        var idx = r * cols + c;
        var ax = (c + 0.16 + Math.random() * 0.68) * cellW;
        var ay = (r + 0.16 + Math.random() * 0.68) * cellH;

        var layer = idx % 3;
        var radius, swayX, swayY, speedScale, surgeDepth, alpha;

        if (layer === 0) {
            // Large foreground
            radius = 6.5 + Math.random() * 2.5;
            swayX = 42 + Math.random() * 14;   // 42–56px
            swayY = 32 + Math.random() * 12;   // 32–44px
            speedScale = 1.25;
            surgeDepth = 26;
            alpha = 0.56 + Math.random() * 0.24;
        } else if (layer === 1) {
            // Medium midground
            radius = 4.5 + Math.random() * 2.0;
            swayX = 32 + Math.random() * 10;   // 32–42px
            swayY = 25 + Math.random() * 9;    // 25–34px
            speedScale = 1.0;
            surgeDepth = 18;
            alpha = 0.44 + Math.random() * 0.20;
        } else {
            // Small background
            radius = 2.5 + Math.random() * 2.0;
            swayX = 24 + Math.random() * 8;    // 24–32px
            swayY = 20 + Math.random() * 7;    // 20–27px
            speedScale = 0.78;
            surgeDepth = 11;
            alpha = 0.32 + Math.random() * 0.16;
        }

        bubbles.push({
            ax: ax,
            ay: ay,
            radius: radius,
            dx1: swayX * 0.65,
            dx2: swayX * 0.35,
            dy1: swayY * 0.65,
            dy2: swayY * 0.35,
            sx1: (0.00105 + Math.random() * 0.00045) * speedScale,
            sx2: (0.00185 + Math.random() * 0.00065) * speedScale,
            sy1: (0.00095 + Math.random() * 0.00045) * speedScale,
            sy2: (0.00165 + Math.random() * 0.00060) * speedScale,
            px1: Math.random() * Math.PI * 2,
            px2: Math.random() * Math.PI * 2,
            py1: Math.random() * Math.PI * 2,
            py2: Math.random() * Math.PI * 2,
            surgeDepth: surgeDepth,
            alpha: alpha
        });
        }
    }
    }

    // Measure exact preloader container rect so canvas is always dead-centered
    function resizeCanvas() {
    var rect = preloader.getBoundingClientRect();
    w = Math.max(1, Math.round(rect.width));
    h = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createBubbles();
    }

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    // Stationary "getBlood.com" strictly centered at (w / 2, h / 2)
    function drawWordmark(color) {
    var fontSize = Math.max(36, Math.min(92, w * 0.075));
    ctx.save();
    ctx.font = "800 " + fontSize + "px -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif";
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if ("letterSpacing" in ctx) {
        ctx.letterSpacing = "-0.03em";
    }
    ctx.fillText("getBlood.com", w / 2, h / 2);
    ctx.restore();
    }

    function getFrontWaveY(x, baseY, phase, amp) {
    var nx = x / w;
    return (
        baseY +
        Math.sin(nx * Math.PI * 2.1 + phase) * amp +
        Math.sin(nx * Math.PI * 3.8 - phase * 1.35) * (amp * 0.42)
    );
    }

    function getBackWaveY(x, baseY, phase, amp) {
    var nx = x / w;
    return (
        baseY - 14 +
        Math.sin(nx * Math.PI * 1.85 + phase) * amp +
        Math.cos(nx * Math.PI * 3.1 - phase * 1.2) * (amp * 0.45)
    );
    }

    function drawBubbles(now, surgeAmount) {
    for (var i = 0; i < bubbles.length; i++) {
        var b = bubbles[i];
        var ox =
        Math.sin(now * b.sx1 + b.px1) * b.dx1 +
        Math.cos(now * b.sx2 + b.px2) * b.dx2;
        var oy =
        Math.cos(now * b.sy1 + b.py1) * b.dy1 +
        Math.sin(now * b.sy2 + b.py2) * b.dy2;

        var bx = b.ax + ox;
        var by = b.ay + oy - surgeAmount * b.surgeDepth;
        var r = b.radius;

        var grad = ctx.createRadialGradient(
        bx - r * 0.3,
        by - r * 0.3,
        r * 0.1,
        bx,
        by,
        r
        );
        grad.addColorStop(0, "rgba(255, 190, 200, " + (b.alpha * 0.28).toFixed(3) + ")");
        grad.addColorStop(0.65, "rgba(180, 20, 42, " + (b.alpha * 0.16).toFixed(3) + ")");
        grad.addColorStop(1, "rgba(75, 0, 12, " + (b.alpha * 0.32).toFixed(3) + ")");

        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.lineWidth = 0.85;
        ctx.strokeStyle = "rgba(255, 195, 205, " + (b.alpha * 0.36).toFixed(3) + ")";
        ctx.stroke();

        var sr = Math.max(0.75, r * 0.24);
        ctx.beginPath();
        ctx.arc(bx - r * 0.34, by - r * 0.34, sr, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, " + (b.alpha * 0.88).toFixed(3) + ")";
        ctx.fill();
    }
    }

    function cleanupPreloader() {
    if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
    }
    window.removeEventListener("resize", resizeCanvas);
    clearTimeout(safetyTimer);
    unlockScroll();
    if (preloader.parentNode) {
        preloader.parentNode.removeChild(preloader);
    }
    }

    function triggerExit() {
    if (isExiting) return;
    isExiting = true;

    if (loadingPill) {
        loadingPill.classList.add("gb-pill-fading");
    }

    preloader.classList.add("gb-exiting");
    if (app) {
        app.classList.add("gb-revealed");
    }

    var fallbackTimer = setTimeout(cleanupPreloader, TIMING.exitDurationMs + 150);
    preloader.addEventListener("transitionend", function onEnd(e) {
        if (e.target !== preloader) return;
        clearTimeout(fallbackTimer);
        preloader.removeEventListener("transitionend", onEnd);
        cleanupPreloader();
    });
    }

    function render(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var elapsed = now - startTime;

    // Stage 1: Solid Black background
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);

    // Stage 2: Bottom-to-Top Pure White wipe revealing solid Black "getBlood.com"
    if (elapsed >= TIMING.whiteStart) {
        var whiteT = Math.min(1, (elapsed - TIMING.whiteStart) / (TIMING.whiteEnd - TIMING.whiteStart));
        var whiteEased = easeInOutCubic(whiteT);
        var whiteTopY = h * (1 - whiteEased);

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, whiteTopY, w, h - whiteTopY + 2);
        ctx.clip();

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        drawWordmark("#000000");
        ctx.restore();
    }

    // Stage 3: Tightly Chasing Dual-Wave Crimson Blood Liquid Fill
    if (elapsed >= TIMING.bloodStart) {
        var bloodElapsed = elapsed - TIMING.bloodStart;
        var bloodDuration = TIMING.bloodEnd - TIMING.bloodStart;
        var rawProgress = Math.min(1, bloodElapsed / bloodDuration);
        var isFull = rawProgress >= 1;
        var eased = easeInOutCubic(rawProgress);

        var startY = h + 50;
        var endY = -50;
        var yLevel = isFull ? endY : startY + (endY - startY) * eased;

        var ampEnvelope = Math.sin(rawProgress * Math.PI);
        var frontAmp = isFull ? 0 : 10 + 22 * ampEnvelope;
        var backAmp = isFull ? 0 : 12 + 24 * ampEnvelope;
        var frontPhase = bloodElapsed * 0.0052;
        var backPhase = -frontPhase * 0.84 + 1.4;
        var step = Math.max(8, w / 56);

        // Darker Back Wave Layer
        if (!isFull) {
        ctx.beginPath();
        ctx.moveTo(0, h + 10);
        for (var bx = 0; bx <= w + step; bx += step) {
            var clampedBX = Math.min(bx, w);
            ctx.lineTo(clampedBX, getBackWaveY(clampedBX, yLevel, backPhase, backAmp));
        }
        ctx.lineTo(w, h + 10);
        ctx.closePath();

        var backGrad = ctx.createLinearGradient(0, Math.max(0, yLevel - 40), 0, h);
        backGrad.addColorStop(0, "#680010");
        backGrad.addColorStop(1, "#3d0009");
        ctx.fillStyle = backGrad;
        ctx.fill();
        }

        // Primary Front Blood Wave + Clipped Bubbles + Clipped White Wordmark
        ctx.save();
        ctx.beginPath();
        if (isFull) {
        ctx.rect(0, 0, w, h);
        } else {
        ctx.moveTo(0, h + 10);
        for (var fx = 0; fx <= w + step; fx += step) {
            var clampedFX = Math.min(fx, w);
            ctx.lineTo(clampedFX, getFrontWaveY(clampedFX, yLevel, frontPhase, frontAmp));
        }
        ctx.lineTo(w, h + 10);
        ctx.closePath();
        }

        var gradTop = Math.max(0, Math.min(h, yLevel - frontAmp));
        var frontGrad = ctx.createLinearGradient(0, gradTop, 0, h);
        frontGrad.addColorStop(0, "#cc0a20");
        frontGrad.addColorStop(0.32, "#9c0015");
        frontGrad.addColorStop(0.72, "#61000e");
        frontGrad.addColorStop(1, "#3a0008");
        ctx.fillStyle = frontGrad;
        ctx.fill();

        ctx.clip();

        // Subtle glossy crimson meniscus highlight while rising
        if (!isFull && yLevel > -20 && yLevel < h + 30) {
        ctx.beginPath();
        for (var mx = 0; mx <= w + step; mx += step) {
            var clampedMX = Math.min(mx, w);
            var my = getFrontWaveY(clampedMX, yLevel, frontPhase, frontAmp) + 2;
            if (mx === 0) ctx.moveTo(clampedMX, my);
            else ctx.lineTo(clampedMX, my);
        }
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(255, 190, 200, 0.36)";
        ctx.stroke();
        }

        // Minimal suspended bubbles with lively Lissajous drift + upward wave surge
        var surgeAmount = isFull ? 0 : ampEnvelope;
        drawBubbles(now, surgeAmount);

        // Solid White "getBlood.com" flipped cleanly along the wave curve
        drawWordmark("#ffffff");
        ctx.restore();

        // Reveal Liquid Glass "loading..." capsule as blood rises
        if (!pillShown && rawProgress >= 0.18 && loadingPill) {
        pillShown = true;
        loadingPill.classList.add("gb-pill-visible");
        }

        // Stage 4: Hold briefly & drop down once loaded
        if (isFull && (elapsed - TIMING.bloodEnd) >= TIMING.holdMs && pageLoaded) {
        triggerExit();
        }
    }

    if (preloader.parentNode) {
        rafId = requestAnimationFrame(render);
    }
    }

    rafId = requestAnimationFrame(render);
})();
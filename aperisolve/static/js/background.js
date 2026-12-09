(function () {
  var container = null;
  var canvas = null;
  var ctx = null;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var glyphs = [];
  var pulses = [];
  var pointer = { x: -9999, y: -9999, active: false };
  var animId = null;
  var paused = false;

  var symbols = [
    "01", "10", "LSB", "BIT", "FFT", "CNN", "HEX", "SIG",
    "0x", "11", "00", "KEY", "MAP", "RAY", "ARC", "Δ"
  ];

  function resize() {
    if (!container || !canvas || !ctx) return;
    var rect = container.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width || window.innerWidth));
    height = Math.max(1, Math.floor(rect.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var count = Math.min(95, Math.max(36, Math.floor((width * height) / 22000)));
    glyphs = [];
    for (var i = 0; i < count; i++) {
      var isYellow = (i % 3 === 0);
      glyphs.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        size: 11 + Math.random() * 7,
        alpha: 0.14 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.02,
        glyph: symbols[i % symbols.length],
        yellow: isYellow
      });
    }

    pulses = [];
    for (var j = 0; j < 4; j++) {
      pulses.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 20 + Math.random() * 80,
        maxR: 160 + Math.random() * 140,
        speed: 0.45 + Math.random() * 0.45,
        yellow: j % 2 === 1
      });
    }
  }

  function step() {
    if (paused) {
      animId = requestAnimationFrame(step);
      return;
    }

    ctx.clearRect(0, 0, width, height);

    for (var p = 0; p < pulses.length; p++) {
      var ring = pulses[p];
      ring.r += ring.speed;
      if (ring.r > ring.maxR) {
        ring.r = 14;
        ring.x = Math.random() * width;
        ring.y = Math.random() * height;
      }
      var fade = (1 - ring.r / ring.maxR) * 0.16;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = ring.yellow
        ? "rgba(250, 204, 21, " + fade.toFixed(3) + ")"
        : "rgba(159, 239, 0, " + fade.toFixed(3) + ")";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    for (var i = 0; i < glyphs.length; i++) {
      var g = glyphs[i];
      g.x += g.vx;
      g.y += g.vy;
      g.phase += g.speed;

      if (g.x < -40) g.x = width + 40;
      if (g.x > width + 40) g.x = -40;
      if (g.y < -40) g.y = height + 40;
      if (g.y > height + 40) g.y = -40;

      if (pointer.active) {
        var dx = g.x - pointer.x;
        var dy = g.y - pointer.y;
        var dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 130) {
          g.x += (dx / dist) * 0.6;
          g.y += (dy / dist) * 0.6;
        }
      }

      for (var k = i + 1; k < glyphs.length; k++) {
        var o = glyphs[k];
        var lx = g.x - o.x;
        var ly = g.y - o.y;
        var ldist = Math.hypot(lx, ly);
        if (ldist < 105) {
          var lalpha = (1 - ldist / 105) * 0.11;
          ctx.beginPath();
          ctx.moveTo(g.x, g.y);
          ctx.lineTo(o.x, o.y);
          ctx.strokeStyle = (g.yellow || o.yellow)
            ? "rgba(250, 204, 21, " + lalpha.toFixed(3) + ")"
            : "rgba(159, 239, 0, " + lalpha.toFixed(3) + ")";
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      var twinkle = 0.75 + 0.25 * Math.sin(g.phase);
      var a = Math.min(0.65, g.alpha * twinkle);
      ctx.font = "600 " + Math.round(g.size) + "px monospace";
      ctx.fillStyle = g.yellow
        ? "rgba(250, 204, 21, " + a.toFixed(3) + ")"
        : "rgba(159, 239, 0, " + a.toFixed(3) + ")";
      ctx.fillText(g.glyph, g.x, g.y);
    }

    animId = requestAnimationFrame(step);
  }

  function init() {
    container = document.getElementById("three-bg");
    if (!container) return;

    container.innerHTML = "";
    canvas = document.createElement("canvas");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.pointerEvents = "none";
    container.appendChild(canvas);
    ctx = canvas.getContext("2d");

    resize();
    step();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener("pointerleave", function () {
      pointer.active = false;
    });
    document.addEventListener("visibilitychange", function () {
      paused = document.hidden;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

(function () {
  "use strict";
  var ad = document.getElementById("vision-ai-chat");
  if (!ad) return;
  var face = ad.querySelector(".vac-face");
  var img = face.querySelector("img");
  var canvas = face.querySelector("canvas");
  var pause = ad.querySelector(".vac-pause");
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Coordinates refer to the original 1024 x 576 artwork.
  // The web image is cropped to x = 272..752.
  canvas.width = 480;
  canvas.height = 576;
  var gem = [512, 172];
  var eyes = [[439, 253.5], [590, 253.5]];
  var colors = ["255,197,75", "40,224,153", "66,157,255"];
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var visible = !("IntersectionObserver" in window);
  var userPaused = false, loaded = false;
  var raf = 0, last = 0, time = 0;
  var targetX = 0, targetY = 0, tx = 0, ty = 0;
  var seed = 4817;
  function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

  function sprite(color) {
    var c = document.createElement("canvas");
    c.width = c.height = 128;
    var g = c.getContext("2d");
    var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(" + color + ",1)");
    gr.addColorStop(.2, "rgba(" + color + ",.52)");
    gr.addColorStop(.5, "rgba(" + color + ",.15)");
    gr.addColorStop(1, "rgba(" + color + ",0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return c;
  }
  var glows = colors.map(sprite);
  function glow(g, x, y, r, alpha) {
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.drawImage(g, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  }

  // Each path runs from the outer edge of the face toward the forehead gem.
  var ends = [
    [365,70],[300,180],[284,320],[318,440],[370,515],[438,550],[512,558],
    [588,548],[654,510],[704,435],[738,318],[722,180],[656,65],
    [585,20],[512,12],[438,24],[420,392],[605,392]
  ];
  var paths = ends.map(function (end, i) {
    var pts = [];
    var bend = (i % 2 ? 1 : -1) * (12 + rand() * 24);
    var dx = gem[0] - end[0], dy = gem[1] - end[1];
    var len = Math.hypot(dx, dy) || 1;
    for (var j = 0; j <= 6; j++) {
      var f = j / 6;
      var off = j === 0 || j === 6 ? 0 : Math.sin(f * Math.PI) * bend + (rand() - .5) * 12;
      var x = end[0] + dx * f - dy / len * off;
      var y = end[1] + dy * f + dx / len * off;
      if (j > 0 && j < 6) {
        eyes.forEach(function (e) {
          if (Math.abs(x - e[0]) < 39 && Math.abs(y - e[1]) < 18) {
            y = e[1] + (end[1] < e[1] ? -21 : 21);
          }
        });
      }
      pts.push([x, y]);
    }
    var lengths = [0];
    for (var k = 1; k < pts.length; k++) {
      lengths.push(lengths[k - 1] + Math.hypot(pts[k][0] - pts[k-1][0], pts[k][1] - pts[k-1][1]));
    }
    return { pts: pts, lengths: lengths, total: lengths[lengths.length - 1], color: i % 3, phase: rand(), speed: .12 + rand() * .09 };
  });

  function point(p, f) {
    f = Math.max(0, Math.min(1, f));
    var d = f * p.total;
    for (var i = 1; i < p.pts.length; i++) {
      if (d <= p.lengths[i] || i === p.pts.length - 1) {
        var a = p.pts[i-1], b = p.pts[i];
        var u = (d - p.lengths[i-1]) / ((p.lengths[i] - p.lengths[i-1]) || 1);
        return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      }
    }
    return gem;
  }

  function draw(still) {
    if (!loaded) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate(-272, 0);

    // Slow inhale (2 s) and longer exhale (3.2 s), with a gentle rest.
    var cycle = time % 5.6;
    var breath;
    if (cycle < 2) breath = .5 - .5 * Math.cos(Math.PI * cycle / 2);
    else if (cycle < 5.2) breath = .5 + .5 * Math.cos(Math.PI * (cycle - 2) / 3.2);
    else breath = 0;
    if (still) {
      face.style.transform = "";
      breath = .5;
    } else {
      var yaw = tx * 9 + Math.sin(time * .43) * 2;
      var pitch = -ty * 6 + Math.sin(time * .35) * 1.2;
      face.style.transform = "translateY(" + (-breath * 3).toFixed(2) + "px) rotateX(" + pitch.toFixed(2) + "deg) rotateY(" + yaw.toFixed(2) + "deg) scale(" + (1 + breath * .018).toFixed(4) + ")";
    }

    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    paths.forEach(function (p, i) {
      var col = colors[p.color];
      var shimmer = still ? .48 : .40 + .14 * Math.sin(time * .8 + i * 1.7);
      ctx.beginPath();
      p.pts.forEach(function (pt, j) { if (j === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]); });
      ctx.strokeStyle = "rgba(" + col + "," + shimmer.toFixed(3) + ")";
      ctx.lineWidth = 1;
      ctx.stroke();

      var n = p.pts[2];
      ctx.fillStyle = "rgba(" + col + ",.7)";
      ctx.beginPath(); ctx.arc(n[0], n[1], 1.8, 0, Math.PI * 2); ctx.fill();

      var f = still ? p.phase : (time * p.speed + p.phase) % 1;
      var fade = Math.min(1, f * 7, (1 - f) * 7);
      var head = point(p, f);
      ctx.beginPath();
      for (var k = 0; k <= 5; k++) {
        var q = point(p, f - .09 + k * .018);
        if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      }
      ctx.strokeStyle = "rgba(" + col + "," + (.85 * fade).toFixed(3) + ")";
      ctx.lineWidth = 1.8;
      ctx.stroke();
      glow(glows[p.color], head[0], head[1], 9, .85 * fade);
    });

    var pulse = still ? .5 : .5 + .5 * Math.sin(time * 1.65);
    glow(glows[0], gem[0], gem[1], 55 + pulse * 30 + breath * 10, .28 + pulse * .32);
    glow(glows[0], gem[0], gem[1], 20 + pulse * 8, .25 + pulse * .35);

    // Preserve the white of the eyes and redraw natural irises.
    ctx.globalCompositeOperation = "source-over";
    var mix = still ? .5 : .5 + .5 * Math.sin(time * .65);
    var cr = Math.round(255 + (45 - 255) * mix);
    var cg = Math.round(193 + (137 - 193) * mix);
    var cb = Math.round(65 + (245 - 65) * mix);
    var col = cr + "," + cg + "," + cb;
    eyes.forEach(function (eye, side) {
      var ex = eye[0], ey = eye[1];
      var x = ex + (still ? 0 : tx * 1.8);
      var y = ey + (still ? 0 : ty * .8);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - (side === 0 ? 35 : 32), ey + 1);
      ctx.bezierCurveTo(ex - 20, ey - 12, ex + 17, ey - 13, ex + (side === 0 ? 31 : 34), ey);
      ctx.bezierCurveTo(ex + 17, ey + 12, ex - 18, ey + 12, ex - (side === 0 ? 35 : 32), ey + 1);
      ctx.closePath();
      ctx.clip();
      var ir = ctx.createRadialGradient(x, y, 2, x, y, 15);
      ir.addColorStop(0, "rgba(" + col + ",1)");
      ir.addColorStop(.72, "rgba(" + col + ",.95)");
      ir.addColorStop(1, "rgba(" + col + ",0)");
      ctx.fillStyle = ir;
      ctx.beginPath(); ctx.ellipse(x, y, 15, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(30,45,85,.28)";
      ctx.lineWidth = .8;
      ctx.beginPath();
      for (var k = 0; k < 12; k++) {
        var an = k * Math.PI / 6;
        ctx.moveTo(x + Math.cos(an) * 6, y + Math.sin(an) * 6);
        ctx.lineTo(x + Math.cos(an) * 12.5, y + Math.sin(an) * 12.5);
      }
      ctx.stroke();
      ctx.fillStyle = "rgba(8,12,25,.96)";
      ctx.beginPath(); ctx.arc(x, y, 4.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,250,.95)";
      ctx.beginPath(); ctx.arc(x - 2.7, y - 3.4, 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  }

  function active() {
    return loaded && visible && !document.hidden && !reduced.matches && !userPaused;
  }
  function frame(now) {
    raf = 0;
    if (!active()) { last = 0; return; }
    if (!last || now - last >= 1000 / 30) {
      var dt = last ? Math.min((now - last) / 1000, .1) : 0;
      last = now;
      time += dt;
      tx += (targetX - tx) * .12;
      ty += (targetY - ty) * .12;
      draw(false);
    }
    raf = window.requestAnimationFrame(frame);
  }
  function sync() {
    if (active()) {
      if (!raf) { last = 0; raf = window.requestAnimationFrame(frame); }
    } else {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    }
    if (reduced.matches) {
      tx = ty = targetX = targetY = 0;
      draw(true);
    }
    pause.hidden = !loaded || reduced.matches;
    ad.setAttribute("data-animation", active() ? "running" : "paused");
  }

  window.addEventListener("pointermove", function (e) {
    if (!active() || e.pointerType === "touch") return;
    var r = face.getBoundingClientRect();
    var x = (e.clientX - (r.left + r.width / 2)) / Math.max(window.innerWidth * .35, 1);
    var y = (e.clientY - (r.top + r.height / 2)) / Math.max(window.innerHeight * .5, 1);
    targetX = Math.max(-1, Math.min(1, x));
    targetY = Math.max(-1, Math.min(1, y));
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", function () { targetX = targetY = 0; });
  document.addEventListener("visibilitychange", sync);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      sync();
    }, { threshold: 0 }).observe(face);
  }
  if (reduced.addEventListener) reduced.addEventListener("change", sync);
  else if (reduced.addListener) reduced.addListener(sync);

  pause.addEventListener("click", function () {
    userPaused = !userPaused;
    var label = userPaused ? "Resume face animation" : "Pause face animation";
    pause.setAttribute("aria-pressed", String(userPaused));
    pause.setAttribute("aria-label", label);
    pause.title = label;
    pause.firstElementChild.textContent = userPaused ? "▶" : "Ⅱ";
    sync();
  });

  function ready() {
    if (loaded) return;
    loaded = true;
    draw(reduced.matches);
    sync();
  }
  if (img.complete && img.naturalWidth) ready();
  else img.addEventListener("load", ready, { once: true });
})();

/* Homepage card: follow the product link unless another control is used. */
(function () {
  "use strict";
  var card = document.querySelector("aside#vision-ai-chat");
  if (!card) return;
  card.classList.add("vac-linked");
  card.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.target.closest("a, button, input, select, textarea")) return;
    var selection = window.getSelection && window.getSelection();
    if (selection && String(selection).length) return;
    window.location.href = "vision-aigent.html";
  });
})();

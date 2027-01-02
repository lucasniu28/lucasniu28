// PCB traces shared by all portfolio pages.
(() => {
  const canvas = document.querySelector('#waves');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  // The preview applies a 72% multiplier while portfolio text is visible.
  const intensity = 0.5;
  canvas.style.opacity = String(intensity * 0.72);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const blue = '#7394ff', cyan = '#69e2ff';
  const routes = [];
  let chips, width, height, frame, last = 0, time = 0;
  let x = 0.76, y = 0.36, targetX = x, targetY = y;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const size = Math.min(140, width * .23, height * .22);
    chips = [[width * .83, height * .32, size], [width * .13, height * .68, size * .73]];
    routes.length = 0;
    for (const [cx, cy, s] of chips) {
      for (let side = 0; side < 4; side++) {
        const cos = Math.cos(side * Math.PI / 2), sin = Math.sin(side * Math.PI / 2);
        for (let pin = -5; pin <= 5; pin++) {
          const offset = pin * s / 13;
          const start = s * (.85 + .1 * (5 - Math.abs(pin)));
          const bend = offset * 2.5;
          const turn = start + Math.abs(bend);
          const end = turn + 45 + ((pin + 6) * 83 + side * 31) % 320;
          const points = [[s/2, offset], [start, offset], [turn, offset + bend], [end, offset + bend]];
          routes.push(points.map(([a, b]) => [cx + cos*a - sin*b, cy + sin*a + cos*b]));
        }
      }
    }
    draw();
  }

  function dot(px, py, radius, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = cyan;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, 2 * Math.PI);
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const [cx, cy, s] of chips) {
      ctx.strokeStyle = blue;
      ctx.globalAlpha = .65;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx - s/2, cy - s/2, s, s);
      ctx.strokeRect(cx - s*.41, cy - s*.41, s*.82, s*.82);
      for (let i = -3; i <= 3; i++) {
        for (let j = -3; j <= 3; j++) {
          dot(cx + i*s/10, cy + j*s/10, s*.014, .3 + .2*Math.sin(time*2 + i + j));
        }
      }
    }
    routes.forEach((points, i) => {
      const [ex, ey] = points[3];
      ctx.strokeStyle = i % 3 ? blue : cyan;
      ctx.globalAlpha = .36;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (const [px, py] of points) ctx.lineTo(px, py);
      ctx.stroke();
      ctx.globalAlpha = .7;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ex, ey, 3, 0, 2*Math.PI);
      ctx.stroke();

      // Activate extra signals near the pointer.
      if (i % 3 && Math.hypot(ex - x*width, ey - y*height) > 160) return;
      const phase = (time * (.21 + .05*(i % 4)) + i*.721) % 1;
      for (let k = 0; k < 14; k++) {
        const f = (phase - k*.004) * 3;
        if (f < 0) break;
        const n = Math.floor(f), a = points[n], b = points[n+1];
        const px = a[0] + (b[0]-a[0])*(f-n), py = a[1] + (b[1]-a[1])*(f-n);
        dot(px, py, 1.55, 1-k/14);
        if (k === 0) {
          const glow = ctx.createRadialGradient(px, py, 0, px, py, 13);
          glow.addColorStop(0, cyan);
          glow.addColorStop(1, cyan + '00');
          ctx.fillStyle = glow;
          ctx.globalAlpha = .7;
          ctx.fillRect(px-13, py-13, 26, 26);
        }
      }
    });
  }

  function animate(now) {
    if (now - last >= 15) {
      time += Math.min(.05, (now-last)/1000);
      last = now;
      x += (targetX-x)*.085;
      y += (targetY-y)*.085;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(animate);
  }

  window.addEventListener('pointermove', e => {
    targetX = e.clientX / width;
    targetY = e.clientY / height;
  }, {passive:true});
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  resize();
  syncMotion();
})();

// Two faint interference patterns, one in each opposite corner.
const canvas = document.querySelector('#waves');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const step = 4;
let cols, rows, field, width, height, scale, frame;
let phase = 0, target = 0;

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  scale = Math.min(540, width * .58, height * .7);
  cols = rows = Math.ceil(scale / step) + 1;
  field = new Float32Array(cols * rows);
  render();
}

// Interpolate level crossings on the sampled field to trace wavefronts.
function contour(level) {
  ctx.beginPath();
  for (let j=0; j<rows-1; j++) {
    for (let i=0; i<cols-1; i++) {
      const n=j*cols+i, x=i*step, y=j*step;
      const a=field[n], b=field[n+1], c=field[n+cols+1], d=field[n+cols];
      let start=true;
      if ((a>level)!==(b>level)) {
        ctx.moveTo(x+step*(level-a)/(b-a),y);
        start=false;
      }
      if ((b>level)!==(c>level)) {
        const v=y+step*(level-b)/(c-b);
        if(start) ctx.moveTo(x+step,v);
        else ctx.lineTo(x+step,v);
        start=!start;
      }
      if ((c>level)!==(d>level)) {
        const u=x+step*(level-d)/(c-d);
        if(start) ctx.moveTo(u,y+step);
        else ctx.lineTo(u,y+step);
      }
      if ((d>level)!==(a>level)) ctx.lineTo(x,y+step*(level-a)/(d-a));
    }
  }
  ctx.stroke();
}


function corner(offset, opacity) {
  for (let j = 0, n = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++, n++) {
      const x = i * step / scale, y = j * step / scale;
      const r = Math.hypot(x, y);
      if (r >= 1) {
        field[n] = 0;
        continue;
      }
      const a = Math.hypot(x - .16, y - .26);
      const b = Math.hypot(x - .54, y + .12);
      const c = Math.hypot(x + .22, y - .64);
      field[n] = (Math.cos(22*a + offset) + .65*Math.sin(22*b - offset)
        + .48*Math.cos(22*c + offset)) * (1-r) ** 1.6;
    }
  }
  ctx.globalAlpha = opacity;
  for (let i = 0; i < 12; i++) {
    const level = .055 + i * .095;
    contour(level);
    contour(-level);
  }
}

function render() {
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = '#91a4ff';
  ctx.lineWidth = .95;
  ctx.save();
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  corner(phase, width < 850 ? .19 : .26);
  ctx.restore();
  ctx.save();
  ctx.translate(0, height);
  ctx.scale(1, -1);
  ctx.scale(.82, .82);
  corner(1.8 - phase, width < 850 ? .1 : .17);
  ctx.restore();
}

// Settle after pointer movement so the background stays still while reading.
function tick() {
  frame = 0;
  if (document.hidden || reduced.matches) return;
  phase += (target - phase) * .09;
  render();
  if (Math.abs(target - phase) > .004) frame = requestAnimationFrame(tick);
}
window.addEventListener('pointermove', event => {
  if (reduced.matches || document.hidden) return;
  target = 1.6 * (event.clientX / width + event.clientY / height - 1);
  if (!frame) frame = requestAnimationFrame(tick);
}, {passive:true});
window.addEventListener('resize', resize);
reduced.addEventListener('change', () => {
  phase = target = 0;
  render();
});
resize();

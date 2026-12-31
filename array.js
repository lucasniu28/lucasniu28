const plot = document.querySelector('#plot');
const ctx = plot.getContext('2d');
const phases = document.querySelector('#phases');
const pause = document.querySelector('#pause');
const labels = Array.from({length:8}, () => phases.appendChild(document.createElement('span')));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const tau = Math.PI * 2;
let w, h, baseline, pitch, k, sources, cols, rows, real, imag, field;
let rx = .65, ry = .33, time = 0, previous = 0, frame;
let visible = false, paused = false;
const step = 3;

function resize() {
  w = plot.clientWidth;
  h = plot.clientHeight;
  const ratio = devicePixelRatio || 1;
  plot.width = Math.round(w * ratio);
  plot.height = Math.round(h * ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  baseline = h - 12;
  pitch = phases.getBoundingClientRect().width / 8;
  k = Math.PI / pitch; // wavelength = two element spacings
  sources = labels.map((_,i) => w/2 + (i-3.5)*pitch);
  cols = Math.ceil(w/step)+1;
  rows = Math.ceil(baseline/step)+1;
  real = new Float32Array(cols*rows);
  imag = new Float32Array(cols*rows);
  field = new Float32Array(cols*rows);
  focusArray();
}

// Cache the complex sum for each sample. Only the common time phase
// changes between frames when the receiver is stationary.
function focusArray() {
  const offsets = sources.map((x,i) => {
    const phase = -k * Math.hypot(x-rx*w, baseline*(1-ry));
    labels[i].textContent = (Math.round(phase*360/tau)%360+360)%360 + '°';
    return phase;
  });
  for (let j=0, n=0; j<rows; j++) {
    for (let i=0; i<cols; i++, n++) {
      let a=0, b=0;
      for (let s=0; s<8; s++) {
        const dx = i*step-sources[s], dy = baseline-j*step;
        const angle = k*Math.sqrt(dx*dx+dy*dy) + offsets[s];
        a += Math.cos(angle);
        b += Math.sin(angle);
      }
      real[n]=a/8;
      imag[n]=b/8;
    }
  }
  draw();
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

function draw() {
  if (!field) return;
  const css = getComputedStyle(plot);
  const color = key => css.getPropertyValue('--'+key).trim();
  const cos=Math.cos(time), sin=Math.sin(time);
  for(let i=0;i<field.length;i++) field[i]=real[i]*cos+imag[i]*sin;
  ctx.clearRect(0,0,w,h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0,0,w,baseline);
  ctx.clip();
  ctx.fillStyle=color('line');
  for(let x=w/2%20; x<w; x+=20)
    for(let y=baseline; y>0; y-=20) ctx.fillRect(x,y,1.3,1.3);
  ctx.strokeStyle=color('blue');
  for(const level of [.085,.19,.34,.53,.75,.94]) {
    ctx.globalAlpha=.43+level*.55;
    ctx.lineWidth=1+level*.6;
    contour(level);
    contour(-level);
  }
  ctx.restore();
  const x=rx*w, y=ry*baseline;
  ctx.strokeStyle=ctx.fillStyle=color('ink');
  ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(0,baseline); ctx.lineTo(w,baseline);
  ctx.stroke();
  for(const s of sources) {
    ctx.beginPath();
    ctx.moveTo(s-6,baseline-9); ctx.lineTo(s,baseline); ctx.lineTo(s+6,baseline-9);
    ctx.closePath(); ctx.stroke();
    ctx.fillRect(s-1,baseline,2,9);
  }
  ctx.fillStyle=color('paper');
  ctx.beginPath(); ctx.arc(x,y,10,0,tau); ctx.fill();
  ctx.strokeStyle=ctx.fillStyle=color('blue');
  ctx.lineWidth=2;
  ctx.beginPath();
  ctx.moveTo(x-10,y); ctx.lineTo(x+10,y);
  ctx.moveTo(x,y-10); ctx.lineTo(x,y+10); ctx.stroke();
  const left=x>w-58?x-42:x+14;
  ctx.fillStyle=color('paper'); ctx.fillRect(left,y-10,26,20);
  ctx.fillStyle=color('blue'); ctx.font='bold 13px monospace';
  ctx.fillText('RX',left+5,y+5);
}

function animate(now) {
  if(now-previous>=32) {
    time=(time+Math.min(now-previous,60)*.0016)%tau;
    previous=now;
    draw();
  }
  frame=requestAnimationFrame(animate);
}
function sync() {
  cancelAnimationFrame(frame);
  pause.hidden=motion.matches;
  pause.textContent=paused?'▷ Play':'Ⅱ Pause';
  if(visible && !document.hidden && !motion.matches && !paused)
    frame=requestAnimationFrame(animate);
}
function move(x,y) {
  rx=Math.max(12/w,Math.min(1-12/w,x));
  ry=Math.max(12/baseline,Math.min(1-20/baseline,y));
  focusArray();
}
function pointer(e) {
  const rect=plot.getBoundingClientRect();
  move((e.clientX-rect.left)/w,(e.clientY-rect.top)/baseline);
}
plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId); pointer(e)};
plot.onpointermove=pointer;
plot.onkeydown=e=>{
  const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(!delta) return;
  e.preventDefault();
  move(rx+delta[0]*.025,ry+delta[1]*.025);
  plot.setAttribute('aria-label','Receiver '+Math.round(rx*100)+'% across, '+Math.round((1-ry)*100)+'% above array');
};
pause.onclick=()=>{paused=!paused; sync()};
motion.addEventListener('change',sync);
document.addEventListener('visibilitychange',sync);
new ResizeObserver(resize).observe(phases);
new ResizeObserver(resize).observe(plot);
new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['class']});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; sync()}).observe(plot);
resize();

// Add a project by copying an entry and its matching HTML file.
// Use the same slug for both. Optional image: 'photos/name.jpg', alt: '...'
const projects = [
  {
    slug: 'ris',
    title: 'Reinforcement learning for a reconfigurable intelligent surface',
    status: 'Simulation only',
    summary: 'I trained agents to adjust phase shifts on a 2 × 2 surface to maximize received power.',
    metrics: ['98% of calculated optimal received power', 'A2C/PPO', 'Gymnasium'],
    symbol: '2 × 2'
  },
  {
    slug: 'bms',
    title: 'BMS primary board',
    status: 'In progress',
    summary: 'I redesigned the shutdown buffer for the battery management system and am laying out the board.',
    metrics: ['4-layer PCB', 'Altium Designer', '150 ms discharge target'],
    symbol: 'RC'
  },
  {
    slug: 'rtml',
    title: 'Ready-to-Move Light circuit',
    summary: 'I redesigned the light circuit around an isolation amplifier to reduce IC current draw.',
    metrics: ['mA → nA IC current draw', 'Isolation amplifier', 'PSpice'],
    symbol: 'ΔV'
  },
  {
    slug: 'bungee',
    title: 'Elastic bungee drop model',
    summary: 'I modeled how drop height and mass affect ground clearance in a bungee drop.',
    metrics: ['8.3 cm combined error', '9th at Science Olympiad Nationals', 'scikit-learn'],
    symbol: 'Δh'
  }
];

function element(parent, tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  parent.append(node);
  return node;
}

const list = document.querySelector('#projects');
const detail = document.querySelector('#overview');
projects.forEach((project, i) => {
  if (detail && detail.dataset.slug !== project.slug) return;
  const number = String(i+1).padStart(2,'0');
  const row = list ? element(list, 'a', '', 'entry') : detail;
  if (list) row.href = project.slug + '.html';
  const image = element(row,'div','','picture');
  if (project.image) {
    const img = element(image,'img');
    img.src = project.image;
    img.alt = project.alt || '';
  } else {
    element(image,'i',project.symbol).setAttribute('aria-hidden','true');
    element(image,'small','TODO · image');
  }
  const copy = element(row,'div','','copy');
  element(copy,'div','PROJECT ' + number + (project.status ? ' / ' + project.status : ''),'date');
  element(copy, detail ? 'h1' : 'h2', project.title);
  if (detail) element(copy,'div','TL;DR','meta');
  element(copy,'p',project.summary);
  element(copy,'p',project.metrics.join('  ·  '),'metrics');
  if (list) element(row,'span','↗','arrow').setAttribute('aria-hidden','true');
  if (detail) document.title = project.title + ' · Lucas Niu';
});

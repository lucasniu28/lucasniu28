// Order here controls the list, project numbers, and previous/next links.
// To add a project, copy an entry below and an HTML page in projects/.
// Use a unique slug matching the filename without .html (e.g. ris for ris.html).
// Update the copied page's <title>, <h1> and article. No navigation edits needed.
const projects = [
  {
    slug: 'ris',
    title: 'Reinforcement Learning for Reconfigurable Intelligent Surface Optimization',
    summary: 'Built a custom Gymnasium environment for a 2x2 Reconfigurable Intelligent Surface (RIS), modeling phase shifts and signal propagation for reinforcement learning.',
    //metrics: ['98% of calculated optimal received power', 'A2C/PPO', 'Gymnasium']
  },
  {
    slug: 'bms',
    title: 'BMS Primary Shutdown Buffer',
    summary: 'Redesigned the Battery Management System (BMS) Primary PCB shutdown buffer circuit, adjusting capacitor values and validating RC timing in LTspice to meet the 150 ms discharge target.',
    //metrics: ['4-layer PCB', 'Altium Designer', '150 ms discharge target']
  },
  {
    slug: 'rtml',
    title: 'Ready-to-Move Light circuit',
    summary: 'Redesigned the Ready-to-Move Light circuit around an isolation amplifier IC, adding op-amp circuits for differential subtraction and voltage-sensing, reducing IC current draw from mA to nA.',
    //metrics: ['mA → nA IC current draw', 'Isolation amplifier', 'PSpice']
  },
  {
    slug: 'bungee',
    title: 'Elastic Bungee Drop Model',
    summary: 'Modeled elastic and inelastic bungee segments, fitting a 3D quadratic regression in scikit-learn to trial data to predict drops and visualize results with Matplotlib.',
    //metrics: ['8.3 cm combined error', '9th at Science Olympiad Nationals', 'scikit-learn']
  }
];

function element(parent, tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  parent.append(node);
  return node;
}

function projectNumber(index) {
  return 'PROJECT ' + String(index + 1).padStart(2, '0');
}

function projectFile(project) {
  return encodeURIComponent(project.slug) + '.html?v=nav3';
}

const list = document.querySelector('#projects');
if (list) projects.forEach((project, i) => {
  const number = projectNumber(i);
  const row = element(list, 'a', '', 'entry');
  row.href = 'projects/' + projectFile(project);
  const copy = element(row,'div','','copy');
  element(copy,'div',number + (project.status ? ' / ' + project.status : ''),'date');
  element(copy,'h2',project.title);
  element(copy,'p',project.summary);
  element(row,'span','↗','arrow').setAttribute('aria-hidden','true');
});


function renderProjectNavigation(notebook) {
  const filename = decodeURIComponent(location.pathname.split('/').pop());
  const index = projects.findIndex(project => project.slug + '.html' === filename);
  if (index < 0) return;

  element(notebook.querySelector('.folio'), 'span', projectNumber(index));
  const previous = projects[index - 1];
  const next = projects[index + 1];
  if (!previous && !next) return;

  const footer = element(notebook, 'footer', '', 'folio');
  footer.setAttribute('aria-label', 'Project navigation');

  function addLink(project, rel, label, text) {
    const link = element(footer, 'a', text);
    link.href = projectFile(project);
    link.rel = rel;
    link.setAttribute('aria-label', label + ': ' + project.title);
  }

  if (previous) addLink(previous, 'prev', 'Previous project', '← previous project');
  if (next) addLink(next, 'next', 'Next project', 'next project →');
}

const notebook = document.querySelector('.notebook');
if (notebook) renderProjectNavigation(notebook);

// Add a project by copying an entry and its matching HTML file.
// Edit the index summaries here and the notebook entries in each projects/slug.html file.
const projects = [
  {
    slug: 'ris',
    title: 'Reinforcement learning for a reconfigurable intelligent surface',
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

const list = document.querySelector('#projects');
if (list) projects.forEach((project, i) => {
  const number = String(i+1).padStart(2,'0');
  const row = element(list, 'a', '', 'entry');
  row.href = 'projects/' + project.slug + '.html?v=nav2';
  const copy = element(row,'div','','copy');
  element(copy,'div','PROJECT ' + number + (project.status ? ' / ' + project.status : ''),'date');
  element(copy,'h2',project.title);
  element(copy,'p',project.summary);
  element(row,'span','↗','arrow').setAttribute('aria-hidden','true');
});

const $ = selector => document.querySelector(selector);
const slides = [...document.querySelectorAll('section')];
let current = 0;
const tabs = slides.map((slide, index) => {
  const button = document.createElement('button');
  button.title = (index + 1) + ' · ' + slide.dataset.name;
  button.setAttribute('aria-label', button.title);
  button.onclick = () => show(index);
  $('nav').append(button);
  return button;
});

function show(index) {
  current = Math.max(0, Math.min(index, slides.length - 1));
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === current);
    tabs[i].setAttribute('aria-current', i === current);
    tabs[i].classList.toggle('seen', i < current);
  });
  $('#topic').textContent = slides[current].dataset.name;
  $('#count').textContent = String(current + 1).padStart(2, '0') + ' / ' + slides.length;
  $('#prev').disabled = current === 0;
  const closing = current === slides.length - 1;
  $('#forward').hidden = closing;
  $('#again').hidden = !closing;
  animateSlide(slides[current]);
  window.scrollTo(0, 0);
}
$('#prev').onclick = () => show(current - 1);
$('#forward').onclick = () => show(current + 1);
document.querySelectorAll('.next').forEach(button => button.onclick = $('#forward').onclick);
$('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
if (!document.fullscreenEnabled) $('#full').style.display = 'none';
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === ' ' && event.target.closest('button,a')) return;
  switch (event.key) {
    case 'ArrowRight': case 'PageDown': case ' ': show(current + 1); break;
    case 'ArrowLeft': case 'PageUp': show(current - 1); break;
    case 'Home': show(0); break;
    case 'End': show(slides.length - 1); break;
    case 'f': $('#full').click(); break;
    default: return;
  }
  event.preventDefault();
});

function changeTime(later) {
  animateIn($('#time'), 'perspective(400px) rotateX(-75deg)');
  animateIn($('#update'), 'translateY(12px)', 120);
  $('#time').textContent = later ? '09:30' : '08:30';
  $('#change').textContent = later ? 'Reset appointment' : 'Move one hour later →';
  $('#update').textContent = later ? 'New backup saved. The server goes offline.' : 'The first backup is ready.';
}
$('#change').onclick = () => changeTime($('#time').textContent === '08:30');

function select(group, choice) {
  [...$(group).children].forEach((button, i) => button.setAttribute('aria-pressed', i === choice));
}
const outcomes = [
  ['08:30 · Out of date', 'All 1,000 rows opened, but P03’s change is missing.'],
  ['09:30 · Match', 'The schedule opened and matched the latest trusted hash.'],
  ['Wrong key', 'The file stayed locked. No schedule was available to check.'],
  ['Damaged backup', 'A single bit changed. The security check rejected this copy.']
];
function test(choice) {
  select('#tests', choice);
  animateIn($('#result'), 'perspective(800px) rotateY(-15deg) scale(.88)');
  animateIn($('#result strong'), 'translateY(10px)', 120);
  const [title, detail] = outcomes[choice] || ['Ready to restore', 'Pick any of the four tests.'];
  $('#result strong').textContent = title;
  $('#result p').textContent = detail;
  $('#result img').src = 'assets/' + (choice === 1 ? 'hero' : choice === 0 ? 'server' : 'lock') + '.png';
}
[...$('#tests').children].forEach((button, i) => button.onclick = () => test(i));

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const network = $('.network');
let routeMode = 0;
function route(mode) {
  routeMode = mode;
  select('#routes', mode);
  network.classList.toggle('returning', mode === 1);
  $('#routeText').textContent = mode
    ? 'Jeddah restores the schedule on a second VM. Staff in Riyadh check the latest booking.'
    : 'Riyadh sends an encrypted backup to Jeddah after each booking change.';
  const path = mode ? '#recovery' : '#backup';
  $('#beam').setAttribute('href', path);
  const packets = $('#packets');
  packets.replaceChildren();
  if (reducedMotion.matches) {
    const track = $(path);
    const middle = track.getTotalLength() / 2;
    const point = track.getPointAtLength(middle);
    const next = track.getPointAtLength(middle + 1);
    const angle = Math.atan2(next.y - point.y, next.x - point.x) * 180 / Math.PI;
    packets.innerHTML = '<path d="M-12 -9L12 0 -12 9Z" fill="#0938ba" transform="translate(' +
      point.x + ' ' + point.y + ') rotate(' + angle + ')"/>';
    return;
  }
  // Each dot follows the same flight path a fraction of a second later.
  for (let i = 6; i >= 0; i--) {
    const packet = document.createElementNS('http://www.w3.org/2000/svg','g');
    packet.innerHTML = i
      ? '<circle fill="#078afd" r="' + (7-i*.75) + '" opacity="' + (1-i/7) + '"/>'
      : '<circle r="17" fill="#1256db" stroke="white" stroke-width="3"/>' +
        '<path d="M-4 0v-4a4 4 0 0 1 8 0v4" fill="none" stroke="white" stroke-width="2"/>' +
        '<rect x="-7" y="-1" width="14" height="10" rx="2" fill="white"/>';
    const motion = document.createElementNS(packet.namespaceURI,'animateMotion');
    motion.setAttribute('path', $(path).getAttribute('d'));
    motion.setAttribute('dur','2.7s');
    motion.setAttribute('repeatCount','indefinite');
    motion.setAttribute('begin', (i * .045) + 's');
    packet.append(motion);
    packets.append(packet);
  }
  network.querySelector('svg').setCurrentTime(.6);
}
reducedMotion.addEventListener('change', () => route(routeMode));

[...$('#routes').children].forEach((button,i) => button.onclick = () => route(i));
$('#again').onclick = () => {
  changeTime(false);
  test(-1);
  route(0);
  show(0);
};

const sources = [
  ['Saudi Ministry of Health · Sehhaty appointment booking', 'https://www.moh.gov.sa/en/eservices/sehhaty/pages/appointment-booking-on-sehhaty.aspx'],
  ['NIST SP 800-125 · Guide to Security for Full Virtualization Technologies', 'https://doi.org/10.6028/NIST.SP.800-125'],
  ['Oracle · Saudi cloud regions and data centers', 'https://www.oracle.com/sa/cloud/public-cloud-regions/'],
  ['Saudi Personal Data Protection Law · Article 23, health data', 'https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPL/'],
  ['National Cybersecurity Authority · Essential Cybersecurity Controls, 2024, p. 24', 'https://nca.gov.sa/en/regulatory-documents/controls-list/ecc/'],
  ['NIST SP 800-38D · Authenticated encryption with GCM', 'https://doi.org/10.6028/NIST.SP.800-38D'],
  ['NIST FIPS 180-4 · Secure Hash Standard', 'https://doi.org/10.6028/NIST.FIPS.180-4']
];
for (const [label,url] of sources) {
  const li = document.createElement('li');
  const link = document.createElement('a');
  link.href = url;
  link.textContent = label;
  link.target = '_blank';
  link.rel = 'noopener';
  li.append(link);
  $('#sources').append(li);
}
function animateIn(node, transform, delay = 0) {
  if (reducedMotion.matches) return;
  node.getAnimations().filter(animation => animation.id === 'arrival').forEach(animation => animation.cancel());
  node.animate([{ opacity: 0, transform }, { opacity: 1, transform: 'none' }], {
    id: 'arrival', duration: 650, delay, easing: 'cubic-bezier(.18,.82,.21,1)', fill: 'backwards'
  });
}

function animateSlide(slide) {
  if (slide.classList.contains('orbit')) route(routeMode);
  if (reducedMotion.matches) return;
  const elements = slide.querySelectorAll('h1,h2,div:first-child > p,dl,figure,.ticket,.prints,#result,.network,.python-panel');
  elements.forEach((node, i) => {
    const entrance = node.matches('figure,.network,.ticket,.prints,#result')
      ? 'perspective(1000px) translateY(30px) rotateX(10deg) scale(.86)'
      : 'translateY(22px)';
    animateIn(node, entrance, i * 85);
  });
  slide.querySelectorAll('tbody tr,.timeline div,dt,dd,#sources li,code').forEach((node, i) => {
    animateIn(node, 'translateX(-20px)', 140 + i * 100);
  });
}

const entrySlides = {
  '#thank-you': slides.length - 1,
  '#orbit': 4,
  '#experimental-setup': slides.findIndex(slide => slide.classList.contains('experiment-setup'))
};
show(entrySlides[location.hash] ?? 0);

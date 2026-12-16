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
  const [title, detail] = outcomes[choice] || ['Ready to restore', 'Pick any of the four tests.'];
  $('#result strong').textContent = title;
  $('#result p').textContent = detail;
  $('#result img').src = 'assets/' + (choice === 1 ? 'hero' : choice === 0 ? 'server' : 'lock') + '.png';
}
[...$('#tests').children].forEach((button, i) => button.onclick = () => test(i));

// Equirectangular projection with a standard parallel at 24 degrees north.
function project([lon, lat]) {
  return [325 + (lon - 45.2) * 28 * Math.cos(24 * Math.PI / 180), 260 + (24.35 - lat) * 28];
}
const outline = boundary.map(project).join(' ');
const riyadh = project([46.6753,24.7136]);
const jeddah = project([39.1925,21.4858]);
function marker([x,y], name, icon) {
  return '<g transform="translate(' + x + ' ' + y + ')">' +
    '<ellipse rx="32" ry="12" fill="#1278ff" opacity=".25"/>' +
    '<image href="assets/' + icon + '.png" width="95" height="95" x="-47" y="-99"/>' +
    '<circle r="8" fill="#0653eb" stroke="white" stroke-width="4"/>' +
    '<text y="38" text-anchor="middle" fill="#092c62" font-size="24" font-weight="700" stroke="white" paint-order="stroke" stroke-width="5">' + name + '</text></g>';
}
function route(mode) {
  select('#routes', mode);
  $('#routeText').textContent = mode ? 'Jeddah restores the file on a second VM. The Riyadh clinic checks the schedule.' :
    'Riyadh sends an encrypted copy to Jeddah after the booking changes.';
  const start = mode ? jeddah : riyadh;
  const end = mode ? riyadh : jeddah;
  const path = 'M' + start + ' Q270 140 ' + end;
  const motion = matchMedia('(prefers-reduced-motion: reduce)').matches ?
    '<circle cx="275" cy="218" r="7" fill="#115bea"/>' :
    '<circle r="9" fill="#00ddff" stroke="#074ee0" stroke-width="4"><animateMotion dur="2.5s" repeatCount="indefinite" path="' + path + '"/></circle>';
  $('#map').innerHTML = '<defs><linearGradient id="land" x2="0.5" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#9ccaff"/></linearGradient></defs>' +
    '<polygon points="' + outline + '" fill="#4c96ec" transform="translate(0 9)"/>' +
    '<polygon points="' + outline + '" fill="url(#land)" stroke="#79b4ff" stroke-width="2"/>' +
    '<path d="' + path + '" stroke="white" stroke-width="9" fill="none"/>' +
    '<path d="' + path + '" stroke="#1559e7" stroke-width="4" stroke-dasharray="8 5" fill="none"/>' +
    marker(riyadh, 'Riyadh', 'hero') + marker(jeddah, 'Jeddah', 'server') + motion;
}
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
  ['NIST FIPS 180-4 · Secure Hash Standard', 'https://doi.org/10.6028/NIST.FIPS.180-4'],
  ['Natural Earth · Country boundaries, 1:50 million', 'https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/']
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
route(0);
show(location.hash === '#thank-you' ? slides.length - 1 : 0);

// Add the AKSARA WhatsApp number, format 628xxxxxxxxxx
const WA = '';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- reveal on scroll ---------- */
function show(el) {
  el.classList.add('in');
  if (el.dataset.r === 'line') return;
  // drop the reveal rules once done so hover effects work normally
  const delay = 1300 + 90 * (+el.style.getPropertyValue('--d') || 0);
  setTimeout(() => { el.removeAttribute('data-r'); el.classList.remove('in'); }, delay);
}
if ('IntersectionObserver' in window && !calm) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { io.unobserve(e.target); show(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('[data-r]').forEach(el => io.observe(el));
} else {
  $$('[data-r]').forEach(el => { if (el.dataset.r === 'line') el.classList.add('in'); else el.removeAttribute('data-r'); });
}

/* ---------- navigation ---------- */
const bar = $('#bar'), burger = $('#burger'), panel = $('#panel'), menu = $('#menu'), pill = $('.pill');
const links = $$('a', menu);
let active = null;
function movePill(a) {
  if (!a) { pill.style.opacity = 0; return; }
  pill.style.left = a.parentElement.offsetLeft + 'px';
  pill.style.width = a.offsetWidth + 'px';
  pill.style.opacity = 1;
}
links.forEach(a => { a.addEventListener('pointerenter', () => movePill(a)); });
menu.addEventListener('pointerleave', () => movePill(active));

let isTicking = false;
function onScroll() {
  isTicking = false;
  bar.classList.toggle('on', scrollY > 30);
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  let cur = null;
  links.forEach(a => { if ($(a.hash).getBoundingClientRect().top < innerHeight * .4) cur = a; });
  links.forEach(a => a === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  if (cur !== active) { active = cur; movePill(cur); }
}
const progress = $('.progress');
addEventListener('scroll', () => {
  if (!isTicking) { isTicking = true; requestAnimationFrame(onScroll); }
}, { passive: true });
addEventListener('resize', () => { if (innerWidth > 860) toggle(false); movePill(active); onScroll(); });
document.fonts?.ready.then(() => movePill(active));
onScroll();

function toggle(open) {
  panel.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
burger.onclick = () => toggle(!panel.classList.contains('open'));
addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) { toggle(false); burger.focus(); } });
addEventListener('click', e => { if (!bar.contains(e.target)) toggle(false); });

function go(id) {
  const t = document.getElementById(id);
  if (!t) return;
  const pad = id === 'hero' ? 0 : parseFloat(getComputedStyle(t).paddingTop) - 96;
  scrollTo({ top: id === 'hero' ? 0 : t.getBoundingClientRect().top + scrollY + pad, behavior: calm ? 'auto' : 'smooth' });
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  if (e.defaultPrevented) return;
  e.preventDefault(); toggle(false); go(a.getAttribute('href').slice(1));
}));

/* ---------- pointer effects ---------- */
if (mouse && !calm) {
  $$('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--rx', (.5 - y) * 5 + 'deg');
      el.style.setProperty('--ry', (x - .5) * 6 + 'deg');
    });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
  });
  $$('.magnet').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * .12}px ${(e.clientY - r.top - r.height / 2) * .22}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; });
  });
}
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn');
  if (!b || calm) return;
  const r = b.getBoundingClientRect(), s = document.createElement('span');
  s.className = 'ripple';
  s.style.left = e.clientX - r.left + 'px';
  s.style.top = e.clientY - r.top + 'px';
  b.append(s);
  setTimeout(() => s.remove(), 750);
});

/* ---------- program format switch ---------- */
let format = 'Regular';
const seg = $('.seg');
$$('button', seg).forEach(b => b.addEventListener('click', () => {
  const i = b.dataset.f, card = seg.closest('.p-card');
  seg.classList.toggle('b', i === '1');
  format = b.textContent;
  $$('button', seg).forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('[data-list]', card).forEach(l => { l.hidden = l.dataset.list !== i; l.classList.toggle('swap', !l.hidden); });
}));

/* ---------- FAQ: animated open and close ---------- */
const faqs = $$('.faq details');
function setFaq(d, open) {
  const ans = $('.ans', d), from = d.open ? ans.offsetHeight : 0;
  ans.getAnimations().forEach(a => a.cancel());
  if (open) d.open = true;
  d.classList.toggle('open', open);
  const to = open ? ans.scrollHeight : 0;
  if (calm || !ans.animate) { d.open = open; return; }
  ans.style.overflow = 'hidden';
  const anim = ans.animate([{ height: from + 'px', opacity: open ? 0 : 1 }, { height: to + 'px', opacity: open ? 1 : 0 }],
    { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
  anim.onfinish = () => { d.open = open; ans.style.overflow = ''; };
}
faqs.forEach(d => $('summary', d).addEventListener('click', e => {
  e.preventDefault();
  const open = !d.classList.contains('open');
  faqs.forEach(o => { if (o !== d && o.classList.contains('open')) setFaq(o, false); });
  setFaq(d, open);
}));

/* ---------- consultation form ---------- */
const form = $('#form'), hasil = $('#hasil');
const fields = [$('#nama'), $('#hp'), $('#program-pilih')];
function mark(el, msg) {
  el.setAttribute('aria-invalid', !!msg);
  $('#e-' + el.id).textContent = msg;
}
$$('.ask').forEach(a => a.addEventListener('click', e => {
  const prog = a.dataset.program;
  fields[2].value = prog; mark(fields[2], ''); hasil.hidden = true;
  if (WA) {
    e.preventDefault(); e.stopImmediatePropagation();
    const kelas = prog === 'UTBK Preparation' ? ` (${format} class)` : '';
    open(`https://wa.me/${WA}?text=` + encodeURIComponent(`Hello AKSARA, I would like to ask about the fees for ${prog}${kelas}.`), '_blank', 'noopener');
  }
}, true));
form.addEventListener('input', e => { if (fields.includes(e.target)) { mark(e.target, ''); hasil.hidden = true; } });
form.addEventListener('submit', e => {
  e.preventDefault();
  const [nama, hp, prog] = fields, n = nama.value.trim(), t = hp.value.replace(/[\s().-]/g, '');
  mark(nama, n.length < 2 ? 'Please enter your full name.' : '');
  mark(hp, /^(\+62|62|0)8\d{7,11}$/.test(t) ? '' : 'Enter a valid number, e.g. 0812 3456 7890.');
  mark(prog, prog.value ? '' : 'Please choose a program.');
  const bad = fields.filter(f => f.getAttribute('aria-invalid') === 'true');
  if (bad.length) {
    hasil.hidden = true;
    bad.forEach(f => { const box = f.parentElement; box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); });
    bad[0].focus();
    return;
  }
  const kelas = prog.value === 'UTBK Preparation' ? ` (${format} class)` : '';
  const what = prog.value === 'Not sure yet' ? 'which program to choose' : `${prog.value}${kelas}`;
  const msg = `Hello AKSARA, my name is ${n}. I would like a consultation about ${what}. My WhatsApp number is ${t}.`;
  hasil.textContent = WA ? 'Your message is ready. Send it on WhatsApp to finish.'
    : 'Your details are complete, but nothing has been sent because AKSARA’s WhatsApp number has not been added yet.';
  let act;
  if (WA) {
    act = Object.assign(document.createElement('a'), { className: 'btn primary', textContent: 'Open WhatsApp', target: '_blank', rel: 'noopener', href: `https://wa.me/${WA}?text=` + encodeURIComponent(msg) });
  } else {
    act = Object.assign(document.createElement('button'), { type: 'button', className: 'btn primary', textContent: 'Copy message' });
    const fallback = () => act.replaceWith(Object.assign(document.createElement('p'), { textContent: msg }));
    act.onclick = () => navigator.clipboard ? navigator.clipboard.writeText(msg).then(() => { act.textContent = 'Message copied ✓'; }, fallback) : fallback();
  }
  hasil.append(act);
  hasil.hidden = false;
});

/* ---------- popups ---------- */
const profil = $('#profil'), legal = $('#legal');
$$('[data-mapel]').forEach(b => b.addEventListener('click', () => {
  $('#p-nama').textContent = b.dataset.nama;
  $('#p-mapel').textContent = b.dataset.mapel + ' Tutor';
  $('#p-foto').src = b.dataset.foto;
  $('#p-foto').alt = 'Sample photo of ' + b.dataset.nama;
  profil.showModal();
}));
const LEGAL = {
  privacy: ['Privacy Policy', ['The form asks for your name, WhatsApp number and program of interest.', 'Your details are only used to prepare your consultation message and are not stored by this page.', 'Students who are minors should ask a parent for permission before contacting us.']],
  terms: ['Terms & Conditions', ['Program information on this page is general and may change.', 'Fees, schedules and class terms are explained during the consultation.', 'Filling in the consultation form does not oblige you to enroll.']]
};
$$('[data-legal]').forEach(b => b.addEventListener('click', () => {
  const [title, items] = LEGAL[b.dataset.legal];
  $('#l-judul').textContent = title;
  $('#l-isi').replaceChildren(...items.map(t => Object.assign(document.createElement('li'), { textContent: t })));
  legal.showModal();
}));
$$('dialog').forEach(d => d.addEventListener('click', e => {
  if (e.target === d || e.target.closest('[data-close]')) d.close();
}));

/* ---------- footer ---------- */
$('#tahun').textContent = new Date().getFullYear();
if (WA) $('#f-wa').replaceChildren(Object.assign(document.createElement('a'), { href: `https://wa.me/${WA}`, target: '_blank', rel: 'noopener', textContent: 'WhatsApp' }));

/* keep what was typed when the page is updated */
window.claude?.hot?.snapshot(() => fields.map(f => f.value));
const restore = d => Array.isArray(d) && d.forEach((v, i) => fields[i] && (fields[i].value = v));
window.claude?.hot?.ready ? window.claude.hot.ready(restore) : restore(window.claude?.hot?.data);

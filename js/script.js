/* Main behaviour: i18n, nav, reveal, particles, cursor, tilt, filters, forms */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lang = localStorage.getItem('lang') || 'en';
const t = k => (T[lang] && T[lang][k]) || T.en[k] || k;

/* Skills (keys are translated; plain names are shown as-is) */
const SKILLS = [
  ['sk.prog', ['Python', 'SQL']],
  ['sk.ml', ['sk.ml.1','sk.ml.2','sk.ml.3','sk.ml.4','sk.ml.5','sk.ml.6']],
  ['sk.dl', ['sk.dl.1','sk.dl.2','sk.dl.3']],
  ['sk.da', ['sk.da.1','sk.da.2','sk.da.3','sk.da.4','sk.da.5']],
  ['sk.tools', ['NumPy','Pandas','Matplotlib','Seaborn','Scikit-learn','Jupyter Notebook','Git & GitHub']],
  ['sk.soft', ['sk.soft.1','sk.soft.2','sk.soft.3','sk.soft.4','sk.soft.5']]
];
function renderSkills() {
  $('#skillGrid').innerHTML = SKILLS.map(([h, items]) =>
    `<div class="card tilt skill reveal in"><h3>${t(h)}</h3><ul>${items.map(i => `<li>${T.en[i] ? t(i) : i}</li>`).join('')}</ul></div>`).join('');
  bindTilt();
}

/* Language */
function applyLang(l) {
  lang = l; localStorage.setItem('lang', l);
  document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  $$('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  $$('[data-i18n-html]').forEach(e => e.innerHTML = t(e.dataset.i18nHtml)); // static trusted strings only
  $$('[data-i18n-alt]').forEach(e => e.alt = t(e.dataset.i18nAlt));
  $('#langBtn').textContent = l === 'ar' ? 'English' : 'العربية';
  renderSkills();
  if (window.renderFeedback) renderFeedback();
}
$('#langBtn').onclick = () => applyLang(lang === 'ar' ? 'en' : 'ar');

/* Nav */
const burger = $('#burger'), menu = $('#menu');
burger.onclick = () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
$$('#menu a').forEach(a => a.onclick = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); });
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('#menu a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section').forEach(s => secObs.observe(s));

/* Reveal on scroll with stagger */
$$('.grid').forEach(g => $$('.card', g).forEach((c, i) => { c.classList.add('reveal'); c.style.setProperty('--d', i * 0.08 + 's'); }));
const revObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); } }), { threshold: .15 });
$$('.reveal').forEach(e => revObs.observe(e));

/* Project filter */
$('#filters').onclick = e => {
  const b = e.target.closest('.chip'); if (!b) return;
  $$('#filters .chip').forEach(c => c.classList.toggle('active', c === b));
  $$('.project').forEach(p => p.classList.toggle('hide', b.dataset.f !== 'all' && p.dataset.cat !== b.dataset.f));
};

/* Particles: capped count, pauses when tab hidden */
const cv = $('#bg'), ctx = cv.getContext('2d'); let W, H, P = [], mouse = { x: -999, y: -999 };
function size() {
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  const n = Math.min(70, Math.floor(W * H / 22000));
  P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 2 + .6, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, c: Math.random() > .5 ? '238,202,193' : '240,239,224' }));
}
addEventListener('resize', size); size();
function frame() {
  ctx.clearRect(0, 0, W, H);
  for (const p of P) {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;
    const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
    if (d < 120 && d > 0) { p.x += dx / d * 1.5; p.y += dy / d * 1.5; }
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fillStyle = `rgba(${p.c},.7)`; ctx.fill();
  }
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
    if (d < 110) { ctx.strokeStyle = `rgba(238,202,193,${.12 * (1 - d / 110)})`; ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y); ctx.lineTo(P[j].x, P[j].y); ctx.stroke(); }
  }
  if (!document.hidden && !reduce) requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduce) requestAnimationFrame(frame); });
requestAnimationFrame(frame);

/* Cursor, magnetic buttons, tilt (desktop pointer only) */
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
if (fine && !reduce) {
  const g = $('.glow-cursor'), d = $('.dot-cursor');
  addEventListener('mousemove', e => {
    document.body.classList.add('has-mouse'); mouse = { x: e.clientX, y: e.clientY };
    g.style.transform = d.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    d.classList.toggle('big', !!e.target.closest('a,button,.card'));
  });
  $$('.magnetic').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .25}px)`; });
    b.addEventListener('mouseleave', () => b.style.transform = '');
  });
}
function bindTilt() {
  if (!fine || reduce) return;
  $$('.tilt:not([data-t])').forEach(c => {
    c.dataset.t = 1;
    c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
    c.addEventListener('mouseleave', () => c.style.transform = '');
  });
}

/* Validation helpers (shared with testimonials.js) */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = s => s.replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim();
function check(form, rules) {
  let ok = true;
  for (const [name, test, msg] of rules) {
    const el = form.elements[name], bad = !test(clean(el.value));
    el.setAttribute('aria-invalid', bad);
    if (bad && ok) { form.querySelector('.status').textContent = t(msg); el.focus(); }
    if (bad) ok = false;
  }
  return ok;
}

/* Contact form: opens the visitor's mail app; never claims the message was sent */
$('#contactForm').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, s = $('.status', f); s.textContent = '';
  if (!check(f, [['name', v => v.length >= 2, 'v.name'], ['email', v => EMAIL.test(v), 'v.email'], ['subject', v => v.length >= 2, 'v.subject'], ['message', v => v.length >= 10 && v.length <= 1000, 'v.msg2']])) return;
  const v = n => clean(f.elements[n].value);
  location.href = `mailto:shimaamongy17@gmail.com?subject=${encodeURIComponent(v('subject'))}&body=${encodeURIComponent(v('message') + '\n\n- ' + v('name') + ' (' + v('email') + ')')}`;
  s.textContent = t('c.ok');
});
$('#liLink').addEventListener('click', e => { if (e.currentTarget.getAttribute('href') === '#') e.preventDefault(); });
$('#yr').textContent = new Date().getFullYear();
applyLang(lang);

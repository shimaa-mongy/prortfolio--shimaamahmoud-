/* Testimonials: Supabase REST backend with a local demo mode.
   Paste your Project URL and ANON (public) key below. NEVER paste the service_role key. */
const SUPABASE_URL = '';       // e.g. https://abcd1234.supabase.co
const SUPABASE_ANON_KEY = '';  // anon / publishable key only
const LIVE = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
const HDR = { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY, 'Content-Type': 'application/json' };
let items = [], lastSent = 0;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function loadFeedback() {
  try {
    if (LIVE) { // RLS exposes approved rows only
      const r = await fetch(`${SUPABASE_URL}/rest/v1/testimonials?select=name,message,created_at&status=eq.approved&order=created_at.desc&limit=30`, { headers: HDR });
      items = r.ok ? await r.json() : [];
    } else items = JSON.parse(localStorage.getItem('demoFeedback') || '[]');
  } catch { items = []; }
  renderFeedback();
}
function renderFeedback() {
  const box = document.getElementById('fbList'); if (!box) return;
  const loc = document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-GB';
  box.innerHTML = items.length
    ? items.map(i => `<div class="card fb"><b>${esc(i.name)}</b><p>${esc(i.message)}</p><small>${new Date(i.created_at).toLocaleDateString(loc, { year: 'numeric', month: 'long', day: 'numeric' })}</small></div>`).join('')
    : `<p class="muted">${t('fb.empty')}</p>`;
  document.getElementById('fbMode').textContent = LIVE ? t('fb.live') : t('fb.demo');
}
document.getElementById('fbForm').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, s = f.querySelector('.status'), btn = f.querySelector('button'); s.textContent = '';
  if (f.elements.website.value) return; // honeypot
  if (Date.now() - lastSent < 15000) { s.textContent = t('fb.wait'); return; }
  if (!check(f, [['name', v => v.length >= 2 && v.length <= 80, 'v.name'], ['email', v => EMAIL.test(v), 'v.email'], ['message', v => v.length >= 10 && v.length <= 600, 'v.msg']])) return;
  const row = { name: clean(f.elements.name.value), email: clean(f.elements.email.value), message: clean(f.elements.message.value) };
  btn.disabled = true; s.textContent = t('fb.sending');
  try {
    if (LIVE) {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/testimonials`, { method: 'POST', headers: { ...HDR, Prefer: 'return=minimal' }, body: JSON.stringify(row) });
      if (!r.ok) throw new Error(r.status);
      s.textContent = t('fb.ok'); // stays pending until approved
    } else {
      items.unshift({ ...row, created_at: new Date().toISOString() });
      localStorage.setItem('demoFeedback', JSON.stringify(items)); renderFeedback(); s.textContent = t('fb.okdemo');
    }
    f.reset(); lastSent = Date.now();
  } catch { s.textContent = t('fb.err'); }
  btn.disabled = false;
});
loadFeedback();

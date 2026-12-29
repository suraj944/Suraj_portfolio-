'use strict';

/* Mobile menu */
(function () {
  const btn = document.querySelector('.navt');
  const menu = document.getElementById('menu');
  if (!btn || !menu) return;
  const set = (open) => { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
})();

/* Reveal on scroll */
(function () {
  const els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
})();

/* GitHub repositories, loaded live */
(function () {
  const list = document.querySelector('[data-repos]');
  if (!list) return;
  const USER = 'suraj944';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pretty = (n) => { const t = n.replace(/[-_]+/g, ' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
  const fail = () => { list.innerHTML = '<li>Couldn\'t load repositories right now. <a href="https://github.com/' + USER + '">See them on GitHub</a>.</li>'; };
  const ctl = new AbortController();
  setTimeout(() => ctl.abort(), 10000);
  fetch('https://api.github.com/users/' + USER + '/repos?per_page=100&sort=pushed', { headers: { Accept: 'application/vnd.github+json' }, signal: ctl.signal })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((repos) => {
      const items = repos.filter((r) => !r.fork).slice(0, 9);
      if (!items.length) return fail();
      list.innerHTML = items.map((r) =>
        '<li><a href="' + esc(r.html_url) + '">' + esc(pretty(r.name)) + '</a>' +
        '<p>' + (r.description ? esc(r.description) : 'No description yet.') + '</p>' +
        '<small>' + esc(r.language || 'Other') + ' · updated ' + new Date(r.pushed_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short' }) + '</small></li>'
      ).join('');
    })
    .catch(fail);
})();

/* Auto slideshow in project thumbnails */
document.querySelectorAll('[data-slides]').forEach((box) => {
  const track = box.querySelector('.slide-track');
  const dots = box.querySelectorAll('.slide-dots i');
  const n = track.children.length;
  let i = 0, paused = false;
  const go = (k) => { i = (k + n) % n; track.style.transform = 'translateX(' + (-100 * i) + '%)'; dots.forEach((d, x) => d.classList.toggle('on', x === i)); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  box.addEventListener('mouseenter', () => { paused = true; });
  box.addEventListener('mouseleave', () => { paused = false; });
  setInterval(() => { if (!paused && !document.hidden) go(i + 1); }, 3000);
});

/* Contact form: opens WhatsApp with the message ready to send.
   The form itself goes to WhatsApp, so no popup blocker can stop it.
   The script only adds the name and email to the message. */
(function () {
  const form = document.getElementById('wa-form');
  if (!form) return;
  const status = form.querySelector('.form-status');
  const msg = document.getElementById('f-msg');
  const build = () => {
    const name = document.getElementById('f-name').value.trim();
    const email = document.getElementById('f-email').value.trim();
    return 'Hi Suraj, I came from your portfolio.\n\nName: ' + name + (email ? '\nEmail: ' + email : '') + '\n\n' + msg.value.trim();
  };
  form.addEventListener('input', () => { status.textContent = ''; status.className = 'form-status'; });
  form.addEventListener('submit', () => {
    const text = build();
    let hidden = form.querySelector('input[name="text"]');
    if (!hidden) { hidden = document.createElement('input'); hidden.type = 'hidden'; form.appendChild(hidden); }
    hidden.name = 'text'; hidden.value = text;
    msg.removeAttribute('name');
    setTimeout(() => { msg.name = 'text'; hidden.remove(); }, 0);
    const url = 'https://api.whatsapp.com/send?phone=917433866286&text=' + encodeURIComponent(text);
    status.className = 'form-status ok';
    status.innerHTML = 'WhatsApp opened in a new tab. Press Send there. Didn\'t open? <a href="' + url + '" target="_blank" rel="noopener">Tap here</a>.';
  });
})();

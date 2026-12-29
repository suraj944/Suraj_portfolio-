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

/* Contact form: send in-page, fall back to a normal form post */
(function () {
  const form = document.querySelector('form.form');
  if (!form) return;
  const status = form.querySelector('.form-status');
  const btn = form.querySelector('button[type="submit"]');
  if (new URLSearchParams(location.search).get('sent') === '1') {
    status.className = 'form-status ok';
    status.textContent = 'Thank you! Your message has been sent. I\'ll reply by email soon.';
    history.replaceState(null, '', location.pathname + '#contact');
  }
  let fallback = false;
  form.addEventListener('submit', async (e) => {
    if (fallback) return; // let the browser post the form normally
    e.preventDefault();
    if (form._honey && form._honey.value) return;
    btn.disabled = true; btn.textContent = 'Sending…'; status.className = 'form-status'; status.textContent = '';
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 12000);
      const res = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form), signal: ctl.signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || 'Failed');
      form.reset(); status.className = 'form-status ok'; status.textContent = 'Thank you! Your message has been sent. I\'ll reply by email soon.';
      btn.disabled = false; btn.textContent = 'Send message';
    } catch (err) {
      // In-page sending failed: send the normal way instead
      fallback = true; btn.textContent = 'Sending…';
      HTMLFormElement.prototype.submit.call(form);
    }
  });
})();

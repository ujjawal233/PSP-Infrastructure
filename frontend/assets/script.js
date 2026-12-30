const toggle = document.querySelector('.menu-toggle');
const links = document.querySelector('.nav-links');
if (toggle && links) {
  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', links.classList.contains('open'));
  });
}
const current = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(a => {
  if (a.getAttribute('href') === current) a.classList.add('active');
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
} else document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));

const form = document.querySelector('#contact-form');
if (form) {
  const submitButton = form.querySelector('button[type="submit"]');
  const feedback = document.createElement('p');
  feedback.setAttribute('role', 'status');
  feedback.style.marginTop = '14px';
  form.appendChild(feedback);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting…';
    feedback.textContent = '';
    try {
      const apiBaseUrl = (window.PSP_API_BASE_URL || '').replace(/\/+$/, '');
      if (!apiBaseUrl) throw new Error('The enquiry API URL is not configured. Set it in assets/config.js.');
      const response = await fetch(`${apiBaseUrl}/api/enquiries`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to submit your enquiry.');
      feedback.textContent = result.message;
      feedback.style.color = '#16834a';
      form.reset();
    } catch (error) {
      feedback.textContent = `${error.message} Please call or email PSP Infrastructure if the issue continues.`;
      feedback.style.color = '#a83232';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Submit Enquiry ↗';
    }
  });
}
document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

// Floating WhatsApp enquiry shortcut.
document.addEventListener('DOMContentLoaded', () => {
  const wa = document.createElement('a');
  wa.href = 'https://wa.me/917822880320?text=' + encodeURIComponent('Hello PSP Infrastructure, I would like to enquire about your services.');
  wa.target = '_blank'; wa.rel = 'noopener noreferrer';
  wa.setAttribute('aria-label', 'Chat with PSP Infrastructure on WhatsApp');
  wa.textContent = 'WhatsApp';
  Object.assign(wa.style, { position: 'fixed', right: '20px', bottom: '20px', zIndex: '30', background: '#16834a', color: '#fff', padding: '12px 17px', fontWeight: '700', fontSize: '14px', boxShadow: '0 8px 25px rgba(0,0,0,.18)' });
  document.body.appendChild(wa);
});

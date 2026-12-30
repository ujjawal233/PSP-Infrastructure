const loginView = document.querySelector('#login-view');
const dashboardView = document.querySelector('#dashboard-view');
const loginForm = document.querySelector('#login-form');
const loginMessage = document.querySelector('#login-message');
const dashboardMessage = document.querySelector('#dashboard-message');
const rows = document.querySelector('#enquiry-rows');
const statuses = ['New', 'In Progress', 'Completed', 'Closed'];
let searchTimer;

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
async function api(url, options = {}) {
  const apiBaseUrl = (window.PSP_API_BASE_URL || '').replace(/\/+$/, '');
  if (!apiBaseUrl) throw new Error('The admin API URL is not configured. Set it in assets/config.js.');
  const response = await fetch(`${apiBaseUrl}${url}`, { credentials: 'include', ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed.');
  return data;
}
function showDashboard(admin) {
  loginView.classList.add('hidden'); dashboardView.classList.remove('hidden');
  document.querySelector('#welcome').textContent = `Signed in as ${admin.name} (${admin.email})`;
  loadDashboard();
}
async function checkSession() {
  try { const data = await api('/api/auth/me'); showDashboard(data.admin); }
  catch { loginView.classList.remove('hidden'); dashboardView.classList.add('hidden'); }
}
loginForm.addEventListener('submit', async event => {
  event.preventDefault(); loginMessage.textContent = 'Signing in…';
  try {
    const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: document.querySelector('#login-email').value, password: document.querySelector('#login-password').value }) });
    loginForm.reset(); loginMessage.textContent = ''; showDashboard(data.admin);
  } catch (error) { loginMessage.textContent = error.message; }
});
document.querySelector('#logout-btn').addEventListener('click', async () => {
  try { await api('/api/auth/logout', { method: 'POST' }); } finally { dashboardView.classList.add('hidden'); loginView.classList.remove('hidden'); }
});
async function loadDashboard() {
  dashboardMessage.textContent = '';
  try {
    const stats = await api('/api/enquiries/stats/summary');
    document.querySelector('#stat-total').textContent = stats.total;
    document.querySelector('#stat-new').textContent = stats.fresh;
    document.querySelector('#stat-progress').textContent = stats.progress;
    document.querySelector('#stat-completed').textContent = stats.completed;
    const params = new URLSearchParams({ q: document.querySelector('#search').value, status: document.querySelector('#status-filter').value });
    const result = await api(`/api/enquiries?${params}`);
    rows.innerHTML = result.items.map(item => `<tr>
      <td>${new Date(item.createdAt).toLocaleString('en-IN')}</td>
      <td><strong>${escapeHtml(item.name)}</strong><br><a href="mailto:${encodeURIComponent(item.email)}">${escapeHtml(item.email)}</a><br>${escapeHtml(item.phone)}</td>
      <td>${escapeHtml(item.service || 'Not specified')}</td>
      <td><div class="detail">${escapeHtml(item.message)}</div>${item.adminNote ? `<p class="muted">Note: ${escapeHtml(item.adminNote)}</p>` : ''}</td>
      <td><span class="status">${escapeHtml(item.status)}</span></td>
      <td><div class="actions"><select aria-label="Update status" data-status="${item._id}" class="status-select">${statuses.map(status => `<option ${status === item.status ? 'selected' : ''}>${status}</option>`).join('')}</select><button class="admin-btn small" data-save="${item._id}">Save</button><button class="admin-btn danger" data-delete="${item._id}">Delete</button></div></td>
    </tr>`).join('');
    document.querySelector('#empty-state').classList.toggle('hidden', result.items.length > 0);
  } catch (error) { dashboardMessage.textContent = error.message; if (error.message.toLowerCase().includes('log in')) checkSession(); }
}
rows.addEventListener('click', async event => {
  const saveId = event.target.dataset.save;
  const deleteId = event.target.dataset.delete;
  try {
    if (saveId) {
      const select = rows.querySelector(`[data-status="${saveId}"]`);
      await api(`/api/enquiries/${saveId}`, { method: 'PATCH', body: JSON.stringify({ status: select.value }) });
      dashboardMessage.className = 'message ok'; dashboardMessage.textContent = 'Enquiry status updated.'; await loadDashboard();
    }
    if (deleteId && confirm('Delete this enquiry permanently?')) {
      await api(`/api/enquiries/${deleteId}`, { method: 'DELETE' });
      dashboardMessage.className = 'message ok'; dashboardMessage.textContent = 'Enquiry deleted.'; await loadDashboard();
    }
  } catch (error) { dashboardMessage.className = 'message'; dashboardMessage.textContent = error.message; }
});
document.querySelector('#refresh-btn').addEventListener('click', loadDashboard);
document.querySelector('#status-filter').addEventListener('change', loadDashboard);
document.querySelector('#search').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadDashboard, 300); });
checkSession();

const $ = (id) => document.getElementById(id);
const login = $("login"), dashboard = $("dashboard"), logout = $("logout");
async function api(url, options = {}) {
  const res = await fetch(url, { credentials: "same-origin", ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
function showDashboard() { login.classList.add("hidden"); dashboard.classList.remove("hidden"); logout.classList.remove("hidden"); refreshStatus(); }
function showLogin() { dashboard.classList.add("hidden"); login.classList.remove("hidden"); logout.classList.add("hidden"); }
async function refreshStatus() {
  try {
    const s = await api("/api/status");
    $("connection").textContent = s.connected ? "Подключено" : "API не подключён";
  } catch { $("connection").textContent = "Нет подключения"; }
}
$("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault(); $("loginError").textContent = "";
  try { await api("/api/login", { method: "POST", body: JSON.stringify({ password: $("password").value }) }); $("password").value = ""; showDashboard(); }
  catch (err) { $("loginError").textContent = err.message; }
});
logout.addEventListener("click", async () => { await api("/api/logout", { method: "POST" }).catch(() => {}); showLogin(); });
document.querySelectorAll("[data-section]").forEach(btn => btn.addEventListener("click", async () => {
  const section = btn.dataset.section;
  try { await api(`/api/hosting/${section}`); }
  catch (err) { $("notice").textContent = `${section}: ${err.message}. Интеграция появится после подключения документированного API хостинга.`; }
}));
api("/api/me").then(s => s.authenticated ? showDashboard() : showLogin()).catch(showLogin);

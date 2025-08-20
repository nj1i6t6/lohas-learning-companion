// Simple admin access verification script
// Uses Node 20+ global fetch

const BASE = 'http://localhost:3001';

async function jsonFetch(url, opts = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch {}
  return { status: res.status, ok: res.ok, data };
}

async function login(phone) {
  const r = await jsonFetch(`${BASE}/auth/login`, {
    method: 'POST',
    body: { phone_number: phone, otp_code: '1234' },
  });
  if (!r.ok) throw new Error(`Login failed for ${phone}: ${r.status} ${JSON.stringify(r.data)}`);
  return r.data; // { token, user }
}

async function canAccessAdmin(token) {
  const r = await jsonFetch(`${BASE}/admin/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return r.ok ? { ok: true } : { ok: false, status: r.status, data: r.data };
}

async function addAdmin(superToken, phone, nickname) {
  return jsonFetch(`${BASE}/admin/add-admin`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${superToken}` },
    body: { phone_number: phone, nickname },
  });
}

(async () => {
  try {
    console.log('--- Check default admin (0900000000) ---');
    const adminLogin = await login('0900000000');
    console.log('role:', adminLogin.user.role);
    const adminAccess = await canAccessAdmin(adminLogin.token);
    console.log('admin users access:', adminAccess);

    console.log('\n--- Check super admin (0902030602) ---');
    const superLogin = await login('0902030602');
    console.log('role:', superLogin.user.role);
    const superAccess = await canAccessAdmin(superLogin.token);
    console.log('admin users access:', superAccess);

    console.log('\n--- Super admin adds admin (0911222333) ---');
  const add = await addAdmin(superLogin.token, '0911222333', '測試管理員');
  console.log('add-admin result:', add.status, add.data);

    console.log('\n--- Check newly added admin (0911222333) ---');
    const newAdminLogin = await login('0911222333');
    console.log('role:', newAdminLogin.user.role);
    const newAdminAccess = await canAccessAdmin(newAdminLogin.token);
    console.log('admin users access:', newAdminAccess);

    const allOk = adminAccess.ok && superAccess.ok && newAdminAccess.ok && adminLogin.user.role === 'admin' && superLogin.user.role === 'super_admin' && newAdminLogin.user.role === 'admin';
    console.log(`\nRESULT: ${allOk ? 'PASS' : 'FAIL'}`);
    process.exit(allOk ? 0 : 1);
  } catch (e) {
    console.error('Error:', e.message);
    process.exit(2);
  }
})();

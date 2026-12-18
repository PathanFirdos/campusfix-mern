// API test: complaints (needs server running on port 5000)
const BASE = 'http://localhost:5000/api';
let pass = 0, fail = 0;

async function call(method, path, token, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, data: await res.json() };
}
function check(name, got, want) {
  const ok = got === want;
  ok ? pass++ : fail++;
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + ' (want ' + want + ', got ' + got + ')');
}

(async () => {
  const stamp = Date.now();
  const s1 = await call('POST', '/auth/register', null, { name: 'S1', email: `s1_${stamp}@test.com`, password: 'secret123' });
  const s2 = await call('POST', '/auth/register', null, { name: 'S2', email: `s2_${stamp}@test.com`, password: 'secret123' });
  const admin = await call('POST', '/auth/login', null, { email: 'admin@campusfix.com', password: process.env.ADMIN_PASSWORD || 'Admin@123' });
  const t1 = s1.data.token, t2 = s2.data.token, ta = admin.data.token;
  const good = { title: 'Wi-Fi down', description: 'No signal in lab 2', category: 'Wi-Fi/Network', location: 'Lab 2' };

  check('1 create without token', (await call('POST', '/complaints', null, good)).status, 401);
  const created = await call('POST', '/complaints', t1, good);
  check('2 create valid', created.status, 201);
  check('3 default status is Open', created.data.complaint && created.data.complaint.status, 'Open');
  check('4 invalid category', (await call('POST', '/complaints', t1, { ...good, category: 'Nope' })).status, 400);
  check('5 missing title', (await call('POST', '/complaints', t1, { ...good, title: '' })).status, 400);
  check('6 student1 sees only own (1)', (await call('GET', '/complaints', t1)).data.complaints.length, 1);
  check('7 student2 sees none (0)', (await call('GET', '/complaints', t2)).data.complaints.length, 0);
  const id = created.data.complaint._id;
  check('8 student cannot change status', (await call('PATCH', `/complaints/${id}/status`, t1, { status: 'Resolved' })).status, 403);
  check('9 admin sees complaint', (await call('GET', '/complaints', ta)).data.complaints.some(c => c._id === id), true);
  const upd = await call('PATCH', `/complaints/${id}/status`, ta, { status: 'In Progress' });
  check('10 admin updates status', upd.status, 200);
  check('11 status saved', upd.data.complaint && upd.data.complaint.status, 'In Progress');
  check('12 invalid status', (await call('PATCH', `/complaints/${id}/status`, ta, { status: 'Done' })).status, 400);
  check('13 bad id format', (await call('PATCH', '/complaints/abc/status', ta, { status: 'Open' })).status, 400);
  check('14 unknown id', (await call('PATCH', '/complaints/000000000000000000000000/status', ta, { status: 'Open' })).status, 404);
  check('15 bad status filter', (await call('GET', '/complaints?status=Bogus', ta)).status, 400);
  console.log(`\nResult: ${pass} passed, ${fail} failed`);
})();

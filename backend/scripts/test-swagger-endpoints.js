/**
 * Smoke-test documented API paths (run with backend on PORT, default 3001).
 * Usage: node scripts/test-swagger-endpoints.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const BASE = process.env.API_BASE || `http://localhost:${process.env.PORT || 3001}`;

async function request(method, path, { token, body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text.slice(0, 80);
  }
  return { status: res.status, data };
}

async function main() {
  const failures = [];
  const ok = (name, status, expected) => {
    const pass = Array.isArray(expected) ? expected.includes(status) : status === expected;
    if (!pass) failures.push({ name, status, expected });
    else console.log(`  OK ${name} → ${status}`);
  };

  console.log(`Testing ${BASE}...\n`);

  const health = await request("GET", "/health");
  ok("GET /health", health.status, 200);

  const login = await request("POST", "/api/auth/login", {
    body: { email: "admin@tzw.ltd", password: "Admin@123" },
  });
  ok("POST /api/auth/login", login.status, 200);
  const token = login.data?.token;
  if (!token) {
    console.error("Cannot continue without admin token.");
    process.exit(1);
  }

  const listExt = await request("GET", "/api/extinguishers", { token });
  ok("GET /api/extinguishers", listExt.status, 200);
  const extId = listExt.data?.[0]?.id;
  if (!extId) {
    failures.push({ name: "extinguisher seed", status: 0, expected: "at least one row" });
  } else {
    const byId = await request("GET", `/api/extinguishers/${extId}`, { token });
    ok("GET /api/extinguishers/:id", byId.status, 200);
    const badId = await request("GET", "/api/extinguishers/not-a-uuid", { token });
    ok("GET /api/extinguishers/:id invalid", badId.status, 400);
    const missing = await request("GET", `/api/extinguishers/00000000-0000-4000-8000-000000000099`, {
      token,
    });
    ok("GET /api/extinguishers/:id missing", missing.status, 404);
  }

  const noAuth = await request("GET", "/api/extinguishers");
  ok("GET /api/extinguishers no auth", noAuth.status, 401);

  const profile = await request("GET", "/api/users/profile", { token });
  ok("GET /api/users/profile", profile.status, 200);

  const dash = await request("GET", "/api/reports/dashboard", { token });
  ok("GET /api/reports/dashboard", dash.status, 200);

  const compliance = await request("GET", "/api/reports/compliance", { token });
  ok("GET /api/reports/compliance", compliance.status, 200);

  const notifs = await request("GET", "/api/notifications", { token });
  ok("GET /api/notifications", notifs.status, 200);

  const activity = await request("GET", "/api/activity?limit=5", { token });
  ok("GET /api/activity", activity.status, 200);

  const inspections = await request("GET", "/api/inspections", { token });
  ok("GET /api/inspections", inspections.status, 200);

  const maintenance = await request("GET", "/api/maintenance", { token });
  ok("GET /api/maintenance", maintenance.status, 200);

  const badLogin = await request("POST", "/api/auth/login", {
    body: { email: "admin@tzw.ltd", password: "wrong" },
  });
  ok("POST /api/auth/login bad password", badLogin.status, 401);

  console.log("");
  if (failures.length) {
    console.error("Failures:", failures);
    process.exit(1);
  }
  console.log("All smoke tests passed.");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

// NFR-11 load test (5.4, 5.12): 95% of API responses shall take less than
// 500 ms under 50 concurrent users. Tool: k6 (https://grafana.com/docs/k6/).
//
// What one virtual user does, in a loop, like a student looking for a room:
//   1. GET /resources?type=ROOM        (E04, search)
//   2. GET /resources/{id}/availability (E06, calendar of one room for today)
//   3. GET /reservations/me             (E08, own reservations)
//   4. GET /notifications               (E12)
//   then waits 1-3 s ("think time") before the next round.
// Only GET requests: the test changes no data, so it can run on the demo.
// Log in happens once per seed user in setup(), not per request, as a real
// user stays logged in (token lifetime 1 hour, NFR-02).
//
// Run (PowerShell), from backend/:
//   $env:BASE_URL = "http://localhost:3000/api/v1"   # or the Render URL + /api/v1
//   $env:PASSWORD = "<seed password>"
//   k6 run load-test/nfr-11.k6.js
//   k6 run --summary-export load-test/result.json load-test/nfr-11.k6.js   # keep the numbers for 5.12
//
// Pass: the "http_req_duration p(95)<500" threshold is green and no check fails.
import http from "k6/http";
import { check, fail, sleep } from "k6";

const BASE_URL = (__ENV.BASE_URL || "http://localhost:3000/api/v1").replace(/\/$/, "");
const PASSWORD = __ENV.PASSWORD;

// Seed users that can use the campus-user endpoints (backend/prisma/seed.ts).
const USERS = [
  "student1@campusslot.test",
  "student2@campusslot.test",
  "student3@campusslot.test",
  "student4@campusslot.test",
  "staff1@campusslot.test",
  "staff2@campusslot.test",
];

export const options = {
  scenarios: {
    nfr11: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "30s", target: 50 }, // ramp up
        { duration: "2m", target: 50 }, //  50 concurrent users (NFR-11)
        { duration: "10s", target: 0 }, //  ramp down
      ],
    },
  },
  thresholds: {
    // NFR-11 itself; setup() (login) is not counted.
    "http_req_duration{scenario:nfr11}": ["p(95)<500"],
    "http_req_failed{scenario:nfr11}": ["rate<0.01"],
    checks: ["rate>0.99"],
  },
  summaryTrendStats: ["avg", "min", "med", "p(90)", "p(95)", "p(99)", "max"],
};

export function setup() {
  if (!PASSWORD) fail("Set PASSWORD to the seed password (see the run instructions at the top).");
  const tokens = USERS.map((email) => {
    const res = http.post(`${BASE_URL}/auth/login`, JSON.stringify({ email, password: PASSWORD }), {
      headers: { "Content-Type": "application/json" },
      timeout: "90s", // the first request may wake a sleeping Render / Neon instance
    });
    if (res.status !== 200) fail(`Login failed for ${email}: ${res.status} ${res.body}`);
    return res.json("token");
  });

  const auth = { headers: { Authorization: `Bearer ${tokens[0]}` } };
  const rooms = http.get(`${BASE_URL}/resources?type=ROOM&pageSize=50`, auth).json("data");
  if (!rooms || rooms.length === 0) fail("No rooms found: is the database seeded?");
  return { tokens, roomIds: rooms.map((r) => r.id) };
}

export default function (data) {
  const token = data.tokens[__VU % data.tokens.length];
  const params = (name) => ({ headers: { Authorization: `Bearer ${token}` }, tags: { name } });
  const today = new Date().toISOString().slice(0, 10);
  const roomId = data.roomIds[Math.floor(Math.random() * data.roomIds.length)];

  const search = http.get(`${BASE_URL}/resources?type=ROOM`, params("E04 search"));
  check(search, { "E04 search 200": (r) => r.status === 200 });

  const cal = http.get(`${BASE_URL}/resources/${roomId}/availability?date=${today}`, params("E06 availability"));
  check(cal, { "E06 availability 200": (r) => r.status === 200 });

  const mine = http.get(`${BASE_URL}/reservations/me`, params("E08 my reservations"));
  check(mine, { "E08 my reservations 200": (r) => r.status === 200 });

  const notes = http.get(`${BASE_URL}/notifications`, params("E12 notifications"));
  check(notes, { "E12 notifications 200": (r) => r.status === 200 });

  sleep(1 + Math.random() * 2);
}

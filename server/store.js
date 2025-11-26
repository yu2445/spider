const { randomUUID } = require("crypto");

const store = {
  users: [
    {
      id: "user_demo",
      name: "Spider Admin",
      email: "admin@spiderlab.audio",
      role: "admin",
      password: "admin123"
    }
  ],
  orders: [],
  downloads: [],
  otpCache: new Map(),
  analytics: {
    pageViews24h: 2380,
    uniqueVisitors24h: 870,
    avgSessionMinutes: 6.4,
    conversionRate: 3.2
  }
};

function createUser({ name, email, password, role = "member" }) {
  const exists = store.users.find((u) => u.email === email);
  if (exists) {
    return null;
  }
  const user = {
    id: randomUUID(),
    name,
    email,
    password,
    role
  };
  store.users.push(user);
  return user;
}

function saveOtp(identifier, code) {
  store.otpCache.set(identifier, { code, expiresAt: Date.now() + 5 * 60 * 1000 });
}

function verifyOtp(identifier, code) {
  const entry = store.otpCache.get(identifier);
  if (!entry) return false;
  const valid = entry.code === code && entry.expiresAt > Date.now();
  if (valid) {
    store.otpCache.delete(identifier);
  }
  return valid;
}

module.exports = {
  store,
  createUser,
  saveOtp,
  verifyOtp
};


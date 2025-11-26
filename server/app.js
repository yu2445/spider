const express = require("express");
const cors = require("cors");
const { randomUUID } = require("crypto");
const { projects } = require("./data/projects");
const { featuredContent, updateFeaturedContent } = require("./data/content");
const { store, createUser, saveOtp, verifyOtp } = require("./store");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

const bpmRange = (value) => {
  if (!value) return null;
  const parts = String(value).split("-");
  if (parts.length === 2) {
    return { min: Number(parts[0]), max: Number(parts[1]) };
  }
  return { min: Number(value), max: Number(value) };
};

const applyFilters = (list, query) => {
  const { daw, genre, difficulty, search, bpm, sort } = query;
  const bpmFilter = bpmRange(bpm);

  let result = list.filter((item) => item.status === "published");

  if (daw) {
    result = result.filter((item) => item.daw.toLowerCase() === daw.toLowerCase());
  }
  if (genre) {
    result = result.filter(
      (item) => item.genre.toLowerCase() === genre.toLowerCase()
    );
  }
  if (difficulty) {
    result = result.filter(
      (item) => item.difficulty.toLowerCase() === difficulty.toLowerCase()
    );
  }
  if (bpmFilter) {
    result = result.filter(
      (item) => item.bpm >= bpmFilter.min && item.bpm <= bpmFilter.max
    );
  }
  if (search) {
    const keyword = search.toLowerCase();
    result = result.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.tags.some((tag) => tag.toLowerCase().includes(keyword))
    );
  }
  if (sort === "price-asc") {
    result = result.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    result = result.sort((a, b) => b.price - a.price);
  } else if (sort === "bpm") {
    result = result.sort((a, b) => a.bpm - b.bpm);
  }
  return result;
};

const paginate = (list, page = 1, pageSize = 9) => {
  const start = (page - 1) * pageSize;
  return {
    data: list.slice(start, start + pageSize),
    meta: {
      page,
      pageSize,
      total: list.length,
      totalPages: Math.ceil(list.length / pageSize) || 1
    }
  };
};

const requireUser = (req, res, next) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(401).json({ message: "缺少用户凭证 x-user-id" });
  }
  const user = store.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(401).json({ message: "用户不存在或已失效" });
  }
  req.user = user;
  next();
};

const requireAdmin = (req, res, next) => {
  requireUser(req, res, () => {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "需要管理员权限" });
    }
    next();
  });
};

app.get("/healthz", (_, res) => {
  res.json({ status: "ok", timestamp: Date.now() });
});

app.get("/api/projects", (req, res) => {
  const page = Number(req.query.page || 1);
  const pageSize = Number(req.query.pageSize || 9);
  const filtered = applyFilters(projects, req.query);
  const payload = paginate(filtered, page, pageSize);
  res.json(payload);
});

app.get("/api/projects/:slug", (req, res) => {
  const project = projects.find((item) => item.slug === req.params.slug);
  if (!project) {
    return res.status(404).json({ message: "工程不存在" });
  }
  res.json(project);
});

app.get("/api/content/featured", (_, res) => {
  res.json(featuredContent);
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "缺少必要参数" });
  }
  const user = createUser({ name, email, password });
  if (!user) {
    return res.status(409).json({ message: "邮箱已被注册" });
  }
  res.status(201).json({
    userId: user.id,
    token: `mock-token-${user.id}`,
    profile: { id: user.id, name: user.name, role: user.role }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = store.users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ message: "账号或密码错误" });
  }
  res.json({
    userId: user.id,
    token: `mock-token-${user.id}`,
    profile: { id: user.id, name: user.name, role: user.role }
  });
});

app.post("/api/auth/otp", (req, res) => {
  const { identifier } = req.body;
  if (!identifier) {
    return res.status(400).json({ message: "缺少 identifier" });
  }
  const code = (Math.floor(Math.random() * 900000) + 100000).toString();
  saveOtp(identifier, code);
  res.json({ identifier, code, expiresIn: 300 });
});

app.post("/api/orders", requireUser, (req, res) => {
  const { items, paymentChannel = "wechat" } = req.body;
  if (!Array.isArray(items) || !items.length) {
    return res.status(400).json({ message: "购物车不能为空" });
  }
  const orderItems = [];
  for (const item of items) {
    const project = projects.find((p) => p.id === item.projectId);
    if (!project) {
      return res.status(400).json({ message: `工程 ${item.projectId} 不存在` });
    }
    orderItems.push({
      id: randomUUID(),
      projectId: project.id,
      slug: project.slug,
      title: project.title,
      unitPrice: project.price,
      quantity: item.quantity || 1,
      downloadQuota: item.downloadQuota || 3,
      remainingDownloads: item.downloadQuota || 3
    });
  }
  const totalPrice = orderItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const order = {
    id: randomUUID(),
    userId: req.user.id,
    status: "pending",
    paymentChannel,
    totalPrice,
    orderItems,
    paymentRef: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  store.orders.push(order);
  res.status(201).json(order);
});

app.post("/api/orders/:id/pay", requireUser, (req, res) => {
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ message: "订单不存在" });
  }
  if (order.userId !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ message: "无权操作该订单" });
  }
  order.status = "paid";
  order.paymentRef = `PAY-${Date.now()}`;
  order.updatedAt = new Date().toISOString();
  res.json({
    message: "支付成功",
    paymentRef: order.paymentRef,
    order
  });
});

app.get("/api/orders/:id", requireUser, (req, res) => {
  const order = store.orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ message: "订单不存在" });
  }
  if (order.userId !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ message: "无权查看该订单" });
  }
  res.json(order);
});

app.get("/api/downloads/:orderItemId", requireUser, (req, res) => {
  const order = store.orders.find((o) =>
    o.orderItems.some((item) => item.id === req.params.orderItemId)
  );
  if (!order) {
    return res.status(404).json({ message: "下载条目不存在" });
  }
  if (order.userId !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ message: "无权下载该资源" });
  }
  if (order.status !== "paid") {
    return res.status(400).json({ message: "订单尚未支付" });
  }
  const orderItem = order.orderItems.find((item) => item.id === req.params.orderItemId);
  if (orderItem.remainingDownloads <= 0) {
    return res.status(429).json({ message: "下载次数已用尽" });
  }
  orderItem.remainingDownloads -= 1;
  const signedUrl = `https://cdn.spiderlab.audio/download/${orderItem.projectId}?token=${randomUUID()}`;
  store.downloads.push({
    id: randomUUID(),
    userId: req.user.id,
    orderItemId: orderItem.id,
    url: signedUrl,
    generatedAt: new Date().toISOString()
  });
  res.json({ url: signedUrl, expiresIn: 3600 });
});

app.get("/api/me/downloads", requireUser, (req, res) => {
  const downloads = store.orders
    .filter((order) => order.userId === req.user.id && order.status === "paid")
    .flatMap((order) =>
      order.orderItems.map((item) => ({
        orderId: order.id,
        orderItemId: item.id,
        projectId: item.projectId,
        title: item.title,
        remainingDownloads: item.remainingDownloads
      }))
    );
  res.json(downloads);
});

app.get("/api/admin/projects", requireAdmin, (_, res) => {
  res.json(projects);
});

app.get("/api/admin/orders", requireAdmin, (_, res) => {
  res.json(store.orders);
});

app.get("/api/admin/content/featured", requireAdmin, (_, res) => {
  res.json(featuredContent);
});

app.put("/api/admin/content/featured", requireAdmin, (req, res) => {
  const updated = updateFeaturedContent(req.body || {});
  res.json(updated);
});

app.get("/api/admin/metrics", requireAdmin, (_, res) => {
  const totalDownloads = store.orders
    .flatMap((order) => order.orderItems || [])
    .reduce((sum, item) => sum + (item.remainingDownloads || 0), 0);
  res.json({
    totals: {
      users: store.users.length,
      projects: projects.length,
      orders: store.orders.length,
      downloadsRemaining: totalDownloads
    },
    analytics: store.analytics
  });
});

app.use((req, res) => {
  res.status(404).json({ message: "接口不存在" });
});

app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({ message: "服务器错误", detail: err.message });
});

app.listen(PORT, () => {
  console.log(`spider API server listening on http://localhost:${PORT}`);
});


const featuredContent = {
  hero: {
    title: "拆解电子音乐的最快路径",
    subtitle: "来自顶级制作人的可编辑工程，附带信号链解析与学习路径。",
    ctas: [
      { label: "浏览工程", action: "explore" },
      { label: "试听精选", action: "listen" }
    ]
  },
  highlights: [
    "17 套精品模板 · 每月持续更新",
    "可视化信号链 + MIDI 拆解",
    "购买即得售后解析与学习指引"
  ],
  faq: [
    {
      question: "文件包含哪些格式？",
      answer: "提供 DAW 源文件、分轨 WAV、MIDI、宏控制截图及注释 PDF。"
    },
    {
      question: "购买后如何下载？",
      answer:
        "支付完成即生成下载凭证，支持 3 次有效下载，超额可联系人工补发。"
    },
    {
      question: "是否提供售后解析？",
      answer: "订单 30 天内可预约一次在线讲解，亦可加入 Discord 讨论组。"
    }
  ],
  learningPath: [
    { step: "解锁工程", detail: "下载工程、分轨与注释资料。" },
    { step: "拆解 & 复刻", detail: "参考学习指引逐段复刻关键手法。" },
    { step: "变体创作", detail: "利用 Macro Template 延展你的原创作品。" }
  ]
};

const updateFeaturedContent = (payload = {}) => {
  if (payload.hero) {
    featuredContent.hero = {
      ...featuredContent.hero,
      ...payload.hero
    };
  }
  if (Array.isArray(payload.highlights)) {
    featuredContent.highlights = payload.highlights;
  }
  if (Array.isArray(payload.faq)) {
    featuredContent.faq = payload.faq;
  }
  if (Array.isArray(payload.learningPath)) {
    featuredContent.learningPath = payload.learningPath;
  }
  return featuredContent;
};

module.exports = { featuredContent, updateFeaturedContent };


const projects = [
  {
    id: "proj_cyber_bloom",
    slug: "cyber-bloom",
    title: "Cyber Bloom",
    daw: "Ableton",
    genre: "Future Bass",
    bpm: 150,
    difficulty: "intermediate",
    price: 168,
    coverUrl: "https://cdn.spiderlab.audio/covers/cyber-bloom.jpg",
    heroMedia: "https://cdn.spiderlab.audio/media/cyber-bloom-hero.mp4",
    description:
      "包含多段宏控制与自定义 M4L 波形器，低频重新分层教学，适合拆解前沿 Future Bass 音色。",
    learningNotes: [
      "宏控制与调制矩阵解构",
      "低频多段压缩链分析",
      "MIDI Groove 与人性化偏移"
    ],
    tags: ["Ableton", "Future Bass", "BPM150"],
    status: "published",
    assets: [
      {
        id: "asset_cb_demo",
        type: "audio-demo",
        label: "Demo",
        url: "https://cdn.spiderlab.audio/demos/cyber-bloom.mp3",
        bpm: 150,
        key: "F#"
      },
      {
        id: "asset_cb_zip",
        type: "project-zip",
        label: "工程文件",
        url: "oss://spiderlab/projects/cyber-bloom.zip",
        size: "1.2GB"
      }
    ]
  },
  {
    id: "proj_neon_steps",
    slug: "neon-steps",
    title: "Neon Steps",
    daw: "FL Studio",
    genre: "Tech House",
    bpm: 126,
    difficulty: "beginner",
    price: 142,
    coverUrl: "https://cdn.spiderlab.audio/covers/neon-steps.jpg",
    heroMedia: "https://cdn.spiderlab.audio/media/neon-steps-hero.mp4",
    description:
      "提供调制路由图层与自动化示例，帮助快速理解 Tech House 编排逻辑。",
    learningNotes: [
      "Automation 结构拆解",
      "Sub Bass 重新分层",
      "Break/Drop 过门技巧"
    ],
    tags: ["FL Studio", "Tech House", "BPM126"],
    status: "published",
    assets: [
      {
        id: "asset_ns_demo",
        type: "audio-demo",
        label: "Demo",
        url: "https://cdn.spiderlab.audio/demos/neon-steps.mp3",
        bpm: 126,
        key: "D"
      },
      {
        id: "asset_ns_zip",
        type: "project-zip",
        label: "工程文件",
        url: "oss://spiderlab/projects/neon-steps.zip",
        size: "980MB"
      }
    ]
  },
  {
    id: "proj_chrome_bloom",
    slug: "chrome-bloom",
    title: "Chrome Bloom",
    daw: "Logic Pro",
    genre: "Ambient",
    bpm: 90,
    difficulty: "advanced",
    price: 198,
    coverUrl: "https://cdn.spiderlab.audio/covers/chrome-bloom.jpg",
    heroMedia: "https://cdn.spiderlab.audio/media/chrome-bloom-hero.mp4",
    description:
      "附带空间化工具链与无缝 Loop 过渡技巧注释，适合进阶学习者。",
    learningNotes: [
      "空间化 FX 链路",
      "无缝 Loop 构建",
      "稀疏节奏的层次控制"
    ],
    tags: ["Logic Pro", "Ambient", "BPM90"],
    status: "published",
    assets: [
      {
        id: "asset_chb_demo",
        type: "audio-demo",
        label: "Demo",
        url: "https://cdn.spiderlab.audio/demos/chrome-bloom.mp3",
        bpm: 90,
        key: "C"
      },
      {
        id: "asset_chb_zip",
        type: "project-zip",
        label: "工程文件",
        url: "oss://spiderlab/projects/chrome-bloom.zip",
        size: "1.6GB"
      }
    ]
  }
];

module.exports = { projects };


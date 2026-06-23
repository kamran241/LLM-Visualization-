<div align="center">

# 🧠 LLM Visualizer

### An interactive 3D visualization of a GPT-style Large Language Model running live inference in your browser

[![Next.js](https://img.shields.io/badge/Next.js-13-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![WebGL2](https://img.shields.io/badge/WebGL2-GPU%20Inference-red?style=flat-square&logo=webgl)](https://www.khronos.org/webgl/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.3-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

<br/>

![LLM Visualizer Screenshot](public/images/llm-viz-screenshot2.png)

<br/>

[**Live Demo**](https://bbycroft.net/llm) · [**Report Bug**](../../issues) · [**Request Feature**](../../issues)

</div>

---

## 📖 What Is This?

**LLM Visualizer** is a real-time, interactive 3D visualization of how a GPT-style transformer neural network processes text — the same architecture powering GPT-2, GPT-3, and ChatGPT.

Every matrix multiplication, attention head, layer normalization, and softmax is rendered as a living 3D block. You can watch data flow through the network, step through each operation with guided commentary, and even change the input tokens yourself to see how the model responds.

The demo runs a **nano-GPT model** (48 dimensions, 3 layers, 3 attention heads) trained to sort the letters A, B, and C — small enough to visualize every single number, yet architecturally identical to models billions of times larger.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎮 **Interactive 3D View** | Rotate, zoom, and pan through the full transformer network |
| 📖 **Step-by-step Walkthrough** | 10 guided chapters explaining every operation in plain English |
| ⚡ **GPU Inference** | The entire forward pass runs on WebGL2 fragment shaders — no Python, no server |
| ✏️ **Custom Token Input** | Change the input letters (A/B/C) and watch the model re-run instantly |
| 🔮 **Live Predictions** | See the model's next-token probabilities update in real time |
| ▶️ **Token Generation** | Step the model forward one token at a time — watch it autocomplete |
| 🌙 **Dark / Light Mode** | Full theme toggle with smooth CSS variable transitions |
| 📐 **Collapsible Panels** | Minimize any sidebar panel to maximize your canvas space |
| 📱 **Responsive Layout** | Works on desktop and mobile with resizable split panes |

---

## 🖼️ Screenshots

<div align="center">

### Light Mode — Full Model View
![Light Mode](public/images/llm-viz-screenshot.jpg)

### Dark Mode — Attention Layer Detail
![Dark Mode](public/images/llm-viz-screenshot2.jpg)

</div>

---

## 🏗️ Architecture

The project is a **Next.js 13 app** with two major sub-projects:

```
src/
├── llm/                  ← LLM Visualization (main project)
│   ├── GptModel.ts       ← WebGL2 GPU inference pipeline
│   ├── GptModelWasm.ts   ← WebAssembly CPU-side model
│   ├── GptModelLayout.ts ← 3D block layout for every tensor
│   ├── Program.ts        ← Main render loop & state
│   ├── walkthrough/      ← 10 guided chapters (Walkthrough00–09)
│   ├── render/           ← WebGL2 renderers (blocks, fonts, lines, blur)
│   └── components/       ← React UI panels
│
├── cpu/                  ← RISC-V CPU Simulation [WIP]
│   ├── CpuMain.tsx       ← Schematic editor & execution engine
│   └── comps/            ← ALU, registers, memory, mux, gates…
│
└── homepage/             ← Landing page
```

### How the GPU Inference Works

The entire GPT forward pass is implemented as **WebGL2 fragment shaders**:

```
Token Embeddings  →  Positional Embeddings  →  Add
    ↓
┌─────────────────────────────────────┐
│  Transformer Block × N              │
│  LayerNorm → Self-Attention → Add   │
│  LayerNorm → MLP (GELU) → Add      │
└─────────────────────────────────────┘
    ↓
Final LayerNorm  →  LM Head  →  Softmax  →  Probabilities
```

Each step is a GPU render phase writing into texture buffers, zero JavaScript math.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+
- **Yarn** 1.22+
- A browser with **WebGL2** support (Chrome 56+, Firefox 51+, Edge 79+)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/llm-viz.git
cd llm-viz

# 2. Install dependencies
yarn

# 3. Start the development server
yarn dev
```

The app will be available at **http://localhost:3002**

### Build for Production

```bash
yarn build
yarn start
```

---

## 🎓 Walkthrough Chapters

The guided tour covers every part of the transformer in plain English:

| # | Chapter | What you'll learn |
|---|---|---|
| 0 | **Overview** | The big picture — what a transformer is and does |
| 1 | **Preliminary** | Tokens, vocabulary, and the sorting task |
| 2 | **Embedding** | How tokens become high-dimensional vectors |
| 3 | **Layer Norm** | Why and how activations are normalized |
| 4 | **Self-Attention** | Q, K, V matrices and the attention matrix |
| 5 | **Softmax** | Turning raw scores into probabilities |
| 6 | **Projection** | Combining attention heads back together |
| 7 | **MLP** | The feed-forward network and GELU activation |
| 8 | **Transformer** | How blocks stack and residual streams flow |
| 9 | **Output** | LM head, final softmax, and next-token prediction |

---

## 🕹️ Controls

### Mouse / Touch
| Action | Result |
|---|---|
| Left drag | Rotate camera |
| Right drag / two-finger drag | Pan camera |
| Scroll / pinch | Zoom |
| Click a block | Inspect tensor values |

### Keyboard
| Key | Action |
|---|---|
| `Space` | Play / Pause walkthrough |
| `Backspace` | Reset current chapter to start |
| `←` `→` `↑` `↓` | Move camera |
| `Q` / `E` | Zoom in / out |

### UI Panels
- **Model Input Tokens** — click any letter chip to cycle A → B → C, then hit **Run Model**
- **▶ Generate next token** — let the model autocomplete one step at a time
- **🌙 / ☀️** button (top-right of canvas) — toggle dark / light mode
- **◂** button — collapse the left sidebar to maximize canvas space

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 13](https://nextjs.org/) (App Router) |
| Language | [TypeScript 5.2](https://www.typescriptlang.org/) |
| GPU Compute | [WebGL2](https://www.khronos.org/webgl/) + custom GLSL shaders |
| CPU Model | WebAssembly (`.wasm`) via native bindings |
| Styling | [Tailwind CSS 3](https://tailwindcss.com/) + SCSS Modules |
| Icons | [Font Awesome 6](https://fontawesome.com/) |
| Analytics | [Vercel Analytics](https://vercel.com/analytics) |

---

## 🗺️ Roadmap

- [x] 3D transformer visualization with WebGL2 GPU inference
- [x] 10-chapter interactive walkthrough
- [x] Custom token input & live prediction panel
- [x] Dark / light theme toggle
- [x] Collapsible sidebar panels
- [x] RISC-V CPU schematic simulator (WIP)
- [ ] WebGPU backend (stub exists at `src/llm/gpu/WebGpuMain.ts`)
- [ ] Real GPT-2 weight loading (architecture supported, weights not bundled)
- [ ] Attention head per-head visualization overlay
- [ ] Mobile touch gesture improvements

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

```bash
# Fork the repo, then:
git checkout -b feature/your-feature-name
# Make your changes
yarn typecheck   # ensure no TypeScript errors
yarn build       # ensure production build passes
git commit -m "feat: describe your change"
git push origin feature/your-feature-name
# Open a Pull Request
```

Please keep PRs focused — one feature or fix per PR.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- **[Andrej Karpathy](https://github.com/karpathy)** — the nano-GPT sorting model is based on his [minGPT](https://github.com/karpathy/minGPT) implementation
- **[Brendan Bycroft](https://bbycroft.net)** — original author of the LLM visualization concept
- The **WebGL2** and **WebAssembly** communities for making GPU compute accessible in the browser

---

<div align="center">

Made with ❤️ and a lot of matrix multiplications

⭐ **Star this repo** if you found it useful!

</div>

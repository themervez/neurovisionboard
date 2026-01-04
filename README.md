# 🧠 NeuroVisionBoard

**NeuroVisionBoard** is an AI-powered vision board & goal visualization platform designed to help users **clarify long-term goals, visualize their future, and transform intentions into actionable insight**.

This project combines **modern UI/UX**, **AI-generated visual metaphors**, and **structured planning** into a single, cohesive experience.

---

## ✨ What NeuroVisionBoard Promises

* 🎯 Transform abstract goals into **visual, structured vision boards**
* 🧩 Build your future like a **puzzle**, piece by piece
* 🤖 Use AI to generate **meaningful, symbolic imagery** for goals
* 📊 Track completion and progress in real time
* 🛡️ Protect UI & memory with smart request locking (no overloads)

This is not a static mood board — it is a **thinking and planning system**.

---

## 🖼️ Product Screenshots

### Builder – Goal Creation & Planning Duration

![Builder – Goal Creation & Planning Duration](./screenshots/builder.png)

Users can:

* Select predefined plan durations (3M / 6M / 12M / 24M)
* Enter **custom month values manually** (up to 24 months)
* Add goals dynamically and generate visuals

---

### Vision Board – Puzzle-Based Visualization

![Vision Board – Puzzle-Based Visualization](./screenshots/vision-board-main.png)



![Vision Board Screen](./screenshots/vision-board-puzzle.png)

Features:

* Vision board composed of **puzzle-style visual blocks**
* Maximum **10 vision pieces** enforced
* Live **completion progress bar**
* Export-ready layout

---

## 🔐 UI & Memory Protection (Critical Feature)

To prevent browser memory overload and API abuse:

* All critical actions are protected by a global `isProcessing` state
* While an image or analysis is running:

  * 🚫 Add to Vision is disabled
  * 🚫 Start Analysis is disabled
  * 🚫 Update actions are locked

✅ This prevents:

* Multiple parallel API calls
* Excessive memory usage
* Rate limit violations

---

## 🧠 Core Features

* 🗂️ Vision Board Builder
* 🧩 Puzzle-based visual layout
* ⏱️ Plan duration control (preset + custom input)
* 📈 Completion & progress tracking
* 🧠 AI-powered image generation
* 🛡️ UI locking & request safety
* 📤 Vision export ready

---

## 🛠️ Tech Stack

* **Frontend:** Next.js (React + TypeScript)
* **Styling:** Tailwind CSS
* **State Management:** React Hooks
* **AI Integration:** Google Gemini API
* **Containerization:** Docker

---
## 🔐 Environment Setup

This project uses **Google Gemini API** for AI-powered vision generation. 

### 1️⃣ Create a `.env` file

Create a `.env` (or `.env.local`) file in the project root:

### 2️⃣ Add your API key:

GEMINI_API_KEY=your_api_key_here


## 🐳 Docker Setup

The project is containerized and tested with the following commands:

### 1️⃣ Build the Docker Image

```bash
docker build -t neurovisionboard-docker .
```

### 2️⃣ Run the Container

```bash
docker run -p 3000:80 neurovisionboard-docker
```

### 3️⃣ Open in Browser

```text
http://localhost:3000
```

✅ This setup runs the **production build** inside Docker.

---

## ⚠️ Development vs Production Note

Current state:

* Docker setup runs **production build**
* Development uses local `npm run dev`

---

* [ ] Multi-stage production Docker build
* [ ] User accounts & saved boards
* [ ] Board sharing
* [ ] Analytics & insights layer
* [ ] Mobile optimizations


⭐ If you find this project interesting, feel free to star the repository and follow its progress

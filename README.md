# AI Study Assistant

An AI-powered study platform built for college students using React, TypeScript, Tailwind CSS, Express, and the Google Gemini API (`@google/genai`).

## Features

1. **Modern Responsive Home Page**: Clean white and light-blue educational design with a quick-start topic input.
2. **Student Dashboard**: Quick topic launcher, study session overview, tool shortcuts, and local history saved in your browser.
3. **AI Chat Assistant**: Real-time streaming Gemini tutor with optional course focus and copyable answers.
4. **Simple-Language Topic Explainer**: Plain-English breakdowns with real-world analogies, key takeaways, and common exam mistakes.
5. **Short & Detailed Notes Generator**: Structured revision notes or thorough exam guides with one-click Copy and Markdown (`.md`) download.
6. **Study Material Summarizer**: Paste lecture notes or textbook excerpts to condense them into key takeaways and definitions.
7. **Multiple-Choice Practice Quiz**: Generate 3 to 10 custom MCQs, take the quiz interactively, view your score breakdown, and copy the quiz & answers.

---

## Project File Map (Where Every File Goes)

```text
ai-study-assistant/
├── .env.example                 # Template showing required environment variables
├── index.html                   # Main HTML page & font imports
├── metadata.json                # App metadata for AI Studio
├── package.json                 # Dependencies and npm scripts
├── server.ts                    # Express backend + secure Gemini API routes
├── tsconfig.json                # TypeScript settings
├── vite.config.ts               # Vite bundler configuration
└── src/
    ├── App.tsx                  # Main app shell & view switching
    ├── index.css                # Tailwind CSS v4 styles & typography
    ├── main.tsx                 # React entry point
    ├── types.ts                 # Shared TypeScript interfaces
    ├── assets/images/           # Generated visual assets
    ├── utils/
    │   ├── clipboard.ts         # Copy-to-clipboard & text formatters
    │   └── storage.ts           # Browser localStorage history helpers
    └── components/
        ├── ChatAssistant.tsx    # Streaming AI chat tutor
        ├── CopyButton.tsx       # Reusable Copy button with feedback
        ├── DashboardHome.tsx    # Student dashboard & recent history
        ├── ErrorBanner.tsx      # Clear error display with retry button
        ├── HomePage.tsx         # Responsive landing page
        ├── MarkdownContent.tsx  # Safe Markdown renderer for chat replies
        ├── MaterialSummarizer.tsx # Lecture & textbook summarizer
        ├── NotesGenerator.tsx   # Short & detailed notes generator
        ├── PracticeQuiz.tsx     # MCQ generator, runner & score breakdown
        ├── SetupGuide.tsx       # In-app file map & local setup instructions
        ├── Sidebar.tsx          # Responsive navigation sidebar
        └── TopicExplainer.tsx   # Simple-language concept explainer
```

---

## How to Run Locally (Step-by-Step for Beginners)

1. **Install Node.js**: Download and install Node.js (version 20 or newer) from [https://nodejs.org](https://nodejs.org).
2. **Open the Project Folder**: Open a terminal (Command Prompt, PowerShell, or Mac Terminal) inside the `ai-study-assistant` folder.
3. **Install Dependencies**:
   ```bash
   npm install
   ```
4. **Add Your Gemini API Key**:
   - Copy `.env.example` to a new file named `.env` in the same root folder.
   - Get a Gemini API key from Google AI Studio.
   - Paste it into `.env`:
     ```env
     GEMINI_API_KEY="your_actual_gemini_api_key_here"
     ```
   - Never share `.env` publicly or commit it to GitHub.
5. **Start the App**:
   ```bash
   npm run dev
   ```
6. **Open in Browser**: Visit `http://localhost:3000`.

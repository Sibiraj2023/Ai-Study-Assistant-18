import { FolderCode, Terminal } from 'lucide-react';
import { CopyButton } from './CopyButton';

const PROJECT_FILES = [
  {
    path: 'server.ts',
    role: 'Backend Express server',
    description:
      'Runs on port 3000, protects your GEMINI_API_KEY on the server, and serves /api/chat, /api/explain, /api/notes, /api/summarize, and /api/quiz.',
  },
  {
    path: 'index.html',
    role: 'HTML entry page',
    description: 'Loads Google Fonts and mounts the React application into the #root element.',
  },
  {
    path: 'src/App.tsx',
    role: 'Main app router & shell',
    description: 'Connects the Home page, Student Dashboard, sidebar navigation, and all AI study tools.',
  },
  {
    path: 'src/components/HomePage.tsx',
    role: 'Landing page',
    description: 'Responsive home page with hero quick-start input, study mode cards, and workflow steps.',
  },
  {
    path: 'src/components/Sidebar.tsx',
    role: 'Navigation sidebar',
    description: 'White and light-blue sidebar on desktop and slide-out drawer on mobile devices.',
  },
  {
    path: 'src/components/DashboardHome.tsx',
    role: 'Student dashboard',
    description: 'Quick topic launcher, local session statistics, tool shortcuts, and saved study history.',
  },
  {
    path: 'src/components/ChatAssistant.tsx',
    role: 'AI Chat tutor',
    description: 'Real-time streaming chat powered by Gemini with subject focus and one-click copy.',
  },
  {
    path: 'src/components/TopicExplainer.tsx',
    role: 'Simple topic explainer',
    description: 'Breaks down difficult concepts with analogies, key takeaways, and common mistakes.',
  },
  {
    path: 'src/components/NotesGenerator.tsx',
    role: 'Short & detailed notes',
    description: 'Generates structured revision notes or deep exam guides with Copy and Download .md buttons.',
  },
  {
    path: 'src/components/MaterialSummarizer.tsx',
    role: 'Lecture summarizer',
    description: 'Condenses pasted textbook chapters or articles into bullet takeaways and glossary terms.',
  },
  {
    path: 'src/components/PracticeQuiz.tsx',
    role: 'MCQ quiz engine',
    description: 'Creates 3–10 question multiple-choice quizzes, grades answers, and displays explanations.',
  },
  {
    path: '.env.example',
    role: 'Environment template',
    description: 'Shows the GEMINI_API_KEY variable you copy into your own .env file when running locally.',
  },
];

const LOCAL_COMMANDS = `1. Install Node.js (version 20 or newer) from https://nodejs.org
2. Open your terminal inside the project folder and install packages:
   npm install

3. Create a file named .env in the project root folder and add your key:
   GEMINI_API_KEY="paste_your_google_ai_studio_api_key_here"

4. Start the application locally:
   npm run dev

5. Open your browser and visit:
   http://localhost:3000`;

export function SetupGuide() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 border border-sky-100">
            <Terminal className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Project Structure &amp; Local Run Guide
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              A beginner-friendly guide explaining where every file belongs and how to run AI Study
              Assistant on your own computer.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50/60 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Step-by-Step Instructions to Run Locally
            </h2>
            <CopyButton text={LOCAL_COMMANDS} label="Copy Steps" />
          </div>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-4 font-mono text-xs leading-relaxed text-slate-800">
            {LOCAL_COMMANDS}
          </pre>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            Note: Your Gemini API key is only read by <code className="font-mono">server.ts</code>{' '}
            on the backend and is never sent to the browser. Never commit your{' '}
            <code className="font-mono">.env</code> file to GitHub.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-200 px-6 py-4">
          <FolderCode className="h-4 w-4 text-sky-600" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Where Every File Goes
          </h2>
        </div>

        <div className="divide-y divide-slate-200">
          {PROJECT_FILES.map((file) => (
            <div
              key={file.path}
              className="flex flex-col gap-1.5 px-6 py-4 sm:flex-row sm:items-start sm:gap-6"
            >
              <div className="sm:w-64 shrink-0">
                <code className="font-mono text-xs font-semibold text-sky-800">{file.path}</code>
                <p className="text-xs text-slate-500 mt-0.5">{file.role}</p>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">{file.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

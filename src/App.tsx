import { useCallback, useState } from 'react';
import { Menu } from 'lucide-react';
import type { AppView, StudyHistoryItem } from './types';
import { clearStudyHistory, loadStudyHistory, saveStudyHistoryItem } from './utils/storage';
import { HomePage } from './components/HomePage';
import { Sidebar } from './components/Sidebar';
import { DashboardHome } from './components/DashboardHome';
import { ChatAssistant } from './components/ChatAssistant';
import { TopicExplainer } from './components/TopicExplainer';
import { NotesGenerator } from './components/NotesGenerator';
import { MaterialSummarizer } from './components/MaterialSummarizer';
import { PracticeQuiz } from './components/PracticeQuiz';
import { SetupGuide } from './components/SetupGuide';

const VIEW_LABELS: Record<AppView, string> = {
  home: 'Home',
  dashboard: 'Student Dashboard',
  chat: 'AI Chat Assistant',
  explain: 'Topic Explainer',
  notes: 'Notes Generator',
  summarize: 'Material Summarizer',
  quiz: 'Practice Quiz',
  guide: 'Project & Setup Guide',
};

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [pendingTopic, setPendingTopic] = useState<string>('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [history, setHistory] = useState<StudyHistoryItem[]>(() => loadStudyHistory());

  const handleNavigate = useCallback((targetView: AppView, initialTopic?: string) => {
    if (initialTopic && initialTopic.trim()) {
      setPendingTopic(initialTopic.trim());
    }
    setView(targetView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const consumePendingTopic = useCallback(() => {
    setPendingTopic('');
  }, []);

  const handleSaveHistory = useCallback((item: Omit<StudyHistoryItem, 'id' | 'createdAt'>) => {
    const updated = saveStudyHistoryItem(item);
    setHistory(updated);
  }, []);

  const handleClearHistory = useCallback(() => {
    const cleared = clearStudyHistory();
    setHistory(cleared);
  }, []);

  if (view === 'home') {
    return <HomePage onNavigate={handleNavigate} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        currentView={view}
        onSelectView={(next) => handleNavigate(next)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Workspace Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => handleNavigate('dashboard')}
                className="font-medium text-slate-500 hover:text-sky-700 whitespace-nowrap"
              >
                Workspace
              </button>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="truncate font-display font-semibold text-slate-900">
                {VIEW_LABELS[view]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            Home Page
          </button>
        </header>

        {/* Main Content Area */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {view === 'dashboard' && (
            <DashboardHome
              history={history}
              onClearHistory={handleClearHistory}
              onNavigate={handleNavigate}
            />
          )}
          {view === 'chat' && (
            <ChatAssistant
              initialPrompt={pendingTopic}
              onConsumeInitialPrompt={consumePendingTopic}
            />
          )}
          {view === 'explain' && (
            <TopicExplainer
              initialTopic={pendingTopic}
              onConsumeInitialTopic={consumePendingTopic}
              onSaveHistory={handleSaveHistory}
              onStartQuizForTopic={handleNavigate}
            />
          )}
          {view === 'notes' && (
            <NotesGenerator
              initialTopic={pendingTopic}
              onConsumeInitialTopic={consumePendingTopic}
              onSaveHistory={handleSaveHistory}
            />
          )}
          {view === 'summarize' && <MaterialSummarizer onSaveHistory={handleSaveHistory} />}
          {view === 'quiz' && (
            <PracticeQuiz
              initialTopic={pendingTopic}
              onConsumeInitialTopic={consumePendingTopic}
              onSaveHistory={handleSaveHistory}
            />
          )}
          {view === 'guide' && <SetupGuide />}
        </main>
      </div>
    </div>
  );
}

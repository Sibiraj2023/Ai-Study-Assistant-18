import type { ComponentType } from 'react';
import {
  BookOpen,
  CheckSquare,
  FileText,
  FolderCode,
  Home,
  LayoutDashboard,
  Lightbulb,
  MessageSquare,
  X,
} from 'lucide-react';
import type { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onSelectView: (view: AppView) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: AppView;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'chat', label: 'AI Chat', icon: MessageSquare },
  { id: 'explain', label: 'Topic Explainer', icon: Lightbulb },
  { id: 'notes', label: 'Notes Generator', icon: BookOpen },
  { id: 'summarize', label: 'Summarizer', icon: FileText },
  { id: 'quiz', label: 'Practice Quiz', icon: CheckSquare },
];

export function Sidebar({ currentView, onSelectView, mobileOpen, onCloseMobile }: SidebarProps) {
  const handlePick = (view: AppView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#F8FBFF] border-r border-slate-200 px-4 py-5">
      <div>
        <div className="flex items-center justify-between px-2 pb-5 border-b border-slate-200">
          <button
            type="button"
            onClick={() => handlePick('home')}
            className="font-display text-base font-bold tracking-tight text-slate-900 hover:text-sky-700 transition-colors whitespace-nowrap"
          >
            AI Study Assistant
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-sky-100/60"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="mt-5 space-y-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePick(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sky-600 text-white shadow-2xs'
                    : 'text-slate-700 hover:bg-sky-50 hover:text-sky-800'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-sky-600'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={() => handlePick('guide')}
          aria-current={currentView === 'guide' ? 'page' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
            currentView === 'guide'
              ? 'bg-sky-600 text-white'
              : 'text-slate-700 hover:bg-sky-50 hover:text-sky-800'
          }`}
        >
          <FolderCode
            className={`h-4 w-4 shrink-0 ${currentView === 'guide' ? 'text-white' : 'text-sky-600'}`}
            aria-hidden="true"
          />
          <span className="truncate">Project &amp; Setup Guide</span>
        </button>
        <button
          type="button"
          onClick={() => handlePick('home')}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-sky-50 hover:text-sky-800 transition-colors whitespace-nowrap"
        >
          <Home className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          <span className="truncate">Back to Home</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{navContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw]">{navContent}</div>
        </div>
      )}
    </>
  );
}

export type AppView =
  | 'home'
  | 'dashboard'
  | 'chat'
  | 'explain'
  | 'notes'
  | 'summarize'
  | 'quiz'
  | 'guide';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface TopicExplanation {
  title: string;
  oneSentenceSummary: string;
  simpleExplanation: string;
  realWorldAnalogy: string;
  keyPoints: string[];
  commonMistakes: string[];
  quickRecap: string;
}

export interface StudyNotes {
  title: string;
  mode: 'short' | 'detailed';
  overview: string;
  sections: Array<{
    heading: string;
    points: string[];
  }>;
  keyTerms: Array<{
    term: string;
    definition: string;
  }>;
  memoryTip: string;
}

export interface MaterialSummary {
  title: string;
  format: 'bullets' | 'paragraph' | 'concepts';
  summaryParagraph: string;
  keyTakeaways: string[];
  importantTerms: Array<{
    term: string;
    meaning: string;
  }>;
  originalWordCount: number;
  summaryWordCount: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GeneratedQuiz {
  quizTitle: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: QuizQuestion[];
}

export interface StudyHistoryItem {
  id: string;
  type: 'explain' | 'notes' | 'summarize' | 'quiz';
  title: string;
  subtitle: string;
  createdAt: number;
  scorePercent?: number;
  copyText: string;
}

import type { GeneratedQuiz, MaterialSummary, StudyNotes, TopicExplanation } from '../types';

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to textarea copy method
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function formatExplanationForCopy(data: TopicExplanation): string {
  return [
    `${data.title}`,
    '='.repeat(data.title.length),
    '',
    `Summary: ${data.oneSentenceSummary}`,
    '',
    'Simple Explanation:',
    data.simpleExplanation,
    '',
    'Real-World Analogy:',
    data.realWorldAnalogy,
    '',
    'Key Points:',
    ...data.keyPoints.map((pt) => `- ${pt}`),
    '',
    'Common Mistakes to Avoid:',
    ...data.commonMistakes.map((m) => `- ${m}`),
    '',
    `Quick Recap: ${data.quickRecap}`,
  ].join('\n');
}

export function formatNotesForCopy(data: StudyNotes): string {
  const lines = [
    `${data.title} (${data.mode === 'detailed' ? 'Detailed Notes' : 'Short Notes'})`,
    '='.repeat(data.title.length + 15),
    '',
    data.overview,
    '',
  ];

  for (const sec of data.sections) {
    lines.push(`## ${sec.heading}`);
    for (const pt of sec.points) {
      lines.push(`- ${pt}`);
    }
    lines.push('');
  }

  if (data.keyTerms.length > 0) {
    lines.push('## Key Terms');
    for (const kt of data.keyTerms) {
      lines.push(`- ${kt.term}: ${kt.definition}`);
    }
    lines.push('');
  }

  if (data.memoryTip) {
    lines.push(`Study Tip: ${data.memoryTip}`);
  }

  return lines.join('\n');
}

export function formatSummaryForCopy(data: MaterialSummary): string {
  const lines = [
    data.title,
    '='.repeat(data.title.length),
    '',
    data.summaryParagraph,
    '',
    'Key Takeaways:',
    ...data.keyTakeaways.map((t) => `- ${t}`),
  ];

  if (data.importantTerms.length > 0) {
    lines.push('', 'Important Terms:');
    for (const item of data.importantTerms) {
      lines.push(`- ${item.term}: ${item.meaning}`);
    }
  }

  return lines.join('\n');
}

export function formatQuizForCopy(quiz: GeneratedQuiz, userAnswers?: Record<number, number>): string {
  const letters = ['A', 'B', 'C', 'D'];
  const lines = [
    `${quiz.quizTitle} (${quiz.difficulty.toUpperCase()})`,
    '='.repeat(quiz.quizTitle.length + 10),
    '',
  ];

  quiz.questions.forEach((q, idx) => {
    lines.push(`Q${idx + 1}. ${q.question}`);
    q.options.forEach((opt, optIdx) => {
      const marker = optIdx === q.correctIndex ? ' [Correct Answer]' : '';
      const userMark =
        userAnswers && userAnswers[q.id] === optIdx && optIdx !== q.correctIndex
          ? ' [Your Answer]'
          : '';
      lines.push(`   ${letters[optIdx]}. ${opt}${marker}${userMark}`);
    });
    lines.push(`   Explanation: ${q.explanation}`);
    lines.push('');
  });

  return lines.join('\n');
}

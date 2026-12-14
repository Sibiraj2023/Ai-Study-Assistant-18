import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { Loader2, MessageSquare, RotateCcw, Send } from 'lucide-react';
import type { ChatMessage } from '../types';
import { CopyButton } from './CopyButton';
import { ErrorBanner } from './ErrorBanner';
import { MarkdownContent } from './MarkdownContent';

interface ChatAssistantProps {
  initialPrompt?: string;
  onConsumeInitialPrompt?: () => void;
}

const STARTER_PROMPTS = [
  'Explain supply and demand with a simple campus coffee shop example.',
  'How do I tell the difference between mitosis and meiosis for an exam?',
  'Walk me through how recursion works step by step.',
  'What are the main causes of World War I in plain language?',
];

export function ChatAssistant({ initialPrompt, onConsumeInitialPrompt }: ChatAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [subject, setSubject] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      setInput(initialPrompt);
      onConsumeInitialPrompt?.();
    }
  }, [initialPrompt, onConsumeInitialPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const sendMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || isStreaming) return;

    setError('');
    if (!textToSend) setInput('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };

    const assistantId = `model-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantId,
      role: 'model',
      text: '',
      timestamp: Date.now(),
    };

    const conversation = [...messages, userMsg];
    setMessages([...conversation, placeholderAssistant]);
    setIsStreaming(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject.trim(),
          messages: conversation.map((m) => ({ role: m.role, text: m.text })),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Request failed with status ${response.status}`);
      }

      if (!response.body) {
        throw new Error('Streaming response body was empty.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const line = evt.split('\n').find((l) => l.startsWith('data: '));
          if (!line) continue;
          const payload = JSON.parse(line.slice(6)) as {
            text?: string;
            done?: boolean;
            error?: string;
          };
          if (payload.error) {
            throw new Error(payload.error);
          }
          if (payload.text) {
            accumulated += payload.text;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, text: accumulated } : m))
            );
          }
        }
      }

      if (!accumulated.trim()) {
        throw new Error('The AI tutor returned an empty response. Please try asking again.');
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'AbortError'
          ? 'The AI tutor took too long to respond. Please try sending your question again.'
          : err instanceof Error
            ? err.message
            : 'Unable to reach AI tutor.';
      setError(msg);
      // Remove empty placeholder message on failure
      setMessages((prev) => prev.filter((m) => !(m.id === assistantId && !m.text)));
    } finally {
      clearTimeout(timeoutId);
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  const handleClear = () => {
    if (isStreaming) return;
    setMessages([]);
    setError('');
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[540px] flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-lg font-bold text-slate-900">AI Chat Assistant</h1>
          <p className="text-xs text-slate-600">
            Ask any study question and get clear, step-by-step explanations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="chat-subject-input" className="sr-only">
            Course or subject focus
          </label>
          <input
            id="chat-subject-input"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Course focus (optional, e.g. Biology)"
            className="h-9 w-48 sm:w-56 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
          />
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              disabled={isStreaming}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages Viewport */}
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-5">
        {messages.length === 0 ? (
          <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center text-center py-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 border border-sky-100">
              <MessageSquare className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
              Ask your AI study tutor anything
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-600">
              Start with a question about your homework, an upcoming exam topic, or click one of the
              example prompts below.
            </p>
            <div className="mt-6 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 text-left">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-700 hover:border-sky-300 hover:bg-sky-50/60 hover:text-sky-900 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'user' ? (
                <div className="max-w-2xl rounded-2xl bg-sky-600 px-4 py-3 text-sm leading-relaxed text-white">
                  {msg.text}
                </div>
              ) : (
                <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-slate-50/60 px-5 py-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-sky-700">AI Study Tutor</span>
                    {msg.text && <CopyButton text={msg.text} label="Copy Answer" />}
                  </div>
                  {msg.text ? (
                    <MarkdownContent content={msg.text} />
                  ) : (
                    <div className="flex items-center gap-2 py-1 text-sm text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin text-sky-600" aria-hidden="true" />
                      <span>Thinking through your question...</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {/* Error Banner */}
      {error && (
        <div className="px-4 pb-3 sm:px-6">
          <ErrorBanner message={error} onDismiss={() => setError('')} />
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-200 bg-white px-4 py-3 sm:px-6 sm:py-4"
      >
        <div className="flex items-end gap-3">
          <label htmlFor="chat-message-input" className="sr-only">
            Type your study question
          </label>
          <textarea
            id="chat-message-input"
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question... (Press Enter to send, Shift+Enter for a new line)"
            className="flex-1 resize-none rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isStreaming ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Sending</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

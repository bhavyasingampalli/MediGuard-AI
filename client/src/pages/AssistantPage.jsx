import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../hooks/useApp';
import { apiService } from '../services/api';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import {
  Bot,
  Send,
  Trash2,
  AlertTriangle,
  Sparkles,
  User,
  Globe,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react';

const CATEGORIES = [
  { id: '', label: 'Auto-Detect' },
  { id: 'medicine', label: 'Medicine & Interactions' },
  { id: 'health', label: 'Symptoms & Wellness' },
  { id: 'reminder', label: 'Schedule & Missed Dose' },
  { id: 'emergency', label: 'Emergency Guidance' },
];

const LANGUAGES = [
  { id: 'auto', label: 'Auto' },
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी (Hindi)' },
  { id: 'te', label: 'తెలుగు (Telugu)' },
];

const QUICK_PROMPTS = [
  'Check if my current medications have food timing rules',
  'What should I do if I missed my morning dose?',
  'Explain common side effects of my active medicines',
  'When should I seek urgent emergency care?',
];

const AssistantPage = () => {
  const { user, medicines = [] } = useApp();
  const [sessionId, setSessionId] = useState(() => localStorage.getItem('mg_chat_session') || '');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [category, setCategory] = useState('');
  const [language, setLanguage] = useState('auto');
  const [sending, setSending] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [apiStatus, setApiStatus] = useState({ ready: false, model: 'gemini-2.0-flash', message: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const bottomRef = useRef(null);

  const checkBackendStatus = useCallback(async () => {
    setCheckingStatus(true);
    try {
      const res = await apiService.getChatStatus();
      const ready = res?.data?.status === 'ready';
      setApiStatus({
        ready,
        model: res?.data?.gemini?.model || 'gemini-2.0-flash',
        message: ready
          ? ''
          : 'GEMINI_API_KEY is not configured in server/.env. Add your key and restart the backend to enable live AI replies.',
      });
    } catch (_err) {
      setApiStatus({
        ready: false,
        model: 'gemini-2.0-flash',
        message: 'Backend chat service is unreachable. Ensure the server is running on port 5000.',
      });
    } finally {
      setCheckingStatus(false);
    }
  }, []);

  useEffect(() => {
    checkBackendStatus();
  }, [checkBackendStatus]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = async (promptText) => {
    const text = (promptText ?? input).trim();
    if (!text || sending) return;

    setErrorMsg('');
    if (!promptText) setInput('');

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const safeMedicines = Array.isArray(medicines)
        ? medicines.map((m) => ({ name: m.name, dosage: m.dosage }))
        : [];

      const res = await apiService.sendChatMessage({
        message: text,
        language,
        category: category || undefined,
        sessionId: sessionId || undefined,
        context: {
          userName: user?.name || undefined,
          age: user?.age || undefined,
          conditions: user?.conditions || undefined,
          allergies: user?.allergies || undefined,
          medicines: safeMedicines,
        },
      });

      const data = res?.data;
      if (data?.sessionId) {
        setSessionId(data.sessionId);
        localStorage.setItem('mg_chat_session', data.sessionId);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data?.reply || 'No response received.',
          category: data?.category,
          language: data?.language,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      const msg =
        err?.code === 'GEMINI_NOT_CONFIGURED'
          ? 'Gemini API key is not configured yet. Add GEMINI_API_KEY to server/.env and restart the server.'
          : err?.message || 'Failed to get AI reply.';
      setErrorMsg(msg);
    } finally {
      setSending(false);
    }
  };

  const handleClearChat = async () => {
    if (sessionId) {
      try {
        await apiService.clearChatSession(sessionId);
      } catch (_err) {}
    }
    localStorage.removeItem('mg_chat_session');
    setSessionId('');
    setErrorMsg('');
    setMessages([]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-white flex items-center gap-2">
            <Bot className="w-6 h-6 text-[#0F766E]" />
            AI Healthcare Assistant
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Connected to Google Gemini via MediGuard backend with your regimen & allergy context
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={checkingStatus ? 'neutral' : apiStatus.ready ? 'success' : 'warning'}>
            {checkingStatus
              ? 'Checking Gemini...'
              : apiStatus.ready
              ? `Gemini Ready (${apiStatus.model})`
              : 'API Key Needed'}
          </Badge>
          <Button variant="outline" size="sm" icon={RefreshCw} onClick={checkBackendStatus}>
            Refresh
          </Button>
          <Button variant="outline" size="sm" icon={Trash2} onClick={handleClearChat}>
            Clear Chat
          </Button>
        </div>
      </div>

      {/* Missing API Key Banner */}
      {!checkingStatus && !apiStatus.ready && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-bold">Gemini API Key Required for Live AI Responses</p>
            <p className="mt-1">{apiStatus.message}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Controls & Context Sidebar */}
        <Card title="Assistant Controls" className="lg:col-span-1">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#0F172A] dark:text-slate-200 flex items-center gap-1.5 mb-1.5">
                <Globe className="w-3.5 h-3.5 text-[#0F766E]" /> Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#0F766E]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#0F172A] dark:text-slate-200 flex items-center gap-1.5 mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#0F766E]" /> Topic Focus
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#0F766E]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Active Context Shared
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Medications: <strong className="text-[#0F172A] dark:text-slate-100">{medicines.length}</strong>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Allergies: <strong className="text-[#0F172A] dark:text-slate-100">{user?.allergies || 'None set'}</strong>
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Quick Prompts
              </span>
              <div className="space-y-1.5">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    disabled={sending}
                    className="w-full text-left text-[11px] p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-[#0F766E]/10 hover:text-[#0F766E] dark:hover:text-teal-300 border border-slate-200 dark:border-slate-700 transition-colors font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Chat Thread */}
        <Card
          className="lg:col-span-3 flex flex-col h-[34rem]"
          bodyClassName="flex-1 flex flex-col min-h-0"
        >
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 min-h-0">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 px-4 space-y-3">
                <div className="p-3.5 rounded-2xl bg-[#0F766E]/10 text-[#0F766E]">
                  <Bot className="w-8 h-8" />
                </div>
                <div className="max-w-md space-y-1">
                  <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">
                    Start a Conversation with MediGuard AI
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Ask about medication timing, food interactions, side effects, or missed-dose steps. Select a quick prompt on the left or type below.
                  </p>
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {m.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-xl bg-[#0F766E]/15 text-[#0F766E] flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-[#0F766E] text-white rounded-br-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-[#0F172A] dark:text-slate-100 rounded-bl-sm border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <p>{m.text}</p>
                    <div
                      className={`mt-1.5 text-[10px] opacity-75 flex items-center gap-2 ${
                        m.role === 'user' ? 'justify-end' : ''
                      }`}
                    >
                      <span>{m.timestamp}</span>
                      {m.category && <span>• {m.category}</span>}
                    </div>
                  </div>

                  {m.role === 'user' && (
                    <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-[#0F172A] dark:text-slate-200 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-[#0F766E] font-semibold animate-pulse">
                <Bot className="w-4 h-4" />
                <span>MediGuard AI is thinking...</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {errorMsg && (
            <div className="my-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMsg('')}
                className="text-[11px] font-bold underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about dosage, food interactions, side effects, or symptoms..."
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
            />
            <Button type="submit" variant="primary" icon={Send} loading={sending} disabled={!input.trim()}>
              Send
            </Button>
          </form>

          <p className="text-[10px] text-slate-500 mt-2">
            AI responses provide informational guidance only and do not replace professional medical advice.
          </p>
        </Card>
      </div>
    </div>
  );
};

export default AssistantPage;

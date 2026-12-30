import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  Clock,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, getErrorMessage } from '../services/api';
import { LoopMascot } from '../components/LoopMascot';
import { ConfettiBurst } from '../components/ConfettiBurst';

const SUGGESTED_PROMPTS = [
  'Create a 7-day study plan for Data Structures. I need to cover trees, graphs and heaps.',
  'Plan my OS preparation for the next 5 days.',
  'Explain dynamic programming in simple language with a hint-first example.',
  'Explain how TCP three-way handshake works step by step.',
  'Give me 3 practice questions on DBMS Normalization.',
];

function renderFormattedText(text = '') {
  // Lightweight safe renderer for bold text and bullet lists without extra markdown libs
  return text.split('\n').map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={idx} className="h-2" />;
    const isBullet = /^[-*•]\s+/.test(trimmed);
    const cleaned = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : trimmed;
    const parts = cleaned.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    const nodes = parts.map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={pIdx} className="font-bold text-[#24143D]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={pIdx} className="px-1.5 py-0.5 rounded bg-[#D6BFFF] text-[#382451] text-xs font-mono">
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={pIdx}>{part}</span>;
    });

    if (isBullet) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-1">
          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#6941A5] shrink-0" />
          <p className="flex-1">{nodes}</p>
        </div>
      );
    }
    return <p key={idx}>{nodes}</p>;
  });
}

export function LoopAIPage() {
  const location = useLocation();
  const [aiStatus, setAiStatus] = useState({ configured: null, message: '' });
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [savingPlanKey, setSavingPlanKey] = useState(null);
  const [celebrate, setCelebrate] = useState(false);
  const endRef = useRef(null);

  const loadChats = async () => {
    try {
      const { data } = await api.get('/ai/chats');
      setChats(data.data.chats || []);
    } catch {
      // ignore initial empty fetch
    }
  };

  useEffect(() => {
    api
      .get('/ai/status')
      .then(({ data }) => setAiStatus(data.data))
      .catch(() => setAiStatus({ configured: false, message: 'Unable to check AI status.' }));
    loadChats();

    if (location.state?.prompt) {
      setInput(location.state.prompt);
    }
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const openChat = async (chatId) => {
    try {
      const { data } = await api.get(`/ai/chats/${chatId}`);
      setActiveChatId(chatId);
      setMessages(data.data.chat.messages || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
    setInput('');
  };

  const handleClearChat = async () => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }
    try {
      await api.post(`/ai/chats/${activeChatId}/clear`);
      setMessages([]);
      toast.success('Chat cleared.');
      loadChats();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteChat = async (chatId, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/ai/chats/${chatId}`);
      if (activeChatId === chatId) handleNewChat();
      loadChats();
      toast.success('Chat deleted.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSend = async (promptOverride) => {
    const text = (promptOverride ?? input).trim();
    if (!text || sending) return;

    const tempMsg = {
      _id: `temp-${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);
    setInput('');
    setSending(true);

    try {
      const { data } = await api.post('/ai/chat', {
        chatId: activeChatId,
        message: text,
      });
      setActiveChatId(data.data.chatId);
      setMessages(data.data.messages || []);
      loadChats();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setMessages((prev) => [
        ...prev,
        {
          _id: `err-${Date.now()}`,
          role: 'assistant',
          content: getErrorMessage(
            err,
            'Loop AI could not respond right now. Please verify your server Gemini API configuration.'
          ),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSaveStudyPlan = async (msg) => {
    if (!msg.planData) return;
    setSavingPlanKey(msg._id);
    try {
      const { data } = await api.post('/study-plans', {
        ...msg.planData,
        chatId: activeChatId,
        messageId: msg._id,
      });
      setMessages((prev) =>
        prev.map((m) =>
          m._id === msg._id ? { ...m, savedPlanId: data.data.studyPlan._id } : m
        )
      );
      setCelebrate(true);
      setTimeout(() => setCelebrate(false), 1800);
      toast.success(data.message || 'Study plan saved to Learning Goals!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPlanKey(null);
    }
  };

  return (
    <div className="space-y-4">
      <ConfettiBurst show={celebrate} />

      {aiStatus.configured === false && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-900">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <p className="font-bold">Gemini API key not configured yet</p>
            <p className="text-xs mt-0.5">
              Add a valid <code>GEMINI_API_KEY</code> inside <code>server/.env</code> and restart the
              backend server to enable live Loop AI replies and study-plan generation. Everything
              else in LearnLoop continues working normally.
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-5 min-h-[calc(100vh-12rem)]">
        {/* Left: Chat History Sidebar */}
        <aside className="lg:col-span-3 ll-card p-4 flex flex-col max-h-[calc(100vh-11rem)]">
          <button
            type="button"
            onClick={handleNewChat}
            className="w-full ll-btn-primary py-2.5 text-sm inline-flex items-center justify-center gap-2 mb-4"
          >
            <MessageSquarePlus className="w-4 h-4" /> New Chat
          </button>

          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C7CA6] px-1 mb-2">
            Chat History
          </p>

          <div className="flex-1 overflow-y-auto space-y-1.5">
            {chats.length === 0 ? (
              <p className="text-xs text-[#8C7CA6] px-2 py-4 text-center">
                Your saved Loop AI chats will appear here.
              </p>
            ) : (
              chats.map((c) => (
                <div
                  key={c._id}
                  onClick={() => openChat(c._id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openChat(c._id)}
                  className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition ${
                    activeChatId === c._id
                      ? 'bg-[#D6BFFF] text-[#24143D] font-semibold'
                      : 'hover:bg-[#F5F1FA] text-[#382451]'
                  }`}
                >
                  <span className="text-xs truncate flex-1">{c.title}</span>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteChat(c._id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-rose-500 hover:bg-rose-50 transition"
                    title="Delete chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Right: Main Chat Workspace */}
        <section className="lg:col-span-9 ll-card flex flex-col overflow-hidden max-h-[calc(100vh-11rem)]">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-[#D6BFFF] bg-[#F5F1FA] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 flex items-center justify-center">
                <LoopMascot
                  size={48}
                  state={sending ? 'thinking' : celebrate ? 'celebrate' : 'idle'}
                  showShadow={false}
                />
              </div>
              <div>
                <h1 className="font-display font-extrabold text-base text-[#24143D] flex items-center gap-1.5">
                  Loop AI Studio <Sparkles className="w-4 h-4 text-[#6941A5]" />
                </h1>
                <p className="text-[11px] text-[#5A467A]">
                  {sending
                    ? 'Thinking through your question...'
                    : aiStatus.configured
                    ? 'Online · Study tutor & integrated planner'
                    : 'Awaiting Gemini API configuration'}
                </p>
              </div>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="text-xs font-semibold text-[#5A467A] hover:text-rose-600 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition"
              >
                Clear Chat
              </button>
            )}
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 min-h-0">
            {messages.length === 0 ? (
              <div className="min-h-full flex flex-col items-center justify-center text-center py-6 px-2">
                <LoopMascot size={116} state="idle" />
                <h2 className="mt-3 font-display text-xl font-bold text-[#24143D]">
                  Hi, I’m Loop AI
                </h2>
                <p className="mt-1.5 text-sm text-[#5A467A] max-w-md">
                  Ask academic doubts, walk through code step by step, or request a day-wise study
                  plan and save every task directly into your Learning Goals.
                </p>

                <div className="mt-6 grid sm:grid-cols-2 gap-2.5 max-w-2xl w-full">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSend(prompt)}
                      className="text-left text-xs font-medium p-3.5 rounded-xl bg-[#F5F1FA] hover:bg-[#D6BFFF] border border-[#EAE1F7] text-[#24143D] transition"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <motion.div
                  key={msg._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-9 h-9 rounded-full bg-[#F5F1FA] border border-[#E2D4F6] flex items-center justify-center shrink-0 mt-1">
                      <Sparkles className="w-4 h-4 text-[#6941A5]" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] space-y-3 ${
                      msg.role === 'user'
                        ? 'rounded-2xl rounded-tr-sm bg-[#24143D] text-white px-4 py-3 text-sm'
                        : 'rounded-2xl rounded-tl-sm bg-[#F5F1FA] border border-[#E2D4F6] text-[#24143D] px-4 py-3 text-sm leading-relaxed'
                    }`}
                  >
                    <div className="space-y-1.5">
                      {msg.role === 'user' ? msg.content : renderFormattedText(msg.content)}
                    </div>

                    {/* Interactive Study Plan Card */}
                    {msg.planData && (
                      <div className="mt-3 rounded-2xl bg-white border border-[#D6BFFF] p-4 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#D6BFFF]">
                          <div>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#D6BFFF] text-[#6941A5]">
                              <Calendar className="w-3 h-3" /> {msg.planData.durationDays}-Day Plan
                            </span>
                            <h3 className="font-display font-bold text-base text-[#24143D] mt-1">
                              {msg.planData.title}
                            </h3>
                          </div>

                          {msg.savedPlanId ? (
                            <Link
                              to="/app/goals"
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold"
                            >
                              <BookmarkCheck className="w-4 h-4" /> Saved! View Goals
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSaveStudyPlan(msg)}
                              disabled={savingPlanKey === msg._id}
                              className="ll-btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 shrink-0"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              {savingPlanKey === msg._id ? 'Saving...' : 'Save Study Plan'}
                            </button>
                          )}
                        </div>

                        <div className="mt-3 grid sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                          {(msg.planData.days || []).map((day) => (
                            <div key={day.dayNumber} className="p-3 rounded-xl bg-[#F5F1FA] border border-[#D6BFFF]">
                              <p className="text-xs font-extrabold text-[#6941A5]">
                                Day {day.dayNumber}: {day.title}
                              </p>
                              {day.focus && (
                                <p className="text-[11px] text-[#5A467A] mb-2">{day.focus}</p>
                              )}
                              <ul className="space-y-1.5">
                                {(day.tasks || []).map((t, tIdx) => (
                                  <li key={tIdx} className="text-[11px] text-[#24143D] flex items-start justify-between gap-2">
                                    <span>• {t.title}</span>
                                    <span className="shrink-0 inline-flex items-center gap-0.5 text-[#5A467A]">
                                      <Clock className="w-3 h-3" /> {t.durationMinutes}m
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#F5F1FA] border border-[#E2D4F6] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-[#6941A5]" />
                </div>
                <div className="px-4 py-3 rounded-2xl bg-[#F5F1FA] border border-[#E2D4F6] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#6941A5] ll-typing-dot" />
                  <span className="w-2 h-2 rounded-full bg-[#6941A5] ll-typing-dot" />
                  <span className="w-2 h-2 rounded-full bg-[#6941A5] ll-typing-dot" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-4 border-t border-[#D6BFFF] bg-white flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a doubt or say: 'Create a 5-day study plan for DBMS'..."
              className="ll-input flex-1"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="ll-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

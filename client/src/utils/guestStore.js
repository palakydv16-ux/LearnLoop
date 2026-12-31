import {
  PREVIEW_ASSESSMENT_SUBMISSIONS,
  PREVIEW_ASSESSMENTS_CODING,
  PREVIEW_ASSESSMENTS_DESCRIPTIVE,
  PREVIEW_BADGES,
  PREVIEW_CHATS,
  PREVIEW_GOALS,
  PREVIEW_PREDICTOR_DOCS,
  PREVIEW_PREDICTOR_SETS,
  PREVIEW_QUIZ_HISTORY,
  PREVIEW_STUDY_PLANS,
  PREVIEW_SUBJECTS,
} from './previewData';

const GUEST_STATE_KEY = 'll_guest_state';
const GUEST_SESSION_ID_KEY = 'll_guest_session_id';

function clone(val) {
  return JSON.parse(JSON.stringify(val));
}

function genId(prefix = 'g') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function getGuestSessionId() {
  let sid = sessionStorage.getItem(GUEST_SESSION_ID_KEY);
  if (!sid) {
    sid = genId('sess');
    sessionStorage.setItem(GUEST_SESSION_ID_KEY, sid);
  }
  return sid;
}

function buildInitialLibraryQuizzes() {
  // Mirror server SAMPLE_QUIZZES fallback IDs cleanly; live server also serves /api/guest/quizzes
  return [
    {
      _id: 'guest-lib-1',
      title: 'Data Structures: Trees, Heaps & Graphs Fundamentals',
      description: 'Test your grasp of binary search trees, heap operations, BFS/DFS traversals, and complexity analysis.',
      subject: 'Data Structures',
      topic: 'Trees, Graphs & Heaps',
      difficulty: 'Medium',
      estimatedMinutes: 8,
      source: 'library',
      isPrivate: false,
      isOwner: false,
      questionCount: 5,
    },
    {
      _id: 'guest-lib-2',
      title: 'Operating Systems: Processes, Scheduling & Deadlocks',
      description: 'Core OS concepts covering CPU scheduling, synchronization primitives, deadlocks, and virtual memory.',
      subject: 'Operating Systems',
      topic: 'Processes & Deadlocks',
      difficulty: 'Medium',
      estimatedMinutes: 8,
      source: 'library',
      isPrivate: false,
      isOwner: false,
      questionCount: 5,
    },
    {
      _id: 'guest-lib-3',
      title: 'DBMS: Normalization, SQL & Transactions',
      description: 'Review relational keys, normal forms, ACID guarantees, indexing, and SQL query semantics.',
      subject: 'DBMS',
      topic: 'Normalization & ACID',
      difficulty: 'Easy',
      estimatedMinutes: 7,
      source: 'library',
      isPrivate: false,
      isOwner: false,
      questionCount: 5,
    },
    {
      _id: 'guest-lib-4',
      title: 'Computer Networks: OSI, TCP/IP & Routing',
      description: 'Challenge your understanding of layered networking protocols, TCP handshakes, DNS, and subnetting.',
      subject: 'Computer Networks',
      topic: 'TCP/IP & Protocols',
      difficulty: 'Medium',
      estimatedMinutes: 8,
      source: 'library',
      isPrivate: false,
      isOwner: false,
      questionCount: 5,
    },
    {
      _id: 'guest-lib-5',
      title: 'Mathematics: Discrete Math & Linear Algebra',
      description: 'Practice foundational logic, combinatorics, matrices, and probability used in computer science.',
      subject: 'Mathematics',
      topic: 'Logic & Matrices',
      difficulty: 'Hard',
      estimatedMinutes: 9,
      source: 'library',
      isPrivate: false,
      isOwner: false,
      questionCount: 5,
    },
  ];
}

function createInitialGuestState() {
  const now = Date.now();
  const dayMs = 86400000;
  const yesterdayKey = new Date(now - dayMs).toISOString().slice(0, 10);

  return {
    user: {
      id: 'guest-demo-user',
      name: 'Guest Explorer',
      email: 'guest@learnloop.demo',
      bio: 'Temporary guest demo session — create an account to save your progress permanently.',
      avatar: '',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
      currentStreak: 3,
      longestStreak: 6,
      lastActivityDate: yesterdayKey,
      createdAt: new Date(now - 6 * dayMs).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    subjects: clone(PREVIEW_SUBJECTS),
    goals: clone(PREVIEW_GOALS),
    studyPlans: clone(PREVIEW_STUDY_PLANS),
    customQuizzes: [],
    libraryQuizzes: buildInitialLibraryQuizzes(),
    quizHistory: clone(PREVIEW_QUIZ_HISTORY),
    activities: [
      { _id: 'ga-1', type: 'quiz_submitted', dateKey: yesterdayKey, label: '[Demo] Scored 100% on "DBMS: Normalization, SQL & Transactions"', createdAt: new Date(now - dayMs).toISOString() },
      { _id: 'ga-2', type: 'topic_completed', dateKey: new Date(now - 2 * dayMs).toISOString().slice(0, 10), label: '[Demo] Completed topic "Binary Search Trees" in Data Structures', createdAt: new Date(now - 2 * dayMs).toISOString() },
      { _id: 'ga-3', type: 'goal_completed', dateKey: new Date(now - 3 * dayMs).toISOString().slice(0, 10), label: '[Demo] Completed goal "Complete Binary Heaps topic notes"', createdAt: new Date(now - 3 * dayMs).toISOString() },
    ],
    badges: clone(PREVIEW_BADGES),
    chats: clone(PREVIEW_CHATS),
    assessments: [
      ...clone(PREVIEW_ASSESSMENTS_DESCRIPTIVE),
      ...clone(PREVIEW_ASSESSMENTS_CODING),
    ],
    assessmentSubmissions: clone(PREVIEW_ASSESSMENT_SUBMISSIONS),
    predictorDocs: clone(PREVIEW_PREDICTOR_DOCS),
    predictorSets: clone(PREVIEW_PREDICTOR_SETS),
  };
}

export function loadGuestState() {
  try {
    const raw = sessionStorage.getItem(GUEST_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.user && Array.isArray(parsed.subjects)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupt sessionStorage
  }
  const fresh = createInitialGuestState();
  saveGuestState(fresh);
  return fresh;
}

export function saveGuestState(state) {
  sessionStorage.setItem(GUEST_STATE_KEY, JSON.stringify(state));
}

export function resetGuestState() {
  const fresh = createInitialGuestState();
  saveGuestState(fresh);
  sessionStorage.setItem(GUEST_SESSION_ID_KEY, genId('sess'));
  return fresh;
}

export function clearGuestState() {
  sessionStorage.removeItem(GUEST_STATE_KEY);
  sessionStorage.removeItem(GUEST_SESSION_ID_KEY);
  sessionStorage.removeItem('ll_preview');
}

export function getGuestUser() {
  return loadGuestState().user;
}

function recomputeSubject(sub) {
  const list = sub.topics || [];
  const totalTopics = list.length;
  const completedTopics = list.filter((t) => t.isCompleted).length;
  const progress = totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0;
  return { ...sub, totalTopics, completedTopics, progress };
}

function recordActivity(state, { type, label }) {
  const key = todayKey();
  state.activities.unshift({
    _id: genId('act'),
    type,
    dateKey: key,
    label,
    createdAt: new Date().toISOString(),
  });
  state.activities = state.activities.slice(0, 40);

  let streakIncremented = false;
  if (state.user.lastActivityDate !== key) {
    state.user.currentStreak = (state.user.currentStreak || 0) + 1;
    state.user.longestStreak = Math.max(state.user.longestStreak || 0, state.user.currentStreak);
    state.user.lastActivityDate = key;
    streakIncremented = true;
  }

  const newlyUnlocked = evaluateGuestBadges(state);
  return {
    streak: {
      currentStreak: state.user.currentStreak,
      longestStreak: state.user.longestStreak,
      streakIncremented,
    },
    newlyUnlocked,
  };
}

function evaluateGuestBadges(state) {
  const actCount = state.activities.length;
  const quizCount = state.quizHistory.length;
  const hasPerfect = state.quizHistory.some((r) => r.percentage === 100);
  const maxStreak = Math.max(state.user.currentStreak || 0, state.user.longestStreak || 0);
  const newlyUnlocked = [];

  for (const b of state.badges) {
    let eligible = false;
    let progress = 0;
    if (b.key === 'first_step') {
      eligible = actCount >= 1;
      progress = Math.min(actCount, 1);
    } else if (b.key === 'quiz_starter') {
      eligible = quizCount >= 1;
      progress = Math.min(quizCount, 1);
    } else if (b.key === 'perfect_score') {
      eligible = hasPerfect;
      progress = hasPerfect ? 100 : 0;
    } else if (b.key === 'streak_3') {
      eligible = maxStreak >= 3;
      progress = Math.min(maxStreak, 3);
    } else if (b.key === 'streak_7') {
      eligible = maxStreak >= 7;
      progress = Math.min(maxStreak, 7);
    } else if (b.key === 'streak_30') {
      eligible = maxStreak >= 30;
      progress = Math.min(maxStreak, 30);
    } else if (b.key === 'consistent_learner') {
      eligible = actCount >= 10;
      progress = Math.min(actCount, 10);
    }

    b.progress = progress;
    if (eligible && !b.unlocked) {
      b.unlocked = true;
      b.unlockedAt = new Date().toISOString();
      newlyUnlocked.push({ key: b.key, title: b.title, description: b.description, icon: b.icon, color: b.color });
    }
  }
  return newlyUnlocked;
}

function buildCalendar(state, days = 7) {
  const counts = new Map();
  for (const a of state.activities) {
    const k = a.dateKey || String(a.createdAt || '').slice(0, 10);
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const now = new Date();
  const list = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 86400000);
    const dk = d.toISOString().slice(0, 10);
    const c = counts.get(dk) || 0;
    list.push({
      dateKey: dk,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: d.getDate(),
      count: c,
      active: c > 0,
      isToday: i === 0,
    });
  }
  return list;
}

function parseBody(data) {
  if (!data) return {};
  if (typeof data === 'string') {
    try { return JSON.parse(data); } catch { return {}; }
  }
  return data;
}

function errResponse(status, message) {
  const err = new Error(message);
  err.response = { status, data: { success: false, message } };
  return err;
}

/**
 * Handles in-session interactive CRUD for Guest Demo Mode.
 * Returns { status, data } for handled routes, or null if caller should hit the real backend (/api/guest/*).
 */
export function handleGuestLocalRequest({ method, url, data, params }) {
  const m = String(method || 'get').toLowerCase();
  const clean = String(url || '').split('?')[0];
  const body = parseBody(data);
  const state = loadGuestState();

  // Pass-through routes handled by real Express backend
  if (
    clean.startsWith('/guest/') ||
    clean === '/auth/login' ||
    clean === '/auth/register' ||
    clean === '/auth/capabilities' ||
    clean === '/ai/chat' ||
    clean === '/ai/study-plan' ||
    clean === '/quizzes/generate'
  ) {
    return null;
  }

  // --- AUTH ---
  if (m === 'get' && clean === '/auth/me') {
    return { status: 200, data: { success: true, data: { user: state.user } } };
  }
  if (m === 'post' && clean === '/auth/logout') {
    return { status: 200, data: { success: true, message: 'Exited Guest Demo Mode.' } };
  }
  if (m === 'put' && clean === '/auth/change-password') {
    throw errResponse(403, 'Create a free account to manage passwords and account security.');
  }

  // --- PROFILE ---
  if (m === 'get' && clean === '/users/profile') {
    const allTopics = state.subjects.flatMap((s) => s.topics || []);
    const totalQuizzes = state.quizHistory.length;
    const avg = totalQuizzes
      ? Math.round(state.quizHistory.reduce((s, r) => s + r.percentage, 0) / totalQuizzes)
      : 0;
    return {
      status: 200,
      data: {
        success: true,
        data: {
          user: state.user,
          stats: {
            subjectsCount: state.subjects.length,
            totalTopics: allTopics.length,
            completedTopics: allTopics.filter((t) => t.isCompleted).length,
            totalQuizzes,
            averageScore: avg,
            totalActivities: state.activities.length,
            earnedBadges: state.badges.filter((b) => b.claimed).length,
            unlockedBadges: state.badges.filter((b) => b.unlocked).length,
          },
          badges: state.badges.filter((b) => b.unlocked),
          recentQuizzes: state.quizHistory.slice(0, 5),
        },
      },
    };
  }
  if (m === 'put' && clean === '/users/profile') {
    if (typeof body.name === 'string' && body.name.trim().length >= 2) {
      state.user.name = body.name.trim().slice(0, 80);
    }
    if (typeof body.bio === 'string') state.user.bio = body.bio.trim().slice(0, 300);
    if (typeof body.timezone === 'string' && body.timezone.trim()) state.user.timezone = body.timezone.trim();
    state.user.updatedAt = new Date().toISOString();
    saveGuestState(state);
    return { status: 200, data: { success: true, message: 'Demo profile updated (session only).', data: { user: state.user } } };
  }
  if (m === 'post' && clean === '/users/profile/avatar') {
    throw errResponse(403, 'Create a free account to upload and store a profile photo.');
  }

  // --- DASHBOARD ---
  if (m === 'get' && clean === '/dashboard') {
    evaluateGuestBadges(state);
    const subjects = state.subjects.map(recomputeSubject);
    const totalTopics = subjects.reduce((s, x) => s + x.totalTopics, 0);
    const completedTopics = subjects.reduce((s, x) => s + x.completedTopics, 0);
    const todayGoals = state.goals.filter((g) => g.type === 'daily' || (g.dueDate && String(g.dueDate).slice(0, 10) === todayKey()));
    const completedToday = todayGoals.filter((g) => g.isCompleted).length;
    const todayActs = state.activities.filter((a) => a.dateKey === todayKey()).length;
    const todayProgress = todayGoals.length
      ? Math.round((completedToday / todayGoals.length) * 100)
      : Math.min(100, todayActs * 25);
    const totalQuizzes = state.quizHistory.length;
    const averageQuizScore = totalQuizzes
      ? Math.round(state.quizHistory.reduce((s, r) => s + r.percentage, 0) / totalQuizzes)
      : 0;

    return {
      status: 200,
      data: {
        success: true,
        data: {
          greetingName: state.user.name,
          stats: {
            todayProgress,
            todayActivitiesCount: todayActs,
            currentStreak: state.user.currentStreak,
            longestStreak: state.user.longestStreak,
            totalSubjects: subjects.length,
            totalTopics,
            completedTopics,
            totalQuizzes,
            averageQuizScore,
            studyPlansCount: state.studyPlans.length,
            unclaimedBadges: state.badges.filter((b) => b.unlocked && !b.claimed).length,
          },
          todayGoals: todayGoals.slice(0, 6),
          continueLearning: subjects.slice(0, 4),
          upcomingTasks: state.goals.filter((g) => !g.isCompleted).slice(0, 6),
          recentActivities: state.activities.slice(0, 8),
          recentBadges: state.badges.filter((b) => b.unlocked).slice(0, 4),
          weeklyCalendar: buildCalendar(state, 7),
        },
      },
    };
  }

  // --- SUBJECTS & TOPICS ---
  if (m === 'get' && clean === '/subjects') {
    return { status: 200, data: { success: true, data: { subjects: state.subjects.map(recomputeSubject) } } };
  }
  if (m === 'post' && clean === '/subjects') {
    const name = String(body.name || '').trim();
    if (!name) throw errResponse(400, 'Subject name is required.');
    const sub = recomputeSubject({
      _id: genId('sub'),
      name,
      description: String(body.description || '').trim(),
      color: body.color || '#6941A5',
      icon: body.icon || 'BookOpen',
      topics: [],
      createdAt: new Date().toISOString(),
    });
    state.subjects.unshift(sub);
    saveGuestState(state);
    return { status: 201, data: { success: true, message: 'Demo subject added.', data: { subject: sub } } };
  }
  const subMatch = /^\/subjects\/([^/]+)$/.exec(clean);
  if (subMatch) {
    const subId = subMatch[1];
    const idx = state.subjects.findIndex((s) => s._id === subId);
    if (idx === -1) throw errResponse(404, 'Subject not found.');
    if (m === 'put') {
      if (body.name?.trim()) state.subjects[idx].name = body.name.trim();
      if (typeof body.description === 'string') state.subjects[idx].description = body.description.trim();
      if (body.color) state.subjects[idx].color = body.color;
      if (body.icon) state.subjects[idx].icon = body.icon;
      state.subjects[idx] = recomputeSubject(state.subjects[idx]);
      saveGuestState(state);
      return { status: 200, data: { success: true, message: 'Subject updated.', data: { subject: state.subjects[idx] } } };
    }
    if (m === 'delete') {
      state.subjects.splice(idx, 1);
      saveGuestState(state);
      return { status: 200, data: { success: true, message: 'Subject deleted.' } };
    }
  }
  const topicCreateMatch = /^\/subjects\/([^/]+)\/topics$/.exec(clean);
  if (topicCreateMatch && m === 'post') {
    const sub = state.subjects.find((s) => s._id === topicCreateMatch[1]);
    if (!sub) throw errResponse(404, 'Subject not found.');
    const title = String(body.title || '').trim();
    if (!title) throw errResponse(400, 'Topic title is required.');
    const topic = {
      _id: genId('topic'),
      title,
      notes: String(body.notes || '').trim(),
      isCompleted: false,
      completedAt: null,
    };
    sub.topics = [...(sub.topics || []), topic];
    Object.assign(sub, recomputeSubject(sub));
    saveGuestState(state);
    return { status: 201, data: { success: true, message: 'Topic added.', data: { topic } } };
  }
  const topicItemMatch = /^\/subjects\/([^/]+)\/topics\/([^/]+)$/.exec(clean);
  if (topicItemMatch) {
    const sub = state.subjects.find((s) => s._id === topicItemMatch[1]);
    if (!sub) throw errResponse(404, 'Subject not found.');
    const tIdx = (sub.topics || []).findIndex((t) => t._id === topicItemMatch[2]);
    if (tIdx === -1) throw errResponse(404, 'Topic not found.');
    if (m === 'put') {
      const topic = sub.topics[tIdx];
      const wasDone = topic.isCompleted;
      if (body.title?.trim()) topic.title = body.title.trim();
      if (typeof body.notes === 'string') topic.notes = body.notes.trim();
      if (typeof body.isCompleted === 'boolean') {
        topic.isCompleted = body.isCompleted;
        topic.completedAt = body.isCompleted ? new Date().toISOString() : null;
      }
      let extra = { streak: null, newlyUnlocked: [] };
      if (!wasDone && topic.isCompleted) {
        extra = recordActivity(state, {
          type: 'topic_completed',
          label: `Completed topic "${topic.title}" in ${sub.name}`,
        });
      }
      Object.assign(sub, recomputeSubject(sub));
      saveGuestState(state);
      return { status: 200, data: { success: true, data: { topic, ...extra } } };
    }
    if (m === 'delete') {
      sub.topics.splice(tIdx, 1);
      Object.assign(sub, recomputeSubject(sub));
      saveGuestState(state);
      return { status: 200, data: { success: true, message: 'Topic deleted.' } };
    }
  }

  // --- GOALS ---
  if (m === 'get' && clean === '/goals') {
    return { status: 200, data: { success: true, data: { goals: state.goals } } };
  }
  if (m === 'post' && clean === '/goals') {
    const title = String(body.title || '').trim();
    if (!title) throw errResponse(400, 'Goal title is required.');
    const goal = {
      _id: genId('goal'),
      title,
      description: String(body.description || '').trim(),
      type: ['daily', 'weekly', 'plan_task'].includes(body.type) ? body.type : 'daily',
      priority: ['low', 'medium', 'high'].includes(body.priority) ? body.priority : 'medium',
      dueDate: body.dueDate || new Date().toISOString(),
      isCompleted: false,
      completedAt: null,
      durationMinutes: Number(body.durationMinutes) || 30,
      topicTag: String(body.topicTag || '').trim(),
      taskKind: body.taskKind || 'general',
    };
    state.goals.unshift(goal);
    saveGuestState(state);
    return { status: 201, data: { success: true, message: 'Learning goal created.', data: { goal } } };
  }
  const goalMatch = /^\/goals\/([^/]+)$/.exec(clean);
  if (goalMatch) {
    const idx = state.goals.findIndex((g) => g._id === goalMatch[1]);
    if (idx === -1) throw errResponse(404, 'Goal not found.');
    if (m === 'put') {
      const g = state.goals[idx];
      const wasDone = g.isCompleted;
      ['title', 'description', 'type', 'priority', 'dueDate', 'topicTag'].forEach((k) => {
        if (body[k] !== undefined) g[k] = body[k];
      });
      if (body.durationMinutes !== undefined) g.durationMinutes = Number(body.durationMinutes) || 30;
      if (typeof body.isCompleted === 'boolean') {
        g.isCompleted = body.isCompleted;
        g.completedAt = body.isCompleted ? new Date().toISOString() : null;
      }
      // Keep linked studyPlan task synced
      if (g.studyPlan) {
        const sp = state.studyPlans.find((p) => p._id === g.studyPlan);
        if (sp) {
          const t = (sp.tasks || []).find((x) => x._id === g._id);
          if (t) t.isCompleted = g.isCompleted;
          sp.completedTasks = (sp.tasks || []).filter((x) => x.isCompleted).length;
          sp.progress = sp.totalTasks ? Math.round((sp.completedTasks / sp.totalTasks) * 100) : 0;
        }
      }
      let extra = { streak: null, newlyUnlocked: [] };
      if (!wasDone && g.isCompleted) {
        extra = recordActivity(state, {
          type: 'goal_completed',
          label: `Completed goal "${g.title}"`,
        });
      }
      saveGuestState(state);
      return { status: 200, data: { success: true, data: { goal: g, ...extra } } };
    }
    if (m === 'delete') {
      state.goals.splice(idx, 1);
      saveGuestState(state);
      return { status: 200, data: { success: true, message: 'Goal deleted.' } };
    }
  }

  // --- STUDY PLANS ---
  if (m === 'get' && clean === '/study-plans') {
    return { status: 200, data: { success: true, data: { studyPlans: state.studyPlans } } };
  }
  if (m === 'post' && clean === '/study-plans') {
    const { title, subject, durationDays, summary, days = [], chatId, messageId } = body;
    if (!title || !Array.isArray(days) || !days.length) {
      throw errResponse(400, 'A valid study plan title and schedule are required.');
    }
    const planId = genId('plan');
    const createdTasks = [];
    const start = Date.now();

    for (const day of days) {
      const dayNum = Number(day.dayNumber) || 1;
      const due = new Date(start + (dayNum - 1) * 86400000).toISOString();
      for (const t of day.tasks || []) {
        const g = {
          _id: genId('ptask'),
          title: String(t.title || 'Study session').trim(),
          description: `Day ${dayNum} · ${day.title || ''}`.trim(),
          type: 'plan_task',
          priority: t.priority || 'medium',
          dueDate: due,
          isCompleted: false,
          completedAt: null,
          studyPlan: planId,
          dayNumber: dayNum,
          durationMinutes: Number(t.durationMinutes) || 45,
          topicTag: t.topic || subject || '',
          taskKind: t.type || 'learn',
        };
        createdTasks.push(g);
        state.goals.push(g);
      }
    }

    const studyPlan = {
      _id: planId,
      title,
      subject: subject || 'General',
      durationDays: Number(durationDays) || days.length,
      summary: summary || '',
      days,
      tasks: createdTasks,
      totalTasks: createdTasks.length,
      completedTasks: 0,
      progress: 0,
      createdAt: new Date().toISOString(),
    };
    state.studyPlans.unshift(studyPlan);

    if (chatId && messageId) {
      const chat = state.chats.find((c) => c._id === chatId);
      const msg = chat?.messages?.find((m) => m._id === messageId);
      if (msg) msg.savedPlanId = planId;
    }

    saveGuestState(state);
    return {
      status: 201,
      data: {
        success: true,
        message: `Study plan saved with ${createdTasks.length} actionable demo tasks!`,
        data: { studyPlan },
      },
    };
  }
  const planMatch = /^\/study-plans\/([^/]+)$/.exec(clean);
  if (planMatch && m === 'delete') {
    state.studyPlans = state.studyPlans.filter((p) => p._id !== planMatch[1]);
    state.goals = state.goals.filter((g) => g.studyPlan !== planMatch[1]);
    saveGuestState(state);
    return { status: 200, data: { success: true, message: 'Study plan removed.' } };
  }

  // --- QUIZZES ---
  if (m === 'get' && clean === '/quizzes') {
    const combined = [
      ...state.customQuizzes.map(({ questions, ...s }) => ({ ...s, isOwner: true, questionCount: questions.length })),
      ...state.libraryQuizzes,
    ];
    const search = String(params?.search || '').trim().toLowerCase();
    const subject = params?.subject;
    const difficulty = params?.difficulty;
    const filtered = combined.filter((q) => {
      if (subject && subject !== 'All' && q.subject !== subject) return false;
      if (difficulty && q.difficulty !== difficulty) return false;
      if (search && !`${q.title} ${q.subject} ${q.topic}`.toLowerCase().includes(search)) return false;
      return true;
    });
    return { status: 200, data: { success: true, data: { quizzes: filtered } } };
  }
  if (m === 'get' && clean === '/quizzes/history') {
    return { status: 200, data: { success: true, data: { history: state.quizHistory } } };
  }
  const resultMatch = /^\/quizzes\/results\/([^/]+)$/.exec(clean);
  if (resultMatch && m === 'get') {
    const found = state.quizHistory.find((r) => r._id === resultMatch[1]);
    if (!found) throw errResponse(404, 'Quiz result not found.');
    return { status: 200, data: { success: true, data: { result: found } } };
  }
  if (m === 'post' && clean === '/quizzes') {
    const id = genId('q');
    const questions = (body.questions || []).map((q, i) => ({
      _id: `${id}-q-${i + 1}`,
      question: String(q.question || '').trim(),
      options: q.options || ['', '', '', ''],
      correctIndex: Number(q.correctIndex) || 0,
      explanation: String(q.explanation || '').trim(),
    }));
    if (!body.title || !body.subject || !body.topic || !questions.length) {
      throw errResponse(400, 'Title, subject, topic, and at least one question are required.');
    }
    const quiz = {
      _id: id,
      title: body.title,
      description: body.description || '',
      subject: body.subject,
      topic: body.topic,
      difficulty: body.difficulty || 'Medium',
      estimatedMinutes: Number(body.estimatedMinutes) || Math.ceil(questions.length * 1.5),
      source: body.source === 'ai' ? 'ai' : 'custom',
      isPrivate: true,
      isOwner: true,
      questions,
      createdAt: new Date().toISOString(),
    };
    state.customQuizzes.unshift(quiz);
    saveGuestState(state);
    return {
      status: 201,
      data: {
        success: true,
        message: 'Quiz saved to your demo session!',
        data: { quiz: { ...quiz, questionCount: questions.length } },
      },
    };
  }
  const quizItemMatch = /^\/quizzes\/([^/]+)$/.exec(clean);
  if (quizItemMatch) {
    const id = quizItemMatch[1];
    if (m === 'get') {
      const custom = state.customQuizzes.find((q) => q._id === id);
      if (custom) {
        return {
          status: 200,
          data: {
            success: true,
            data: {
              quiz: {
                ...custom,
                questionCount: custom.questions.length,
                questions: custom.questions.map(({ _id, question, options }) => ({ _id, question, options })),
              },
            },
          },
        };
      }
      // Library quiz falls through to real backend /api/guest/quizzes/:id
      return null;
    }
    if (m === 'delete') {
      state.customQuizzes = state.customQuizzes.filter((q) => q._id !== id);
      saveGuestState(state);
      return { status: 200, data: { success: true, message: 'Quiz deleted.' } };
    }
  }
  const quizSubmitMatch = /^\/quizzes\/([^/]+)\/submit$/.exec(clean);
  if (quizSubmitMatch && m === 'post') {
    const id = quizSubmitMatch[1];
    const custom = state.customQuizzes.find((q) => q._id === id);
    if (!custom) {
      // Library quizzes are graded server-side in api.js forwarding to /api/guest/quizzes/:id/grade
      return null;
    }
    const ansMap = new Map((body.answers || []).map((a) => [String(a.questionId), Number(a.selectedIndex)]));
    let score = 0;
    const review = custom.questions.map((q, idx) => {
      const picked = ansMap.has(String(q._id)) ? ansMap.get(String(q._id)) : -1;
      const isCorrect = picked === q.correctIndex;
      if (isCorrect) score += 1;
      return {
        number: idx + 1,
        question: q.question,
        options: q.options,
        selectedIndex: picked,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      };
    });
    const totalQuestions = custom.questions.length;
    const percentage = Math.round((score / totalQuestions) * 100);
    const resultId = genId('res');
    state.quizHistory.unshift({
      _id: resultId,
      quiz: custom._id,
      quizTitle: custom.title,
      subject: custom.subject,
      topic: custom.topic,
      difficulty: custom.difficulty,
      score,
      totalQuestions,
      percentage,
      durationSeconds: Number(body.durationSeconds) || 0,
      completedAt: new Date().toISOString(),
      review,
    });
    const extra = recordActivity(state, {
      type: 'quiz_submitted',
      label: `Scored ${percentage}% on "${custom.title}"`,
    });
    saveGuestState(state);
    return {
      status: 201,
      data: {
        success: true,
        message: `Quiz submitted! Scored ${score}/${totalQuestions} (${percentage}%).`,
        data: { resultId, score, totalQuestions, percentage, ...extra },
      },
    };
  }

  // --- ACHIEVEMENTS ---
  if (m === 'get' && clean === '/achievements') {
    evaluateGuestBadges(state);
    saveGuestState(state);
    const unlocked = state.badges.filter((b) => b.unlocked).length;
    const claimed = state.badges.filter((b) => b.claimed).length;
    return {
      status: 200,
      data: {
        success: true,
        data: {
          badges: state.badges,
          stats: { total: state.badges.length, unlocked, claimed, unclaimed: unlocked - claimed },
        },
      },
    };
  }
  const claimMatch = /^\/achievements\/([^/]+)\/claim$/.exec(clean);
  if (claimMatch && m === 'post') {
    evaluateGuestBadges(state);
    const badge = state.badges.find((b) => b.key === claimMatch[1]);
    if (!badge) throw errResponse(404, 'Badge not found.');
    if (!badge.unlocked) throw errResponse(403, `Complete "${badge.conditionLabel}" to unlock this badge.`);
    if (badge.claimed) throw errResponse(409, 'You have already claimed this badge.');
    badge.claimed = true;
    badge.claimedAt = new Date().toISOString();
    saveGuestState(state);
    return { status: 200, data: { success: true, message: `Badge claimed: ${badge.title}!`, data: { badge } } };
  }

  // --- PROGRESS ---
  if (m === 'get' && clean === '/progress') {
    const subjects = state.subjects.map(recomputeSubject);
    const totalTopics = subjects.reduce((s, x) => s + x.totalTopics, 0);
    const completedTopics = subjects.reduce((s, x) => s + x.completedTopics, 0);
    const totalQuizzes = state.quizHistory.length;
    const averageScore = totalQuizzes
      ? Math.round(state.quizHistory.reduce((s, r) => s + r.percentage, 0) / totalQuizzes)
      : 0;
    const bestScore = totalQuizzes ? Math.max(...state.quizHistory.map((r) => r.percentage)) : 0;
    const cal14 = buildCalendar(state, 14);
    return {
      status: 200,
      data: {
        success: true,
        data: {
          summary: {
            currentStreak: state.user.currentStreak,
            longestStreak: state.user.longestStreak,
            totalTopics,
            completedTopics,
            topicCompletionRate: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
            totalGoals: state.goals.length,
            completedGoals: state.goals.filter((g) => g.isCompleted).length,
            totalQuizzes,
            averageScore,
            bestScore,
            weeklyActiveDays: cal14.slice(-7).filter((d) => d.active).length,
          },
          subjectProgress: subjects.map((s) => ({
            _id: s._id,
            name: s.name,
            color: s.color,
            totalTopics: s.totalTopics,
            completedTopics: s.completedTopics,
            percentage: s.progress,
          })),
          quizTrend: state.quizHistory.slice(0, 10).reverse().map((r) => ({
            id: r._id,
            title: r.quizTitle,
            subject: r.subject,
            percentage: r.percentage,
            completedAt: r.completedAt,
          })),
          activityCalendar: cal14,
          recentActivities: state.activities.slice(0, 12),
        },
      },
    };
  }

  // --- LOOP AI CHATS (local session history; real completions go to /api/guest/ai/chat) ---
  if (m === 'get' && clean === '/ai/status') {
    return null; // Check real server /api/guest/status
  }
  if (m === 'get' && clean === '/ai/chats') {
    return {
      status: 200,
      data: {
        success: true,
        data: {
          chats: state.chats.map((c) => ({
            _id: c._id,
            title: c.title,
            messageCount: c.messages?.length || 0,
            updatedAt: c.updatedAt || new Date().toISOString(),
          })),
        },
      },
    };
  }
  const chatMatch = /^\/ai\/chats\/([^/]+)$/.exec(clean);
  if (chatMatch) {
    if (m === 'get') {
      const chat = state.chats.find((c) => c._id === chatMatch[1]);
      if (!chat) throw errResponse(404, 'Chat not found.');
      return { status: 200, data: { success: true, data: { chat } } };
    }
    if (m === 'delete') {
      state.chats = state.chats.filter((c) => c._id !== chatMatch[1]);
      saveGuestState(state);
      return { status: 200, data: { success: true, message: 'Chat deleted.' } };
    }
  }
  const clearChatMatch = /^\/ai\/chats\/([^/]+)\/clear$/.exec(clean);
  if (clearChatMatch && m === 'post') {
    const chat = state.chats.find((c) => c._id === clearChatMatch[1]);
    if (chat) chat.messages = [];
    saveGuestState(state);
    return { status: 200, data: { success: true, message: 'Chat cleared.', data: { chat } } };
  }

  // --- ASSESSMENTS & HISTORY ---
  if (m === 'get' && clean === '/assessments/history') {
    const mcq = state.quizHistory.map((r) => ({
      _id: r._id,
      kind: 'mcq',
      title: r.quizTitle,
      subject: r.subject,
      topic: r.topic || 'General',
      type: 'MCQ Practice',
      difficulty: r.difficulty || 'Medium',
      marksObtained: r.score,
      maxMarks: r.totalQuestions,
      percentage: r.percentage,
      evaluationMode: 'auto_graded',
      feedbackSummary: `Scored ${r.score}/${r.totalQuestions} (${r.percentage}%).`,
      completedAt: r.completedAt,
      reportUrl: null,
    }));
    const subs = state.assessmentSubmissions.map((s) => ({
      _id: s._id,
      kind: s.type,
      title: s.assessmentTitle,
      subject: s.subject,
      topic: s.topic,
      type: s.type === 'coding' ? `Coding (${String(s.language || '').toUpperCase()})` : 'Descriptive',
      difficulty: s.difficulty,
      marksObtained: s.totalMarks,
      maxMarks: s.maxMarks,
      percentage: s.percentage,
      evaluationMode: s.evaluationMode,
      feedbackSummary: s.overallFeedback,
      completedAt: s.completedAt,
      reportUrl: `/assessments/submissions/${s._id}/report`,
    }));
    return {
      status: 200,
      data: {
        success: true,
        data: { history: [...mcq, ...subs].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)) },
      },
    };
  }
  if (m === 'get' && clean === '/assessments') {
    const t = params?.type;
    const list = t ? state.assessments.filter((a) => a.type === t) : state.assessments;
    return { status: 200, data: { success: true, data: { assessments: list } } };
  }
  const subDetailMatch = /^\/assessments\/submissions\/([^/]+)$/.exec(clean);
  if (subDetailMatch && m === 'get') {
    const found = state.assessmentSubmissions.find((s) => s._id === subDetailMatch[1]);
    if (!found) throw errResponse(404, 'Report not found.');
    return { status: 200, data: { success: true, data: { submission: found } } };
  }

  // --- PREDICTOR (Demo read + explicit CTA for persistent PDF storage) ---
  if (m === 'get' && clean === '/predictor/documents') {
    return { status: 200, data: { success: true, data: { documents: state.predictorDocs } } };
  }
  if (m === 'get' && clean === '/predictor/sets') {
    return {
      status: 200,
      data: {
        success: true,
        data: {
          sets: state.predictorSets.map((s) => ({
            _id: s._id,
            title: s.title,
            subject: s.subject,
            topic: s.topic,
            config: s.config,
            hasPyqDocs: s.hasPyqDocs,
            hasSyllabusDocs: s.hasSyllabusDocs,
            questionCount: s.questions.length,
            bookmarkedCount: s.questions.filter((q) => q.bookmarked).length,
            completedCount: s.questions.filter((q) => q.isCompleted).length,
            createdAt: s.createdAt,
          })),
        },
      },
    };
  }
  const predSetMatch = /^\/predictor\/sets\/([^/]+)$/.exec(clean);
  if (predSetMatch && m === 'get') {
    const found = state.predictorSets.find((s) => s._id === predSetMatch[1]) || state.predictorSets[0];
    return { status: 200, data: { success: true, data: { questionSet: found } } };
  }
  const predQPatch = /^\/predictor\/sets\/([^/]+)\/questions\/([^/]+)$/.exec(clean);
  if (predQPatch && m === 'patch') {
    const set = state.predictorSets.find((s) => s._id === predQPatch[1]);
    const q = set?.questions?.find((x) => x._id === predQPatch[2]);
    if (!q) throw errResponse(404, 'Question not found.');
    if (typeof body.question === 'string' && body.question.trim()) q.question = body.question.trim();
    if (typeof body.suggestedAnswer === 'string') q.suggestedAnswer = body.suggestedAnswer.trim();
    if (typeof body.bookmarked === 'boolean') q.bookmarked = body.bookmarked;
    if (typeof body.isCompleted === 'boolean') q.isCompleted = body.isCompleted;
    saveGuestState(state);
    return { status: 200, data: { success: true, message: 'Updated in demo session.', data: { question: q } } };
  }

  // Remaining persistent write endpoints (PDF upload/export, server-stored assessments)
  if (m !== 'get') {
    throw errResponse(
      403,
      'Create a free LearnLoop account to use permanent PDF uploads, AI evaluation reports, and cloud storage.'
    );
  }
  return null;
}

export function saveGuestChatExchange({ chatId, userText, assistantMessage }) {
  const state = loadGuestState();
  let chat = chatId ? state.chats.find((c) => c._id === chatId) : null;
  if (!chat) {
    chat = {
      _id: genId('chat'),
      title: userText.slice(0, 48) + (userText.length > 48 ? '…' : ''),
      messages: [],
      updatedAt: new Date().toISOString(),
    };
    state.chats.unshift(chat);
  }
  chat.messages.push({
    _id: genId('msg'),
    role: 'user',
    content: userText,
    createdAt: new Date().toISOString(),
  });
  const savedAssistant = {
    _id: genId('msg'),
    role: 'assistant',
    content: assistantMessage.content,
    planData: assistantMessage.planData || null,
    savedPlanId: null,
    createdAt: assistantMessage.createdAt || new Date().toISOString(),
  };
  chat.messages.push(savedAssistant);
  chat.updatedAt = new Date().toISOString();
  saveGuestState(state);
  return {
    chatId: chat._id,
    title: chat.title,
    messages: chat.messages,
    latestMessage: savedAssistant,
  };
}

export function saveGuestLibraryQuizResult(gradedData) {
  const state = loadGuestState();
  const resultId = genId('res');
  state.quizHistory.unshift({
    _id: resultId,
    quiz: gradedData.quizId,
    quizTitle: gradedData.quizTitle,
    subject: gradedData.subject,
    topic: gradedData.topic,
    difficulty: gradedData.difficulty,
    score: gradedData.score,
    totalQuestions: gradedData.totalQuestions,
    percentage: gradedData.percentage,
    durationSeconds: gradedData.durationSeconds || 0,
    completedAt: new Date().toISOString(),
    review: gradedData.review,
  });
  const extra = recordActivity(state, {
    type: 'quiz_submitted',
    label: `Scored ${gradedData.percentage}% on "${gradedData.quizTitle}"`,
  });
  saveGuestState(state);
  return {
    resultId,
    score: gradedData.score,
    totalQuestions: gradedData.totalQuestions,
    percentage: gradedData.percentage,
    ...extra,
  };
}

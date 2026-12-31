// Clearly labelled temporary demo data used ONLY when the user enters Visual Preview Mode.
// No real database logic is altered and no personal identities are used.

const now = Date.now();
const dayMs = 86400000;

export const PREVIEW_USER = {
  id: 'preview-user',
  name: 'Demo Student',
  email: 'demo@learnloop.local',
  bio: 'Guest Demo profile — temporary session stored in your browser. Create an account to save progress permanently.',
  avatar: '',
  timezone: 'Asia/Kolkata',
  currentStreak: 5,
  longestStreak: 12,
  lastActivityDate: new Date().toISOString().slice(0, 10),
  createdAt: new Date(now - 20 * dayMs).toISOString(),
  updatedAt: new Date().toISOString(),
};

export const PREVIEW_SUBJECTS = [
  {
    _id: 'prev-sub-1',
    name: 'Data Structures',
    description: 'Trees, graphs, heaps, dynamic programming, and algorithm complexity.',
    color: '#6941A5',
    icon: 'Code2',
    totalTopics: 5,
    completedTopics: 3,
    progress: 60,
    topics: [
      { _id: 't1', title: 'Arrays & Linked Lists', notes: 'Two-pointer & sliding window patterns', isCompleted: true },
      { _id: 't2', title: 'Stacks & Queues', notes: 'Monotonic stacks and BFS queue usage', isCompleted: true },
      { _id: 't3', title: 'Binary Search Trees', notes: 'In-order traversal yields sorted order', isCompleted: true },
      { _id: 't4', title: 'Binary Heaps & Priority Queues', notes: 'Bottom-up build-heap is O(n)', isCompleted: false },
      { _id: 't5', title: 'Graph Traversals (BFS & DFS)', notes: 'Cycle detection & shortest paths', isCompleted: false },
    ],
  },
  {
    _id: 'prev-sub-2',
    name: 'Operating Systems',
    description: 'Processes, CPU scheduling, synchronization, deadlocks, and virtual memory.',
    color: '#4F46E5',
    icon: 'Cpu',
    totalTopics: 4,
    completedTopics: 2,
    progress: 50,
    topics: [
      { _id: 't6', title: 'Processes & Threads', notes: 'Context switch overhead vs thread sharing', isCompleted: true },
      { _id: 't7', title: 'CPU Scheduling Algorithms', notes: 'FCFS, SJF, Round Robin', isCompleted: true },
      { _id: 't8', title: 'Deadlocks & Coffman Conditions', notes: 'Banker’s algorithm overview', isCompleted: false },
      { _id: 't9', title: 'Virtual Memory & Paging', notes: 'TLB hits and page replacement', isCompleted: false },
    ],
  },
  {
    _id: 'prev-sub-3',
    name: 'DBMS',
    description: 'Relational model, SQL, normalization, indexing, and ACID transactions.',
    color: '#0D9488',
    icon: 'Database',
    totalTopics: 4,
    completedTopics: 3,
    progress: 75,
    topics: [
      { _id: 't10', title: 'ER Diagrams & Keys', notes: 'Candidate, primary & foreign keys', isCompleted: true },
      { _id: 't11', title: 'Normalization (1NF–BCNF)', notes: 'Eliminating partial & transitive dependencies', isCompleted: true },
      { _id: 't12', title: 'SQL Joins & Aggregations', notes: 'WHERE vs HAVING order of execution', isCompleted: true },
      { _id: 't13', title: 'B+ Tree Indexing & ACID', notes: 'Range query efficiency', isCompleted: false },
    ],
  },
  {
    _id: 'prev-sub-4',
    name: 'Computer Networks',
    description: 'OSI model, TCP/IP handshake, DNS, HTTP, and subnetting.',
    color: '#2563EB',
    icon: 'Network',
    totalTopics: 3,
    completedTopics: 1,
    progress: 33,
    topics: [
      { _id: 't14', title: 'OSI & TCP/IP Layers', notes: 'Packet encapsulation across layers', isCompleted: true },
      { _id: 't15', title: 'TCP Three-Way Handshake', notes: 'SYN → SYN-ACK → ACK', isCompleted: false },
      { _id: 't16', title: 'IPv4 Subnetting Basics', notes: '/24 has 254 usable host addresses', isCompleted: false },
    ],
  },
];

export const PREVIEW_STUDY_PLANS = [
  {
    _id: 'prev-plan-1',
    title: '7-Day Data Structures Sprint (Demo Plan)',
    subject: 'Data Structures',
    durationDays: 7,
    summary: 'Sample preview plan balancing core learning, coding practice, and revision.',
    totalTasks: 4,
    completedTasks: 2,
    progress: 50,
    tasks: [
      { _id: 'pg1', dayNumber: 1, title: 'Review BST insertions & deletions', durationMinutes: 45, taskKind: 'learn', isCompleted: true },
      { _id: 'pg2', dayNumber: 2, title: 'Implement Min-Heap from scratch', durationMinutes: 60, taskKind: 'practice', isCompleted: true },
      { _id: 'pg3', dayNumber: 3, title: 'Trace BFS & DFS on sample graphs', durationMinutes: 45, taskKind: 'learn', isCompleted: false },
      { _id: 'pg4', dayNumber: 4, title: 'Attempt DS Quiz & review mistakes', durationMinutes: 30, taskKind: 'revision', isCompleted: false },
    ],
  },
];

export const PREVIEW_GOALS = [
  {
    _id: 'g1',
    title: 'Complete Binary Heaps topic notes',
    description: 'Summarize sift-up and sift-down complexities.',
    type: 'daily',
    priority: 'high',
    dueDate: new Date().toISOString(),
    isCompleted: true,
    durationMinutes: 30,
    topicTag: 'Data Structures',
    taskKind: 'learn',
  },
  {
    _id: 'g2',
    title: 'Practice 5 SQL HAVING queries',
    description: 'Focus on grouped filtering after aggregation.',
    type: 'daily',
    priority: 'medium',
    dueDate: new Date().toISOString(),
    isCompleted: false,
    durationMinutes: 40,
    topicTag: 'DBMS',
    taskKind: 'practice',
  },
  {
    _id: 'g3',
    title: 'Review 4 Coffman deadlock conditions',
    description: 'Prepare flashcards for exam revision.',
    type: 'weekly',
    priority: 'high',
    dueDate: new Date(now + 2 * dayMs).toISOString(),
    isCompleted: false,
    durationMinutes: 25,
    topicTag: 'Operating Systems',
    taskKind: 'revision',
  },
  {
    _id: 'g4',
    title: 'Day 3: Trace BFS & DFS on sample graphs',
    description: 'Day 3 · Graph Fundamentals (Demo Study Plan)',
    type: 'plan_task',
    priority: 'medium',
    dayNumber: 3,
    dueDate: new Date(now + dayMs).toISOString(),
    isCompleted: false,
    durationMinutes: 45,
    topicTag: 'Data Structures',
    taskKind: 'learn',
  },
];

export const PREVIEW_QUIZZES = [
  {
    _id: 'pq1',
    title: 'Data Structures: Trees, Heaps & Graphs Fundamentals',
    description: 'Test your grasp of binary search trees, heap operations, BFS/DFS traversals, and complexity analysis.',
    subject: 'Data Structures',
    topic: 'Trees, Graphs & Heaps',
    difficulty: 'Medium',
    estimatedMinutes: 8,
    source: 'library',
    isPrivate: false,
    isOwner: false,
    questionCount: 3,
    questions: [
      {
        _id: 'qq1',
        question: 'Which traversal of a Binary Search Tree (BST) always produces sorted ascending order?',
        options: ['Pre-order', 'In-order', 'Post-order', 'Level-order'],
      },
      {
        _id: 'qq2',
        question: 'Which data structure is used internally by Breadth-First Search (BFS)?',
        options: ['Stack', 'Queue', 'Min-Heap', 'Disjoint Set'],
      },
      {
        _id: 'qq3',
        question: 'What is the time complexity of bottom-up binary heap construction?',
        options: ['O(n log n)', 'O(n)', 'O(log n)', 'O(n^2)'],
      },
    ],
  },
  {
    _id: 'pq2',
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
    _id: 'pq3',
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
    _id: 'pq4',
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
    _id: 'pq5',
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

export const PREVIEW_QUIZ_HISTORY = [
  {
    _id: 'pr1',
    quiz: 'pq3',
    quizTitle: 'DBMS: Normalization, SQL & Transactions',
    subject: 'DBMS',
    difficulty: 'Easy',
    score: 5,
    totalQuestions: 5,
    percentage: 100,
    durationSeconds: 215,
    completedAt: new Date(now - dayMs).toISOString(),
    review: [
      {
        number: 1,
        question: 'Which ACID property enforces all-or-nothing transaction execution?',
        options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
        selectedIndex: 0,
        correctIndex: 0,
        isCorrect: true,
        explanation: 'Atomicity guarantees a transaction commits completely or rolls back entirely.',
      },
    ],
  },
  {
    _id: 'pr2',
    quiz: 'pq1',
    quizTitle: 'Data Structures: Trees, Heaps & Graphs Fundamentals',
    subject: 'Data Structures',
    difficulty: 'Medium',
    score: 4,
    totalQuestions: 5,
    percentage: 80,
    durationSeconds: 310,
    completedAt: new Date(now - 3 * dayMs).toISOString(),
    review: [],
  },
  {
    _id: 'pr3',
    quiz: 'pq2',
    quizTitle: 'Operating Systems: Processes, Scheduling & Deadlocks',
    subject: 'Operating Systems',
    difficulty: 'Medium',
    score: 3,
    totalQuestions: 5,
    percentage: 60,
    durationSeconds: 340,
    completedAt: new Date(now - 5 * dayMs).toISOString(),
    review: [],
  },
];

export const PREVIEW_BADGES = [
  {
    id: 'b1',
    key: 'first_step',
    title: 'First Step',
    description: 'Complete your very first learning activity on LearnLoop.',
    conditionLabel: 'Complete 1 learning activity',
    category: 'milestone',
    threshold: 1,
    progress: 1,
    icon: 'Footprints',
    color: '#6941A5',
    unlocked: true,
    unlockedAt: new Date(now - 10 * dayMs).toISOString(),
    claimed: true,
    claimedAt: new Date(now - 10 * dayMs).toISOString(),
  },
  {
    id: 'b2',
    key: 'quiz_starter',
    title: 'Quiz Starter',
    description: 'Finish your first quiz attempt and review your answers.',
    conditionLabel: 'Complete 1 quiz',
    category: 'quiz',
    threshold: 1,
    progress: 1,
    icon: 'HelpCircle',
    color: '#7C3AED',
    unlocked: true,
    unlockedAt: new Date(now - 5 * dayMs).toISOString(),
    claimed: true,
    claimedAt: new Date(now - 5 * dayMs).toISOString(),
  },
  {
    id: 'b3',
    key: 'perfect_score',
    title: 'Perfect Score',
    description: 'Achieve a flawless 100% score on any quiz.',
    conditionLabel: 'Score 100% in a quiz',
    category: 'quiz',
    threshold: 100,
    progress: 100,
    icon: 'Crown',
    color: '#D97706',
    unlocked: true,
    unlockedAt: new Date(now - dayMs).toISOString(),
    claimed: false,
    claimedAt: null,
  },
  {
    id: 'b4',
    key: 'streak_3',
    title: '3-Day Streak',
    description: 'Show up and learn for 3 consecutive calendar days.',
    conditionLabel: 'Reach a 3-day streak',
    category: 'streak',
    threshold: 3,
    progress: 3,
    icon: 'Flame',
    color: '#EA580C',
    unlocked: true,
    unlockedAt: new Date(now - 2 * dayMs).toISOString(),
    claimed: true,
    claimedAt: new Date(now - 2 * dayMs).toISOString(),
  },
  {
    id: 'b5',
    key: 'streak_7',
    title: '7-Day Streak',
    description: 'Keep your learning loop spinning for a full week.',
    conditionLabel: 'Reach a 7-day streak',
    category: 'streak',
    threshold: 7,
    progress: 5,
    icon: 'Zap',
    color: '#6941A5',
    unlocked: false,
    claimed: false,
  },
  {
    id: 'b6',
    key: 'streak_30',
    title: '30-Day Streak',
    description: 'Build an unstoppable habit across 30 consecutive days.',
    conditionLabel: 'Reach a 30-day streak',
    category: 'streak',
    threshold: 30,
    progress: 5,
    icon: 'Trophy',
    color: '#9333EA',
    unlocked: false,
    claimed: false,
  },
  {
    id: 'b7',
    key: 'consistent_learner',
    title: 'Consistent Learner',
    description: 'Complete 10 meaningful learning activities across topics, goals, or quizzes.',
    conditionLabel: 'Complete 10 learning activities',
    category: 'milestone',
    threshold: 10,
    progress: 8,
    icon: 'Award',
    color: '#4F46E5',
    unlocked: false,
    claimed: false,
  },
];

function buildCalendar(days) {
  return Array.from({ length: days }, (_, idx) => {
    const dt = new Date(now - (days - 1 - idx) * dayMs);
    const active = idx >= days - 5 || idx % 3 === 0;
    return {
      dateKey: dt.toISOString().slice(0, 10),
      label: dt.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNumber: dt.getDate(),
      count: active ? (idx % 3 === 0 ? 3 : 1) : 0,
      active,
      isToday: idx === days - 1,
    };
  });
}

const PREVIEW_ACTIVITIES = [
  { _id: 'a1', label: '[Demo] Scored 100% on "DBMS: Normalization, SQL & Transactions"', createdAt: new Date(now - dayMs).toISOString() },
  { _id: 'a2', label: '[Demo] Completed topic "Binary Search Trees" in Data Structures', createdAt: new Date(now - 2 * dayMs).toISOString() },
  { _id: 'a3', label: '[Demo] Completed goal "Complete Binary Heaps topic notes"', createdAt: new Date(now - 3 * dayMs).toISOString() },
];

export const PREVIEW_CHATS = [
  {
    _id: 'pc1',
    title: 'Sample DS Study Plan (Demo)',
    messageCount: 2,
    messages: [
      {
        _id: 'm1',
        role: 'user',
        content: 'Create a 3-day study plan for Data Structures covering trees, heaps, and graphs.',
      },
      {
        _id: 'm2',
        role: 'assistant',
        content: '**[Sample Study Plan]** Here is how Loop AI displays an interactive day-wise study plan. Ask Loop AI below to generate a live personalized plan and click **Save Study Plan** to add it to your Learning Goals.',
        planData: {
          title: '3-Day Data Structures Preview Plan',
          subject: 'Data Structures',
          durationDays: 3,
          summary: 'Demo layout showing structured daily learning, practice, and revision sessions.',
          days: [
            {
              dayNumber: 1,
              title: 'Binary Trees & BST',
              focus: 'Traversals and recursion patterns',
              tasks: [
                { title: 'Review in-order, pre-order & post-order', durationMinutes: 40, type: 'learn', priority: 'high' },
                { title: 'Solve 3 BST validation problems', durationMinutes: 45, type: 'practice', priority: 'medium' },
              ],
            },
            {
              dayNumber: 2,
              title: 'Heaps & Priority Queues',
              focus: 'Heapify complexity and Top-K problems',
              tasks: [
                { title: 'Trace bottom-up build-heap O(n)', durationMinutes: 35, type: 'learn', priority: 'medium' },
                { title: 'Attempt DS Quiz Lab practice', durationMinutes: 30, type: 'revision', priority: 'high' },
              ],
            },
          ],
        },
      },
    ],
  },
];

export const PREVIEW_ASSESSMENTS_DESCRIPTIVE = [
  {
    _id: 'pd-1',
    title: 'Operating Systems: Deadlocks & Virtual Memory (Demo)',
    description: 'Sample university-style descriptive paper illustrating 5-mark technical questions.',
    type: 'descriptive',
    subject: 'Operating Systems',
    topic: 'Deadlocks & Paging',
    difficulty: 'Medium',
    durationMinutes: 25,
    maxMarks: 12,
    source: 'library',
    descriptiveQuestions: [
      {
        _id: 'pdq-1',
        prompt: 'Explain the four Coffman conditions required for deadlock and describe how breaking "Circular Wait" prevents deadlock.',
        marks: 5,
        category: 'technical',
        expectedGuidance: 'Cover Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait, and resource ordering.',
      },
      {
        _id: 'pdq-2',
        prompt: 'Compare Demand Paging and Thrashing. Why does a Translation Lookaside Buffer (TLB) improve address translation latency?',
        marks: 7,
        category: 'comparison',
        expectedGuidance: 'Contrast lazy page loading with excessive page faulting and explain associative TLB caching.',
      },
    ],
  },
];

export const PREVIEW_ASSESSMENTS_CODING = [
  {
    _id: 'pc-1',
    title: 'Data Structures: Hashing & Sliding Window (Demo)',
    description: 'Sample coding assessment illustrating problem statements, constraints, sample cases, and static AI review.',
    type: 'coding',
    subject: 'Data Structures & Algorithms',
    topic: 'Arrays & Hashing',
    difficulty: 'Medium',
    language: 'python',
    durationMinutes: 25,
    maxMarks: 10,
    source: 'library',
    codingQuestions: [
      {
        _id: 'pcq-1',
        title: 'Two Sum Indices',
        problemStatement:
          'Given an array of integers nums and an integer target, return the indices of the two distinct numbers such that they add up to target. Assume exactly one valid solution exists.',
        inputFormat: 'First line: integer array nums. Second line: integer target.',
        outputFormat: 'Pair of 0-based indices [i, j].',
        constraints: ['2 <= nums.length <= 10^5', '-10^9 <= nums[i], target <= 10^9'],
        sampleTestCases: [
          { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
          { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6.' },
        ],
        starterCode: 'def two_sum(nums, target):\n    # Write your O(n) solution using a hash map\n    seen = {}\n    for i, num in enumerate(nums):\n        need = target - num\n        if need in seen:\n            return [seen[need], i]\n        seen[num] = i\n    return []\n',
        marks: 10,
      },
    ],
  },
];

export const PREVIEW_ASSESSMENT_SUBMISSIONS = [
  {
    _id: 'psub-1',
    assessment: 'pd-1',
    assessmentTitle: 'Operating Systems: Deadlocks & Virtual Memory (Demo)',
    type: 'descriptive',
    subject: 'Operating Systems',
    topic: 'Deadlocks & Paging',
    difficulty: 'Medium',
    submissionMethod: 'rich_text',
    evaluationMode: 'ai_rubric',
    status: 'evaluated',
    totalMarks: 9.5,
    maxMarks: 12,
    percentage: 79,
    overallFeedback: '[Demo Preview Report] Strong conceptual clarity on Coffman conditions. Expand on working-set size to capture full marks on thrashing.',
    completedAt: new Date(now - 2 * dayMs).toISOString(),
    evaluations: [
      {
        questionId: 'pdq-1',
        questionNumber: 1,
        prompt: 'Explain the four Coffman conditions required for deadlock and describe how breaking "Circular Wait" prevents deadlock.',
        marksAwarded: 4.5,
        maxMarks: 5,
        evaluated: true,
        conceptualCorrectness: 'Clearly named and explained all four Coffman conditions accurately.',
        technicalAccuracy: 'Correctly described strict total ordering of resource locks to eliminate cycles.',
        missingPoints: ['Could include a brief lock-acquisition example (Lock A -> Lock B).'],
        suggestions: ['Add a 2-line pseudocode example showing consistent lock ordering.'],
        modelAnswer: 'The four necessary conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Assigning a global numerical order to resources and requiring processes to request locks strictly in ascending order guarantees no cycle can form in the wait-for graph.',
      },
      {
        questionId: 'pdq-2',
        questionNumber: 2,
        prompt: 'Compare Demand Paging and Thrashing. Why does a Translation Lookaside Buffer (TLB) improve address translation latency?',
        marksAwarded: 5,
        maxMarks: 7,
        evaluated: true,
        conceptualCorrectness: 'Good distinction between normal demand loading and severe swap-in/swap-out churn.',
        technicalAccuracy: 'Accurately defined Effective Access Time (EAT) benefit from TLB hits.',
        missingPoints: ['Mention the working-set model for mitigating thrashing.', 'Show the EAT formula qualitatively.'],
        suggestions: ['Contrast page-fault rate behavior under sufficient vs insufficient frames.'],
        modelAnswer: 'Demand paging loads pages lazily on page fault, keeping memory footprint small. Thrashing occurs when active working sets exceed RAM, causing near-constant page faults and collapsing CPU utilization. The TLB caches recent virtual-to-physical mappings in fast hardware, eliminating an extra page-table memory access on cache hits.',
      },
    ],
  },
  {
    _id: 'psub-2',
    assessment: 'pc-1',
    assessmentTitle: 'Data Structures: Hashing & Sliding Window (Demo)',
    type: 'coding',
    subject: 'Data Structures & Algorithms',
    topic: 'Arrays & Hashing',
    difficulty: 'Medium',
    language: 'python',
    submissionMethod: 'code_editor',
    evaluationMode: 'ai_code_review',
    status: 'evaluated',
    totalMarks: 9,
    maxMarks: 10,
    percentage: 90,
    overallFeedback: '[Demo Preview — Static AI Code Review] Optimal single-pass hash map approach identified. No sandbox runtime test cases were executed.',
    completedAt: new Date(now - dayMs).toISOString(),
    evaluations: [
      {
        questionId: 'pcq-1',
        questionNumber: 1,
        prompt: 'Two Sum Indices',
        marksAwarded: 9,
        maxMarks: 10,
        evaluated: true,
        logicCorrectness: 'Checks complement before inserting current value, preventing reuse of the same index.',
        timeComplexity: 'O(n) average',
        spaceComplexity: 'O(n)',
        codeQuality: 'Clean Pythonic iteration using enumerate() with clear variable names.',
        edgeCaseAnalysis: ['Correctly handles duplicate values (e.g. [3,3], target=6).', 'Add explicit validation comment for no-solution fallback.'],
        suggestions: ['Include type annotations for production clarity.'],
        modelAnswer: 'Single-pass dictionary storing value -> index lookups while scanning left to right.',
      },
    ],
  },
];

export const PREVIEW_PREDICTOR_DOCS = [
  {
    _id: 'pdoc-1',
    originalName: 'OS_University_Syllabus_2025.pdf',
    subject: 'Operating Systems',
    docType: 'syllabus',
    pageCount: 4,
    wordCount: 1120,
    extractedStatus: 'ready',
    keyTerms: ['deadlock', 'paging', 'semaphore', 'scheduling', 'virtual', 'memory', 'coffman', 'threads'],
    createdAt: new Date(now - 6 * dayMs).toISOString(),
  },
  {
    _id: 'pdoc-2',
    originalName: 'OS_PYQ_EndSem_2023_2024.pdf',
    subject: 'Operating Systems',
    docType: 'pyq',
    pageCount: 6,
    wordCount: 1840,
    extractedStatus: 'ready',
    keyTerms: ['deadlock', 'thrashing', 'bankers', 'roundrobin', 'tlb', 'demand', 'paging'],
    createdAt: new Date(now - 4 * dayMs).toISOString(),
  },
  {
    _id: 'pdoc-3',
    originalName: 'Scanned_Handwritten_Notes.pdf',
    subject: 'Operating Systems',
    docType: 'notes',
    pageCount: 8,
    wordCount: 0,
    extractedStatus: 'unreadable',
    unreadableReason: 'Readable text could not be extracted from this PDF. It appears to be a scanned/image-only document, and OCR is not available on this server.',
    keyTerms: [],
    createdAt: new Date(now - 2 * dayMs).toISOString(),
  },
];

export const PREVIEW_PREDICTOR_SETS = [
  {
    _id: 'pset-1',
    title: 'Operating Systems: Deadlocks & Memory Management (5M) [Demo]',
    subject: 'Operating Systems',
    topic: 'Deadlocks & Paging',
    config: { marks: 5, questionCount: 10, difficulty: 'Mixed', importanceFilter: 'All' },
    hasPyqDocs: true,
    hasSyllabusDocs: true,
    analysisNotes: ['[Demo Preview] Sample evidence-based question bank illustrating verified PYQ citations and source page references.'],
    disclaimer: 'Importance estimates are evidence-based assessments derived solely from uploaded documents and do not guarantee actual exam questions.',
    createdAt: new Date(now - dayMs).toISOString(),
    questions: [
      {
        _id: 'pq-pred-1',
        question: 'Explain the four Coffman conditions necessary for a deadlock and describe one practical strategy to break Circular Wait.',
        marks: 5,
        questionType: 'technical',
        difficulty: 'Medium',
        importance: 'High',
        evidenceStrength: 'Strong',
        reason: 'Verified match in 1 uploaded PYQ document(s). Explicitly listed in uploaded syllabus.',
        supportingTopic: 'Deadlock Conditions',
        sourceDocument: 'OS_PYQ_EndSem_2023_2024.pdf',
        sourcePage: 2,
        appearedInPyq: true,
        pyqRepetitionCount: 2,
        pyqEvidenceNote: 'Similar question found in uploaded PYQ papers (demo illustration).',
        suggestedAnswer: '**Necessary Conditions (Coffman):**\n- **Mutual Exclusion:** At least one resource must be held in non-shareable mode.\n- **Hold and Wait:** A process holds one resource while waiting for additional resources.\n- **No Preemption:** Resources cannot be forcibly taken away.\n- **Circular Wait:** A closed cycle exists in the resource allocation graph.\n\n**Breaking Circular Wait:**\nAssign a global numerical order to all resource types and require every process to request locks strictly in increasing order.',
        missingInfoNote: '',
        bookmarked: true,
        isCompleted: false,
      },
      {
        _id: 'pq-pred-2',
        question: 'Differentiate between Demand Paging and Swapping, and explain the role of the Translation Lookaside Buffer (TLB).',
        marks: 5,
        questionType: 'comparison',
        difficulty: 'Medium',
        importance: 'Moderate',
        evidenceStrength: 'Moderate',
        reason: 'Covered in uploaded syllabus and recurs across multiple documents.',
        supportingTopic: 'Virtual Memory',
        sourceDocument: 'OS_University_Syllabus_2025.pdf',
        sourcePage: 3,
        appearedInPyq: false,
        pyqRepetitionCount: 0,
        pyqEvidenceNote: 'No close match verified in uploaded PYQ papers.',
        suggestedAnswer: '**Demand Paging vs Swapping:**\n- Demand paging loads individual pages into memory lazily only upon page fault.\n- Swapping moves an entire process image between main memory and backing store.\n\n**Role of TLB:**\nA fast associative hardware cache holding recent virtual-to-physical frame mappings to reduce Effective Access Time.',
        missingInfoNote: 'Uploaded syllabus outline omits numerical Effective Access Time (EAT) formula examples.',
        bookmarked: false,
        isCompleted: true,
      },
      {
        _id: 'pq-pred-3',
        question: 'Define Thrashing and briefly describe how the Working-Set model reduces excessive page faults.',
        marks: 5,
        questionType: 'conceptual',
        difficulty: 'Easy',
        importance: 'Low',
        evidenceStrength: 'Limited',
        reason: 'Derived from uploaded study material with limited cross-document repetition evidence.',
        supportingTopic: 'Page Replacement',
        sourceDocument: 'OS_PYQ_EndSem_2023_2024.pdf',
        sourcePage: 5,
        appearedInPyq: false,
        pyqRepetitionCount: 0,
        pyqEvidenceNote: 'No close match verified in uploaded PYQ papers.',
        suggestedAnswer: '**Thrashing** happens when a system spends more time swapping pages in and out than executing CPU instructions.\n\nThe **Working-Set Model** tracks the distinct pages referenced within a recent time window Δ and ensures each active process holds enough frames to cover its working set.',
        missingInfoNote: '',
        bookmarked: false,
        isCompleted: false,
      },
    ],
  },
];

export function resolvePreviewGet(url = '') {
  const clean = url.split('?')[0];

  if (clean === '/predictor/documents') {
    return { success: true, data: { documents: PREVIEW_PREDICTOR_DOCS } };
  }
  if (clean === '/predictor/sets') {
    return {
      success: true,
      data: {
        sets: PREVIEW_PREDICTOR_SETS.map((s) => ({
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
    };
  }
  if (clean.startsWith('/predictor/sets/')) {
    const id = clean.split('/').pop();
    const found = PREVIEW_PREDICTOR_SETS.find((s) => s._id === id) || PREVIEW_PREDICTOR_SETS[0];
    return { success: true, data: { questionSet: found } };
  }

  if (clean === '/assessments/history') {
    const mcq = PREVIEW_QUIZ_HISTORY.map((r) => ({
      _id: r._id,
      kind: 'mcq',
      title: r.quizTitle,
      subject: r.subject,
      topic: 'General',
      type: 'MCQ Practice',
      difficulty: r.difficulty,
      marksObtained: r.score,
      maxMarks: r.totalQuestions,
      percentage: r.percentage,
      evaluationMode: 'auto_graded',
      feedbackSummary: `[Demo] Scored ${r.score}/${r.totalQuestions} (${r.percentage}%).`,
      completedAt: r.completedAt,
      reportUrl: null,
    }));
    const subs = PREVIEW_ASSESSMENT_SUBMISSIONS.map((s) => ({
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
      submissionMethod: s.submissionMethod,
      status: s.status,
      feedbackSummary: s.overallFeedback,
      completedAt: s.completedAt,
      reportUrl: `/assessments/submissions/${s._id}/report`,
    }));
    return {
      success: true,
      data: {
        history: [...mcq, ...subs].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)),
      },
    };
  }
  if (clean.startsWith('/assessments/submissions/')) {
    const id = clean.split('/').pop();
    const found = PREVIEW_ASSESSMENT_SUBMISSIONS.find((s) => s._id === id) || PREVIEW_ASSESSMENT_SUBMISSIONS[0];
    return { success: true, data: { submission: found } };
  }
  if (clean === '/assessments') {
    const typeMatch = url.includes('type=coding') ? 'coding' : url.includes('type=descriptive') ? 'descriptive' : 'all';
    const list =
      typeMatch === 'coding'
        ? PREVIEW_ASSESSMENTS_CODING
        : typeMatch === 'descriptive'
        ? PREVIEW_ASSESSMENTS_DESCRIPTIVE
        : [...PREVIEW_ASSESSMENTS_DESCRIPTIVE, ...PREVIEW_ASSESSMENTS_CODING];
    return { success: true, data: { assessments: list } };
  }

  if (clean === '/auth/me') return { success: true, data: { user: PREVIEW_USER } };
  if (clean === '/auth/capabilities') return { success: true, data: { emailDeliveryConfigured: false, googleAuthEnabled: false } };
  if (clean === '/dashboard') {
    return {
      success: true,
      data: {
        greetingName: PREVIEW_USER.name,
        stats: {
          todayProgress: 50,
          todayActivitiesCount: 2,
          currentStreak: 5,
          longestStreak: 12,
          totalSubjects: PREVIEW_SUBJECTS.length,
          totalTopics: 16,
          completedTopics: 9,
          totalQuizzes: PREVIEW_QUIZ_HISTORY.length,
          averageQuizScore: 80,
          studyPlansCount: 1,
          unclaimedBadges: 1,
        },
        todayGoals: PREVIEW_GOALS.slice(0, 3),
        continueLearning: PREVIEW_SUBJECTS,
        upcomingTasks: PREVIEW_GOALS.filter((g) => !g.isCompleted),
        recentActivities: PREVIEW_ACTIVITIES,
        recentBadges: PREVIEW_BADGES.filter((b) => b.unlocked),
        weeklyCalendar: buildCalendar(7),
      },
    };
  }
  if (clean === '/subjects') return { success: true, data: { subjects: PREVIEW_SUBJECTS } };
  if (clean === '/goals') return { success: true, data: { goals: PREVIEW_GOALS } };
  if (clean === '/study-plans') return { success: true, data: { studyPlans: PREVIEW_STUDY_PLANS } };
  if (clean === '/quizzes') return { success: true, data: { quizzes: PREVIEW_QUIZZES } };
  if (clean === '/quizzes/history') return { success: true, data: { history: PREVIEW_QUIZ_HISTORY } };
  if (clean.startsWith('/quizzes/results/')) {
    const id = clean.split('/').pop();
    const found = PREVIEW_QUIZ_HISTORY.find((r) => r._id === id) || PREVIEW_QUIZ_HISTORY[0];
    return { success: true, data: { result: found } };
  }
  if (clean.startsWith('/quizzes/')) {
    const id = clean.split('/').pop();
    const found = PREVIEW_QUIZZES.find((q) => q._id === id) || PREVIEW_QUIZZES[0];
    return { success: true, data: { quiz: found } };
  }
  if (clean === '/ai/status') {
    return {
      success: true,
      data: {
        configured: false,
        message: 'Visual Preview Mode: Gemini API is not configured yet.',
      },
    };
  }
  if (clean === '/ai/chats') return { success: true, data: { chats: PREVIEW_CHATS } };
  if (clean.startsWith('/ai/chats/')) {
    const id = clean.split('/').pop();
    const found = PREVIEW_CHATS.find((c) => c._id === id) || PREVIEW_CHATS[0];
    return { success: true, data: { chat: found } };
  }
  if (clean === '/progress') {
    return {
      success: true,
      data: {
        summary: {
          currentStreak: 5,
          longestStreak: 12,
          totalTopics: 16,
          completedTopics: 9,
          topicCompletionRate: 56,
          totalGoals: 4,
          completedGoals: 1,
          totalQuizzes: 3,
          averageScore: 80,
          bestScore: 100,
          weeklyActiveDays: 5,
        },
        subjectProgress: PREVIEW_SUBJECTS.map((s) => ({
          _id: s._id,
          name: s.name,
          color: s.color,
          totalTopics: s.totalTopics,
          completedTopics: s.completedTopics,
          percentage: s.progress,
        })),
        quizTrend: PREVIEW_QUIZ_HISTORY.slice().reverse().map((q) => ({
          id: q._id,
          title: q.quizTitle,
          subject: q.subject,
          percentage: q.percentage,
          completedAt: q.completedAt,
        })),
        activityCalendar: buildCalendar(14),
        recentActivities: PREVIEW_ACTIVITIES,
      },
    };
  }
  if (clean === '/achievements') {
    return {
      success: true,
      data: {
        badges: PREVIEW_BADGES,
        stats: {
          total: PREVIEW_BADGES.length,
          unlocked: PREVIEW_BADGES.filter((b) => b.unlocked).length,
          claimed: PREVIEW_BADGES.filter((b) => b.claimed).length,
          unclaimed: PREVIEW_BADGES.filter((b) => b.unlocked && !b.claimed).length,
        },
      },
    };
  }
  if (clean === '/users/profile') {
    return {
      success: true,
      data: {
        user: PREVIEW_USER,
        stats: {
          subjectsCount: PREVIEW_SUBJECTS.length,
          totalTopics: 16,
          completedTopics: 9,
          totalQuizzes: 3,
          averageScore: 80,
          totalActivities: 8,
          earnedBadges: 3,
          unlockedBadges: 4,
        },
        badges: PREVIEW_BADGES.filter((b) => b.unlocked),
        recentQuizzes: PREVIEW_QUIZ_HISTORY,
      },
    };
  }

  return null;
}

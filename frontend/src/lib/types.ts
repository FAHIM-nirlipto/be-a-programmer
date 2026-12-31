// Types mirror the backend DTOs (see docs/API_DOCUMENTATION.md). Keep them in sync when the API changes.

export interface User {
  id: number;
  username: string;
  email: string;
  displayName: string;
  role: "LEARNER" | "ADMIN";
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export type Experience = "NONE" | "BEGINNER" | "SOME" | "PROFESSIONAL";
export type MentorMode =
  | "BEGINNER_TEACHER"
  | "SENIOR_DEVELOPER"
  | "DEBUGGING_MENTOR"
  | "CODE_REVIEWER"
  | "INTERVIEWER"
  | "PROJECT_SUPERVISOR"
  | "ARCHITECTURE_MENTOR"
  | "SOCRATIC_TUTOR";

export interface Profile {
  onboarded: boolean;
  experienceLevel: Experience;
  careerTrack: string;
  extraTracks: string[];
  dailyMinutes: number;
  studyDaysPerWeek: number;
  targetMonths: number;
  language: "en" | "bn";
  hasLocalEnv: boolean;
  theme: "system" | "light" | "dark";
  reminderTime: string | null;
  mentorMode: MentorMode;
}

export interface Me {
  user: User;
  profile: Profile;
}

// ------------------------------------------------------------------ curriculum

export interface TrackSummary {
  id: string;
  title: string;
  tagline: string;
  icon: string;
  color: string;
  description: string;
  prerequisites: string[];
  languages: string[];
  estimatedHours: number;
  moduleCount: number;
  modulesWithContent: number;
  lessonCount: number;
  challengeCount: number;
  projectCount: number;
  coveragePercent: number;
  progressPercent?: number | null;
}

export type Competency = "NOT_STARTED" | "LEARNING" | "PRACTICING" | "DEVELOPING" | "COMPETENT" | "ADVANCED";

export interface SkillNode {
  id: string;
  title: string;
  summary?: string;
  lessonCount: number;
  lessonsCompleted: number;
  challengeCount: number;
  challengesSolved: number;
  averageQuiz: number;
  competency: Competency;
  planned: boolean;
  nextLessonId?: string | null;
  explanation: string;
}

export interface StageNode {
  id: string;
  title: string;
  summary?: string;
  skills: SkillNode[];
}

export interface TrackSkills {
  trackId: string;
  title: string;
  lessonCount: number;
  lessonsCompleted: number;
  percent: number;
  skillsTotal: number;
  skillsCompetent: number;
  stages: StageNode[];
}

export interface ProjectRef {
  id: string;
  title: string;
  level: string;
  hours: number;
}

export interface TrackDetail {
  summary: TrackSummary;
  outcomes: string[];
  readiness: string[];
  portfolio: string[];
  interview?: string;
  skills: TrackSkills;
  projects: ProjectRef[];
  nextLessonId?: string | null;
}

export interface LessonRef {
  id: string;
  title: string;
  moduleId: string;
  minutes: number;
}

export interface QuizQuestionView {
  index: number;
  type: "choice" | "output";
  question: string;
  code?: string;
  options?: string[];
}

export interface ExerciseView {
  prompt: string;
  language: Language;
  starter: string;
  input?: string;
  expectedOutput: string;
  hint?: string;
}

export interface ChallengeRef {
  id: string;
  title: string;
  type: ChallengeType;
  difficulty: Difficulty;
  solved: boolean;
}

export interface LessonProgress {
  status: "STARTED" | "COMPLETED";
  quizBestScore: number;
  quizAttempts: number;
  exercisePassed: boolean;
  completedAt?: string | null;
}

export interface LessonView {
  id: string;
  title: string;
  trackId: string;
  trackTitle: string;
  moduleId: string;
  moduleTitle: string;
  order: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  minutes: number;
  language: string;
  objectives: string[];
  prerequisites: LessonRef[];
  body: string;
  lang: "en" | "bn";
  translated: boolean;
  availableLanguages: string[];
  quiz: QuizQuestionView[];
  exercise?: ExerciseView | null;
  challenges: ChallengeRef[];
  projects: string[];
  next?: LessonRef | null;
  previous?: LessonRef | null;
  progress: LessonProgress;
  passMark: number;
}

export interface QuestionResult {
  index: number;
  correct: boolean;
  correctIndex?: number | null;
  correctAnswer?: string | null;
  explanation: string;
}

export interface AchievementView {
  id: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedAt?: string | null;
}

export interface LevelView {
  level: number;
  title: string;
  minXp: number;
  nextLevelXp?: number | null;
  nextTitle?: string | null;
}

export interface Reward {
  xp: number;
  newAchievements: AchievementView[];
  level?: LevelView | null;
  levelUp: boolean;
}

export interface QuizResult {
  score: number;
  passed: boolean;
  correct: number;
  total: number;
  results: QuestionResult[];
  progress: LessonProgress;
  lessonCompleted: boolean;
  reward: Reward;
  nextStep: string;
}

// ------------------------------------------------------------------ execution / grading

export type Language = "java" | "python" | "javascript" | "sql" | "c" | "cpp" | "go" | "php";
export type RunStatus = "OK" | "COMPILE_ERROR" | "RUNTIME_ERROR" | "TIMEOUT" | "OUTPUT_LIMIT" | "REJECTED" | "UNAVAILABLE";

export interface SourceFile {
  name: string;
  content: string;
}

export interface RunResponse {
  status: RunStatus;
  stdout: string;
  stderr: string;
  exitCode?: number | null;
  durationMs: number;
  truncated: boolean;
  compileOutput?: string | null;
  engine: string;
  verified: boolean;
}

export interface RuntimeInfo {
  language: string;
  available: boolean;
  version?: string | null;
  detail: string;
}

export interface RuntimesResponse {
  mode: string;
  runtimes: Record<Language, RuntimeInfo>;
  limits: { timeoutSeconds: number; maxOutputBytes: number };
}

export interface TestOutcome {
  name: string;
  hidden: boolean;
  passed: boolean;
  input?: string | null;
  expected?: string | null;
  actual?: string | null;
  error?: string | null;
  status: RunStatus;
  durationMs: number;
}

export interface CheckOutcome {
  rule: string;
  passed: boolean;
  message?: string | null;
}

export interface GradeReport {
  available: boolean;
  passed: boolean;
  score: number;
  passedCount: number;
  total: number;
  compileOutput?: string | null;
  tests: TestOutcome[];
  checks: CheckOutcome[];
  engine: string;
  message: string;
}

export interface SqlResult {
  columns: string[];
  rows: string[][];
  error?: string | null;
}

export interface SqlReport {
  available: boolean;
  passed: boolean;
  score: number;
  actual?: SqlResult | null;
  expectedRows: number;
  expectedColumns: number;
  message: string;
}

export interface ExerciseResult {
  report: GradeReport;
  progress: LessonProgress;
  lessonCompleted: boolean;
  reward: Reward;
  solutionAvailable: boolean;
}

// ------------------------------------------------------------------ challenges

export type ChallengeType =
  | "write-code"
  | "find-bug"
  | "complete-code"
  | "refactor"
  | "build-feature"
  | "debugging-mission"
  | "sql"
  | "predict-output"
  | "multiple-choice"
  | "code-reading"
  | "arrange-steps";
export type Difficulty = "easy" | "medium" | "hard";

export interface ChallengeSummary {
  id: string;
  title: string;
  trackId: string;
  moduleId: string;
  moduleTitle: string;
  type: ChallengeType;
  difficulty: Difficulty;
  minutes: number;
  objective: string;
  language?: Language | null;
  solved: boolean;
  attempts: number;
  bestScore: number;
}

export interface ChallengeProgress {
  attempts: number;
  hintsRevealed: number;
  bestScore: number;
  solved: boolean;
  solutionRevealed: boolean;
  hypothesisCorrect?: boolean | null;
  solutionAvailable: boolean;
}

export interface ChallengeView {
  id: string;
  title: string;
  trackId: string;
  moduleId: string;
  moduleTitle: string;
  type: ChallengeType;
  difficulty: Difficulty;
  minutes: number;
  objective: string;
  instructions: string;
  language?: Language | null;
  starterFiles: SourceFile[];
  hintCount: number;
  revealedHints: string[];
  publicTests: { name: string; input: string; expected: string }[];
  hiddenTestCount: number;
  mustContain: string[];
  mustNotContain: string[];
  code?: string | null;
  question?: string | null;
  options?: string[] | null;
  dataset?: string | null;
  ordered: boolean;
  scenario?: string | null;
  errorOutput?: string | null;
  hypotheses?: { index: number; text: string }[] | null;
  relatedLessons: string[];
  progress: ChallengeProgress;
  explanation?: string | null;
  rootCause?: string | null;
  weekly: boolean;
}

export interface SubmitResult {
  passed: boolean;
  score: number;
  message: string;
  report?: GradeReport | null;
  sql?: SqlReport | null;
  progress: ChallengeProgress;
  reward: Reward;
  explanation?: string | null;
  rootCause?: string | null;
}

export interface SolutionView {
  files: SourceFile[];
  answerText?: string | null;
  answerIndex?: number | null;
  explanation?: string | null;
  rootCause?: string | null;
}

// ------------------------------------------------------------------ dashboard / gamification

export interface Stats {
  totalXp: number;
  level: LevelView;
  currentStreak: number;
  bestStreak: number;
  xpThisWeek: number;
  achievements: AchievementView[];
}

export interface Mission {
  id: string;
  kind: "LEARN" | "PRACTICE" | "DEBUG" | "REVIEW";
  title: string;
  description: string;
  link: string;
  done: boolean;
}

export interface LessonCard {
  id: string;
  title: string;
  trackId: string;
  moduleTitle: string;
  minutes: number;
  reason: string;
}

export interface ScheduledItem {
  id: number;
  day: string;
  itemType: "LESSON" | "CHALLENGE" | "PROJECT" | "REVIEW";
  itemId: string;
  title: string;
  minutes: number;
  done: boolean;
}

export interface Dashboard {
  displayName: string;
  careerTrack: string;
  careerTrackTitle: string;
  experienceLevel: Experience;
  onboarded: boolean;
  stats: Stats;
  recommended?: LessonCard | null;
  continueLesson?: LessonCard | null;
  missions: Mission[];
  daily: { goalMinutes: number; minutesLogged: number; outcomesToday: number; missionsDone: number; missionsTotal: number };
  weeklyChallenge?: ChallengeSummary | null;
  recentChallenges: { id: string; title: string; type: ChallengeType; difficulty: Difficulty; solved: boolean; bestScore: number }[];
  projects: { id: string; title: string; milestonesDone: number; milestonesTotal: number; status: string }[];
  trackSkills?: TrackSkills | null;
  counters: { lessonsCompleted: number; challengesSolved: number; challengesAttempted: number; successRate: number; studyMinutes: number };
  today: ScheduledItem[];
  nextAction: string;
  nextActionLink: string;
}

// ------------------------------------------------------------------ projects

export interface ProjectSummary {
  id: string;
  title: string;
  trackId: string;
  level: string;
  hours: number;
  summary: string;
  milestoneCount: number;
  stacks: string[];
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  milestonesDone: number;
}

export interface Milestone {
  id: string;
  title: string;
  description?: string | null;
  acceptance: string[];
  checked: number[];
  notes?: string | null;
  completed: boolean;
}

export interface ProjectDetail {
  project: {
    id: string;
    title: string;
    trackId: string;
    level: string;
    hours: number;
    summary: string;
    scenario: string;
    functional: string[];
    nonFunctional: string[];
    architecture?: string | null;
    schema?: string | null;
    api: { method: string; path: string; description: string }[];
    tasks: string[];
    readme?: string | null;
    reviewChecklist: string[];
  };
  implementations: { stack: string; path?: string | null; run?: string | null; availableLocally: boolean }[];
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  implementation?: string | null;
  repoUrl?: string | null;
  milestones: Milestone[];
}

// ------------------------------------------------------------------ mentor

export interface MentorContext {
  lessonId?: string | null;
  challengeId?: string | null;
  language?: string | null;
  code?: string | null;
  error?: string | null;
  lastRunOutput?: string | null;
  interviewBank?: string | null;
}

export interface MentorStatus {
  activeProvider: "ollama" | "openai" | "rule-based";
  activeLabel: string;
  aiAvailable: boolean;
  providers: { id: string; label: string; configured: boolean; reachable: boolean; help: string }[];
  modes: MentorMode[];
}

export interface ChatResponse {
  conversationId: number;
  reply: string;
  provider: string;
  aiGenerated: boolean;
  notice?: string | null;
}

export interface Conversation {
  id: number;
  title: string;
  mode: MentorMode;
  contextType?: string | null;
  contextId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  provider?: string | null;
  createdAt: string;
}

// ------------------------------------------------------------------ planner

export interface Plan {
  estimate: {
    trackId: string;
    trackTitle: string;
    remainingLessons: number;
    remainingLessonMinutes: number;
    projectHours: number;
    totalHoursNeeded: number;
    weeklyMinutes: number;
    estimatedWeeks: number;
    estimatedMonths: number;
    targetMonths: number;
    verdict: "REALISTIC" | "TIGHT" | "UNREALISTIC";
    note: string;
  };
  dailyTemplate: { activity: string; minutes: number; description: string }[];
  weakTopics: { lessonId: string; title: string; quizScore: number }[];
  nextLessons: string[];
  advice: string[];
}

export interface LearningSession {
  id: number;
  day: string;
  minutes: number;
  note?: string | null;
  createdAt: string;
}

// ------------------------------------------------------------------ interview / library / portfolio

export interface InterviewBankSummary {
  id: string;
  title: string;
  trackId: string;
  questions: number;
  byType: Record<string, number>;
  answered: number;
}

export interface InterviewQuestionView {
  id: string;
  type: string;
  difficulty: string;
  question: string;
  challenge?: string | null;
  answered: boolean;
  lastCoverage?: number | null;
}

export interface InterviewAnswerResult {
  coverage: number;
  covered: string[];
  missed: string[];
  modelAnswer: string;
  challenge?: string | null;
  xp: number;
}

export interface ResourceSummary {
  id: string;
  title: string;
  category: string;
  tracks: string[];
  languages: string[];
  summary: string;
}

export interface Resource extends ResourceSummary {
  body: string;
  sourcePath: string;
}

export interface SearchHit {
  type: "LESSON" | "CHALLENGE" | "RESOURCE" | "PROJECT";
  id: string;
  title: string;
  context: string;
  link: string;
}

export interface BookmarkView {
  id: number;
  itemType: "LESSON" | "RESOURCE" | "CHALLENGE" | "PROJECT";
  itemId: string;
  title: string;
  link: string;
}

export interface Portfolio {
  displayName: string;
  username: string;
  careerTrack: string;
  memberSince: string;
  stats: Stats;
  tracks: TrackSkills[];
  demonstratedSkills: {
    trackTitle: string;
    skill: string;
    competency: Competency;
    lessonsCompleted: number;
    lessonCount: number;
    challengesSolved: number;
    challengeCount: number;
  }[];
  projects: {
    id: string;
    title: string;
    trackId: string;
    level: string;
    status: string;
    repoUrl?: string | null;
    implementation?: string | null;
    milestonesDone: number;
    milestonesTotal: number;
  }[];
  studyMinutes: number;
  exams: ExamSummary[];
}

// ------------------------------------------------------------------ exams

export interface ExamSummary {
  id: number;
  trackId: string;
  trackTitle: string;
  /** Missing for the final exam of a track. */
  stageId?: string | null;
  stageTitle?: string | null;
  startedAt: string;
  open: boolean;
  submitted: boolean;
  score: number;
  theoryScore: number;
  practicalScore?: number | null;
  passed: boolean;
}

export interface ExamQuestion {
  key: string;
  type: "choice" | "output";
  question: string;
  code?: string | null;
  options?: string[] | null;
}

export interface ExamTask {
  id: string;
  title: string;
  instructions: string;
  language: string;
  starter: string;
  dataset?: string | null;
  publicTests: { name: string; input: string; expected: string }[];
  hiddenTestCount: number;
}

export interface ExamView {
  summary: ExamSummary;
  secondsLeft: number;
  passMark: number;
  practicalMinimum: number;
  questions: ExamQuestion[];
  tasks: ExamTask[];
}

export interface ExamQuestionResult {
  key: string;
  correct: boolean;
  correctIndex?: number | null;
  correctAnswer?: string | null;
  explanation?: string | null;
}

export interface ExamTaskResult {
  id: string;
  passed: boolean;
  score: number;
  message: string;
}

export interface ExamResult {
  summary: ExamSummary;
  late: boolean;
  questions: ExamQuestionResult[];
  tasks: ExamTaskResult[];
  revise: { lessonId: string; title: string }[];
  reward: Reward;
}

export interface Coverage {
  tracks: {
    id: string;
    title: string;
    modules: number;
    complete: number;
    planned: number;
    lessons: number;
    challenges: number;
    projects: number;
    moduleDetails: { id: string; title: string; stage: string; lessons: number; challenges: number; status: "COMPLETE" | "LESSONS_ONLY" | "PLANNED" }[];
  }[];
  totalLessons: number;
  totalChallenges: number;
  totalProjects: number;
  totalResources: number;
  interviewQuestions: number;
  translatedLessons: number;
  issues: number;
}

// ------------------------------------------------------------------ challenge actions / playground snippets

export interface HintResponse {
  index: number;
  hint: string;
  remaining: number;
}

export interface HypothesisResult {
  correct: boolean;
  why: string;
  firstTry: boolean;
}

export interface WeeklyChallenge {
  week: string;
  challenge?: ChallengeView | null;
}

export interface Snippet {
  id: number;
  title: string;
  language: Language;
  code: string;
  stdin?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ------------------------------------------------------------------ admin

export interface AdminStats {
  users: number;
  executionsLast24h: number;
  executionMode: string;
  runtimes: Record<string, RuntimeInfo>;
  mentor: MentorStatus;
}

export interface CurriculumIssue {
  path: string;
  message: string;
}

export interface AdminCurriculum {
  contentRoot: string;
  issues: CurriculumIssue[];
  coverage: Coverage;
}

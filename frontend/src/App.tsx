import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Spinner } from "@/components/ui/misc";
import { useMe } from "@/lib/queries";
import { useAuth } from "@/stores/auth";

const LandingPage = lazy(() => import("@/pages/LandingPage"));
const AuthPage = lazy(() => import("@/pages/AuthPage"));
const OnboardingPage = lazy(() => import("@/pages/OnboardingPage"));
const DashboardPage = lazy(() => import("@/pages/DashboardPage"));
const RoadmapsPage = lazy(() => import("@/pages/RoadmapsPage"));
const RoadmapDetailPage = lazy(() => import("@/pages/RoadmapDetailPage"));
const LearnIndexPage = lazy(() => import("@/pages/LearnIndexPage"));
const LessonPage = lazy(() => import("@/pages/LessonPage"));
const ChallengesPage = lazy(() => import("@/pages/ChallengesPage"));
const ChallengePage = lazy(() => import("@/pages/ChallengePage"));
const DebugLabPage = lazy(() => import("@/pages/DebugLabPage"));
const LabsPage = lazy(() => import("@/pages/LabsPage"));
const PlaygroundPage = lazy(() => import("@/pages/PlaygroundPage"));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage"));
const ProjectPage = lazy(() => import("@/pages/ProjectPage"));
const MentorPage = lazy(() => import("@/pages/MentorPage"));
const ExamsPage = lazy(() => import("@/pages/ExamsPage"));
const ExamPage = lazy(() => import("@/pages/ExamPage"));
const InterviewPage = lazy(() => import("@/pages/InterviewPage"));
const LibraryPage = lazy(() => import("@/pages/LibraryPage"));
const ResourcePage = lazy(() => import("@/pages/ResourcePage"));
const PlannerPage = lazy(() => import("@/pages/PlannerPage"));
const PortfolioPage = lazy(() => import("@/pages/PortfolioPage"));
const SettingsPage = lazy(() => import("@/pages/SettingsPage"));
const AdminPage = lazy(() => import("@/pages/AdminPage"));
const CoveragePage = lazy(() => import("@/pages/CoveragePage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

/** Signed-in area. New learners are sent to onboarding first so they always know where to start. */
function RequireAuth({ children }: { children: ReactNode }) {
  const token = useAuth((s) => s.token);
  const location = useLocation();
  const me = useMe();
  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (me.isLoading) return <Spinner className="py-24" />;
  if (me.data && !me.data.profile.onboarded && location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }
  return <>{children}</>;
}

function GuestOnly({ children }: { children: ReactNode }) {
  const token = useAuth((s) => s.token);
  return token ? <Navigate to="/dashboard" replace /> : <>{children}</>;
}

export default function App() {
  return (
    <Suspense fallback={<Spinner className="py-24" />}>
      <Routes>
        <Route path="/" element={<GuestOnly><LandingPage /></GuestOnly>} />
        <Route path="/login" element={<GuestOnly><AuthPage mode="login" /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><AuthPage mode="register" /></GuestOnly>} />
        <Route path="/coverage" element={<CoveragePage />} />
        <Route path="/onboarding" element={<RequireAuth><OnboardingPage /></RequireAuth>} />
        <Route element={<RequireAuth><AppShell /></RequireAuth>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/roadmaps" element={<RoadmapsPage />} />
          <Route path="/roadmaps/:trackId" element={<RoadmapDetailPage />} />
          <Route path="/learn" element={<LearnIndexPage />} />
          <Route path="/learn/:lessonId" element={<LessonPage />} />
          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/challenges/:challengeId" element={<ChallengePage />} />
          <Route path="/debug-lab" element={<DebugLabPage />} />
          <Route path="/labs" element={<LabsPage />} />
          <Route path="/playground" element={<PlaygroundPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectPage />} />
          <Route path="/mentor" element={<MentorPage />} />
          <Route path="/exams" element={<ExamsPage />} />
          <Route path="/exams/:examId" element={<ExamPage />} />
          <Route path="/interview" element={<InterviewPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/library/:resourceId" element={<ResourcePage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

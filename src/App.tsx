import { DataProvider, useData } from "./services/state";
import { useRoute } from "./app/router";
import { StudentLayout } from "./layouts/StudentLayout";
import { AdminLayout } from "./layouts/AdminLayout";
import { Home } from "./features/Home";
import { Learning } from "./features/Learning";
import { DsaLearning } from "./features/DsaLearning";
import { StudyActivity } from "./features/ActivityHeatmap";
import { PrivacySettings } from "./features/Privacy";
import { AdminSharedProfile } from "./features/AdminSharedProfile";
import { Profile } from "./features/Profile";
import { AdminDemoLogin } from "./features/AdminDemoLogin";
import { AdminVisualizers } from "./features/AdminVisualizers";
import { AdminPractice } from "./features/AdminPractice";
import { Planner } from "./features/Planner";
import { Timer } from "./features/Timer";
import {
  Insights,
  Schedule,
  Projects,
  Resources,
  Routine,
  More,
} from "./features/Misc";
import {
  AdminCrud,
  AdminOverview,
  AdminGoals,
  AdminData,
  AdminSettings,
  AdminActivity,
  AdminLessons,
} from "./features/Admin";
function Routes() {
  const path = useRoute();
  const { ready, error } = useData();
  if (!ready)
    return <div className="loading-screen">Preparing FocusPilot…</div>;
  if (path === "/admin/login") return <AdminDemoLogin />;
  const isAdmin = path === "/admin" || path.startsWith("/admin/");
  const adminScreen =
    path === "/admin" ? (
      <AdminOverview />
    ) : path === "/admin/curriculum" ? (
      <AdminCrud kind="categories" />
    ) : path === "/admin/subjects" ? (
      <AdminCrud kind="subjects" />
    ) : path === "/admin/chapters" ? (
      <AdminCrud kind="chapters" />
    ) : path === "/admin/topics" ? (
      <AdminCrud kind="topics" />
    ) : path === "/admin/lessons" ? (
      <AdminLessons />
    ) : path === "/admin/visualizers" ? (
      <AdminVisualizers />
    ) : path === "/admin/practice" ? (
      <AdminPractice />
    ) : path === "/admin/tasks" ? (
      <AdminCrud kind="tasks" />
    ) : path === "/admin/timetable" ? (
      <AdminCrud kind="timeBlocks" />
    ) : path === "/admin/goals" ? (
      <AdminGoals />
    ) : path === "/admin/projects" ? (
      <AdminCrud kind="projects" />
    ) : path === "/admin/resources" ? (
      <AdminCrud kind="resources" />
    ) : path === "/admin/data" ? (
      <AdminData />
    ) : path === "/admin/activity" ? (
      <AdminActivity />
    ) : path === "/admin/users" ? (
      <AdminSharedProfile />
    ) : (
      <AdminSettings />
    );
  const screen =
    path === "/" ? (
      <Home />
    ) : path === "/learn" ? (
      <Learning />
    ) : path.startsWith("/learn/topic/") ? (
    <DsaLearning topicId={path.split("/")[3] || ""} />
    ) : path.startsWith("/learn/") ? (
      <Learning key={path} categoryId={path.split("/")[2]} />
    ) : path === "/planner" ? (
      <Planner />
    ) : path === "/timer" ? (
      <Timer />
    ) : path === "/analytics" ? (
      <Insights />
    ) : path === "/activity" ? (
      <StudyActivity />
    ) : path === "/timetable" ? (
      <Schedule />
    ) : path === "/projects" ? (
      <Projects />
    ) : path === "/resources" ? (
      <Resources />
    ) : path === "/routine" ? (
      <Routine />
    ) : path === "/profile" ? (
      <Profile />
    ) : path === "/privacy" ? (
      <PrivacySettings />
    ) : (
      <More />
    );
  return (
    <>
      {error && <div className="storage-warning">{error}</div>}
      {isAdmin ? (
        <AdminLayout path={path}>{adminScreen}</AdminLayout>
      ) : (
        <StudentLayout path={path} title="FocusPilot">
          {screen}
        </StudentLayout>
      )}
    </>
  );
}
export default function App() {
  return (
    <DataProvider>
      <Routes />
    </DataProvider>
  );
}

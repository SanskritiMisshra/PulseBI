import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { isProjectSlug } from "@/data/projects";
import { ProjectLayout } from "@/pages/ProjectLayout";
import { NotFoundPage } from "@/pages/NotFoundPage";

// Route-level code splitting for heavy libraries (Recharts, Markdown, PDF.js, JSZip, Zoom)
const DashboardPage = lazy(() =>
  import("@/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })),
);
const SettingsPage = lazy(() =>
  import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);
const ComparePage = lazy(() =>
  import("@/pages/ComparePage").then((m) => ({ default: m.ComparePage })),
);
const AboutPage = lazy(() =>
  import("@/pages/AboutPage").then((m) => ({ default: m.AboutPage })),
);
const GalleryPage = lazy(() =>
  import("@/pages/GalleryPage").then((m) => ({ default: m.GalleryPage })),
);
const StoryPage = lazy(() =>
  import("@/pages/StoryPage").then((m) => ({ default: m.StoryPage })),
);
const ExplorePage = lazy(() =>
  import("@/pages/ExplorePage").then((m) => ({ default: m.ExplorePage })),
);
const WriteupPage = lazy(() =>
  import("@/pages/WriteupPage").then((m) => ({ default: m.WriteupPage })),
);
const ReviewPage = lazy(() =>
  import("@/pages/ReviewPage").then((m) => ({ default: m.ReviewPage })),
);
const ReportPage = lazy(() =>
  import("@/pages/ReportPage").then((m) => ({ default: m.ReportPage })),
);
const DownloadsPage = lazy(() =>
  import("@/pages/DownloadsPage").then((m) => ({ default: m.DownloadsPage })),
);
const NotebookHealthPage = lazy(() =>
  import("@/pages/NotebookHealthPage").then((m) => ({ default: m.NotebookHealthPage })),
);

function RouteSkeleton() {
  return (
    <div className="grid gap-4" aria-busy="true" aria-label="Loading view">
      <div className="cb-pane h-32 animate-pulse" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="cb-pane h-40 animate-pulse" />
        <div className="cb-pane h-40 animate-pulse" />
        <div className="cb-pane h-40 animate-pulse" />
        <div className="cb-pane h-40 animate-pulse" />
      </div>
    </div>
  );
}

function ProjectGuard() {
  const { project } = useParams<{ project: string }>();
  if (!isProjectSlug(project)) return <NotFoundPage />;
  return <ProjectLayout project={project} />;
}

function ProjectRoute({
  tab,
}: {
  tab:
    | "dashboard"
    | "gallery"
    | "notebook-health"
    | "story"
    | "explore"
    | "writeup"
    | "review"
    | "report"
    | "downloads";
}) {
  const { project } = useParams<{ project: string }>();
  if (!isProjectSlug(project)) return <NotFoundPage />;

  if (project === "customer" && (tab === "gallery" || tab === "story")) {
    return <Navigate to="/customer/notebook-health" replace />;
  }
  if (project !== "customer" && tab === "notebook-health") {
    return <Navigate to={`/${project}/gallery`} replace />;
  }

  switch (tab) {
    case "dashboard":
      return <DashboardPage project={project} />;
    case "gallery":
      return <GalleryPage project={project} />;
    case "notebook-health":
      return <NotebookHealthPage />;
    case "story":
      return <StoryPage project={project} />;
    case "explore":
      return <ExplorePage project={project} />;
    case "writeup":
      return <WriteupPage project={project} />;
    case "review":
      return <ReviewPage project={project} />;
    case "report":
      return <ReportPage project={project} />;
    case "downloads":
      return <DownloadsPage project={project} />;
  }
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <Routes>
        {/* Land directly on the first project's Dashboard (vertical page #1) */}
        <Route path="/" element={<Navigate to="/sales/dashboard" replace />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/about" element={<AboutPage />} />

        <Route path="/:project" element={<ProjectGuard />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ProjectRoute tab="dashboard" />} />
          <Route path="overview" element={<Navigate to="../dashboard" replace />} />
          <Route path="gallery" element={<ProjectRoute tab="gallery" />} />
          <Route path="gallery/:chartId" element={<ProjectRoute tab="gallery" />} />
          <Route path="notebook-health" element={<ProjectRoute tab="notebook-health" />} />
          <Route path="story" element={<ProjectRoute tab="story" />} />
          <Route path="explore" element={<ProjectRoute tab="explore" />} />
          <Route path="writeup" element={<ProjectRoute tab="writeup" />} />
          <Route path="review" element={<ProjectRoute tab="review" />} />
          <Route path="report" element={<ProjectRoute tab="report" />} />
          <Route path="downloads" element={<ProjectRoute tab="downloads" />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

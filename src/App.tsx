import { Navigate, Route, Routes } from "react-router-dom";
import TopBar from "./components/common/TopBar";
import ChallengePage from "./pages/ChallengePage";
import HomePage from "./pages/HomePage";
import LessonPage from "./pages/LessonPage";
import NotFoundPage from "./pages/NotFoundPage";
import SummaryPage from "./pages/SummaryPage";

export default function App() {
  return (
    <div className="app-shell">
      <TopBar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lesson" element={<LessonPage />} />
          <Route path="/challenge" element={<ChallengePage />} />
          <Route path="/summary" element={<SummaryPage />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}

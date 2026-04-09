import { Route, Routes, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import DashboardPage from "./pages/DashboardPage";
import BoardDetailPage from "./pages/BoardDetailPage";
import BoardsPage from "./pages/BoardsPage";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import { useSocketConnection } from "./hooks/useSocket";
import { useState, useEffect } from "react";

function getUserFromStorage() {
  const raw = localStorage.getItem("flowday_user");
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}

export default function App() {
  const mode = useSelector((state) => state.theme.mode);
  const [authUser, setAuthUser] = useState(getUserFromStorage);
  const { connected } = useSocketConnection(authUser?.id);

  // Keep authUser in sync if login/logout happens inside pages
  useEffect(() => {
    const handleStorage = () => setAuthUser(getUserFromStorage());
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Re-check on focus (handles same-tab updates)
  useEffect(() => {
    const handleFocus = () => setAuthUser(getUserFromStorage());
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  // When auth state changes inside DashboardPage it doesn't fire storage events,
  // so we poll every second to check for login/logout (lightweight)
  useEffect(() => {
    const id = setInterval(() => setAuthUser(getUserFromStorage()), 1000);
    return () => clearInterval(id);
  }, []);

  const isAuthenticated = !!authUser;

  return (
    <div className={`app ${mode} min-h-screen bg-[var(--background)] text-[var(--foreground)]`}>
      {isAuthenticated && <Sidebar />}

      {/* Main area: push right on desktop when sidebar is shown */}
      <div className={isAuthenticated ? "sm:ml-20 pb-20 sm:pb-0" : ""}>
        {isAuthenticated && (
          <Header connected={connected} userName={authUser?.name} />
        )}

        <main className={isAuthenticated ? "p-4 sm:p-6 lg:p-8 max-w-screen-xl mx-auto" : ""}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/boards" element={<BoardsPage />} />
            <Route path="/boards/:boardId" element={<BoardDetailPage />} />
            {/* Fallback */}
            <Route path="*" element={<DashboardPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

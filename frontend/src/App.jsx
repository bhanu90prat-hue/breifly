import { useState, useCallback, useRef, useEffect } from "react";
import Layout from "./components/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ActionItems from "./pages/ActionItems.jsx";
import Meetings from "./pages/Meetings.jsx";
import Integrations from "./pages/Integrations.jsx";
import CommandPalette from "./components/CommandPalette.jsx";
import LoginScreen from "./components/LoginScreen.jsx";
import { CheckCircle2, AlertTriangle } from "lucide-react";

const SESSION_KEY = "briefly-session";

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null")?.user ?? null;
  } catch {
    return null;
  }
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [user, setUser] = useState(loadUser);
  const toastTimer = useRef(null);

  const notify = useCallback((message, type = "success") => {
    setToast({ message, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  const handleLogin = useCallback((session) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser(session.user);
    setPage("dashboard");
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setPage("dashboard");
  }, []);

  useEffect(() => {
    const onUnauthorized = () => handleLogout();
    window.addEventListener("briefly:unauthorized", onUnauthorized);
    return () => window.removeEventListener("briefly:unauthorized", onUnauthorized);
  }, [handleLogout]);

  useEffect(() => {
    if (!user) return;
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [user]);

  return (
    <>
      {user ? (
        <Layout
          page={page}
          onNavigate={setPage}
          onOpenCommand={() => setCommandOpen(true)}
          user={user}
          onLogout={handleLogout}
        >
          {page === "dashboard" && <Dashboard onNavigate={setPage} onNotify={notify} />}
          {page === "actionItems" && (
            <ActionItems currentUser={user} onNotify={notify} />
          )}
          {page === "meetings" && <Meetings onNotify={notify} />}
          {page === "integrations" && <Integrations onNotify={notify} />}
        </Layout>
      ) : (
        <LoginScreen onLogin={handleLogin} onNotify={notify} />
      )}

      {user && (
        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onNavigate={setPage}
        />
      )}

      {toast && (
        <div className="fixed left-1/2 top-16 z-[60] -translate-x-1/2">
          <div className="glass flex items-center gap-2.5 rounded-lg px-4 py-2.5">
            {toast.type === "error" ? (
              <AlertTriangle size={15} strokeWidth={1.5} className="text-red-400" />
            ) : (
              <CheckCircle2 size={15} strokeWidth={1.5} className="text-emerald-400" />
            )}
            <span className="text-sm text-zinc-100">{toast.message}</span>
          </div>
        </div>
      )}
    </>
  );
}

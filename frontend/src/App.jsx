import { useState, useCallback, useRef, useEffect } from "react";
import Layout from "./components/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ActionItems from "./pages/ActionItems.jsx";
import Meetings from "./pages/Meetings.jsx";
import Integrations from "./pages/Integrations.jsx";
import CommandPalette from "./components/CommandPalette.jsx";
import LoginScreen from "./components/LoginScreen.jsx";
import CookieBanner from "./components/CookieBanner.jsx";
import PublicShell from "./pages/public/PublicShell.jsx";
import PrivacyPage from "./pages/public/privacy.jsx";
import TermsPage from "./pages/public/terms.jsx";
import CookiesPage from "./pages/public/cookies.jsx";
import ContactPage from "./pages/public/ContactPage.jsx";
import NotFoundPage from "./pages/public/NotFoundPage.jsx";
import { navigate, usePath } from "./lib/router.js";
import usePageMeta from "./hooks/usePageMeta.js";
import { initAnalytics, track } from "./analytics.js";
import { SITE } from "./config.js";
import { CheckCircle2, AlertTriangle } from "lucide-react";

const SESSION_KEY = "briefly-session";

const APP_ROUTES = {
  "/": { id: "dashboard", title: "Overview" },
  "/action-items": { id: "actionItems", title: "Action Items" },
  "/meetings": { id: "meetings", title: "Meetings" },
  "/integrations": { id: "integrations", title: "Integrations" },
};

const PAGE_PATH = {
  dashboard: "/",
  actionItems: "/action-items",
  meetings: "/meetings",
  integrations: "/integrations",
};

const PUBLIC_ROUTES = {
  "/privacy": { title: "Privacy Policy", component: PrivacyPage },
  "/terms": { title: "Terms of Service", component: TermsPage },
  "/cookies": { title: "Cookie Policy", component: CookiesPage },
  "/contact": { title: "Contact", component: ContactPage },
};

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null")?.user ?? null;
  } catch {
    return null;
  }
}

export default function App() {
  const path = usePath();
  const [toast, setToast] = useState(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [user, setUser] = useState(loadUser);
  const toastTimer = useRef(null);

  const appRoute = APP_ROUTES[path];
  const publicRoute = PUBLIC_ROUTES[path];
  const notFound = !appRoute && !publicRoute;

  usePageMeta(
    appRoute?.title || publicRoute?.title || (notFound ? "Page Not Found" : ""),
    appRoute
      ? SITE.description
      : publicRoute
        ? undefined
        : SITE.description,
  );

  useEffect(() => {
    initAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (path) track("page_view", { page_path: path });
  }, [path]);

  const notify = useCallback((message, type = "success") => {
    setToast({ message, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  const handleLogin = useCallback((session) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser(session.user);
    navigate("/");
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    navigate("/");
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

  const onNavigate = useCallback((id) => navigate(PAGE_PATH[id] || "/"), []);

  let content;
  if (notFound) {
    content = (
      <PublicShell authed={!!user}>
        <NotFoundPage />
      </PublicShell>
    );
  } else if (publicRoute) {
    const Page = publicRoute.component;
    content = (
      <PublicShell authed={!!user}>
        <Page />
      </PublicShell>
    );
  } else if (!user) {
    content = <LoginScreen onLogin={handleLogin} onNotify={notify} />;
  } else {
    const pageId = appRoute.id;
    content = (
      <Layout
        page={pageId}
        onNavigate={onNavigate}
        onOpenCommand={() => setCommandOpen(true)}
        user={user}
        onLogout={handleLogout}
      >
        {pageId === "dashboard" && <Dashboard onNavigate={onNavigate} onNotify={notify} />}
        {pageId === "actionItems" && (
          <ActionItems currentUser={user} onNotify={notify} />
        )}
        {pageId === "meetings" && <Meetings onNotify={notify} />}
        {pageId === "integrations" && <Integrations onNotify={notify} />}
      </Layout>
    );
  }

  return (
    <>
      {content}

      {user && appRoute && (
        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          onNavigate={onNavigate}
        />
      )}

      <CookieBanner />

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

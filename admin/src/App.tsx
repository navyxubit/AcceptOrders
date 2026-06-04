import { useState } from "react";
import { Routes, Route, NavLink, useLocation, Navigate } from "react-router-dom";
import { useI18n, type Locale } from "./i18n";
import { useAuth } from "./auth";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Tasks from "./pages/Tasks";
import Escrows from "./pages/Escrows";
import Disputes from "./pages/Disputes";
import Config from "./pages/Config";
import Login from "./pages/Login";

const navKeys = ["dashboard", "users", "tasks", "escrows", "disputes", "config"] as const;
const navPaths = ["/", "/users", "/tasks", "/escrows", "/disputes", "/config"];

function ProtectedLayout() {
  const { t, locale, setLocale } = useI18n();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const loc = useLocation();

  const currentLabel = navPaths.indexOf(loc.pathname) >= 0
    ? t(navKeys[navPaths.indexOf(loc.pathname)] as any)
    : t("admin");

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className={`${collapsed ? "w-16" : "w-56"} bg-slate-900 text-white flex-shrink-0 transition-all flex flex-col`}>
        <div className="h-16 flex items-center justify-center border-b border-slate-700 font-bold text-lg">
          {collapsed ? "AO" : "AcceptOrders"}
        </div>
        <nav className="flex-1 py-2">
          {navKeys.map((key, i) => (
            <NavLink
              key={key}
              to={navPaths[i]}
              end={navPaths[i] === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                  isActive ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`
              }
            >
              <span className="w-5 h-5 flex items-center justify-center rounded text-xs font-bold bg-slate-700">
                {t(key as any)[0]}
              </span>
              {!collapsed && t(key as any)}
            </NavLink>
          ))}
        </nav>
        <button onClick={() => setCollapsed(!collapsed)} className="p-4 text-xs text-slate-500 hover:text-white border-t border-slate-700">
          {collapsed ? t("expand") : t("collapse")}
        </button>
      </aside>
      <main className="flex-1 overflow-auto">
        <header className="h-16 bg-white border-b flex items-center justify-between px-6">
          <span className="font-semibold text-slate-700">{currentLabel}</span>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">{user?.email}</span>
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="text-xs border rounded px-2 py-1 cursor-pointer"
            >
              <option value="zh-CN">简体中文</option>
              <option value="en-US">English</option>
            </select>
            <button onClick={logout} className="text-xs text-slate-500 hover:text-red-600 transition-colors cursor-pointer">
              Logout
            </button>
          </div>
        </header>
        <div className="p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/escrows" element={<Escrows />} />
            <Route path="/disputes" element={<Disputes />} />
            <Route path="/config" element={<Config />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const { token } = useAuth();

  if (!token) {
    return <Login />;
  }

  return <ProtectedLayout />;
}

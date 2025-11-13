import React, { useState, useEffect } from "react";
import axios from 'axios';
import CaseOverview from "./components/CaseOverview";
import Dashboard from "./components/Dashboard"; // ✅ Import the dashboard component
import Officers from "./components/Officers";
import Suspects from "./components/Suspects";
import Crimes from "./components/Crimes";
import Victims from "./components/Victims";
import Login from "./components/Login";
import Register from "./components/Register";

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard"); // ✅ Track active section
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('inquiro_user')) || null;
    } catch {
      return null;
    }
  });

  // ensure axios has auth header if token exists
  useEffect(() => {
    const token = localStorage.getItem('inquiro_token');
    if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    else delete axios.defaults.headers.common['Authorization'];

    // Install a response interceptor to handle 401s globally
    const interceptorId = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const status = error?.response?.status;
        if (status === 401) {
          // Token missing/invalid — clear and force re-auth
          try {
            localStorage.removeItem('inquiro_token');
            localStorage.removeItem('inquiro_user');
          } catch {}
          delete axios.defaults.headers.common['Authorization'];
          // Soft reload to show auth screen
          window.location.reload();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      // Clean up interceptor on unmount
      axios.interceptors.response.eject(interceptorId);
    };
  }, []);

  // Load theme from localStorage on startup
  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    if (storedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  // Update theme when toggled
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  // ✅ Render content dynamically
  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "crimes":
        return <Crimes />;
      case "cases":
        return <CaseOverview />;
      case "officers":
        return <Officers />;
      case "victims":
        return <Victims />;
      case "suspects":
        return <Suspects />;
      default:
        return (
          <div className="p-8 text-gray-500 dark:text-gray-300">
            This section is under development...
          </div>
        );
    }
  };

  // Auth gate component used when not logged in
  const AuthGate = ({ onLogin }) => {
    const [mode, setMode] = useState('login');
    return (
      <div>
        <div className="flex gap-2 mb-4">
          <button onClick={() => setMode('login')} className={`px-3 py-2 rounded ${mode==='login'? 'bg-slate-700 text-white' : 'bg-gray-100'}`}>Login</button>
          <button onClick={() => setMode('register')} className={`px-3 py-2 rounded ${mode==='register'? 'bg-slate-700 text-white' : 'bg-gray-100'}`}>Register</button>
        </div>
        <div>
          {mode === 'login' ? <Login onLogin={(u) => { localStorage.setItem('inquiro_user', JSON.stringify(u)); onLogin(u); }} /> : <Register onRegister={(u) => { localStorage.setItem('inquiro_user', JSON.stringify(u)); onLogin(u); }} />}
        </div>
      </div>
    );
  };
  // If user isn't authenticated, show auth screens
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-2xl w-full p-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded shadow">
            <AuthGate onLogin={(u) => setCurrentUser(u)} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex ${
        darkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-900"
      }`}
    >
      {/* Sidebar */}
      <aside
        className={`w-64 ${
          darkMode ? "bg-gray-800 text-gray-100" : "bg-slate-800 text-white"
        } flex flex-col h-screen sticky top-0`}
      >
        <div className="px-6 py-5 text-2xl font-bold border-b border-slate-700">
          Inquiro
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {["dashboard", "crimes", "officers", "victims", "suspects", "cases"].map(
            (item) => (
              <button
                key={item}
                onClick={() => setActiveTab(item)}
                className={`w-full text-left block p-2 rounded capitalize transition ${
                  activeTab === item
                    ? darkMode
                      ? "bg-gray-700"
                      : "bg-slate-700"
                    : darkMode
                    ? "hover:bg-gray-700"
                    : "hover:bg-slate-700/80"
                }`}
              >
                {item}
              </button>
            )
          )}
        </nav>

        <footer className="px-6 py-4 border-t border-slate-700 text-sm text-slate-200">
          © 2025 Inquiro
        </footer>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header
          className={`p-4 flex justify-between items-center sticky top-0 z-10 shadow-md ${
            darkMode ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900"
          }`}
        >
          <h1 className="text-2xl font-semibold text-slate-800 dark:text-indigo-400">
            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Management
          </h1>

          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-600">Logged in as <strong>{currentUser.name}</strong></div>

            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition"
            >
              Refresh
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`px-3 py-2 rounded-lg text-sm font-medium border ${
                darkMode
                  ? "bg-gray-700 border-gray-600 text-yellow-300 hover:bg-gray-600"
                  : "bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
            </button>

            <button
              onClick={() => { localStorage.removeItem('inquiro_user'); localStorage.removeItem('inquiro_token'); delete axios.defaults.headers.common['Authorization']; setCurrentUser(null); }}
              className="px-3 py-2 rounded bg-rose-600 text-white text-sm"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Main content area */}
        <main
          className={`flex-1 overflow-y-auto p-8 ${
            darkMode ? "bg-gray-900" : "bg-gray-50"
          }`}
        >
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;

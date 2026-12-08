
import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { useTheme } from "../context/ThemeContext";
import { Bell, X, Menu } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import API_URL from "../config/api";

type FollowUp = {
  id: number;
  company: string;
  role: string;
};

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<FollowUp[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const location = useLocation();
  const navigate = useNavigate();

  const notificationRef = useRef<HTMLElement>(null);
  const mobileSidebarRef = useRef<HTMLElement>(null);
  const hasCheckedSession = useRef(false);

  // Check whether the visitor has an active login session.
  
const checkSession = useCallback(async () => {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      setIsAuthenticated(false);
      setNotifications([]);
      return;
    }

    const data = await response.json();

    const authenticated = data.authenticated === true;

    setIsAuthenticated(authenticated);

    if (!authenticated) {
      setNotifications([]);
    }

    window.dispatchEvent(
      new CustomEvent('authStatusChanged', {
        detail: {
          user: authenticated ? data.user : null,
        },
      })
    );
  } catch (error) {
    console.error('Session check failed:', error);
    setIsAuthenticated(false);
    setNotifications([]);
  } finally {
    setCheckingSession(false);
  }
}, []);


  // Check session when the route changes.
  useEffect(() => {
  if (hasCheckedSession.current) return;

  hasCheckedSession.current = true;

  void checkSession();
}, [checkSession]);

  // Also respond to login/logout events from other components.
  useEffect(() => {
    const handleAuthChanged = () => {
      void checkSession();
    };

    window.addEventListener("authChanged", handleAuthChanged);

    return () => {
      window.removeEventListener("authChanged", handleAuthChanged);
    };
  }, [checkSession]);

  // Scroll to follow-up reminders.
  useEffect(() => {
    if (location.hash === "#follow-up-reminders") {
      const timeout = window.setTimeout(() => {
        document
          .getElementById("follow-up-reminders")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);

      return () => window.clearTimeout(timeout);
    }
  }, [location]);

  // Close menus when navigating.
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShowNotifications(false);
  }, [location.pathname]);

  // Close sidebar using Escape.
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        setShowNotifications(false);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Prevent background scrolling while the mobile sidebar is open.
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  // Fetch notifications only for authenticated users.
  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated || checkingSession) {
      return;
    }

    setNotificationsLoading(true);
    setNotificationError("");

    try {
      const response = await fetch(
        `${API_URL}/applications/follow-ups/due`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (response.status === 401) {
        setIsAuthenticated(false);
        setNotifications([]);
        setShowNotifications(false);
        setNotificationError("");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load notifications.");
      }

      const data: FollowUp[] = await response.json();
      setNotifications(data);
    } catch (error) {
      console.error("Notification error:", error);
      setNotificationError("Unable to load notifications.");
    } finally {
      setNotificationsLoading(false);
    }
  }, [isAuthenticated, checkingSession]);

  // Automatic notification refresh for authenticated users only.
  useEffect(() => {
    if (checkingSession || !isAuthenticated) {
      setNotifications([]);
      setNotificationError("");
      setNotificationsLoading(false);
      return;
    }

    void fetchNotifications();

    const interval = window.setInterval(() => {
      void fetchNotifications();
    }, 60000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void fetchNotifications();
      }
    };

    const handleFocus = () => {
      void fetchNotifications();
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [checkingSession, isAuthenticated, fetchNotifications]);

  // Refresh notifications when applications are added or updated.
  useEffect(() => {
    const handleApplicationsUpdated = () => {
      if (isAuthenticated && !checkingSession) {
        void fetchNotifications();
      }
    };

    window.addEventListener(
      "applicationsUpdated",
      handleApplicationsUpdated
    );

    return () => {
      window.removeEventListener(
        "applicationsUpdated",
        handleApplicationsUpdated
      );
    };
  }, [isAuthenticated, checkingSession, fetchNotifications]);

  // Close notification dropdown when clicking outside.
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;

      const clickedInsideNavbar =
        notificationRef.current?.contains(target);

      const clickedInsideSidebar =
        mobileSidebarRef.current?.contains(target);

      if (!clickedInsideNavbar && !clickedInsideSidebar) {
        setShowNotifications(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  function handleNotificationClick() {
    if (!isAuthenticated || checkingSession) {
      return;
    }

    const nextState = !showNotifications;
    setShowNotifications(nextState);

    if (nextState) {
      void fetchNotifications();
    }
  }

  function handleReminderNavigation() {
    setShowNotifications(false);
    setIsMobileMenuOpen(false);
    navigate("/dashboard#follow-up-reminders");
  }

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
    setShowNotifications(false);
  }

  function NotificationContent() {
    return (
      <>
        <div className="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-700">
          <h3 className="font-bold text-slate-900 dark:text-white">
            Notifications
          </h3>

          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setShowNotifications(false)}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-4">
          {notificationsLoading ? (
            <p className="text-sm text-slate-500">
              Loading notifications...
            </p>
          ) : notificationError ? (
            <p className="text-sm text-red-500">
              {notificationError}
            </p>
          ) : notifications.length === 0 ? (
            <div className="py-6 text-center">
              <Bell size={28} className="mx-auto mb-2 text-slate-300" />

              <p className="font-medium text-slate-700 dark:text-white">
                You're all caught up!
              </p>

              <p className="mt-1 text-xs text-slate-500">
                No due follow-up reminders.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={handleReminderNavigation}
                  className="w-full rounded-lg border border-slate-100 p-3 text-left transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">
                    Follow-up reminder
                  </p>

                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {item.role} at {item.company}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <nav
        ref={notificationRef}
        className="relative z-50 flex items-center justify-between border-b border-blue-700 bg-blue-600 px-4 py-4 sm:px-6 sm:py-5 dark:border-slate-700 dark:bg-blue-200"
      >
        {/* Logo */}
        <a
          href="/"
          className="text-2xl font-bold text-white no-underline sm:text-3xl dark:text-slate-900"
        >
          JobTrackr
        </a>

        {/* Desktop Navbar Controls */}
        <div className="hidden items-center gap-3 md:flex">
          {/* Notification Bell - authenticated users only */}
          {!checkingSession && isAuthenticated && (
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={handleNotificationClick}
                className="relative rounded-lg border border-white/30 bg-white px-3 py-2 text-slate-900 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
              >
                <Bell size={20} />

                {notifications.length > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                    {notifications.length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-full z-[60] mt-3 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <NotificationContent />
                </div>
              )}
            </div>
          )}

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-white/30 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-900 hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-white dark:hover:text-slate-900"
          >
            {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen(true)}
          className="rounded-lg border border-white/30 bg-white p-2 text-slate-900 transition hover:bg-slate-100 md:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
        >
          <Menu size={24} />
        </button>
      </nav>

      {/* Mobile Sidebar and Overlay */}
      {typeof document !== "undefined" &&
        createPortal(
          <>
            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={closeMobileMenu}
                className="fixed inset-0 z-[9998] cursor-default bg-black/50 md:hidden"
              />
            )}

            {/* Mobile Sidebar */}
            <aside
              ref={mobileSidebarRef}
              aria-label="Mobile navigation menu"
              aria-hidden={!isMobileMenuOpen}
              className={`fixed left-0 top-0 z-[9999] flex h-dvh w-72 max-w-[85vw] flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out md:hidden dark:bg-slate-900 ${
                isMobileMenuOpen
                  ? "translate-x-0"
                  : "-translate-x-full"
              }`}
            >
              {/* Sidebar Header */}
              <div className="flex items-center justify-between border-b border-slate-200 bg-blue-600 p-5 dark:border-slate-700 dark:bg-blue-200">
                <span className="text-2xl font-bold text-white dark:text-slate-900">
                  JobTrackr
                </span>

                <button
                  type="button"
                  aria-label="Close sidebar"
                  onClick={closeMobileMenu}
                  className="rounded-lg p-2 text-white transition hover:bg-white/20 dark:text-slate-900 dark:hover:bg-slate-900/10"
                >
                  <X size={22} />
                </button>
              </div>

              {/* Sidebar Content */}
              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-300">
                  Preferences
                </p>

                {/* Mobile Notifications */}
                {!checkingSession && isAuthenticated && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={handleNotificationClick}
                      className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                    >
                      <Bell size={21} />

                      <span className="flex-1 font-medium">
                        Notifications
                      </span>

                      {notifications.length > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                          {notifications.length}
                        </span>
                      )}
                    </button>

                    {showNotifications && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                        <NotificationContent />
                      </div>
                    )}
                  </div>
                )}

                {/* Mobile Theme Toggle */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left font-medium text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
                >
                  <span className="text-xl">
                    {theme === "light" ? "🌙" : "☀️"}
                  </span>

                  {theme === "light" ? "Dark Mode" : "Light Mode"}
                </button>
              </div>

              {/* Sidebar Footer */}
              <div className="border-t border-slate-200 p-5 dark:border-slate-700">
                <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                  JobTrackr · Manage your career journey
                </p>
              </div>
            </aside>
          </>,
          document.body
        )}
    </>
  );
}

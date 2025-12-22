"use client";

import { motion, AnimatePresence } from "framer-motion";
import { BriefcaseBusiness, LogOut, User, Search, X, Menu } from "lucide-react";
import { useAuthStore } from "../../context/authStore";
import { router } from "../../main";
import { useLogout } from "../../features/auth/hooks/useLogout";
import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";

import Logo from "../../assets/Hireverse.png";

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [showExpandedSearch, setShowExpandedSearch] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const desktopPopupRef = useRef<HTMLFormElement | null>(null);
  const mobilePopupRef = useRef<HTMLFormElement | null>(null);

  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const showSearch = currentPath.startsWith("/jobs");

  const { user } = useAuthStore();
  const userType = (user?.userType || "").toLowerCase();
  const isHR = userType === "hr" || userType === "admin";
  const { mutate: logout, isPending } = useLogout();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.navigate({ to: "/jobs", search: { query, location } });
    setShowExpandedSearch(false);
  };

  const openSearch = () => {
    setShowMobileMenu(false);
    setShowExpandedSearch(true);
  };

  const goHome = () => {
    router.navigate({ to: "/" });
    setShowMobileMenu(false);
  };

  const closeMobileMenu = () => setShowMobileMenu(false);

  useEffect(() => {
    if (!showExpandedSearch) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;

      const insideDesktop =
        desktopPopupRef.current && desktopPopupRef.current.contains(target);
      const insideMobile =
        mobilePopupRef.current && mobilePopupRef.current.contains(target);

      if (insideDesktop || insideMobile) return;

      setShowExpandedSearch(false);
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowExpandedSearch(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [showExpandedSearch]);

  useEffect(() => {
    if (!showMobileMenu) return;

    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;

      const clickedInsideMenu =
        mobileMenuRef.current && mobileMenuRef.current.contains(target);

      const clickedMenuButton =
        menuButtonRef.current && menuButtonRef.current.contains(target);

      if (clickedInsideMenu || clickedMenuButton) return;

      setShowMobileMenu(false);
    };

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowMobileMenu(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, { passive: true });
    document.addEventListener("keydown", handleEsc);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [showMobileMenu]);

  const desktopAction =
    "inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium " +
    "text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition";

  const mobileItem =
    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium " +
    "text-gray-800 hover:bg-blue-50 transition";

  const mobileItemProfile = mobileItem;

  const logoutDesktop =
    "inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium " +
    "text-red-600 hover:text-red-700 hover:bg-red-50 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30 transition-colors";

  const logoutMobile =
    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold " +
    "text-red-600 hover:text-red-700 hover:bg-red-50 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30 transition-colors";

  return (
    <>
      <nav className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xl border-b border-gray-200 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <button onClick={goHome} className="flex items-center cursor-pointer select-none">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="h-10 w-28 sm:w-32 flex items-center justify-start overflow-hidden"
            >
              <img
                src={Logo}
                alt="HireVerse logo"
                className="h-[300%] w-auto object-contain translate-x-[-6px]"
              />
            </motion.div>
          </button>

          <div className="flex items-center gap-2">
            {showSearch && (
              <button
                onClick={openSearch}
                className="
                  hidden md:flex items-center gap-2
                  w-[240px] lg:w-[280px]
                  px-4 py-2 rounded-full border border-gray-300
                  bg-white shadow-sm hover:bg-gray-50 hover:shadow-md
                  text-sm text-gray-600 transition
                "
              >
                <Search className="w-4 h-4" />
                <span className="truncate">Search jobs…</span>
              </button>
            )}

            <div className="hidden md:flex items-center gap-4 mr-2">
              <button onClick={() => router.navigate({ to: "/jobs" })} className={desktopAction}>
                Find Jobs
              </button>

              {isHR && (
                <button onClick={() => router.navigate({ to: "/hr/jobs" })} className={desktopAction}>
                  Manage Jobs
                </button>
              )}
            </div>

            {!user ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => router.navigate({ to: "/auth/login" })}
                className="
                  hidden md:inline-flex items-center justify-center
                  px-5 py-2 rounded-full text-sm font-semibold
                  bg-gradient-to-r from-blue-600 to-indigo-600
                  text-white shadow-md hover:shadow-lg hover:brightness-110 transition
                "
              >
                Login / Register
              </motion.button>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <button onClick={() => router.navigate({ to: "/profile" })} className={desktopAction}>
                  <User className="w-4 h-4" />
                  <span className="max-w-[140px] truncate">{user.name}</span>
                </button>

                <button onClick={() => logout()} className={logoutDesktop}>
                  <LogOut className="w-4 h-4" />
                  {isPending ? "…" : "Logout"}
                </button>
              </div>
            )}

            {/* MOBILE: search icon + profile + hamburger */}
            <div className="flex md:hidden items-center gap-2">
              {showSearch && (
                <button
                  onClick={openSearch}
                  className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition"
                  aria-label="Search jobs"
                >
                  <Search className="w-6 h-6 text-gray-800" />
                </button>
              )}

              {user ? (
                <button
                  onClick={() => router.navigate({ to: "/profile" })}
                  className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition"
                  aria-label="Profile"
                >
                  <User className="w-6 h-6 text-gray-800" />
                </button>
              ) : (
                <button
                  onClick={() => router.navigate({ to: "/auth/login" })}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-600 text-white"
                >
                  Login
                </button>
              )}

              <button
                ref={menuButtonRef}
                onClick={() => setShowMobileMenu((prev) => !prev)}
                className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition"
                aria-label="Toggle menu"
              >
                <Menu className="w-6 h-6 text-gray-800" />
              </button>
            </div>
          </div>
        </div>

        {/* MOBILE DROPDOWN */}
        <AnimatePresence initial={false}>
          {showMobileMenu && (
            <motion.div
              ref={mobileMenuRef}
              initial={{ opacity: 0, y: -8, height: 0 }}
              animate={{
                opacity: 1,
                y: 0,
                height: "auto",
                transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
              }}
              exit={{
                opacity: 0,
                y: -8,
                height: 0,
                transition: { duration: 0.14, ease: [0.4, 0, 1, 1] },
              }}
              className="md:hidden border-t border-gray-200 bg-white/95 backdrop-blur-xl overflow-hidden"
            >
              <div className="max-w-7xl mx-auto px-4 py-3 space-y-2">
                {currentPath !== "/jobs" && (
                  <button
                    onClick={() => {
                      router.navigate({ to: "/jobs" });
                      closeMobileMenu();
                    }}
                    className={mobileItem}
                  >
                    <Search className="w-5 h-5 text-blue-600" />
                    <span>Find Jobs</span>
                  </button>
                )}

                {isHR && currentPath !== "/hr/jobs" && (
                  <button
                    onClick={() => {
                      router.navigate({ to: "/hr/jobs" });
                      closeMobileMenu();
                    }}
                    className={mobileItem}
                  >
                    <BriefcaseBusiness className="w-5 h-5 text-blue-600" />
                    <span>Manage Jobs</span>
                  </button>
                )}

                {user && currentPath !== "/profile" && (
                  <button
                    onClick={() => {
                      router.navigate({ to: "/profile" });
                      closeMobileMenu();
                    }}
                    className={mobileItemProfile}
                  >
                    <User className="w-5 h-5" />
                    <span>Profile</span>
                  </button>
                )}

                {user && (
                  <button
                    onClick={() => {
                      logout();
                      closeMobileMenu();
                    }}
                    className={logoutMobile}
                  >
                    <LogOut className="w-5 h-5" />
                    <span>{isPending ? "Logging out…" : "Logout"}</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* SEARCH: Mobile Bottom Sheet + Desktop Center Modal */}
      <AnimatePresence>
        {showExpandedSearch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.15 } }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            className="fixed inset-0 z-[999] bg-black/40 backdrop-blur-sm"
          >
            {/* DESKTOP centered container */}
            <div className="hidden sm:flex h-full w-full items-center justify-center px-4">
              <motion.form
                ref={desktopPopupRef}
                onSubmit={handleSearch}
                initial={{ opacity: 0, scale: 0.98, y: 6 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
                }}
                exit={{
                  opacity: 0,
                  scale: 0.99,
                  y: 6,
                  transition: { duration: 0.12, ease: [0.4, 0, 1, 1] },
                }}
                className="
                  w-full max-w-3xl
                  bg-white border border-gray-200 rounded-full
                  shadow-2xl
                  px-6 sm:px-8 py-5
                "
              >
                <div className="flex items-center gap-5">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Search className="w-6 h-6 text-gray-600 shrink-0" />
                    <input
                      autoFocus
                      type="text"
                      placeholder="Job title, skills, keywords..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="flex-1 min-w-0 bg-transparent border-0 outline-none text-lg text-gray-900 placeholder-gray-500"
                    />
                  </div>

                  <div className="h-8 w-px bg-gray-200" />

                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <input
                      type="text"
                      placeholder="City, State (e.g., Surat, Gujarat)"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="flex-1 min-w-0 bg-transparent border-0 outline-none text-lg text-gray-900 placeholder-gray-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="
                      px-6 py-2.5 rounded-full text-base font-semibold text-white
                      bg-gradient-to-r from-blue-600 to-indigo-600
                      shadow-md hover:brightness-110 hover:shadow-lg transition
                    "
                  >
                    Search
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowExpandedSearch(false)}
                    className="p-2 rounded-full hover:bg-gray-100 transition"
                    aria-label="Close search"
                  >
                    <X className="w-6 h-6 text-gray-700" />
                  </button>
                </div>
              </motion.form>
            </div>

            {/* MOBILE bottom sheet */}
            <motion.form
              ref={mobilePopupRef}
              onSubmit={handleSearch}
              initial={{ y: 320 }}
              animate={{ y: 0, transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ y: 320, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }}
              className="
                sm:hidden
                fixed bottom-0 left-0 right-0
                bg-white
                rounded-t-2xl
                border-t border-gray-200
                px-4 pt-3 pb-5
                shadow-2xl
              "
            >
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-gray-200" />

              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-gray-900">Search jobs</p>
                <button
                  type="button"
                  onClick={() => setShowExpandedSearch(false)}
                  className="p-2 rounded-full hover:bg-gray-100 transition"
                  aria-label="Close search"
                >
                  <X className="w-6 h-6 text-gray-700" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-3">
                  <Search className="w-5 h-5 text-gray-500 shrink-0" />
                  <input
                    autoFocus
                    type="text"
                    placeholder="Job title, skills, keywords..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="flex-1 bg-transparent border-0 outline-none text-base text-gray-900 placeholder-gray-500"
                  />
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-3">
                  <input
                    type="text"
                    placeholder="City, State (e.g., Surat, Gujarat)"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="flex-1 bg-transparent border-0 outline-none text-base text-gray-900 placeholder-gray-500"
                  />
                </div>

                <button
                  type="submit"
                  className="
                    w-full px-6 py-3 rounded-xl text-base font-semibold text-white
                    bg-gradient-to-r from-blue-600 to-indigo-600
                    shadow-md hover:brightness-110 hover:shadow-lg transition
                  "
                >
                  Search
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

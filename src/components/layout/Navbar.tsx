"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, LogOut, User, Search, X, Menu } from "lucide-react";
import { useAuthStore } from "../../context/authStore";
import { router } from "../../main";
import { useLogout } from "../../features/auth/hooks/useLogout";
import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";

// UPDATE PATH / EXTENSION FOR YOUR REAL LOGO
import Logo from "../../assets/Hireverse.png"; // or .png / .webp

export default function Navbar() {
  // ---------- STATE ----------
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [showExpandedSearch, setShowExpandedSearch] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const popupRef = useRef<HTMLFormElement | null>(null);

  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const showSearch = currentPath.startsWith("/jobs");

  const { user } = useAuthStore();
  const userType = (user?.userType || "").toLowerCase();
  const isHR = userType === "hr" || userType === "admin";
  const { mutate: logout, isPending } = useLogout();

  // ---------- HANDLERS ----------
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.navigate({ to: "/jobs", search: { query, location } });
    setShowExpandedSearch(false);
  };

  const goHome = () => {
    router.navigate({ to: "/" });
    setShowMobileMenu(false);
  };

  const closeMobileMenu = () => setShowMobileMenu(false);

  // close search overlay when clicking outside / ESC
  useEffect(() => {
    if (!showExpandedSearch) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        setShowExpandedSearch(false);
      }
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

  return (
    <>
      {/* ================= NAVBAR ================= */}
      <nav className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xl border-b border-gray-200 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          {/* LOGO (only image, bigger, no blue bg) */}
          
<button
  onClick={goHome}
  className="flex items-center cursor-pointer select-none"
>
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="h-10 sm:h-10 w-28 sm:w-32 flex items-center justify-start overflow-hidden"
  >
    <img
      src={Logo}
      alt="HireVerse logo"
      className="h-[300%] w-auto object-contain translate-x-[-6px]"
    />
  </motion.div>
</button>




          {/* DESKTOP CENTER SEARCH BUTTON */}
          {showSearch && (
            <button
              onClick={() => setShowExpandedSearch(true)}
              className="
                hidden md:flex items-center gap-2
                px-4 py-2 rounded-full border border-gray-300
                bg-white shadow-sm hover:bg-gray-100 hover:shadow-md
                text-sm text-gray-600 transition
              "
            >
              <Search className="w-4 h-4" />
              <span>Search jobs...</span>
            </button>
          )}

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-2">
            {/* DESKTOP LINKS */}
            <div className="hidden md:flex items-center gap-4 mr-2">
              <button
                onClick={() => router.navigate({ to: "/jobs" })}
                className="px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
              >
                Find Jobs
              </button>

              {isHR && (
                <button
                  onClick={() => router.navigate({ to: "/hr/jobs" })}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition"
                >
                  Manage Jobs
                </button>
              )}
            </div>

            {/* AUTH DESKTOP */}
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
                <button
                  onClick={() => router.navigate({ to: "/profile" })}
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
                >
                  <User className="w-4 h-4" />
                  <span className="max-w-[140px] truncate">{user.name}</span>
                </button>

                <button
                  onClick={() => logout()}
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 transition"
                >
                  <LogOut className="w-4 h-4" />
                  {isPending ? "…" : "Logout"}
                </button>
              </div>
            )}

            {/* MOBILE: PROFILE ICON + HAMBURGER */}
            <div className="flex md:hidden items-center gap-2">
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
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-gray-200 bg-white/95 backdrop-blur-xl"
            >
              <div className="max-w-7xl mx-auto px-4 py-3 space-y-2">
                <button
                  onClick={() => {
                    router.navigate({ to: "/jobs" });
                    closeMobileMenu();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-800 hover:bg-blue-50"
                >
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  <span>Find Jobs</span>
                </button>

                {isHR && (
                  <button
                    onClick={() => {
                      router.navigate({ to: "/hr/jobs" });
                      closeMobileMenu();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-800 hover:bg-blue-50"
                  >
                    <Briefcase className="w-5 h-5 text-blue-600" />
                    <span>Manage Jobs</span>
                  </button>
                )}

                {user && (
                  <>
                    <button
                      onClick={() => {
                        router.navigate({ to: "/profile" });
                        closeMobileMenu();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-800 hover:bg-gray-50"
                    >
                      <User className="w-5 h-5" />
                      <span>Profile</span>
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        closeMobileMenu();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>{isPending ? "Logging out…" : "Logout"}</span>
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ============ FULLSCREEN SEARCH OVERLAY (ALL BREAKPOINTS) ============ */}
      {showExpandedSearch && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <form
            ref={popupRef}
            onSubmit={handleSearch}
            className="
              w-full max-w-xl sm:max-w-3xl
              bg-white border border-gray-200 rounded-2xl sm:rounded-full
              shadow-2xl px-5 sm:px-8 py-5
              flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-5
            "
          >
            <div className="flex items-center gap-3 flex-1">
              <Search className="w-6 h-6 text-gray-600" />
              <input
                autoFocus
                type="text"
                placeholder="Job title, skills, keywords..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent outline-none text-base sm:text-lg text-gray-900 placeholder-gray-500"
              />
            </div>

            <div className="hidden sm:block h-8 w-px bg-gray-300" />

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full sm:w-52 px-3 py-2.5 rounded-xl border border-gray-300 outline-none text-base text-gray-900 placeholder-gray-500"
              />

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="
                    px-6 py-2.5 rounded-full text-sm sm:text-base font-semibold text-white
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
            </div>
          </form>
        </div>
      )}
    </>
  );
}

"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  MapPin,
  Briefcase,
  Calendar,
  ExternalLink,
  Eye,
  User,
  Star,
  Timer,
  CheckCircle,
  Building2,
  Link2,
  Check,
} from "lucide-react";
import { panelVariants, overlayVariants } from "./consts";
import type { JobDetailsPanelProps } from "./types";
import { useCallback, useState, useEffect } from "react";

export default function JobDetailsPanel({
  job,
  open,
  onClose,
}: JobDetailsPanelProps) {
  if (!job) return null;

  const [copied, setCopied] = useState(false);
  const [currentUrl, setCurrentUrl] = useState("");

  // Smart URL detection - works everywhere
  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentUrl(window.location.href);
    }
  }, []);

  const postedDate = new Date(job.createdAt).toLocaleDateString();
  const expiryDate = new Date(job.expiryDate).toLocaleDateString();
  const salaryText = `${job.minSalary.toLocaleString()} - ${job.maxSalary.toLocaleString()} ${job.salaryCurrency.toUpperCase()}`;

  const handleCopyLink = useCallback(async () => {
    if (!currentUrl) return;

    try {
      await navigator.clipboard.writeText(currentUrl);
    } catch (err) {
      // Smart fallback
      const textArea = document.createElement("textarea");
      Object.assign(textArea, {
        value: currentUrl,
        style: "position: fixed; left: -9999px; top: -9999px;",
      });
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand("copy");
      } finally {
        document.body.removeChild(textArea);
      }
    } finally {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [currentUrl]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* BACKDROP */}
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[98]"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
          />

          {/* PANEL */}
          <motion.div
            className="
              fixed top-0 right-0 h-full
              w-full sm:w-[80vw] lg:w-[50vw]
              bg-white shadow-2xl z-[99]
              border-l border-gray-200
              flex flex-col
            "
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* HEADER */}
            <div className="px-6 sm:px-8 py-5 sm:py-7 bg-gradient-to-br from-blue-50 via-white to-blue-100 border-b border-gray-200">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <motion.h2
                    className="text-xl sm:text-[28px] font-bold text-gray-900 leading-tight line-clamp-2"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {job.title}
                  </motion.h2>

                  <motion.div
                    className="flex items-center gap-2 mt-2 text-blue-700"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <Building2 className="w-5 h-5" />
                    <span className="text-sm sm:text-[15px] font-medium truncate">
                      {job.companyName}
                    </span>
                  </motion.div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* COPY LINK BUTTON */}
                  <motion.button
                    onClick={handleCopyLink}
                    className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 border border-blue-200 text-blue-700 transition-all flex items-center gap-1 shadow-sm group hover:shadow-md"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    title="Copy job link"
                    aria-label="Copy job link"
                    disabled={!currentUrl}
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Link2 className="w-4 h-4 group-hover:rotate-12 transition-transform duration-200" />
                    )}
                  </motion.button>

                  <motion.button
                    onClick={onClose}
                    className="p-2 rounded-full bg-black/5 hover:bg-black/10 transition-all shrink-0"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    aria-label="Close panel"
                  >
                    <X className="w-6 h-6 text-gray-800" />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* SCROLLABLE CONTENT */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10">
              {/* GRID */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    icon: <MapPin className="w-5 h-5 text-blue-600" />,
                    label: "Location",
                    value: job.location,
                  },
                  {
                    icon: <Briefcase className="w-5 h-5 text-indigo-600" />,
                    label: "Type",
                    value: `${job.jobType.toUpperCase()} • ${job.workMode.toUpperCase()}`,
                  },
                  {
                    icon: <Timer className="w-5 h-5 text-orange-600" />,
                    label: "Experience",
                    value: `${job.experienceLevel} years`,
                  },
                  {
                    icon: <Calendar className="w-5 h-5 text-green-600" />,
                    label: "Posted",
                    value: postedDate,
                  },
                  {
                    icon: <Calendar className="w-5 h-5 text-red-600" />,
                    label: "Expires",
                    value: expiryDate,
                  },
                  {
                    icon: <User className="w-5 h-5 text-gray-700" />,
                    label: "Posted By",
                    value: job.postedBy?.name ?? "Unknown",
                  },
                  {
                    icon: <Eye className="w-5 h-5 text-cyan-600" />,
                    label: "Views",
                    value: job.totalViews,
                  },
                  {
                    icon: <Star className="w-5 h-5 text-amber-600" />,
                    label: "Applications",
                    value: job.totalApplications,
                  },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    className="p-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-lg transition-all"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-50">
                        {item.icon}
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">{item.label}</p>
                        <p className="text-sm font-semibold text-gray-900 break-words">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </section>

              {/* SALARY */}
              <section>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Salary Range
                </h3>

                <div className="p-5 sm:p-6 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 border border-blue-300 shadow-sm">
                  <p className="text-xl sm:text-2xl font-bold text-blue-900">
                    {salaryText}
                  </p>
                  <p className="text-sm text-blue-800 mt-1">
                    Annual compensation
                  </p>
                </div>
              </section>

              {/* DESCRIPTION */}
              <section className="p-5 sm:p-6 rounded-xl bg-white border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Job Description
                </h3>
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {job.description}
                </p>
              </section>

              {/* RESPONSIBILITIES */}
              {job.responsibilities?.length > 0 && (
                <section className="p-5 sm:p-6 rounded-xl bg-blue-50 border border-blue-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Responsibilities
                  </h3>

                  <ul className="space-y-3">
                    {job.responsibilities.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-3 text-gray-800 text-sm sm:text-base"
                      >
                        <CheckCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* REQUIREMENTS */}
              {job.requirements?.length > 0 && (
                <section className="p-5 sm:p-6 rounded-xl bg-indigo-50 border border-indigo-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Requirements
                  </h3>

                  <ul className="space-y-3">
                    {job.requirements.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-3 text-gray-800 text-sm sm:text-base"
                      >
                        <CheckCircle className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* SKILLS */}
              {job.skills?.length > 0 && (
                <section className="p-5 sm:p-6 rounded-xl bg-white border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Required Skills
                  </h3>

                  <div className="flex flex-wrap gap-3">
                    {job.skills.map((skill, i) => (
                      <span
                        key={i}
                        className="px-4 py-2 bg-blue-100 border border-blue-300 text-blue-800 rounded-full text-sm font-medium shadow-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* APPLY BUTTON */}
              <section className="pt-2 pb-6 bg-white border-t border-gray-200">
                {job.applyType === "external" ? (
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      w-full block text-center bg-black text-white py-3 sm:py-4
                      rounded-xl font-semibold text-base sm:text-lg shadow-md
                      hover:bg-blue-700 transition
                    "
                  >
                    Apply on Company Site
                    <ExternalLink className="inline-block ml-2 w-5 h-5" />
                  </a>
                ) : (
                  <button
                    className="
                      w-full bg-blue-600 text-white py-3 sm:py-4 rounded-xl
                      font-semibold text-base sm:text-lg shadow-md
                      hover:bg-blue-700 transition
                    "
                  >
                    Apply Now
                  </button>
                )}
              </section>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

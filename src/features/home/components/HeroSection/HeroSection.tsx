import React from "react";
import {
  Briefcase,
  MapPin,
  TrendingUp,
  Zap,
  Users,
  Search,
} from "lucide-react";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandEmpty,
} from "../../../../components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverAnchor,
} from "../../../../components/ui/popover";

import { useHeroSection } from "./useHeroSection";
import { Input } from "../../../../components/ui/input";
import { Button } from "../../../../components/ui/button";

import { useFeaturedJobs } from "../../hooks/useFeaturedJobs";
import { useJobSearchSuggest } from "../../hooks/useJobSearchSuggest";
import JobCardFeatured from "../jobCardFeatured/JobCardFeatured";
import { HERO_STATS, HERO_TAGLINE, JOBS_PAGE_URL } from "./const";
import { Link } from "@tanstack/react-router";
import FilterTags from "../FilterTags/FilterTags";
import JobDetailsPanel from "../jobCardFeatured/JobDetailsPanel/JobDetailsPanel";
import { useJobDetailsPanel } from "../jobCardFeatured/JobDetailsPanel/useJobDetailsPanel";

export default function HeroSection() {
  const {
    isVisible,
    handleSearch,
    showSuggest,
    query,
    setShowSuggest,
    setQuery,
    debouncedQuery,
    setLocation,
    location,
  } = useHeroSection();

  const { data: featuredJobs, isLoading, isError } = useFeaturedJobs();
  const { job, isOpen, openPanel, closePanel } = useJobDetailsPanel();
  const { data: suggest } = useJobSearchSuggest(query);

  const openSuggest = showSuggest && debouncedQuery.length >= 2;

  return (
    <>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-slideUp {
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out forwards;
        }
        .text-shadow-sm {
          text-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
      `}</style>

      <header
        className="relative w-full overflow-hidden pt-0 z-10"
        role="banner"
        itemScope
        itemType="https://schema.org/WPHeader"
      >
        {/* Container */}
        <div className="relative z-10 mx-auto max-w-7xl px-3 sm:px-4 md:px-6 lg:px-8 py-5 sm:py-6 lg:py-8">
          {/* Stats */}
          <nav className="mb-4 sm:mb-6 lg:mb-10" aria-label="Platform statistics">
            <div
              className={[
                "flex flex-wrap justify-center gap-2 sm:gap-3 lg:gap-6 text-white",
                isVisible ? "animate-slideUp" : "opacity-0",
              ].join(" ")}
              style={{ animationDelay: "0.1s" } as any}
            >
              <StatPill
                icon={<Briefcase className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />}
                text={HERO_STATS.JOBS}
              />
              <StatPill
                icon={<Users className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />}
                text={HERO_STATS.COMPANIES}
              />
              <StatPill
                icon={<TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />}
                text={HERO_STATS.SUCCESS}
              />
            </div>
          </nav>

          {/* Hero copy */}
          <section className="text-center mb-4 sm:mb-9 lg:mb-6" aria-labelledby="hero-heading">
            <div
              className={isVisible ? "animate-slideUp" : "opacity-0"}
              style={{ animationDelay: "0.2s" } as any}
            >
              <div className="inline-block mb-3 sm:mb-4">
                <span className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-200 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-sm font-semibold backdrop-blur-sm border border-blue-400/30">
                  <Zap className="h-4 w-4" />
                  {HERO_TAGLINE}
                </span>
              </div>

              <h1
                id="hero-heading"
                className="font-bold text-white text-shadow-sm px-2
                  text-[26px] leading-[1.12]
                  sm:text-4xl sm:leading-[1.08]
                  md:text-5xl md:leading-[1.08]
                  lg:text-6xl lg:leading-[1.06]
                  xl:text-7xl"
              >
                Find Your Dream Tech Job on{" "}
                <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                  HireVerse
                </span>
              </h1>

              <p className="mt-3 sm:mt-4 text-blue-100 mx-auto max-w-3xl px-4 sm:px-6
                text-sm sm:text-base lg:text-lg leading-relaxed">
                Connecting Employers, HR Freelancers and Candidates — All in one powerful platform.
                Discover thousands of job opportunities across Globe.
              </p>
            </div>
          </section>

          {/* Search area */}
          <section
            className="mx-auto max-w-4xl mb-4 sm:mb-6 lg:mb-10 relative z-20 pb-2"
            aria-label="Job search"
          >
            <form
              onSubmit={handleSearch}
              className={isVisible ? "animate-slideUp" : "opacity-0"}
              style={{ animationDelay: "0.4s" } as any}
            >
              <div className="rounded-2xl shadow-2xl border border-white/20 bg-white/5 backdrop-blur-md p-2.5 sm:p-4">
                <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr] lg:grid-cols-[1.2fr_1fr_auto] gap-2.5 sm:gap-3">
                  {/* Query + suggestions */}
                  <Popover open={openSuggest} onOpenChange={setShowSuggest}>
                    <div className="relative min-w-0">
                      <PopoverAnchor asChild>
                        <div className="relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5 z-10" />
                          <Input
                            id="job-search-query"
                            type="text"
                            name="query"
                            placeholder="Job title, skills..."
                            value={query}
                            onChange={(e) => {
                              setQuery(e.target.value);
                              setShowSuggest(true);
                            }}
                            onFocus={() => setShowSuggest(true)}
                            autoComplete="off"
                            className="w-full pl-12 pr-4 h-12 sm:h-[52px] lg:h-14
                              border-2 border-transparent rounded-xl text-black bg-white
                              focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all
                              text-sm sm:text-base"
                          />
                        </div>
                      </PopoverAnchor>

                      <PopoverContent
                        align="start"
                        side="bottom"
                        sideOffset={10}
                        className="p-0 w-[--radix-popover-trigger-width] rounded-xl border shadow-lg bg-white z-50"
                        onOpenAutoFocus={(e) => e.preventDefault()}
                      >
                        <Command className="w-full">
                          <CommandList className="max-h-[min(260px,40vh)] overflow-auto">
                            <CommandEmpty>No suggestions found.</CommandEmpty>

                            {suggest?.titles?.length > 0 && (
                              <CommandGroup heading="Job Titles">
                                {suggest.titles.slice(0, 5).map((title: any) => (
                                  <CommandItem
                                    key={title}
                                    onSelect={() => {
                                      setQuery(title);
                                      setShowSuggest(false);
                                    }}
                                  >
                                    {title}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            )}

                            {suggest?.skills?.length > 0 && (
                              <CommandGroup heading="Skills">
                                {suggest.skills.slice(0, 5).map((skill: any) => (
                                  <CommandItem
                                    key={skill}
                                    onSelect={() => {
                                      setQuery(skill);
                                      setShowSuggest(false);
                                    }}
                                  >
                                    {skill}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            )}
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </div>
                  </Popover>

                  {/* Location */}
                  <div className="relative min-w-0">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5 z-10" />
                    <Input
                      id="job-search-location"
                      type="text"
                      name="location"
                      placeholder="Location..."
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full pl-12 pr-4 h-12 sm:h-[52px] lg:h-14
                        border-2 border-transparent rounded-xl text-black bg-white
                        focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all
                        text-sm sm:text-base"
                      autoComplete="off"
                    />
                  </div>

                  {/* Button */}
                  <Button
                    type="submit"
                    className="h-12 sm:h-[52px] lg:h-14 w-full lg:w-auto lg:min-w-[160px]
                      bg-gradient-to-r from-blue-600 to-indigo-600
                      hover:from-blue-700 hover:to-indigo-700
                      rounded-xl font-semibold text-white
                      shadow-lg hover:shadow-xl
                      transition-all text-sm sm:text-base px-6"
                  >
                    <Search className="inline h-5 w-5 mr-2" />
                    Search
                  </Button>
                </div>
              </div>
            </form>
          </section>

          {/* Tags */}
          <section className="mt-4 sm:mt-6 lg:mt-8">
            <FilterTags />
          </section>

          {/* Featured jobs states */}
          {isLoading && (
            <div className="text-center text-white py-8">
              Loading featured jobs...
            </div>
          )}

          {isError && (
            <div className="text-center text-red-400 py-8">
              Failed to load featured jobs
            </div>
          )}

          {/* Featured jobs */}
          <section className="mx-auto max-w-7xl mt-6 sm:mt-8" aria-labelledby="featured-jobs-heading">
            <header className="text-center mb-6 sm:mb-8 lg:mb-10">
              <div
                className={isVisible ? "animate-fadeIn" : "opacity-0"}
                style={{ animationDelay: "0.55s" } as any}
              >
                <h2
                  id="featured-jobs-heading"
                  className="font-bold text-white mb-2 sm:mb-3
                    text-xl sm:text-3xl lg:text-5xl"
                  style={{ textShadow: "0 0 30px rgba(34, 211, 238, 0.6)" }}
                >
                  Featured Job Opportunities
                </h2>
                <p className="text-cyan-300 text-sm sm:text-base md:text-lg">
                  Handpicked premium jobs from India's top companies
                </p>
              </div>
            </header>

            <JobCardFeatured jobs={featuredJobs} onJobSelect={openPanel} />
            <JobDetailsPanel job={job} open={isOpen} onClose={closePanel} />

            <footer className="text-center mt-6 sm:mt-8 lg:mt-12">
              <div
                className={isVisible ? "animate-fadeIn" : "opacity-0"}
                style={{ animationDelay: "1.2s" } as any}
              >
                <Link
                  to={JOBS_PAGE_URL}
                  search={{ page: 1, limit: 10 }}
                  className="inline-block bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white
                    px-6 lg:px-8 py-3 lg:py-4 rounded-xl font-semibold
                    border-2 border-white/30 hover:border-white/50 transition-all
                    text-sm sm:text-base"
                >
                  View All Jobs →
                </Link>
              </div>
            </footer>
          </section>
        </div>
      </header>
    </>
  );
}

function StatPill({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm
      px-3 sm:px-4 lg:px-6 py-2 sm:py-2.5 lg:py-3
      rounded-full border border-white/10">
      {icon}
      <span className="font-semibold whitespace-nowrap text-[11px] sm:text-sm lg:text-base">
        {text}
      </span>
    </div>
  );
}

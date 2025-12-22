import { Link } from "@tanstack/react-router";
import { useFilterTags } from "./useFilterTags";

const pill =
  "rounded-full border border-white/15 bg-white/10 text-white/90 " +
  "backdrop-blur-sm hover:bg-white/15 hover:text-white " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40 " +
  "transition-colors";

export default function FilterTags() {
  const { workModeTags, jobTypeTags, skillTags } = useFilterTags();

  return (
    <div
      className="
        max-w-7xl mx-auto
        mt-4 sm:mt-6 lg:mt-8
        mb-8 sm:mb-10
        space-y-4 sm:space-y-6
        px-4 sm:px-6 lg:px-8
      "
    >
      {/* WORK MODE */}
      <div
        className="
          flex gap-2
          overflow-x-auto whitespace-nowrap
          pb-1
          [scrollbar-width:none] [-ms-overflow-style:none]
          sm:flex-wrap sm:justify-center sm:overflow-visible sm:whitespace-normal sm:pb-0
        "
      >
        <style>{`div::-webkit-scrollbar{display:none;}`}</style>

        {workModeTags.map((tag) => (
          <Link
            key={tag}
            to="/jobs"
            search={{ workMode: tag.toLowerCase(), page: 1 }}
            className={`${pill} shrink-0 px-4 py-2 text-xs sm:text-sm font-semibold tracking-wide`}
          >
            {tag}
          </Link>
        ))}
      </div>

      {/* JOB TYPE */}
      <div
        className="
          flex gap-2
          overflow-x-auto whitespace-nowrap
          pb-1
          [scrollbar-width:none] [-ms-overflow-style:none]
          sm:flex-wrap sm:justify-center sm:overflow-visible sm:whitespace-normal sm:pb-0
        "
      >
        <style>{`div::-webkit-scrollbar{display:none;}`}</style>

        {jobTypeTags.map((tag) => (
          <Link
            key={tag}
            to="/jobs"
            search={{ jobType: tag.toLowerCase(), page: 1 }}
            className={`${pill} shrink-0 px-4 py-2 text-xs sm:text-sm font-semibold tracking-wide`}
          >
            {tag}
          </Link>
        ))}
      </div>

      {/* SKILLS */}
      <div
        className="
          flex gap-2
          overflow-x-auto whitespace-nowrap
          pb-1
          [scrollbar-width:none] [-ms-overflow-style:none]
          sm:flex-wrap sm:justify-center sm:overflow-visible sm:whitespace-normal sm:pb-0
        "
      >
        <style>{`div::-webkit-scrollbar{display:none;}`}</style>

        {skillTags.map((tag) => (
          <Link
            key={tag}
            to="/jobs"
            search={{ skills: tag.toLowerCase(), page: 1 }}
            className={`${pill} shrink-0 px-4 py-2 text-xs sm:text-sm font-semibold tracking-wide`}
          >
            {tag}
          </Link>
        ))}
      </div>
    </div>
  );
}

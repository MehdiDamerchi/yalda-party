import { Link, NavLink } from "react-router-dom";
import { APP_NAME } from "../utils/constants";
import { useTheme } from "../hooks/useTheme";

const links = [
  { to: "/", label: "خانه" },
  { to: "/hafez", label: "فال" },
  { to: "/traditions", label: "سنت‌ها" },
  { to: "/about", label: "درباره" },
];

export function NavBar() {
  const { theme, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-30 bg-yalda-cream/90 dark:bg-yalda-darkBg/90 backdrop-blur border-b border-yalda-ink/10 dark:border-white/10">
      <div className="max-w-5xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
        <Link
          to="/"
          className="flex items-center gap-2 font-extrabold text-base sm:text-lg shrink-0"
        >
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-yalda-red grid place-items-center text-white text-sm">
            🍉
          </span>
          <span className="hidden xs:inline">{APP_NAME}</span>
          <span className="xs:hidden">یلدا</span>
        </Link>
        <nav className="flex items-center gap-0.5 sm:gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `px-2 sm:px-3 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition ${
                  isActive
                    ? "bg-yalda-red text-white"
                    : "text-yalda-ink/80 dark:text-yalda-darkInk/80 hover:bg-white/70 dark:hover:bg-white/10"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <button
            onClick={toggle}
            className="px-2 sm:px-3 py-1.5 sm:py-2 rounded-full text-sm hover:bg-white/70 dark:hover:bg-white/10"
            title={theme === "dark" ? "حالت روشن" : "حالت شب"}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </nav>
      </div>
    </header>
  );
}

import { ArrowLeft, Heart, House, SquaresFour, TextAa } from "@phosphor-icons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";

const NAV_ITEMS = [
  { label: "Home", to: "/", icon: House },
  { label: "Notation", to: "/notation", icon: TextAa },
  { label: "Algorithms", to: "/algorithms", icon: SquaresFour },
  { label: "Favorites", to: "/favorites", icon: Heart },
] as const;

type NavItem = (typeof NAV_ITEMS)[number];

const NAV_LINK_CLASS_NAME =
  "flex h-10 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-[current=page]:text-foreground";

function NavLink({
  item,
  className,
  onClick,
}: {
  item: NavItem;
  className?: string;
  onClick?: () => void;
}) {
  const Icon: ComponentType<{ className?: string }> = item.icon;
  return (
    // Cast until the /algorithms and /favorites routes exist.
    <Link
      to={item.to as never}
      onClick={onClick}
      activeOptions={{ exact: item.to === "/" }}
      activeProps={{ className: "bg-muted" }}
      className={className ? `${NAV_LINK_CLASS_NAME} ${className}` : NAV_LINK_CLASS_NAME}
    >
      <Icon className="size-4 shrink-0" />
      {item.label}
    </Link>
  );
}

// Docs-style two-layer sidebar: a section's local nav replaces the global
// nav; back restores the global nav without navigating. Route changes
// reset to the local layer.
export function AppShell({
  children,
  localNav,
  localNavTitle,
}: {
  children: ReactNode;
  localNav?: ReactNode;
  localNavTitle?: string;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [showGlobal, setShowGlobal] = useState(false);

  useEffect(() => {
    setShowGlobal(false);
  }, [pathname]);

  const showingLocal = Boolean(localNav) && !showGlobal;

  const backButton = (
    <button
      type="button"
      onClick={() => setShowGlobal(true)}
      className={`${NAV_LINK_CLASS_NAME} w-full`}
    >
      <ArrowLeft className="size-4 shrink-0" />
      All sections
    </button>
  );

  const globalNav = (
    <>
      <p className="px-2 pb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
        Menu
      </p>
      <ul className="space-y-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink item={item} className="w-full" onClick={() => setShowGlobal(false)} />
          </li>
        ))}
      </ul>
    </>
  );

  const localNavBlock = (
    <>
      {backButton}
      {localNavTitle ? (
        <p className="px-2 pt-4 pb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {localNavTitle}
        </p>
      ) : null}
      {localNav}
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground md:flex-row">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-background md:flex">
        <div className="flex h-14 items-center border-b px-4">
          <span className="text-base font-semibold tracking-tight">CueCubes</span>
        </div>
        <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-4">
          {showingLocal ? localNavBlock : globalNav}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 border-b bg-background md:hidden">
          <div className="flex h-14 items-center px-4">
            <span className="text-base font-semibold tracking-tight">CueCubes</span>
          </div>
          <nav aria-label="Primary" className="overflow-x-auto px-3 pb-3">
            {showingLocal ? (
              <div className="flex flex-col gap-1">
                {backButton}
                {localNav}
              </div>
            ) : (
              <ul className="flex gap-1">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to} className="shrink-0">
                    <NavLink item={item} onClick={() => setShowGlobal(false)} />
                  </li>
                ))}
              </ul>
            )}
          </nav>
        </header>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

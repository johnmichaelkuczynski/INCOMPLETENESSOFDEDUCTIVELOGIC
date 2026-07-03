import { useEffect, useMemo, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { paperContent } from "@shared/paper-content";

export default function NavigationSidebar() {
  const tocItems = useMemo(
    () =>
      paperContent.blocks
        .filter((b) => b.t === "h" && b.id)
        .map((b) => ({ id: b.id as string, title: b.text, level: b.level ?? 1 })),
    []
  );

  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const headingEls = tocItems
      .map((t) => document.getElementById(t.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
    );

    headingEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [tocItems]);

  const handleNavClick = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveId(id);
    }
  };

  const indentFor = (level: number) => {
    switch (level) {
      case 1:
        return "pl-2 font-semibold text-foreground";
      case 2:
        return "pl-4";
      case 3:
        return "pl-7 text-xs";
      default:
        return "pl-10 text-xs";
    }
  };

  return (
    <aside className="w-72 bg-card shadow-sm border-r border-border sticky top-16 h-[calc(100vh-160px)]">
      <div className="p-4 h-full flex flex-col">
        <h3 className="font-inter font-semibold text-sm text-foreground mb-3 flex-shrink-0">
          Table of Contents
        </h3>
        <ScrollArea className="flex-1 pr-2">
          <nav className="space-y-0.5 pb-8">
            {tocItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                data-testid={`nav-${item.id}`}
                className={`block w-full text-left py-1.5 pr-2 rounded-md transition-colors border-l-2 ${indentFor(
                  item.level
                )} ${
                  activeId === item.id
                    ? "border-primary bg-accent text-primary"
                    : "border-transparent text-muted-foreground hover:bg-accent hover:text-primary"
                } ${item.level > 2 ? "" : "text-sm"}`}
              >
                {item.title}
              </button>
            ))}
          </nav>
        </ScrollArea>
      </div>
    </aside>
  );
}

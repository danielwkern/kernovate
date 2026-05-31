import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Loader2, Newspaper, Trophy, FileCheck, Rocket } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { NewsItem } from "@shared/schema";

type NewsCategory = "press-releases" | "in-the-news";

const GOLD = "#D4A845";
const WORKS_BLUE = "#4d8fc4";
const BEDS_ROSE = "#C9879A";

function getTagMeta(tag: string | null): { icon: React.ReactNode; color: string } {
  switch (tag) {
    case "GRANT AWARD":
      return { icon: <Trophy className="w-5 h-5" />, color: GOLD };
    case "PARTNERSHIP":
      return { icon: <FileCheck className="w-5 h-5" />, color: WORKS_BLUE };
    case "LAUNCH":
      return { icon: <Rocket className="w-5 h-5" />, color: BEDS_ROSE };
    default:
      return { icon: <Newspaper className="w-5 h-5" />, color: GOLD };
  }
}

export default function News() {
  const [activeTab, setActiveTab] = useState<NewsCategory>("press-releases");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const { data: newsItems = [], isLoading } = useQuery<NewsItem[]>({
    queryKey: ["/api/news"],
  });

  const filtered = newsItems
    .filter((item) => item.category === activeTab)
    .sort((a, b) => (a.dateSort < b.dateSort ? 1 : -1));

  return (
    <div className="min-h-screen bg-surface-base pb-24">
      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div className="bg-surface-base border-b border-white/08 py-14 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-5">
              NEWS // PRESS RELEASES
            </p>
            <h1 className="font-display font-black text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight leading-tight mb-5">
              <span style={{ color: "#e8ecf0" }}>News &amp;</span>{" "}
              <span style={{ color: "#F5E6C4" }}>Press</span>
            </h1>
            <p className="text-lg text-white/55 leading-relaxed">
              The latest updates, announcements, and media coverage from Kernovate.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        {/* ── TABS ──────────────────────────────────────────────────────────── */}
        <div className="flex gap-0 mb-10 border-b border-white/10" data-testid="news-tabs">
          {(["press-releases", "in-the-news"] as NewsCategory[]).map((tab) => (
            <button
              key={tab}
              data-testid={`tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all border-b-2 -mb-px ${
                activeTab === tab
                  ? "text-white"
                  : "border-transparent text-white/30 hover:text-white/55"
              }`}
              style={activeTab === tab ? { borderColor: GOLD, color: "#fff" } : {}}
            >
              {tab === "press-releases" ? "Press Releases" : "In The News"}
            </button>
          ))}
        </div>

        {/* ── CONTENT ───────────────────────────────────────────────────────── */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20" data-testid="news-loading">
            <Loader2 className="w-8 h-8 animate-spin text-white/30" />
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-20 text-center"
            data-testid="news-empty-state"
          >
            <div className="w-14 h-14 rounded-full bg-white/05 flex items-center justify-center mb-4">
              <Newspaper className="w-6 h-6 text-white/25" />
            </div>
            <p className="text-white/40 text-base font-mono uppercase tracking-widest">No items yet</p>
            <p className="text-white/25 text-sm mt-1">Check back soon for updates.</p>
          </div>
        ) : (
          <div className="space-y-5" data-testid="news-list">
            {filtered.map((item, i) => {
              const { icon, color } = getTagMeta(item.linkLabel ?? null);
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="overflow-hidden"
                  style={{
                    background: "#112236",
                    border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: "10px",
                  }}
                  data-testid={`news-card-${item.id}`}
                >
                  <div className="p-6 md:p-8 flex gap-5">
                    {/* icon column */}
                    <div
                      className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center mt-0.5"
                      style={{ background: `${color}18`, color }}
                    >
                      {icon}
                    </div>

                    {/* content */}
                    <div className="flex-1 min-w-0">
                      {/* date + category */}
                      <div className="flex flex-wrap items-center gap-3 mb-3">
                        <span className="flex items-center gap-1.5 text-xs text-white/35 font-mono">
                          <Calendar className="w-3 h-3" />
                          <span data-testid={`news-date-${item.id}`}>{item.date}</span>
                        </span>
                        {item.source && (
                          <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">
                            {item.source}
                          </span>
                        )}
                      </div>

                      {/* headline */}
                      <h2
                        className="font-display font-black text-lg md:text-xl text-white leading-snug mb-3"
                        data-testid={`news-headline-${item.id}`}
                      >
                        {item.headline}
                      </h2>

                      {/* excerpt / full text */}
                      {item.fullText ? (
                        <>
                          <p className="text-white/50 leading-relaxed text-sm mb-3">
                            {expandedId === item.id ? null : item.excerpt}
                          </p>
                          {expandedId === item.id && (
                            <div className="text-white/65 leading-relaxed text-sm mb-3 whitespace-pre-line">
                              {item.fullText}
                            </div>
                          )}
                          <button
                            data-testid={`news-toggle-${item.id}`}
                            onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                            className="text-xs font-mono uppercase tracking-widest transition-colors"
                            style={{ color }}
                          >
                            {expandedId === item.id ? "Collapse ↑" : "Read Full Article →"}
                          </button>
                        </>
                      ) : (
                        <p className="text-white/50 leading-relaxed text-sm mb-3">{item.excerpt}</p>
                      )}

                      {/* tag badge */}
                      {item.linkLabel && (
                        <div className="mt-4 pt-4 border-t border-white/06">
                          <span
                            className="inline-block text-[10px] font-mono uppercase tracking-widest px-3 py-1 rounded-sm"
                            style={{ color, background: `${color}18`, border: `1px solid ${color}30` }}
                          >
                            {item.linkLabel}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

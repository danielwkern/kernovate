import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, ExternalLink, Newspaper, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { NewsItem } from "@shared/schema";

type NewsCategory = "press-releases" | "in-the-news";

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
    <div className="min-h-screen bg-background pb-24">
      <div className="bg-primary text-white py-12 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <h1 className="font-display font-bold text-2xl md:text-4xl lg:text-6xl mb-6 md:mb-8">
              News &amp; Press
            </h1>
            <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-light">
              The latest updates, announcements, and media coverage from Kernovate.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="flex gap-2 mb-10 border-b border-border pb-0" data-testid="news-tabs">
          {(["press-releases", "in-the-news"] as NewsCategory[]).map((tab) => (
            <button
              key={tab}
              data-testid={`tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-semibold rounded-t-lg transition-all border-b-2 -mb-px ${
                activeTab === tab
                  ? "border-accent text-primary bg-secondary/20"
                  : "border-transparent text-muted-foreground hover:text-primary hover:bg-secondary/10"
              }`}
            >
              {tab === "press-releases" ? "Press Releases" : "In The News"}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20" data-testid="news-loading">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
            data-testid="news-empty-state"
          >
            <div className="w-16 h-16 rounded-full bg-secondary/40 flex items-center justify-center mb-4">
              <Newspaper className="w-7 h-7 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-lg font-medium">No items yet</p>
            <p className="text-muted-foreground/70 text-sm mt-1">
              Check back soon for media coverage and news mentions.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-8" data-testid="news-list">
            {filtered.map((item, i) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden"
                data-testid={`news-card-${item.id}`}
              >
                <div className="p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent bg-accent/10 px-3 py-1 rounded-full">
                      {item.category === "press-releases" ? "Press Release" : "In The News"}
                    </span>
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />
                      <span data-testid={`news-date-${item.id}`}>{item.date}</span>
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {item.source}
                    </span>
                  </div>

                  <h2
                    className="font-display font-bold text-xl md:text-2xl text-primary mb-3 leading-snug"
                    data-testid={`news-headline-${item.id}`}
                  >
                    {item.headline}
                  </h2>

                  {item.fullText ? (
                    <>
                      <p className="text-muted-foreground leading-relaxed mb-4">
                        {expandedId === item.id ? null : item.excerpt}
                      </p>
                      {expandedId === item.id ? (
                        <div className="text-foreground/80 leading-relaxed whitespace-pre-line mb-4 text-sm md:text-base">
                          {item.fullText}
                        </div>
                      ) : null}
                      <button
                        data-testid={`news-toggle-${item.id}`}
                        onClick={() =>
                          setExpandedId(expandedId === item.id ? null : item.id)
                        }
                        className="inline-flex items-center gap-1.5 text-primary font-semibold text-sm hover:text-accent transition-colors"
                      >
                        {expandedId === item.id ? "Collapse ↑" : "Read Full Article →"}
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-muted-foreground leading-relaxed mb-4">
                        {item.excerpt}
                      </p>
                      {item.linkUrl && (
                        <a
                          href={item.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid={`news-link-${item.id}`}
                          className="inline-flex items-center gap-1.5 text-primary font-semibold text-sm hover:text-accent transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                          {item.linkLabel ?? "Read Full Article →"}
                        </a>
                      )}
                    </>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

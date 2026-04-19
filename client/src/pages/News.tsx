import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, ExternalLink, Newspaper } from "lucide-react";

type NewsCategory = "press-releases" | "in-the-news";

interface NewsItem {
  id: number;
  category: "press-releases" | "in-the-news";
  headline: string;
  date: string;
  dateSort: string;
  source: string;
  excerpt: string;
  fullText?: string;
  linkUrl?: string;
  linkLabel?: string;
}

const newsItems: NewsItem[] = [
  {
    id: 1,
    category: "press-releases",
    headline: "Kernovate Launches Expanded BEDS Program, Commits to Delivering 200 Mattresses in 2026",
    date: "January 14, 2026",
    dateSort: "2026-01-14",
    source: "Kernovate",
    excerpt:
      "Kernovate announced the expansion of its BEDS (Beds for Every Deserving Sleeper) Program today, setting an ambitious goal of delivering 200 refurbished mattresses to families in McLean County by the end of 2026. The initiative comes on the heels of a record-breaking 2025, during which the organization placed over 120 beds in homes across Bloomington-Normal.",
    fullText: `Kernovate announced the expansion of its BEDS (Beds for Every Deserving Sleeper) Program today, setting an ambitious goal of delivering 200 refurbished mattresses to families in McLean County by the end of 2026. The initiative comes on the heels of a record-breaking 2025, during which the organization placed over 120 beds in homes across Bloomington-Normal.

"Every child and adult deserves a safe, clean place to sleep," said Executive Director Daniel Kern. "In 2025 we proved the model works. Now we're doubling down — more mattresses recycled, more families served, and a stronger partnership with our community."

The expanded program will be supported by an increased network of drop-off partners, including local furniture retailers, apartment complexes, and university housing programs. Donated mattresses that meet quality standards are sanitized, inspected, and redistributed at no cost to qualifying families through agency referrals.

Community members who wish to refer a family in need, volunteer, or donate can visit kernovate.org for more information.

About Kernovate: Kernovate is a 501(c)(3) nonprofit organization based in Bloomington, Illinois, dedicated to diverting mattresses from landfills and providing beds to families in need across McLean County.`,
  },
  {
    id: 2,
    category: "press-releases",
    headline: "Kernovate Diverts Over 500 Mattresses from McLean County Landfills in First Full Year of Operations",
    date: "November 6, 2025",
    dateSort: "2025-11-06",
    source: "Kernovate",
    excerpt:
      "Kernovate today announced a major environmental milestone: more than 500 mattresses have been diverted from McLean County landfills since the organization began full-scale operations in early 2025. The achievement underscores the organization's dual mission of environmental stewardship and community support.",
    fullText: `Kernovate today announced a major environmental milestone: more than 500 mattresses have been diverted from McLean County landfills since the organization began full-scale operations in early 2025. The achievement underscores the organization's dual mission of environmental stewardship and community support.

Mattresses are one of the most challenging items to dispose of responsibly. Their size and mixed-material construction — foam, springs, fabric — make them difficult to process at conventional recycling facilities. Kernovate works with certified recycling partners to break down each unit, ensuring that steel, foam, and fiber components are recycled rather than buried.

"Five hundred mattresses represents hundreds of cubic yards of material kept out of our landfill," said Kerry Kern, Treasurer. "But to us, each one is also a story: a family who didn't have a place to sleep, and now does."

Of the 500+ mattresses collected this year, approximately 120 have been refurbished and delivered to families through the BEDS Program, with the remainder processed through Kernovate's recycling stream.

Kernovate accepts mattress drop-offs by appointment at 107 Caroline St, Bloomington, IL 61701. Schedule a pickup or drop-off at kernovate.org/recycling.`,
  },
];

export default function News() {
  const [activeTab, setActiveTab] = useState<NewsCategory>("press-releases");
  const [expandedId, setExpandedId] = useState<number | null>(null);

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

        {filtered.length === 0 ? (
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
                        {expandedId === item.id
                          ? null
                          : item.excerpt}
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

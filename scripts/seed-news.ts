import { db } from "../server/db";
import { newsItems, type InsertNewsItem } from "../shared/schema";

const items: InsertNewsItem[] = [
  {
    category: "press-releases",
    headline: "Kernovate Launches Expanded BEDS Program, Commits to Delivering 200 Mattresses in 2026",
    date: "January 14, 2026",
    dateSort: "2026-01-14",
    source: "Kernovate",
    excerpt: "Kernovate announced the expansion of its BEDS (Beds for Every Deserving Sleeper) Program today, setting an ambitious goal of delivering 200 refurbished mattresses to families in McLean County by the end of 2026. The initiative comes on the heels of a record-breaking 2025, during which the organization placed over 120 beds in homes across Bloomington-Normal.",
    fullText: `Kernovate announced the expansion of its BEDS (Beds for Every Deserving Sleeper) Program today, setting an ambitious goal of delivering 200 refurbished mattresses to families in McLean County by the end of 2026. The initiative comes on the heels of a record-breaking 2025, during which the organization placed over 120 beds in homes across Bloomington-Normal.

"Every child and adult deserves a safe, clean place to sleep," said Executive Director Daniel Kern. "In 2025 we proved the model works. Now we're doubling down — more mattresses recycled, more families served, and a stronger partnership with our community."

The expanded program will be supported by an increased network of drop-off partners, including local furniture retailers, apartment complexes, and university housing programs. Donated mattresses that meet quality standards are sanitized, inspected, and redistributed at no cost to qualifying families through agency referrals.

Community members who wish to refer a family in need, volunteer, or donate can visit kernovate.org for more information.

About Kernovate: Kernovate is a 501(c)(3) nonprofit organization based in Bloomington, Illinois, dedicated to diverting mattresses from landfills and providing beds to families in need across McLean County.`,
  },
  {
    category: "press-releases",
    headline: "Kernovate Diverts Over 500 Mattresses from McLean County Landfills in First Full Year of Operations",
    date: "November 6, 2025",
    dateSort: "2025-11-06",
    source: "Kernovate",
    excerpt: "Kernovate today announced a major environmental milestone: more than 500 mattresses have been diverted from McLean County landfills since the organization began full-scale operations in early 2025. The achievement underscores the organization's dual mission of environmental stewardship and community support.",
    fullText: `Kernovate today announced a major environmental milestone: more than 500 mattresses have been diverted from McLean County landfills since the organization began full-scale operations in early 2025. The achievement underscores the organization's dual mission of environmental stewardship and community support.

Mattresses are one of the most challenging items to dispose of responsibly. Their size and mixed-material construction — foam, springs, fabric — make them difficult to process at conventional recycling facilities. Kernovate works with certified recycling partners to break down each unit, ensuring that steel, foam, and fiber components are recycled rather than buried.

"Five hundred mattresses represents hundreds of cubic yards of material kept out of our landfill," said Kerry Kern, Treasurer. "But to us, each one is also a story: a family who didn't have a place to sleep, and now does."

Of the 500+ mattresses collected this year, approximately 120 have been refurbished and delivered to families through the BEDS Program, with the remainder processed through Kernovate's recycling stream.

Kernovate accepts mattress drop-offs by appointment at 107 Caroline St, Bloomington, IL 61701. Schedule a pickup or drop-off at kernovate.org/recycling.`,
  },
];

async function seed() {
  console.log("Seeding news items...");
  const existing = await db.select().from(newsItems);
  if (existing.length > 0) {
    console.log("News items already exist, skipping seed.");
    process.exit(0);
  }
  await db.insert(newsItems).values(items);
  console.log("Seeded", items.length, "news items.");
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });

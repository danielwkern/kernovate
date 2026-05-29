import { motion } from "framer-motion";
import { Recycle, BedDouble, HardHat, ArrowRight, TrendingUp } from "lucide-react";

const programs = [
  {
    label: "SPRINGS",
    sub: "Landfill Diversion",
    icon: Recycle,
    body: "Diverts mattresses and box springs from McLean County landfills through deconstruction and material recovery, generating the operational revenue that funds the organization's social programs.",
  },
  {
    label: "BEDS",
    sub: "Emergency Logistics",
    icon: BedDouble,
    body: "Inspects, sanitizes, and delivers recovered mattresses to households in crisis through a referral network of Continuum of Care agencies, shelters, and nonprofit partners.",
  },
  {
    label: "WORKS",
    sub: "Workforce Pathways",
    icon: HardHat,
    body: "Provides stable employment and green job training to individuals facing significant barriers to employment — including those transitioning out of homelessness, addiction recovery, and incarceration.",
  },
];

const continuum = [
  { label: "CRISIS", icon: HardHat },
  { label: "BEDS", icon: BedDouble },
  { label: "WORKS", icon: TrendingUp },
  { label: "SELF-SUFFICIENCY", icon: ArrowRight },
];

const team = [
  {
    initials: "DK",
    name: "Daniel Kern",
    title: "Executive Director",
    bio: "Daniel brings dedication and a shared vision for community impact to the Kernovate board, helping guide the organization's integrated mission of environmental recovery and workforce reintegration across McLean County.",
    testId: "card-member-daniel",
  },
  {
    initials: "KK",
    name: "Kerry Kern",
    title: "Treasurer",
    bio: "With over 20 years of experience in community organizing and logistics, Kerry manages Kernovate's financial operations with passion and a hands-on approach. He believes that every item has value and every person deserves dignity.",
    testId: "card-member-kerry",
  },
  {
    initials: "EB",
    name: "Emily Borst",
    title: "Secretary",
    bio: "Emily is a committed advocate for sustainable community solutions, contributing her expertise to help Kernovate grow its recycling operations and expand the BEDS and WORKS programs to reach more families and workers.",
    testId: "card-member-emily",
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-[#071826] pb-24">

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div className="relative bg-[#040f18] border-b border-white/08 py-16 md:py-28 overflow-hidden">
        <div className="absolute inset-0 grid-texture pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            {/* status badge — dot green (operational), text gray */}
            <div className="inline-flex items-center gap-2 border border-white/12 px-3 py-1.5 mb-6">
              <span className="w-1.5 h-1.5 bg-[#2F6B45] animate-pulse inline-block" />
              <span className="text-[13px] font-mono text-white/45 tracking-widest uppercase">
                Bloomington, Illinois — 501(c)(3) Nonprofit
              </span>
            </div>

            <h1 className="font-display font-black text-4xl md:text-5xl lg:text-6xl text-white uppercase tracking-tight mb-6">
              About<br />
              <span className="text-[#C6A64F]">Kernovate</span>
            </h1>

            <p className="text-lg text-white/65 leading-relaxed max-w-2xl">
              Kernovate Inc. is a 501(c)(3) nonprofit operating a circular mattress recycling and social services program in Bloomington, Illinois.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">

        {/* ── MISSION ───────────────────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-white/08" />
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Mission Statement</p>
            <div className="h-px flex-1 bg-white/08" />
          </div>

          <div className="grid md:grid-cols-3 gap-px bg-white/08">
            {programs.map((p, i) => (
              <motion.div
                key={p.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-[#071826] border border-white/06 p-7 flex flex-col gap-5"
              >
                {/* module label row */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p.icon className="w-4 h-4 text-white/40" />
                    <span className="text-sm font-black tracking-widest text-white uppercase">{p.label}</span>
                    <span className="text-white/20 font-black text-sm">//</span>
                    <span className="text-[13px] font-mono text-white/35 tracking-widest uppercase">{p.sub}</span>
                  </div>
                  <div className="h-px bg-white/08 mt-4" />
                </div>
                {/* body — no mono, readable size */}
                <p className="text-base text-white/60 leading-relaxed">{p.body}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── THE CONTINUUM ──────────────────────────────────────────────── */}
        <section className="border border-white/10 overflow-hidden">
          <div className="bg-white/03 border-b border-white/08 px-6 py-4">
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Organizational Model — The Continuum</p>
          </div>
          <div className="p-8 bg-[#071826]">
            <p className="text-base text-white/60 leading-relaxed mb-8 max-w-3xl">
              Through three integrated programs, Kernovate addresses solid waste diversion, housing instability, and workforce barriers simultaneously — creating a direct pathway from crisis to self-sufficiency within a single organizational structure.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {continuum.map((step, i) => (
                <div key={step.label} className="flex items-center gap-3">
                  <div className="border border-white/12 px-4 py-2.5 flex items-center gap-2">
                    <step.icon className="w-3.5 h-3.5 text-white/35" />
                    <span className="text-xs font-black tracking-widest text-white uppercase">{step.label}</span>
                  </div>
                  {i < continuum.length - 1 && (
                    <span className="text-white/20 font-bold text-sm">→</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── OUR STORY ─────────────────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-white/08" />
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Origin</p>
            <div className="h-px flex-1 bg-white/08" />
          </div>
          <div className="max-w-3xl space-y-5 text-white/65 text-base leading-relaxed">
            <p>
              It started with a simple observation: perfectly good mattresses were being thrown away while families just miles away were sleeping on the floor.
            </p>
            <p>
              Founder Kerry Kern saw an opportunity to bridge this gap. What began as a small project in a garage has grown into a full-scale recycling and delivery operation, partnering with local agencies, waste management facilities, and community organizations. What began as mattress diversion has expanded into a full circular infrastructure model, integrating environmental recovery with housing crisis response and workforce reintegration.
            </p>
          </div>
        </section>

        {/* ── LEADERSHIP ────────────────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-white/08" />
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Leadership</p>
            <div className="h-px flex-1 bg-white/08" />
          </div>

          <div className="grid md:grid-cols-3 gap-px bg-white/08 mb-px">
            {team.map((member) => (
              <div
                key={member.name}
                className="bg-[#071826] border border-white/06 p-7 flex flex-col gap-5"
                data-testid={member.testId}
              >
                <div className="flex items-center gap-4">
                  {/* avatar — no green, neutral border */}
                  <div className="w-12 h-12 border border-white/15 flex items-center justify-center text-white/55 font-black text-sm flex-shrink-0">
                    {member.initials}
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white uppercase tracking-wide">{member.name}</h3>
                    <p className="text-xs font-mono text-[#C6A64F] tracking-widest uppercase">{member.title}</p>
                  </div>
                </div>
                <div className="h-px bg-white/08" />
                {/* bio — readable, not mono */}
                <p className="text-base text-white/55 leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>

          {/* open board seats */}
          <div className="grid md:grid-cols-2 gap-px bg-white/08">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="bg-[#071826] border border-white/06 border-dashed p-7 flex gap-4 items-start"
                data-testid={`card-member-open-${n}`}
              >
                <div className="w-12 h-12 border border-white/10 border-dashed flex items-center justify-center text-white/20 font-black text-sm flex-shrink-0">
                  ?
                </div>
                <div>
                  <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest mb-1">Open Position</p>
                  <p className="text-xs font-mono text-[#C6A64F]/60 tracking-widest uppercase mb-3">Board Member</p>
                  <p className="text-base text-white/40 leading-relaxed">
                    We are seeking a dedicated community member to join our board.{" "}
                    <a
                      href="/contact"
                      className="text-white/60 hover:text-white transition-colors underline"
                      data-testid={`link-open-board-contact-${n}`}
                    >
                      Reach out to us.
                    </a>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── JOIN CTA ──────────────────────────────────────────────────────── */}
        <section className="border border-white/10 overflow-hidden">
          <div className="bg-white/03 border-b border-white/08 px-6 py-4">
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Get Involved</p>
          </div>
          <div className="p-8 md:p-10 bg-[#071826] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display font-bold text-2xl text-white mb-3">
                Join the Infrastructure
              </h3>
              <p className="text-base text-white/55 leading-relaxed max-w-md">
                We are always looking for volunteers, board members, and partners. Together, we can build a more resilient community system.
              </p>
            </div>
            <a href="/contact" className="flex-shrink-0">
              <button className="bg-[#2F6B45] hover:bg-[#2F6B45]/85 text-white font-black py-4 px-7 transition-all text-sm tracking-wide uppercase flex items-center gap-2 whitespace-nowrap">
                Get Involved
                <ArrowRight className="w-4 h-4" />
              </button>
            </a>
          </div>
        </section>

      </div>
    </div>
  );
}

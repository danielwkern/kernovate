import { motion } from "framer-motion";
import { Recycle, BedDouble, HardHat, ArrowRight, TrendingUp } from "lucide-react";

const programs = [
  {
    label: "SPRINGS",
    sub: "LANDFILL DIVERSION",
    icon: Recycle,
    body: "Diverts mattresses and box springs from McLean County landfills through deconstruction and material recovery, generating the operational revenue that funds the organization's social programs.",
  },
  {
    label: "BEDS",
    sub: "EMERGENCY LOGISTICS",
    icon: BedDouble,
    body: "Inspects, sanitizes, and delivers recovered mattresses to households in crisis through a referral network of Continuum of Care agencies, shelters, and nonprofit partners.",
  },
  {
    label: "WORKS",
    sub: "WORKFORCE PATHWAYS",
    icon: HardHat,
    body: "Provides stable employment and green job training to individuals facing significant barriers to employment — including those transitioning out of homelessness, addiction recovery, and incarceration — creating a direct pathway from crisis to self-sufficiency.",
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
      <div className="relative bg-[#071826] border-b border-[#2F6B45]/30 py-14 md:py-24 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(#2F6B45 1px, transparent 1px), linear-gradient(90deg, #2F6B45 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 border border-[#2F6B45] px-3 py-1.5 rounded-sm mb-6">
              <span className="w-1.5 h-1.5 bg-[#2F6B45]" />
              <span className="text-[10px] font-black tracking-[0.2em] text-[#2F6B45] uppercase">Bloomington, Illinois — 501(c)(3) Nonprofit</span>
            </div>
            <h1 className="font-display font-black text-3xl md:text-5xl lg:text-6xl text-white uppercase tracking-tight mb-5">
              About<br />
              <span className="text-[#C6A64F]">Kernovate</span>
            </h1>
            <p className="text-base text-white/60 font-mono leading-relaxed max-w-2xl">
              Kernovate Inc. is a 501(c)(3) nonprofit operating a circular mattress recycling and social services program in Bloomington, Illinois.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">

        {/* ── MISSION ───────────────────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">Mission Statement</span>
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
          </div>

          <div className="grid md:grid-cols-3 gap-px bg-[#2F6B45]/20">
            {programs.map((p, i) => (
              <motion.div
                key={p.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-[#071826] border border-[#2F6B45]/30 p-6 flex flex-col gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p.icon className="w-4 h-4 text-[#2F6B45]" />
                    <span className="text-[11px] font-black tracking-[0.2em] text-white uppercase">{p.label}</span>
                    <span className="text-[#2F6B45] font-black">//</span>
                    <span className="text-[9px] font-black tracking-[0.15em] text-[#2F6B45] uppercase">{p.sub}</span>
                  </div>
                  <div className="h-px bg-[#2F6B45]/30 mt-3" />
                </div>
                <p className="text-xs text-white/50 font-mono leading-relaxed">{p.body}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── THE CONTINUUM ──────────────────────────────────────────────── */}
        <section className="border border-[#2F6B45]/40 rounded-sm overflow-hidden">
          <div className="bg-[#2F6B45]/10 border-b border-[#2F6B45]/40 px-5 py-3">
            <span className="text-[9px] font-black tracking-[0.22em] text-[#2F6B45] uppercase">Organizational Model // The Continuum</span>
          </div>
          <div className="p-6 bg-[#071826]">
            <p className="text-xs text-white/50 font-mono leading-relaxed mb-6 max-w-3xl">
              Through three integrated programs, Kernovate addresses solid waste diversion, housing instability, and workforce barriers simultaneously — creating a direct pathway from crisis to self-sufficiency within a single organizational structure.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {continuum.map((step, i) => (
                <div key={step.label} className="flex items-center gap-2">
                  <div className="border border-[#2F6B45]/40 px-3 py-2 rounded-sm flex items-center gap-2">
                    <step.icon className="w-3 h-3 text-[#2F6B45]" />
                    <span className="text-[10px] font-black tracking-[0.18em] text-white uppercase">{step.label}</span>
                  </div>
                  {i < continuum.length - 1 && (
                    <span className="text-[#2F6B45] font-black text-xs">→</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── OUR STORY ─────────────────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">Origin</span>
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
          </div>
          <div className="max-w-3xl space-y-4 text-white/60 text-sm font-mono leading-relaxed">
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
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">Leadership</span>
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
          </div>

          <div className="grid md:grid-cols-3 gap-px bg-[#2F6B45]/20 mb-px">
            {team.map((member) => (
              <div
                key={member.name}
                className="bg-[#071826] border border-[#2F6B45]/30 p-6 flex flex-col gap-4"
                data-testid={member.testId}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 border border-[#2F6B45]/40 rounded-sm flex items-center justify-center text-[#2F6B45] font-black text-sm flex-shrink-0">
                    {member.initials}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">{member.name}</h3>
                    <p className="text-[10px] font-bold text-[#C6A64F] tracking-widest uppercase">{member.title}</p>
                  </div>
                </div>
                <div className="h-px bg-[#2F6B45]/20" />
                <p className="text-xs text-white/40 font-mono leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>

          {/* open board seats */}
          <div className="grid md:grid-cols-2 gap-px bg-[#2F6B45]/20">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="bg-[#071826] border border-[#2F6B45]/20 border-dashed p-6 flex gap-4 items-start"
                data-testid={`card-member-open-${n}`}
              >
                <div className="w-12 h-12 border border-white/10 border-dashed rounded-sm flex items-center justify-center text-white/20 font-black text-sm flex-shrink-0">
                  ?
                </div>
                <div>
                  <p className="text-[10px] font-black tracking-[0.18em] text-white/40 uppercase mb-1">Open Position</p>
                  <p className="text-[10px] font-bold text-[#C6A64F]/60 tracking-widest uppercase mb-3">Board Member</p>
                  <p className="text-xs text-white/30 font-mono leading-relaxed">
                    We are seeking a dedicated community member to join our board.{" "}
                    <a href="/contact" className="text-[#2F6B45] hover:text-white transition-colors underline" data-testid={`link-open-board-contact-${n}`}>
                      Reach out to us.
                    </a>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── JOIN CTA ──────────────────────────────────────────────────────── */}
        <section className="border border-[#2F6B45]/40 rounded-sm overflow-hidden">
          <div className="bg-[#2F6B45]/10 border-b border-[#2F6B45]/40 px-5 py-3">
            <span className="text-[9px] font-black tracking-[0.22em] text-[#2F6B45] uppercase">Engagement // Get Involved</span>
          </div>
          <div className="p-8 bg-[#071826] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display font-bold text-xl text-white mb-2">Join the Infrastructure</h3>
              <p className="text-white/50 text-sm font-mono max-w-md">
                We are always looking for volunteers, board members, and partners. Together, we can build a more resilient community system.
              </p>
            </div>
            <a href="/contact">
              <button className="border border-[#2F6B45] bg-[#2F6B45] hover:bg-[#2F6B45]/80 text-white font-black py-3 px-6 rounded-sm transition-all text-xs tracking-widest uppercase flex items-center gap-2 whitespace-nowrap">
                Get Involved
                <ArrowRight className="w-3 h-3" />
              </button>
            </a>
          </div>
        </section>

      </div>
    </div>
  );
}

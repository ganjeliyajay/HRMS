import React from "react";
import {
  Check,
  X,
  Sparkles,
  ShieldCheck,
  Code2,
  Users,
  Clock3,
  CalendarDays,
  Wallet,
  FileText,
  Bell,
  SlidersHorizontal,
  ExternalLink,
  BadgeCheck,
  CircleDollarSign,
  Server,
} from "lucide-react";

/**
 * Two-panel HEMS vs other HRMS comparison.
 * Replace Client/src/components/landing/CompetitorComparison.jsx with this file.
 *
 * Pricing references are public vendor pages and can change:
 * BambooHR: https://www.bamboohr.com/pricing/
 * Zoho People: https://www.zoho.com/people/zohopeople-pricing.html
 * Keka: https://www.keka.com/pricing
 */

const hemsBenefits = [
  {
    icon: CircleDollarSign,
    title: "No recurring per-employee licence fee",
    description:
      "Use the HEMS source code without a vendor subscription charge. Self-hosting, server, domain, backups and maintenance may still cost money.",
  },
  {
    icon: Users,
    title: "Employee & department management",
    description:
      "Manage employee records, profiles, departments and admin/employee access from one application.",
  },
  {
    icon: Clock3,
    title: "Attendance with custom late policy",
    description:
      "Check-in/check-out, working hours, attendance status and the project's monthly grace/late-penalty workflow.",
  },
  {
    icon: CalendarDays,
    title: "Leave requests & approvals",
    description:
      "Employees can request leave and administrators can review requests through the implemented workflow.",
  },
  {
    icon: Wallet,
    title: "Salary, payroll & payslip PDF",
    description:
      "Salary/payroll records, payment status and employee payslip PDF export are represented in the project source.",
  },
  {
    icon: FileText,
    title: "Reports & everyday HR tools",
    description:
      "Dashboards, reports, announcements, holidays and notifications are included in the source project.",
  },
  {
    icon: Code2,
    title: "Own your code and customize it",
    description:
      "Because this is a MERN project, developers can change the business logic and UI directly instead of waiting for a vendor feature request.",
  },
];

const otherPlatforms = [
  {
    name: "BambooHR",
    tagline: "Commercial HR platform",
    price: "Public starting price: Core from US$10.25 / employee / month for organisations with more than 25 employees.",
    detail:
      "For 25 employees or fewer, its published page lists flat monthly plan prices. Final cost depends on plan, company size and options.",
    href: "https://www.bamboohr.com/pricing/",
    label: "Paid subscription",
  },
  {
    name: "Zoho People",
    tagline: "Cloud HRMS with several plan tiers",
    price: "Has a Free plan for a limited number of users; paid plans add more HR capabilities.",
    detail:
      "The official pricing page lists paid annual plans starting at US$1.25 per user/month. Availability and billing terms can change.",
    href: "https://www.zoho.com/people/zohopeople-pricing.html",
    label: "Free + paid plans",
  },
  {
    name: "Keka HR",
    tagline: "HR, attendance and Indian payroll",
    price: "Plan-based commercial service; the official page offers free trials and asks users to contact the vendor for pricing.",
    detail:
      "Advanced capabilities include configurable workflows, payroll/compliance features and add-ons depending on the selected plan.",
    href: "https://www.keka.com/pricing",
    label: "Quote / plan-based",
  },
];

function Benefit({ item }) {
  const Icon = item.icon;
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
        <Icon size={17} />
      </span>
      <div>
        <h4 className="font-bold text-white">{item.title}</h4>
        <p className="mt-1 text-sm leading-6 text-slate-300">{item.description}</p>
      </div>
    </li>
  );
}

function Competitor({ item }) {
  return (
    <article className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-lg font-extrabold text-white">{item.name}</h4>
          <p className="mt-1 text-sm text-slate-400">{item.tagline}</p>
        </div>
        <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[11px] font-bold text-amber-200">
          {item.label}
        </span>
      </div>
      <p className="mt-4 text-sm font-semibold leading-6 text-slate-200">{item.price}</p>
      <p className="mt-2 text-sm leading-6 text-slate-400">{item.detail}</p>
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
      >
        Official pricing details <ExternalLink size={13} />
      </a>
    </article>
  );
}

export default function CompetitorComparison() {
  return (
    <section id="comparison" className="relative overflow-hidden bg-slate-950 py-20 text-white md:py-28">
      <div className="pointer-events-none absolute -right-32 top-16 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-10 h-96 w-96 rounded-full bg-emerald-600/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mx-auto mb-12 max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">
            <SlidersHorizontal size={14} />
            Two-sided comparison
          </div>
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
            Our HEMS HRMS <span className="text-slate-500">vs</span> Other HRMS Platforms
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
            Compare what you get with HEMS against subscription-based HR platforms—features, ownership and pricing model in two clear sections.
          </p>
        </header>

        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          {/* LEFT: OUR APP */}
          <section className="relative flex flex-col overflow-hidden rounded-3xl border border-emerald-400/30 bg-gradient-to-b from-emerald-950/45 to-slate-900 p-5 shadow-2xl shadow-emerald-950/20 sm:p-7 lg:p-8">
            <div className="absolute right-0 top-0 rounded-bl-2xl border-b border-l border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-emerald-200">
              Our Project
            </div>

            <div className="mb-6 flex items-center gap-3 pr-24">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/25 bg-emerald-400/10 text-emerald-200">
                <ShieldCheck size={24} />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">Our web application</p>
                <h3 className="mt-1 text-2xl font-black">HEMS HRMS</h3>
              </div>
            </div>

            <div className="mb-6 rounded-2xl border border-emerald-300/20 bg-emerald-400/[0.07] p-5">
              <div className="flex items-center gap-2 text-emerald-200">
                <Sparkles size={18} />
                <span className="text-sm font-bold">No recurring per-employee licence fee</span>
              </div>
              <div className="mt-2 flex items-end gap-2">
                <span className="text-4xl font-black tracking-tight text-white">Free</span>
                <span className="pb-1 text-sm text-slate-400">to use as a self-hosted project</span>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-400">
                Hosting, domain, backups, security and ongoing maintenance may still have costs.
              </p>
            </div>

            <h4 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-slate-300">
              What our app includes
            </h4>
            <ul className="space-y-5">
              {hemsBenefits.map((item) => (
                <Benefit key={item.title} item={item} />
              ))}
            </ul>

            <div className="mt-auto pt-7">
              <div className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Code2 size={17} className="text-emerald-300" />
                  Customization advantage
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  HEMS is based on React, Node.js, Express and MongoDB. The source can be modified directly, but your team is responsible for deployment, upgrades and support.
                </p>
              </div>
            </div>
          </section>

          {/* RIGHT: OTHER PLATFORMS */}
          <section className="flex flex-col rounded-3xl border border-slate-700 bg-slate-900/90 p-5 shadow-2xl sm:p-7 lg:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200">
                <Wallet size={24} />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-200">Third-party products</p>
                <h3 className="mt-1 text-2xl font-black">Other HRMS Platforms</h3>
              </div>
            </div>

            <div className="mb-5 rounded-2xl border border-amber-300/15 bg-amber-300/[0.06] p-4">
              <div className="flex items-center gap-2 text-amber-100">
                <Wallet size={17} />
                <span className="text-sm font-bold">Subscription / plan-based pricing</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Some vendors charge per employee or per user; other plans use flat monthly fees or custom quotes. Premium features may depend on the chosen plan or add-ons.
              </p>
            </div>

            <div className="space-y-4">
              {otherPlatforms.map((item) => (
                <Competitor key={item.name} item={item} />
              ))}
            </div>

            <div className="mt-auto pt-6">
              <div className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <BadgeCheck size={17} className="text-amber-200" />
                  What paid platforms may offer
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Depending on product and plan: vendor-managed hosting and support, broader integrations, advanced analytics, mobile/GPS attendance, statutory payroll tools and onboarding/performance modules.
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-7 flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs leading-5 text-slate-400">
          <Bell size={16} className="mt-0.5 shrink-0 text-slate-300" />
          <p>
            <strong className="text-slate-200">Fair comparison note:</strong> Zoho People has a limited free plan, and BambooHR/Keka pricing depends on the plan and organization. Prices and feature availability can change. HEMS is presented as having no recurring per-employee software licence fee when self-hosted; that does not mean hosting and maintenance are always free.
          </p>
        </div>
      </div>
    </section>
  );
}
  
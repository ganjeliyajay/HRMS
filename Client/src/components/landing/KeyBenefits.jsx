import React from 'react';
import {
  FileText,
  Clock,
  CalendarCheck2,
  Users,
  Wallet,
  Sparkles,
  Database,
  BarChart3,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

const benefitsData = [
  {
    id: 1,
    title: 'Reducing Manual HR Paperwork',
    problem: 'Physical paper forms, spreadsheet printouts, and lost physical documents cause clutter and compliance gaps.',
    solution: 'HEMS HRMS digitizes employee profiles, leave applications, and records into unified, structured electronic entries.',
    icon: FileText,
    accent: 'from-blue-600 to-indigo-600',
    iconColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
  },
  {
    id: 2,
    title: 'Simplifying Attendance Tracking',
    problem: 'Manual sign-in sheets and unverified logs lead to disputes about clock-in times and punctuality.',
    solution: 'Captures daily check-in and check-out timestamps directly with automated late determination and configurable grace thresholds.',
    icon: Clock,
    accent: 'from-emerald-600 to-teal-600',
    iconColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
  },
  {
    id: 3,
    title: 'Managing Leave Requests & Balances',
    problem: 'Unclear leave balances and unrecorded approvals lead to duplicate bookings, missed quotas, and scheduling conflicts.',
    solution: 'Provides live balances for paid, sick, and casual leaves with clear submitted, approved, and rejected workflow states.',
    icon: CalendarCheck2,
    accent: 'from-amber-600 to-orange-600',
    iconColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
  },
  {
    id: 4,
    title: 'Organizing Employee Information',
    problem: 'Employee records scattered across various desktop folders make verifying credentials, contacts, and job titles difficult.',
    solution: 'Stores atomic employee IDs, designations, contact numbers, addresses, and emergency contacts in a central indexed directory.',
    icon: Users,
    accent: 'from-purple-600 to-indigo-600',
    iconColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
  },
  {
    id: 5,
    title: 'Improving Payroll Visibility',
    problem: 'Opaque compensation spreadsheets create confusion over net pay, deductions, bonuses, and payslip deliveries.',
    solution: 'Maintains clear gross-to-net salary ledgers, itemized deductions, payroll batches, and downloadable individual PDF payslips.',
    icon: Wallet,
    accent: 'from-cyan-600 to-blue-600',
    iconColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
  },
  {
    id: 6,
    title: 'Reducing Repetitive Administrative Work',
    problem: 'HR staff spend hours answering repetitive inquiries about remaining leaves, attendance records, and pay slips.',
    solution: 'Empowers employees with a dedicated self-service portal to review their own attendance, apply for leave, and download payslips.',
    icon: Sparkles,
    accent: 'from-rose-600 to-pink-600',
    iconColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
  },
  {
    id: 7,
    title: 'Centralizing HR Information',
    problem: 'Disjointed point tools cause siloed records, out-of-sync holiday schedules, and inconsistent department hierarchies.',
    solution: 'Integrates departments, holidays, announcements, and employee lifecycles into a single authoritative MERN database.',
    icon: Database,
    accent: 'from-indigo-600 to-violet-600',
    iconColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
  },
  {
    id: 8,
    title: 'Providing Clearer Reports & Insights',
    problem: 'Leadership lacks timely visibility into overall headcount trends, absenteeism rates, and payroll commitments.',
    solution: 'Generates structured workforce, attendance, and payroll reports that provide actionable clarity without tedious consolidation.',
    icon: BarChart3,
    accent: 'from-teal-600 to-emerald-600',
    iconColor: 'text-teal-400 bg-teal-500/10 border-teal-500/20'
  }
];

const KeyBenefits = () => {
  return (
    <section id="benefits" className="py-20 md:py-28 bg-slate-900 border-y border-slate-800 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-700/50 text-blue-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <Sparkles size={14} className="text-blue-400" />
            <span>Operational Challenges Solved</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Key Benefits of{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
              HEMS HRMS
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Organizations face recurring friction when employee records, attendance, and leave workflows live in separate spreadsheets. Here is how HEMS HRMS addresses these day-to-day HR bottlenecks.
          </p>
        </div>

        {/* 8 Benefit Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefitsData.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.id}
                className="bg-slate-950/80 rounded-2xl border border-slate-800 p-6 shadow-lg shadow-slate-950/40 hover:border-slate-700 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Top Icon & Identifier */}
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${benefit.iconColor} group-hover:scale-105 transition-transform`}>
                      <Icon size={22} />
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      0{benefit.id}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mb-3 group-hover:text-blue-300 transition-colors">
                    {benefit.title}
                  </h3>

                  {/* Problem Description */}
                  <div className="mb-4 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-400 leading-relaxed">
                    <div className="flex items-center gap-1.5 font-semibold text-rose-400 mb-1">
                      <AlertTriangle size={13} className="shrink-0" />
                      <span>The Problem:</span>
                    </div>
                    <span>{benefit.problem}</span>
                  </div>

                  {/* Solution Description */}
                  <div className="text-xs text-slate-300 leading-relaxed">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-400 mb-1">
                      <CheckCircle2 size={13} className="shrink-0" />
                      <span>HEMS Approach:</span>
                    </div>
                    <span>{benefit.solution}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default KeyBenefits;

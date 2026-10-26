import React from 'react';
import {
  Sparkles,
  Database,
  LayoutDashboard,
  Clock,
  Wallet,
  ShieldCheck,
  Compass,
  Smartphone,
  Puzzle,
  CheckCircle2
} from 'lucide-react';

const verifiableAdvantages = [
  {
    title: 'Centralized HR Workflows',
    description: 'Brings employee records, leave quotas, attendance sheets, and payroll logs together into a unified relational schema, eliminating disparate spreadsheets.',
    icon: Database,
    color: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
  },
  {
    title: 'Clear Employee and Admin Experiences',
    description: 'Administrators get broad oversight and approval dashboards, while employees get a dedicated self-service space free of administrative noise.',
    icon: LayoutDashboard,
    color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
  },
  {
    title: 'Attendance and Leave in One System',
    description: 'Leave approvals automatically reflect on daily attendance records and working days calculation, eliminating double-entry and scheduling confusion.',
    icon: Clock,
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
  },
  {
    title: 'Salary and Deduction Visibility',
    description: 'Provides itemized breakdowns for base pay, allowances, late-arrival penalties, and excess leave deductions with verifiable PDF payslip export.',
    icon: Wallet,
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
  },
  {
    title: 'Role-Based Access Control',
    description: 'Authentication and authorization are verified on both the React frontend and Express backend middleware to prevent unauthorized data access.',
    icon: ShieldCheck,
    color: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
  },
  {
    title: 'Easy-to-Navigate Interface',
    description: 'Clean typography, intuitive sidebar navigation, recognizable action icons, and minimal cognitive friction for everyday HR tasks.',
    icon: Compass,
    color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
  },
  {
    title: 'Responsive Access Across Devices',
    description: 'Tested and verified across mobile viewports (320px+), tablets, laptops, and wide monitors with collapsible menus and contained tables.',
    icon: Smartphone,
    color: 'text-teal-400 bg-teal-500/10 border-teal-500/20'
  },
  {
    title: 'Modular & Extensible Architecture',
    description: 'Built on the standard MERN stack with decoupled routes and Mongoose schemas, making it straightforward to add future organizational modules.',
    icon: Puzzle,
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
  }
];

const WhyChooseSection = () => {
  return (
    <section id="advantages" className="py-20 md:py-28 bg-slate-900 border-b border-slate-800 text-white relative overflow-hidden">
      {/* Background Subtle Ambience */}
      <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-700/50 text-blue-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <Sparkles size={14} className="text-blue-400" />
            <span>Verified Advantages</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Why Choose{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
              HEMS HRMS?
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Practical, verifiable reasons why organizations choose HEMS HRMS to streamline their workforce administration without unnecessary vendor bloat.
          </p>
        </div>

        {/* 8 Verifiable Advantages Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {verifiableAdvantages.map((adv, idx) => {
            const Icon = adv.icon;
            return (
              <div
                key={idx}
                className="bg-slate-950/80 rounded-2xl border border-slate-800 p-6 shadow-xl shadow-slate-950/40 hover:border-slate-700 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-5 ${adv.color} group-hover:scale-105 transition-transform duration-200`}>
                    <Icon size={22} />
                  </div>

                  <h3 className="text-base font-bold text-white mb-2 leading-snug group-hover:text-blue-300 transition-colors">
                    {adv.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed font-normal">
                    {adv.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center gap-1.5 text-[11px] text-slate-400">
                  <CheckCircle2 size={13} className="text-blue-400" />
                  <span>Verified Capability</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Realistic Architecture Transparency Note */}
        <div className="mt-12 p-5 rounded-2xl bg-slate-950/90 border border-slate-800 max-w-3xl mx-auto text-center shadow-lg">
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-300">Operational Notice:</strong> HEMS HRMS is engineered for transparent internal deployment. System reliability, database backups, and hosting maintenance are configured and managed directly within your organization's own server infrastructure.
          </p>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseSection;

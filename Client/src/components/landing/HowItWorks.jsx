import React from 'react';
import {
  Building2,
  Clock,
  Wallet,
  BarChart3,
  Sparkles,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

const steps = [
  {
    stepNumber: '01',
    title: 'Set Up Your Organization',
    description: 'Configure company details, create departments, and register employee profiles with unique EMP IDs and job designations.',
    icon: Building2,
    badge: 'Initial Setup',
    badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    iconColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
  },
  {
    stepNumber: '02',
    title: 'Manage Daily HR Activities',
    description: 'Staff record daily attendance check-ins and check-outs, apply for leave, and administrators review real-time requests.',
    icon: Clock,
    badge: 'Daily Routine',
    badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    iconColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
  },
  {
    stepNumber: '03',
    title: 'Review Payroll & HR Records',
    description: 'Calculate gross-to-net salary, apply late penalties or excess-leave deductions, and generate downloadable PDF payslips.',
    icon: Wallet,
    badge: 'Monthly Batches',
    badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    iconColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
  },
  {
    stepNumber: '04',
    title: 'Monitor and Improve',
    description: 'Analyze workforce attendance trends, departmental allocations, and payroll summaries with structured analytical reports.',
    icon: BarChart3,
    badge: 'Insights & Growth',
    badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    iconColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
  }
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-20 md:py-28 bg-slate-950 text-white relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-indigo-700/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-700/50 text-blue-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <Sparkles size={14} className="text-blue-400" />
            <span>Operational Workflow</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            How HEMS HRMS{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
              Operates in 4 Steps
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            From initial team setup to automated daily attendance and batch payroll processing, follow this predictable 4-stage workflow.
          </p>
        </div>

        {/* 4 Steps Timeline */}
        <div className="relative">
          {/* Horizontal Connecting Line on Desktop (hidden on mobile) */}
          <div className="hidden lg:block absolute top-1/2 left-16 right-16 h-0.5 bg-gradient-to-r from-blue-500 via-emerald-500 via-amber-500 to-cyan-500 -translate-y-12 z-0 opacity-30" />

          {/* Cards Grid: horizontal on desktop, vertical stack on mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {steps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-xl shadow-slate-950/60 hover:border-slate-700 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    {/* Top: Step Number & Badge */}
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-xs font-mono font-extrabold px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
                        STEP {item.stepNumber}
                      </span>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border uppercase tracking-wider ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    </div>

                    {/* Step Icon */}
                    <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${item.iconColor} group-hover:scale-105 transition-transform duration-200`}>
                      <Icon size={22} />
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">
                      {item.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <CheckCircle2 size={13} className="text-blue-400" />
                    <span>Structured execution</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;

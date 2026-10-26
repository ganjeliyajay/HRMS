import React from 'react';
import {
  Users,
  Clock,
  CalendarCheck2,
  Wallet,
  Building2,
  Calendar,
  Megaphone,
  BarChart3,
  Sparkles,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const coreModules = [
  {
    title: 'Employee Management',
    description: 'Organize employee profiles, unique employee IDs, designations, departments, and complete employment information in one structured registry.',
    icon: Users,
    badge: 'Core HR',
    badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    iconColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    capabilities: [
      'Comprehensive personal & job profiles',
      'Atomic EMP-ID generation',
      'Departmental grouping & assignments'
    ]
  },
  {
    title: 'Attendance Management',
    description: 'Track daily attendance records, real-time check-in and check-out timestamps, late arrivals, and attendance summary percentages.',
    icon: Clock,
    badge: 'Time & Punctuality',
    badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    iconColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    capabilities: [
      'Direct shift clock-in/out tracking',
      'Configurable monthly grace limits',
      'Working hours & status summaries'
    ]
  },
  {
    title: 'Leave Management',
    description: 'Manage employee leave requests, approval workflows, quota balances, and excess-leave information according to configured organizational policies.',
    icon: CalendarCheck2,
    badge: 'Approvals & Balances',
    badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    iconColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    capabilities: [
      'Paid, Sick, and Casual leave quotas',
      'Pending, approved, & rejected workflows',
      'Excess-leave policy tracking'
    ]
  },
  {
    title: 'Payroll Management',
    description: 'Review salary records, applicable allowances, statutory/excess deductions, payment status, and generate individual PDF payslips.',
    icon: Wallet,
    badge: 'Compensation',
    badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    iconColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    capabilities: [
      'Structured gross-to-net salary breakdown',
      'Monthly batch payroll snapshots',
      'One-click PDF payslip export'
    ]
  },
  {
    title: 'Department Management',
    description: 'Organize employees by functional business units, configure department hierarchies, and maintain clear operational boundaries.',
    icon: Building2,
    badge: 'Structure',
    badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    iconColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    capabilities: [
      'Unique department name enforcement',
      'Headcount distribution tracking',
      'Quick departmental reassignments'
    ]
  },
  {
    title: 'Holiday Management',
    description: 'Maintain and display the organization’s authoritative holiday calendar anchored in the designated organizational timezone.',
    icon: Calendar,
    badge: 'Company Calendar',
    badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    iconColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    capabilities: [
      'Timezone-safe holiday scheduling',
      'Upcoming holiday countdowns',
      'Synchronized with attendance records'
    ]
  },
  {
    title: 'Announcements',
    description: 'Communicate company notices, policy changes, and urgent updates with targeted visibility for all staff or specific groups.',
    icon: Megaphone,
    badge: 'Communications',
    badgeColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    iconColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    capabilities: [
      'Targeted broadcast messaging',
      'Company policy updates',
      'Employee dashboard alert feeds'
    ]
  },
  {
    title: 'Reports and Analytics',
    description: 'Present available workforce demographics, daily attendance sheets, and payroll ledgers in structured, exportable report views.',
    icon: BarChart3,
    badge: 'Intelligence',
    badgeColor: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
    iconColor: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
    capabilities: [
      'Attendance summary reports',
      'Monthly payroll registers',
      'Headcount and department statistics'
    ]
  }
];

const CoreFeatures = () => {
  return (
    <section id="features" className="py-20 md:py-28 bg-slate-950 text-white relative overflow-hidden">
      {/* Background Subtle Ambience */}
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-700/50 text-blue-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <Sparkles size={14} className="text-blue-400" />
            <span>Built-in HR Architecture</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Core HRMS{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
              Modules & Capabilities
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            Every module in HEMS HRMS is intentionally integrated, allowing employee lifecycle updates to flow smoothly into attendance, leave quotas, and salary records.
          </p>
        </div>

        {/* 8 Feature Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {coreModules.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-xl shadow-slate-950/50 hover:border-slate-700 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar with Icon & Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${item.iconColor} group-hover:scale-105 transition-transform duration-200`}>
                      <Icon size={22} />
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border uppercase tracking-wider ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed mb-5 font-normal">
                    {item.description}
                  </p>
                </div>

                {/* Capabilities list */}
                <div className="pt-4 border-t border-slate-800/80">
                  <div className="space-y-2">
                    {item.capabilities.map((cap, i) => (
                      <div key={i} className="flex items-start gap-2 text-[11px] text-slate-300">
                        <CheckCircle2 size={13} className="text-blue-400 shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Access Banner */}
        <div className="mt-12 p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
              <Users size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                Interested in testing these modules?
              </h4>
              <p className="text-xs text-slate-400">
                Log in to experience role-based admin and employee workflows in action.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-md transition-all shrink-0"
          >
            <span>Access Workspace</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CoreFeatures;

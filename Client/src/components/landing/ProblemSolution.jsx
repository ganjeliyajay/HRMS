import React from 'react';
import {
  FileSpreadsheet,
  ClockAlert,
  CalendarX2,
  FolderX,
  Calculator,
  EyeOff,
  BellOff,
  UserX,
  ArrowRight,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

const challenges = [
  {
    problem: 'Employee information scattered across disconnected spreadsheets',
    symptom: 'Fragmented contact info, lost documents, manual version confusion across HR folders.',
    module: 'Employee & Department Hub',
    benefit: 'Single centralized database with atomic EMP-IDs, designated roles, and department grouping.',
    icon: FileSpreadsheet,
    color: 'from-rose-500 to-amber-500',
    lightBg: 'bg-rose-50 text-rose-600 border-rose-100',
  },
  {
    problem: 'Manual attendance log review & punctuality disputes',
    symptom: 'Inconsistent clock-in records, unverified work hours, subjective late deductions.',
    module: 'Attendance & Punctuality Engine',
    benefit: 'Timezone-normalized check-in/out, automated late determination, and configurable monthly grace limits.',
    icon: ClockAlert,
    color: 'from-amber-500 to-orange-500',
    lightBg: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    problem: 'Disorganized leave approvals & untracked balances',
    symptom: 'Lost email threads, double bookings, lack of visibility into annual vs monthly quotas.',
    module: 'Leave Management System',
    benefit: 'Multi-type leave balances (Paid, Sick, Casual), strict approval workflows, and live conflict checking.',
    icon: CalendarX2,
    color: 'from-blue-500 to-indigo-500',
    lightBg: 'bg-blue-50 text-blue-600 border-blue-100',
  },
  {
    problem: 'Time-consuming salary administration & record obscurity',
    symptom: 'Manual salary calculations, manual payslip generation, and opaque deduction histories.',
    module: 'Salary & Payslip Ledger',
    benefit: 'Structured gross-to-net breakdown, automated batch payroll records, and one-click PDF payslip downloads.',
    icon: Calculator,
    color: 'from-emerald-500 to-teal-500',
    lightBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    problem: 'Limited administrative visibility & delayed reporting',
    symptom: 'Executives lack real-time visibility into headcount, active departments, and payroll commitments.',
    module: 'Executive Analytics & Reports',
    benefit: 'Real-time dashboard metrics separating generated payroll commitments from active monthly payroll.',
    icon: EyeOff,
    color: 'from-purple-500 to-indigo-500',
    lightBg: 'bg-purple-50 text-purple-600 border-purple-100',
  },
  {
    problem: 'Lack of self-service access for individual employees',
    symptom: 'Employees must constantly ask HR for payslips, remaining leave balances, and attendance logs.',
    module: 'Employee Self-Service Portal',
    benefit: 'Isolated workspace for staff to view attendance history, apply for leave, and download payslips directly.',
    icon: UserX,
    color: 'from-cyan-500 to-blue-500',
    lightBg: 'bg-cyan-50 text-cyan-600 border-cyan-100',
  },
];

const ProblemSolution = () => {
  return (
    <section id="solutions" className="py-20 md:py-28 bg-slate-50/70 border-y border-gray-200/80 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles size={14} className="text-indigo-600" />
            <span>Real-World HR Problem Mapping</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
            From Spreadsheet Friction to{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              Structured Operations
            </span>
          </h2>

          <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
            Organizations often struggle with fragmented tools, unverified attendance records, and manual leave tracking. Here is how HEMS HRMS maps verified capabilities directly to common workplace operational bottlenecks.
          </p>
        </div>

        {/* Problem-Solution Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {challenges.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-xl hover:border-indigo-300 transition-all duration-300 p-6 flex flex-col justify-between group"
              >
                <div>
                  {/* Problem Flag */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2.5 rounded-xl border ${item.lightBg} shrink-0`}>
                      <Icon size={20} />
                    </div>
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      Pain Point #{idx + 1}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-gray-900 mb-2 leading-snug group-hover:text-indigo-600 transition-colors">
                    {item.problem}
                  </h3>

                  <p className="text-xs text-gray-500 leading-relaxed mb-5">
                    {item.symptom}
                  </p>
                </div>

                {/* Solution Divider */}
                <div className="pt-4 border-t border-gray-100 bg-gradient-to-br from-indigo-50/50 to-blue-50/30 -mx-6 -mb-6 p-6 rounded-b-2xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-extrabold text-indigo-700 uppercase tracking-wider bg-indigo-100/80 px-2 py-0.5 rounded">
                      HEMS Module: {item.module}
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-gray-700 font-medium leading-relaxed">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                    <span>{item.benefit}</span>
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

export default ProblemSolution;

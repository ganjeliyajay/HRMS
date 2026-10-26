import React from 'react';
import {
  ShieldAlert,
  UserCheck,
  CheckCircle2,
  Lock,
  Building2,
  Users,
  CalendarDays,
  Clock,
  Wallet,
  FileText,
  Megaphone,
  BarChart3,
  Calendar,
  Sparkles,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const adminFeatures = [
  'Managing employee records, profiles, and departmental assignments',
  'Reviewing organization-wide daily attendance and check-in logs',
  'Approving or rejecting leave requests with real-time quota verification',
  'Reviewing salary records, allowances, and monthly batch payroll status',
  'Managing departments and configuring the corporate holiday calendar',
  'Publishing broadcast announcements for staff and management',
  'Generating and exporting attendance, headcount, and payroll reports',
  'Managing late-arrival penalty policies and excess-leave deductions'
];

const employeeFeatures = [
  'Viewing and updating verified personal contact information',
  'Checking daily shift attendance timestamps and working hours',
  'Applying for Paid, Sick, and Casual leaves online with date pickers',
  'Viewing available and consumed leave balances in real time',
  'Reviewing applicable monthly grace usage and late penalty records',
  'Viewing itemized monthly salary breakdowns and downloading PDF payslips',
  'Reading company announcements, updates, and upcoming holiday notices'
];

const PortalsSection = () => {
  return (
    <section id="portals" className="py-20 md:py-28 bg-slate-900 border-b border-slate-800 text-white relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-blue-700/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/70 border border-blue-700/50 text-blue-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <ShieldCheck size={14} className="text-blue-400" />
            <span>Role-Based Access Control</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Tailored Experiences for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300">
              Admins & Employees
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
            HEMS HRMS strictly isolates permissions at both the user interface and API layers. Administrators supervise organizational operations while employees enjoy a private, focused self-service hub.
          </p>
        </div>

        {/* Two Visual Panels: Admin vs Employee */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Panel 1: Admin Portal */}
          <div className="bg-slate-950 rounded-3xl border border-slate-800 p-6 sm:p-8 flex flex-col justify-between shadow-2xl hover:border-slate-700 transition-all duration-300 relative overflow-hidden group">
            {/* Header Badge & Title */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                    <ShieldAlert size={24} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                      Administrative Control
                    </span>
                    <h3 className="text-2xl font-extrabold text-white tracking-tight">
                      Admin Portal
                    </h3>
                  </div>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Full Oversight
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                Provides executive management and HR officers with comprehensive tools to organize headcount, govern attendance rules, process monthly payroll, and review company-wide analytics.
              </p>

              {/* Decorative Mockup Snippet */}
              <div className="mb-6 p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-300">Admin Control Console</span>
                  <span className="text-emerald-400 font-mono">RBAC: ROLE_ADMIN</span>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500 uppercase">Headcount</div>
                    <div className="text-sm font-bold text-white mt-0.5">128 Staff</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500 uppercase">Approvals</div>
                    <div className="text-sm font-bold text-amber-400 mt-0.5">3 Pending</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500 uppercase">Payroll Status</div>
                    <div className="text-sm font-bold text-emerald-400 mt-0.5">Batched</div>
                  </div>
                </div>
              </div>

              {/* Verified Feature Checklist */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Key Administrative Capabilities:
                </h4>
                {adminFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 size={15} className="text-indigo-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-8 mt-6 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">Authorized Admin Credentials Required</span>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                <span>Admin Login</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Panel 2: Employee Portal */}
          <div className="bg-slate-950 rounded-3xl border border-slate-800 p-6 sm:p-8 flex flex-col justify-between shadow-2xl hover:border-slate-700 transition-all duration-300 relative overflow-hidden group">
            {/* Header Badge & Title */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
                    <UserCheck size={24} />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                      Self-Service Hub
                    </span>
                    <h3 className="text-2xl font-extrabold text-white tracking-tight">
                      Employee Portal
                    </h3>
                  </div>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Individual Privacy
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                Enables individual staff members to independently manage daily attendance check-ins, submit leave requests, monitor leave quotas, and download salary payslips without requiring HR intervention.
              </p>

              {/* Decorative Mockup Snippet */}
              <div className="mb-6 p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-300">Staff Self-Service View</span>
                  <span className="text-cyan-400 font-mono">RBAC: ROLE_EMPLOYEE</span>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500 uppercase">Paid Leave</div>
                    <div className="text-sm font-bold text-white mt-0.5">14 Left</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500 uppercase">Grace Count</div>
                    <div className="text-sm font-bold text-cyan-400 mt-0.5">2/3 Rem.</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800/80">
                    <div className="text-[10px] text-slate-500 uppercase">Latest Slip</div>
                    <div className="text-sm font-bold text-emerald-400 mt-0.5">PDF Ready</div>
                  </div>
                </div>
              </div>

              {/* Verified Feature Checklist */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Key Employee Capabilities:
                </h4>
                {employeeFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 size={15} className="text-cyan-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-8 mt-6 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">Zero IDOR Exposure • Profile Isolated</span>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <span>Employee Login</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PortalsSection;

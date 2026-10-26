import React from 'react';
import {
  ShieldAlert,
  UserCheck,
  Check,
  Lock,
  Building2,
  Users,
  CalendarDays,
  Clock,
  Wallet,
  FileText,
  Megaphone,
  BarChart3,
  Calendar
} from 'lucide-react';

const capabilities = [
  {
    feature: 'Employee Lifecycle Management',
    description: 'Add employees with atomic EMP-IDs, update profiles, and archive upon termination',
    admin: true,
    employee: false,
    notes: 'Employees can view/edit their own personal profile only (IDOR protected)',
  },
  {
    feature: 'Department Architecture',
    description: 'Organize teams and enforce unique department name constraints',
    admin: true,
    employee: false,
    notes: 'Employees belong to an assigned unit without restructuring rights',
  },
  {
    feature: 'Attendance Check-In / Check-Out',
    description: 'Clock in/out with automated timestamping and working hours calculation',
    admin: false,
    employee: true,
    notes: 'Admins oversee organization-wide logs and attendance percentage',
  },
  {
    feature: 'Late Policy & Grace Allowance',
    description: 'Configure monthly grace threshold and review/waive late penalties',
    admin: true,
    employee: false,
    notes: 'Employees view their own remaining grace count and penalty ledger',
  },
  {
    feature: 'Leave Application & Tracking',
    description: 'Apply for Paid, Sick, and Casual leaves with real-time balance checks',
    admin: true,
    employee: true,
    notes: 'Employees submit; administrators review, approve, or reject',
  },
  {
    feature: 'Monthly & Annual Leave Balances',
    description: 'Authoritative balance calculation preventing over-drafts and double-deductions',
    admin: true,
    employee: true,
    notes: 'Visible on both admin employee views and employee self-service hub',
  },
  {
    feature: 'Batch Payroll Processing',
    description: 'Generate monthly batch payroll snapshots with race-condition prevention',
    admin: true,
    employee: false,
    notes: 'Employees view approved salary and download individual PDF payslips',
  },
  {
    feature: 'Corporate Holiday Calendar',
    description: 'Create, update, and delete company holidays in Asia/Kolkata timezone',
    admin: true,
    employee: false,
    notes: 'Employees view upcoming holidays and countdowns on their workspace',
  },
  {
    feature: 'Company Announcements',
    description: 'Broadcast notices targeting all staff or restricted admin audiences',
    admin: true,
    employee: false,
    notes: 'Audience-targeted visibility enforced at API layer',
  },
  {
    feature: 'Executive Reports & Analytics',
    description: 'Export employee demographics, attendance ledgers, and payroll ledgers',
    admin: true,
    employee: false,
    notes: 'Strict role authorization (403 Forbidden for non-administrators)',
  },
];

const RoleMatrix = () => {
  return (
    <section id="roles" className="py-20 md:py-28 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
            <ShieldAlert size={14} className="text-blue-600" />
            <span>Role-Based Authorization Architecture</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
            Clear Separation of Concerns:{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Admin vs Employee
            </span>
          </h2>

          <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
            HEMS HRMS enforces strict role isolation at both the frontend route and backend middleware levels. Below is the verified permission matrix for supported platform capabilities.
          </p>
        </div>

        {/* Comparison Table / Cards Container */}
        <div className="bg-white border border-gray-200/90 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-slate-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-bold">
                  <th className="py-4 px-6 w-2/5">Capability / Workflow</th>
                  <th className="py-4 px-6 text-center w-1/5">
                    <div className="inline-flex items-center gap-1.5 text-blue-700 font-extrabold">
                      <ShieldAlert size={16} />
                      <span>Administrator</span>
                    </div>
                  </th>
                  <th className="py-4 px-6 text-center w-1/5">
                    <div className="inline-flex items-center gap-1.5 text-indigo-700 font-extrabold">
                      <UserCheck size={16} />
                      <span>Employee</span>
                    </div>
                  </th>
                  <th className="py-4 px-6 w-1/5">Scope & Boundary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {capabilities.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-gray-900">{row.feature}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{row.description}</div>
                    </td>
                    <td className="py-4 px-6 text-center">
                      {row.admin ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                          <Check size={16} strokeWidth={2.5} />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-50 text-gray-300">
                          <Lock size={14} />
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-center">
                      {row.employee ? (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                          <Check size={16} strokeWidth={2.5} />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-50 text-gray-300">
                          <Lock size={14} />
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-xs text-gray-600 leading-relaxed font-medium">
                      {row.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Security Footnote */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-gray-200/80 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <Lock size={16} className="text-blue-600 shrink-0" />
            <span>
              <strong>IDOR & Privilege Security:</strong> Backend middleware intercepts and validates JSON Web Tokens (`isAuth`, `isAdmin`, `isEmployee`) on all protected API mutations.
            </span>
          </div>
          <span className="font-semibold text-gray-500">Verified by 89 Automated E2E Tests</span>
        </div>
      </div>
    </section>
  );
};

export default RoleMatrix;

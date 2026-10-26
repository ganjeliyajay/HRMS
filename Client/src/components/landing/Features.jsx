
import React from 'react';

import {
  Users,
  Clock,
  CalendarCheck,
  Wallet,
  BarChart3,
  Megaphone,
  ArrowRight,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

import { Link } from 'react-router-dom';

const Features = () => {
  const features = [
    {
      title: 'Employee Management',
      description:
        'Manage employee profiles, departments, job roles, salary details, and employee information easily in one place.',
      icon: Users,
      badge: 'Employee Management',
      color: 'from-blue-500 to-indigo-600',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200/80',
      iconBg: 'bg-blue-50 text-blue-600 border-blue-100',
      points: [
        'Complete employee profiles',
        'Organize by department',
        'Assign employee roles'
      ],
    },
    {
      title: 'Smart Attendance',
      description:
        'Track daily attendance, employee check-ins and check-outs, working hours, and late or on-time status easily.',
      icon: Clock,
      badge: 'Live Attendance',
      color: 'from-emerald-500 to-teal-600',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      points: [
        'Quick check-in and check-out',
        "Today's attendance",
        'Track working hours'
      ],
    },
    {
      title: 'Leave Management',
      description:
        'Employees can request leave while HR can easily check leave balances, approve requests, and view leave history.',
      icon: CalendarCheck,
      badge: 'Easy Approvals',
      color: 'from-amber-500 to-orange-600',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200/80',
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
      points: [
        'Track available leave',
        'Quick approve or reject',
        'View leave history'
      ],
    },
    {
      title: 'Payroll & Salary',
      description:
        'Manage monthly salaries, allowances, deductions, and payslips. Employees can also download their salary slips as PDFs.',
      icon: Wallet,
      badge: 'Easy Payroll',
      color: 'from-purple-500 to-indigo-600',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-200/80',
      iconBg: 'bg-purple-50 text-purple-600 border-purple-100',
      points: [
        'Structured salary computation',
        'Download PDF payslips',
        'View salary details'
      ],
    },
    {
      title: 'Reports & Analytics',
      description:
        'Get useful reports about employees, attendance, leave, payroll, and departments to understand your workforce better.',
      icon: BarChart3,
      badge: 'Simple Reports',
      color: 'from-cyan-500 to-blue-600',
      badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200/80',
      iconBg: 'bg-cyan-50 text-cyan-600 border-cyan-100',
      points: [
        'Attendance reports',
        'Monthly payroll reports',
        'Export employee records'
      ],
    },
    {
      title: 'Announcements',
      description:
        'Share company updates, important notices, policies, and holiday information with employees from one place.',
      icon: Megaphone,
      badge: 'Company Updates',
      color: 'from-rose-500 to-pink-600',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200/80',
      iconBg: 'bg-rose-50 text-rose-600 border-rose-100',
      points: [
        'Share company updates',
        'Holiday notifications',
        'Department announcements'
      ],
    },
  ];

  return (
    <section id="features" className="py-20 md:py-28 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles size={13} className="text-blue-600" />
            <span>Complete HR Tools</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-950 tracking-tight mb-4">
            Everything HR needs.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
              One simple platform.
            </span>
          </h2>

          <p className="text-base sm:text-lg text-gray-600 font-normal leading-relaxed">
            Manage employees, attendance, leave, payroll, reports, and company
            updates from one simple and easy-to-use HR platform.
          </p>
        </div>

        {/* Features 3x2 Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={index}
                className="group relative bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-gray-200/80 shadow-xs hover:shadow-xl hover:border-gray-300 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1"
              >
                {/* Subtle top gradient accent line on hover */}
                <div
                  className={`absolute top-0 left-8 right-8 h-1 rounded-full bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />

                <div>
                  {/* Top Bar: Icon and Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`p-3 rounded-2xl border ${feature.iconBg} group-hover:scale-105 transition-transform duration-200`}
                    >
                      <Icon size={24} />
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border uppercase tracking-wider ${feature.badgeColor}`}
                    >
                      {feature.badge}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-200 mb-2.5">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-gray-600 leading-relaxed font-normal mb-5">
                    {feature.description}
                  </p>
                </div>

                {/* Key feature bullet points */}
                <div className="pt-4 border-t border-gray-100/90 space-y-2">
                  {feature.points.map((pt, pIdx) => (
                    <div
                      key={pIdx}
                      className="flex items-center gap-2 text-xs text-gray-600 font-medium"
                    >
                      <CheckCircle2
                        size={14}
                        className="text-emerald-500 shrink-0"
                      />

                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Callout banner */}
        <div className="mt-14 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50/50 to-purple-50 border border-blue-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h4 className="text-base sm:text-lg font-bold text-gray-900">
              Ready to try HEMS HRMS?
            </h4>

            <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
              Manage your company's HR work easily from one place.
            </p>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all shrink-0"
          >
            <span>Open HRMS</span>
            <ArrowRight size={15} />
          </Link>
        </div>

      </div>
    </section>
  );
};

export default Features;

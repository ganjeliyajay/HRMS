
import React from 'react';

import { Link } from 'react-router-dom';

import {
  ShieldCheck,
  UserCheck,
  Users,
  Building2,
  CalendarCheck,
  Wallet,
  FileBarChart,
  Megaphone,
  Clock,
  Download,
  CalendarDays,
  User,
  ArrowRight,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

const ExperienceSection = () => {
  return (
    <section id="experience" className="py-20 md:py-28 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles size={13} className="text-blue-600" />
            <span>For Admins & Employees</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-950 tracking-tight mb-4">
            A simple experience for everyone
          </h2>

          <p className="text-base sm:text-lg text-gray-600 font-normal leading-relaxed">
            HEMS HRMS gives admins the tools they need to manage the company,
            while employees can easily manage their daily HR tasks.
          </p>
        </div>

        {/* Two-Column Experience Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">

          {/* Admin Experience Card */}
          <div className="rounded-3xl border border-blue-200/90 bg-gradient-to-b from-blue-50/40 via-white to-white p-7 sm:p-9 shadow-lg shadow-blue-900/5 flex flex-col justify-between relative overflow-hidden group hover:border-blue-300 transition-all duration-300">

            {/* Ambient accent blob */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-2xl pointer-events-none -mr-16 -mt-16" />

            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="p-3.5 rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
                  <ShieldCheck size={28} />
                </div>

                <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100/70 text-blue-800 border border-blue-200 uppercase tracking-wider">
                  Admin Tools
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">
                Admin Experience
              </h3>

              <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-normal mb-8">
                Admins can manage employees, departments, attendance, salaries,
                leave requests, reports, and company updates from one dashboard.
              </p>

              {/* Core Feature Pillars */}
              <div className="space-y-3.5 mb-8">
                {[
                  {
                    title: 'Employee Management',
                    desc: 'Add, view, and manage employee profiles',
                    icon: Users
                  },
                  {
                    title: 'Department Management',
                    desc: 'Create and manage departments and teams',
                    icon: Building2
                  },
                  {
                    title: 'Attendance Tracking',
                    desc: 'See daily employee check-ins and absences',
                    icon: Clock
                  },
                  {
                    title: 'Leave Requests',
                    desc: 'Review and approve or reject leave requests',
                    icon: CalendarCheck
                  },
                  {
                    title: 'Payroll Management',
                    desc: 'Manage monthly salaries and payroll records',
                    icon: Wallet
                  },
                  {
                    title: 'Reports',
                    desc: 'View employee and HR reports',
                    icon: FileBarChart
                  },
                  {
                    title: 'Company Announcements',
                    desc: 'Share updates with the company or departments',
                    icon: Megaphone
                  },
                ].map((item, idx) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-blue-50/50 transition-colors"
                    >
                      <div className="p-1.5 rounded-lg bg-blue-100/60 text-blue-700 shrink-0 mt-0.5">
                        <Icon size={16} />
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-gray-900">
                          {item.title}
                        </h4>

                        <p className="text-xs text-gray-500 font-medium">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 group-hover:scale-[1.01]"
            >
              <span>Explore Admin Tools</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Employee Experience Card */}
          <div className="rounded-3xl border border-indigo-200/90 bg-gradient-to-b from-indigo-50/40 via-white to-white p-7 sm:p-9 shadow-lg shadow-indigo-900/5 flex flex-col justify-between relative overflow-hidden group hover:border-indigo-300 transition-all duration-300">

            {/* Ambient accent blob */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400/10 rounded-full blur-2xl pointer-events-none -mr-16 -mt-16" />

            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="p-3.5 rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20">
                  <UserCheck size={28} />
                </div>

                <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-100/70 text-indigo-800 border border-indigo-200 uppercase tracking-wider">
                  Employee Tools
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">
                Employee Experience
              </h3>

              <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-normal mb-8">
                Employees can easily manage their attendance, leave, salary
                information, and company updates from their own dashboard.
              </p>

              {/* Core Feature Pillars */}
              <div className="space-y-3.5 mb-8">
                {[
                  {
                    title: 'My Profile',
                    desc: 'View your job and salary information',
                    icon: User
                  },
                  {
                    title: 'Clock In & Out',
                    desc: 'Quickly start and end your work shift',
                    icon: Clock
                  },
                  {
                    title: 'Leave Requests',
                    desc: 'Apply for leave and check your request status',
                    icon: CalendarDays
                  },
                  {
                    title: 'Leave Balance',
                    desc: 'See your available and used leave',
                    icon: CalendarCheck
                  },
                  {
                    title: 'PDF Payslips',
                    desc: 'View and download your monthly salary slips',
                    icon: Download
                  },
                  {
                    title: 'Company Updates',
                    desc: 'See company announcements and holidays',
                    icon: Megaphone
                  },
                ].map((item, idx) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-indigo-50/50 transition-colors"
                    >
                      <div className="p-1.5 rounded-lg bg-indigo-100/60 text-indigo-700 shrink-0 mt-0.5">
                        <Icon size={16} />
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-gray-900">
                          {item.title}
                        </h4>

                        <p className="text-xs text-gray-500 font-medium">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 group-hover:scale-[1.01]"
            >
              <span>Explore Employee Tools</span>
              <ArrowRight size={16} />
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;

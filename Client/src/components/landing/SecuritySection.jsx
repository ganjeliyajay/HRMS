
import React from 'react';

import {
  ShieldCheck,
  Lock,
  Database,
  GitFork,
  CheckCircle2,
  Shield,
  KeyRound,
  FileCheck2
} from 'lucide-react';

const SecuritySection = () => {
  const pillars = [
    {
      title: 'Role-Based Access',
      subtitle: 'Control User Access',
      description:
        'Give admins and employees different access based on their roles, so everyone can only use the features they need.',
      icon: ShieldCheck,
      badge: 'RBAC',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/80',
      iconClass: 'bg-blue-50 text-blue-600 border-blue-100',
      features: [
        'Separate admin and employee dashboards',
        'Protected pages based on user roles',
        'Keep user data separate and secure'
      ]
    },
    {
      title: 'Centralized Data',
      subtitle: 'All Data in One Place',
      description:
        'Keep employee details, departments, leave records, and payroll information organized in one secure place.',
      icon: Database,
      badge: 'Data Safety',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      iconClass: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      features: [
        'Organized employee profiles and documents',
        'Unique employee IDs',
        'Attendance and salary records in one place'
      ]
    },
    {
      title: 'Secure Login',
      subtitle: 'Safe User Sessions',
      description:
        'Keep user accounts protected with secure login, verified sessions, and safe password handling.',
      icon: Lock,
      badge: 'Secure Login',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      iconClass: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      features: [
        'Secure login sessions',
        'Protected passwords',
        'Quick user verification'
      ]
    },
    {
      title: 'Simple Workflows',
      subtitle: 'Clear HR Processes',
      description:
        'Keep attendance, leave requests, and payroll tasks organized with clear and easy-to-follow steps.',
      icon: GitFork,
      badge: 'Workflows',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
      iconClass: 'bg-amber-50 text-amber-600 border-amber-100',
      features: [
        'Clear pending, approved, and rejected leave status',
        'Keep payroll records safely',
        'Prevent duplicate check-ins'
      ]
    }
  ];

  return (
    <section id="security" className="py-20 md:py-28 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Shield size={13} className="text-blue-600" />
            <span>Security & Safety</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-950 tracking-tight mb-4">
            Keep your HR data safe and organized
          </h2>

          <p className="text-base sm:text-lg text-gray-600 font-normal leading-relaxed">
            Protect employee information with secure login, role-based access,
            organized data, and clear HR processes.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;

            return (
              <div
                key={pillar.title}
                className="bg-white border border-gray-200/90 rounded-3xl p-6 sm:p-7 shadow-xs hover:shadow-md hover:border-gray-300 transition-all duration-300 flex flex-col justify-between"
              >
                <div>

                  {/* Top Bar with Icon and Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${pillar.iconClass}`}
                    >
                      <Icon size={22} />
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border uppercase tracking-wider ${pillar.badgeClass}`}
                    >
                      {pillar.badge}
                    </span>
                  </div>

                  {/* Header Titles */}
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                    {pillar.subtitle}
                  </span>

                  <h3 className="text-lg font-bold text-gray-900 tracking-tight mb-2.5">
                    {pillar.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal mb-6">
                    {pillar.description}
                  </p>
                </div>

                {/* Checklist */}
                <div className="pt-5 border-t border-gray-100">
                  <ul className="space-y-2">
                    {pillar.features.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-gray-600 font-medium"
                      >
                        <CheckCircle2
                          size={14}
                          className="text-blue-600 flex-shrink-0 mt-0.5"
                        />

                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Trust Banner */}
        <div className="mt-12 bg-gray-50/80 border border-gray-200/80 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-blue-600 flex-shrink-0 shadow-2xs">
              <KeyRound size={20} />
            </div>

            <div>
              <h4 className="text-sm font-bold text-gray-900">
                Secure Sessions & Data
              </h4>

              <p className="text-xs text-gray-500">
                Every request is checked to make sure users can only access
                the features and data allowed for their role.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-700 shadow-2xs">
            <FileCheck2 size={15} className="text-emerald-600" />
            <span>Secure & Verified</span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default SecuritySection;



import React from 'react';

import {
  Users,
  Clock,
  BarChart3,
  TrendingUp,
  Sparkles,
  ArrowRight
} from 'lucide-react';

import { Link } from 'react-router-dom';

const Workflow = () => {
  const steps = [
    {
      num: '01',
      title: 'Manage',
      subtitle: 'Keep Employee Data in One Place',
      description:
        'Add employees, create departments, assign job roles, and keep all employee information organized in one place.',
      icon: Users,
      color: 'from-blue-600 to-indigo-600',
      badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
      lineColor: 'from-blue-500 to-indigo-500',
    },
    {
      num: '02',
      title: 'Track',
      subtitle: 'Manage Attendance & Leave',
      description:
        'Employees can check in and out easily. Managers can see attendance and review leave requests from one place.',
      icon: Clock,
      color: 'from-indigo-600 to-violet-600',
      badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      lineColor: 'from-indigo-500 to-violet-500',
    },
    {
      num: '03',
      title: 'Analyze',
      subtitle: 'Manage Payroll & Reports',
      description:
        'Manage monthly salaries, download PDF payslips, and view attendance and leave reports to understand your workforce.',
      icon: BarChart3,
      color: 'from-violet-600 to-cyan-600',
      badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      lineColor: 'from-violet-500 to-cyan-500',
    },
    {
      num: '04',
      title: 'Grow',
      subtitle: 'Save Time & Support Your Team',
      description:
        'Reduce manual HR work, avoid common mistakes, and spend more time helping your team and growing your business.',
      icon: TrendingUp,
      color: 'from-cyan-600 to-emerald-600',
      badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      lineColor: 'from-cyan-500 to-emerald-500',
    },
  ];

  return (
    <section id="workflow" className="py-20 md:py-28 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles size={13} className="text-blue-600" />
            <span>How It Works</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-950 tracking-tight mb-4">
            How HEMS HRMS helps your team
          </h2>

          <p className="text-base sm:text-lg text-gray-600 font-normal leading-relaxed">
            From adding employees to managing payroll, HEMS HRMS makes your
            daily HR work simple with four easy steps.
          </p>
        </div>

        {/* 4 Steps Timeline Grid */}
        <div className="relative">

          {/* Connecting gradient line on desktop */}
          <div className="hidden lg:block absolute top-1/2 left-8 right-8 h-0.5 bg-gradient-to-r from-blue-500 via-indigo-500 via-violet-500 to-emerald-500 -translate-y-12 -z-0 opacity-40" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;

              return (
                <div
                  key={idx}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/90 shadow-xs hover:shadow-xl hover:border-gray-300 transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1.5"
                >
                  <div>

                    {/* Top Row: Big Number & Icon */}
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-3xl sm:text-4xl font-extrabold font-mono text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight">
                        {step.num}
                      </span>

                      <div className="p-3 rounded-2xl bg-gray-50 border border-gray-150 text-gray-700 group-hover:scale-110 group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:border-blue-100 transition-all duration-200">
                        <Icon size={22} />
                      </div>
                    </div>

                    {/* Step Title & Subtitle */}
                    <div className="mb-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${step.badgeBg}`}
                      >
                        Step {step.num}
                      </span>

                      <h3 className="text-xl font-extrabold text-gray-900 mt-2">
                        {step.title}
                      </h3>

                      <h4 className="text-xs font-semibold text-gray-500">
                        {step.subtitle}
                      </h4>
                    </div>

                    {/* Step Description */}
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-normal">
                      {step.description}
                    </p>
                  </div>

                  {/* Bottom indicator */}
                  <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-gray-400 group-hover:text-blue-600 transition-colors">
                    <span>Step {step.num}</span>

                    <ArrowRight
                      size={14}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Workflow Action Footnote */}
        <div className="mt-14 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50/80 hover:bg-blue-100/70 border border-blue-200/60 px-5 py-2.5 rounded-xl transition-all"
          >
            <span>See HEMS HRMS in Action</span>
            <ArrowRight size={15} />
          </Link>
        </div>

      </div>
    </section>
  );
};

export default Workflow;

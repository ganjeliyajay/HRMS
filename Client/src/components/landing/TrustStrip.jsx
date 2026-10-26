
import React from 'react';

import {
  Users,
  Clock,
  CalendarDays,
  Wallet,
  FileBarChart,
  Megaphone,
  ShieldCheck,
  Zap,
  Layers,
  HeartHandshake
} from 'lucide-react';

const TrustStrip = () => {
  const capabilities = [
    {
      title: 'Employee List',
      icon: Users,
      color: 'text-blue-600 bg-blue-50 border-blue-100'
    },
    {
      title: 'Easy Shift Clock',
      icon: Clock,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100'
    },
    {
      title: 'Leave Requests',
      icon: CalendarDays,
      color: 'text-amber-600 bg-amber-50 border-amber-100'
    },
    {
      title: 'Automatic Payroll',
      icon: Wallet,
      color: 'text-purple-600 bg-purple-50 border-purple-100'
    },
    {
      title: 'Reports',
      icon: FileBarChart,
      color: 'text-cyan-600 bg-cyan-50 border-cyan-100'
    },
    {
      title: 'Company Updates',
      icon: Megaphone,
      color: 'text-rose-600 bg-rose-50 border-rose-100'
    },
  ];

  const highlights = [
    {
      label: 'Secure Access',
      desc: 'Keep admin and employee access separate',
      icon: ShieldCheck
    },
    {
      label: 'PDF Payslips',
      desc: 'Create salary slips with one click',
      icon: Zap
    },
    {
      label: 'Everything in One Place',
      desc: 'Manage all employee information from one place',
      icon: Layers
    },
    {
      label: 'Employee Self-Service',
      desc: 'Let employees manage shifts and leave easily',
      icon: HeartHandshake
    },
  ];

  return (
    <section className="py-14 bg-gradient-to-b from-white via-gray-50/70 to-white border-y border-gray-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-blue-700 mb-2">
            Simple HR Tools
          </p>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Everything your HR team needs in one place
          </h2>
        </div>

        {/* Feature Pills Grid */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-12">
          {capabilities.map((item, idx) => {
            const Icon = item.icon;

            return (
              <div
                key={idx}
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white border border-gray-200/90 shadow-xs hover:border-gray-300 hover:shadow-md transition-all duration-200"
              >
                <span className={`p-1.5 rounded-lg border ${item.color}`}>
                  <Icon size={16} />
                </span>

                <span className="text-xs sm:text-sm font-bold text-gray-800">
                  {item.title}
                </span>
              </div>
            );
          })}
        </div>

        {/* Trust Highlights Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4 border-t border-gray-200/80">
          {highlights.map((h, i) => {
            const Icon = h.icon;

            return (
              <div key={i} className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shrink-0">
                  <Icon size={18} />
                </div>

                <div>
                  <h4 className="text-sm font-bold text-gray-900">
                    {h.label}
                  </h4>

                  <p className="text-xs text-gray-500 font-medium mt-0.5 leading-relaxed">
                    {h.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default TrustStrip;

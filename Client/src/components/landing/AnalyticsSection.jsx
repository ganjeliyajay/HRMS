
import React from 'react';

import {
  TrendingUp,
  BarChart3,
  CalendarDays,
  Clock,
  Wallet,
  Users,
  Sparkles,
  ArrowUpRight,
  CheckCircle2
} from 'lucide-react';

import { Link } from 'react-router-dom';

const AnalyticsSection = () => {
  // Decorative monthly attendance trend data
  const monthlyData = [
    { month: 'Apr', pct: 91, height: '65%' },
    { month: 'May', pct: 93, height: '72%' },
    { month: 'Jun', pct: 90, height: '62%' },
    { month: 'Jul', pct: 94, height: '76%' },
    { month: 'Aug', pct: 92, height: '70%' },
    { month: 'Sep', pct: 96, height: '88%' },
  ];

  return (
    <section id="analytics" className="py-20 md:py-28 bg-gray-50/70 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles size={13} className="text-cyan-600" />
            <span>HR Reports & Insights</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-950 tracking-tight mb-4">
            Understand your HR data easily
          </h2>

          <p className="text-base sm:text-lg text-gray-600 font-normal leading-relaxed">
            Check attendance, payroll, employee numbers, and leave information
            with simple and easy-to-read reports.
          </p>
        </div>

        {/* 2x2 Analytics Visual Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

          {/* Card 1: Attendance Trend (Large 7-Col Card) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-gray-100 gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                    Attendance Report
                  </span>

                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 mt-1">
                    6-Month Attendance
                  </h3>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-100 w-fit">
                  <TrendingUp size={14} />
                  <span>+4.2% Increase</span>
                </div>
              </div>

              {/* Decorative SVG/CSS Bar Chart with Curve */}
              <div className="mt-8 mb-4">
                <div className="h-48 sm:h-56 flex items-end justify-between gap-2 sm:gap-4 pt-4 px-2 border-b border-gray-200">
                  {monthlyData.map((d, i) => (
                    <div
                      key={i}
                      className="flex-1 flex flex-col items-center h-full justify-end group"
                    >
                      <div className="text-[10px] font-bold text-gray-500 mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        {d.pct}%
                      </div>

                      <div className="w-full max-w-[42px] bg-blue-100 rounded-t-xl overflow-hidden relative group-hover:bg-blue-200 transition-colors">
                        <div
                          className="w-full bg-gradient-to-t from-blue-600 to-indigo-600 rounded-t-xl transition-all duration-500"
                          style={{ height: d.height }}
                        />
                      </div>

                      <span className="text-xs font-semibold text-gray-500 mt-3">
                        {d.month}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between text-xs text-gray-500 font-medium gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />

                <span>
                  Average Attendance:{' '}
                  <strong className="text-gray-900">92.7%</strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />

                <span>
                  On-Time Arrival:{' '}
                  <strong className="text-gray-900">95.1%</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Workforce & Department Distribution */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm flex flex-col justify-between">
            <div>
              <div className="pb-4 border-b border-gray-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                  Employee Count
                </span>

                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mt-1">
                  Employees by Department
                </h3>
              </div>

              {/* Department breakdown bars */}
              <div className="space-y-4 my-6">
                {[
                  {
                    name: 'Engineering',
                    count: 42,
                    pct: '33%',
                    color: 'bg-blue-600'
                  },
                  {
                    name: 'Operations',
                    count: 30,
                    pct: '23%',
                    color: 'bg-emerald-500'
                  },
                  {
                    name: 'Marketing',
                    count: 24,
                    pct: '19%',
                    color: 'bg-indigo-500'
                  },
                  {
                    name: 'Design',
                    count: 18,
                    pct: '14%',
                    color: 'bg-purple-500'
                  },
                  {
                    name: 'Human Resources',
                    count: 14,
                    pct: '11%',
                    color: 'bg-amber-500'
                  },
                ].map((dept, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-700">
                      <span>{dept.name}</span>

                      <span className="text-gray-500 font-semibold">
                        {dept.count} Employees ({dept.pct})
                      </span>
                    </div>

                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${dept.color}`}
                        style={{ width: dept.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-gray-500">
              <span>Total Employees</span>

              <span className="text-sm font-bold text-gray-900">
                128 Employees
              </span>
            </div>
          </div>

          {/* Card 3: Payroll Summary */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    Salary Details
                  </span>

                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 mt-1">
                    Monthly Payroll
                  </h3>
                </div>

                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                  <Wallet size={20} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 my-6">
                <div className="p-4 rounded-2xl bg-gray-50/70 border border-gray-150">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                    Total Salary
                  </span>

                  <div className="text-2xl font-extrabold text-gray-900 mt-1">
                    ₹5,40,000
                  </div>

                  <span className="text-[11px] text-gray-500 font-medium">
                    Before deductions
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-100">
                  <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">
                    Salary Paid
                  </span>

                  <div className="text-2xl font-extrabold text-emerald-700 mt-1">
                    ₹4,85,000
                  </div>

                  <span className="text-[11px] text-emerald-600 font-medium">
                    After tax & deductions
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-gray-50 border border-gray-150 flex items-center justify-between text-xs font-medium text-gray-600">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-500" />
                  All Payslips Created Automatically
                </span>

                <span className="font-bold text-gray-900">
                  PDF Ready
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: Leave Activity Tracker */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                    Leave Summary
                  </span>

                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 mt-1">
                    Leave Usage
                  </h3>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
                  <CalendarDays size={20} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 my-6 text-center">
                <div className="p-3 rounded-2xl bg-gray-50 border border-gray-150">
                  <div className="text-xl font-extrabold text-gray-900">
                    84%
                  </div>

                  <div className="text-[10px] font-bold text-gray-500 uppercase mt-0.5">
                    Available
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-150 text-emerald-700">
                  <div className="text-xl font-extrabold">
                    12%
                  </div>

                  <div className="text-[10px] font-bold uppercase mt-0.5">
                    Used
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-150 text-amber-700">
                  <div className="text-xl font-extrabold">
                    4%
                  </div>

                  <div className="text-[10px] font-bold uppercase mt-0.5">
                    Pending
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-gray-50 border border-gray-150 flex items-center justify-between text-xs font-medium text-gray-600">
                <span>
                  Average Approval Time:{' '}
                  <strong className="text-gray-900">&lt; 3 Hours</strong>
                </span>

                <span className="font-bold text-blue-600">
                  Quick Approval
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default AnalyticsSection;


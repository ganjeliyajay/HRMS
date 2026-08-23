import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Clock,
  ListTodo,
  Wallet,
  CalendarCheck,
  Megaphone,
  Briefcase,
  ChevronRight,
  PlusCircle,
  FileDown,
  Receipt,
  UserCog,
  Bell,
  Mail,
  Settings,
  Search,
  Play,
  Square,
  Award
} from 'lucide-react';
import { useSelector } from 'react-redux';

const EmployeeSummry = () => {
  const { user } = useSelector((s) => s.auth);

  // States for live shift timer
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState('00:00:00');
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  // Update current time clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Update shift duration timer when clocked in
  useEffect(() => {
    let interval = null;
    if (isClockedIn && clockInTime) {
      interval = setInterval(() => {
        const diff = new Date() - clockInTime;
        const hrs = Math.floor(diff / 3600000).toString().padStart(2, '0');
        const mins = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
        const secs = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
        setElapsedTime(`${hrs}:${mins}:${secs}`);
      }, 1000);
    } else {
      setElapsedTime('00:00:00');
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isClockedIn, clockInTime]);

  const handleClockToggle = () => {
    if (!isClockedIn) {
      setIsClockedIn(true);
      setClockInTime(new Date());
    } else {
      setIsClockedIn(false);
      setClockInTime(null);
    }
  };

  // Personal statistics list
  const summaryCards = [
    {
      title: 'Leave Balance',
      value: '16 / 24 Days',
      subtitle: '8 Used • 3 Pending',
      icon: CalendarDays,
      color: 'bg-indigo-600',
      lightBg: 'bg-indigo-50',
      textColor: 'text-indigo-600',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    },
    {
      title: 'Logged Time (This Month)',
      value: '154.5 Hrs',
      subtitle: 'Target: 160 Hrs (96.5%)',
      icon: Clock,
      color: 'bg-emerald-600',
      lightBg: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    },
    {
      title: 'Pending Tasks',
      value: '4 Tasks',
      subtitle: '2 Due this week',
      icon: ListTodo,
      color: 'bg-amber-500',
      lightBg: 'bg-amber-50',
      textColor: 'text-amber-600',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-100',
    },
    {
      title: 'Next Estimated Paycheck',
      value: '₹75,000',
      subtitle: 'Payday: Aug 01, 2026',
      icon: Wallet,
      color: 'bg-purple-600',
      lightBg: 'bg-purple-50',
      textColor: 'text-purple-600',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-100',
    },
  ];

  // Dummy recent leave applications
  const myRecentLeaves = [
    {
      id: 1,
      type: 'Sick Leave',
      startDate: 'Jul 10, 2026',
      endDate: 'Jul 11, 2026',
      days: 2,
      reason: 'Medical checkup and rest',
      status: 'Pending',
    },
    {
      id: 2,
      type: 'Casual Leave',
      startDate: 'Jun 18, 2026',
      endDate: 'Jun 19, 2026',
      days: 2,
      reason: 'Family event out of town',
      status: 'Approved',
    },
    {
      id: 3,
      type: 'Maternity/Paternity Leave',
      startDate: 'Mar 01, 2026',
      endDate: 'Mar 05, 2026',
      days: 5,
      reason: 'Personal requirements',
      status: 'Approved',
    }
  ];

  // Dummy upcoming holidays
  const holidays = [
    {
      id: 1,
      name: 'Independence Day',
      date: 'Jul 04',
      month: 'JUL',
      dayNum: '04',
      daysRemaining: '6 days remaining',
    },
    {
      id: 2,
      name: 'Raksha Bandhan',
      date: 'Aug 19',
      month: 'AUG',
      dayNum: '19',
      daysRemaining: '52 days remaining',
    },
  ];

  // Company announcements board
  const announcements = [
    {
      id: 1,
      title: 'Q3 Annual Retreat planning session',
      date: 'Jul 08, 2026',
      category: 'Event',
      content: 'All staff are requested to submit destination choices by this Friday.',
    },
    {
      id: 2,
      title: 'Upgrade of HR Portal security measures',
      date: 'Jul 05, 2026',
      category: 'Update',
      content: 'Multi-factor authentication (MFA) will be mandatory starting next week.',
    }
  ];

  return (
    <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto selection:bg-indigo-600 selection:text-white w-full">
      {/* ========================================================================= */}
      {/* TOP HEADER */}
      {/* ========================================================================= */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-gray-200/80 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">My Workspace</h1>
          <p className="text-sm text-gray-505 text-gray-500 font-medium mt-1 leading-relaxed">
            Welcome back, {user?.name || 'Employee'}. Here is your work overview for today.
          </p>
        </div>

        {/* Header Right Action Panel */}
        <div className="flex items-center gap-3.5 flex-wrap sm:flex-nowrap">
          {/* Mock Search Header Button */}
          <div className="relative hidden sm:block">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks, slips, or policy..."
              className="pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 w-44 md:w-56 transition-all shadow-xs"
            />
          </div>

          {/* Quick Notification Icons */}
          <div className="flex items-center gap-2">
            <button className="relative p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-xs group">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full border border-white animate-pulse" />
            </button>

            <button className="relative p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-xs">
              <Mail size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-600 rounded-full border border-white" />
            </button>

            <button className="p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-xs">
              <Settings size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* PERSONAL STATS SUMMARY CARDS (Row 1) */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-semibold text-gray-500">{card.title}</span>
                <div className={`${card.lightBg} ${card.textColor} p-2 rounded-xl border border-white/10 group-hover:scale-105 transition-transform duration-300`}>
                  <Icon size={20} />
                </div>
              </div>

              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">{card.value}</span>
              </div>

              <div className="mt-2.5 flex items-center">
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${card.badgeColor}`}>
                  {card.subtitle}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* ========================================================================= */}
      {/* SECOND ROW (Leave Applications & Clock-In Widget / Actions) */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6">
        {/* Left Column: My Recent Leaves applications */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs lg:col-span-2 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between pb-5 border-b border-gray-100">
            <div>
              <h3 className="text-base font-bold text-gray-900">My Leave Applications</h3>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Summary of my leave request statuses</p>
            </div>
            <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
              View Leave History
            </button>
          </div>

          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <th className="py-3 px-6 whitespace-nowrap">Leave Type</th>
                  <th className="py-3 px-4 whitespace-nowrap">Duration</th>
                  <th className="py-3 px-4 whitespace-nowrap">Days</th>
                  <th className="py-3 px-4 whitespace-nowrap">Reason</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100/80">
                {myRecentLeaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-gray-50/30 transition-colors">
                    <td className="py-3.5 px-6">
                      <span className="text-sm font-semibold text-gray-800">{leave.type}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-gray-650 text-gray-650">
                      {leave.startDate} - {leave.endDate}
                    </td>
                    <td className="py-3.5 px-4 text-sm text-gray-500 font-medium">{leave.days} d</td>
                    <td className="py-3.5 px-4 text-xs text-gray-500 truncate max-w-[150px]">{leave.reason}</td>
                    <td className="py-3.5 px-6 text-right">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        leave.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : leave.status === 'Pending'
                            ? 'bg-amber-50 text-amber-700 border-amber-100'
                            : 'bg-rose-50 text-rose-700 border-rose-100'
                      }`}>
                        {leave.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Clock In/Out Widget & Quick Actions */}
        <div className="space-y-6 flex flex-col">
          {/* Clock In / Out Premium Widget */}
          <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between relative overflow-hidden">
            {/* Top Indicator */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Shift Attendance</h3>
                <p className="text-[11px] text-gray-400 font-medium mt-0.5">Clock in to record hours</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-gray-800 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-md">
                  {currentTime}
                </span>
              </div>
            </div>

            {/* Middle: Shift status & duration */}
            <div className="py-5 text-center flex flex-col items-center justify-center">
              {isClockedIn ? (
                <>
                  <span className="flex h-3.5 w-3.5 rounded-full bg-emerald-500 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  </span>
                  <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest mt-2">Active Shift</span>
                  <span className="text-3xl font-mono font-bold text-gray-900 tracking-tight mt-1">{elapsedTime}</span>
                </>
              ) : (
                <>
                  <span className="h-3.5 w-3.5 rounded-full bg-gray-300 block"></span>
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-2">Inactive Shift</span>
                  <span className="text-3xl font-mono font-bold text-gray-300 tracking-tight mt-1">00:00:00</span>
                </>
              )}
            </div>

            {/* Toggle Button */}
            <button
              onClick={handleClockToggle}
              className={`w-full py-2.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.01] border ${
                isClockedIn
                  ? 'bg-rose-50 border-rose-100 text-rose-700 hover:bg-rose-100/70'
                  : 'bg-indigo-600 border-indigo-700 text-white hover:bg-indigo-700 shadow-sm'
              }`}
            >
              {isClockedIn ? (
                <>
                  <Square size={14} className="fill-current" />
                  <span>Clock Out</span>
                </>
              ) : (
                <>
                  <Play size={14} className="fill-current" />
                  <span>Clock In</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Actions List (Employee Context) */}
          <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex-1">
            <div>
              <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100">Workspaces Tools</h3>
              <p className="text-xs text-gray-400 font-medium mt-1 pb-4">Quick employee actions</p>
            </div>

            <div className="flex flex-col gap-2.5">
              {[
                { label: 'Apply for Leave', icon: PlusCircle, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
                { label: 'Download Last Payslip', icon: FileDown, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
                { label: 'File Reimbursement', icon: Receipt, color: 'text-amber-600 bg-amber-50 border-amber-100' },
                { label: 'Update Profile Info', icon: UserCog, color: 'text-purple-600 bg-purple-50 border-purple-100' },
              ].map((action, idx) => {
                const ActionIcon = action.icon;
                return (
                  <button
                    key={idx}
                    className="flex items-center justify-between w-full p-2.5 rounded-xl border border-gray-150/80 hover:bg-gray-50/50 hover:border-gray-300/80 transition-all duration-200 group text-left outline-none"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`p-2 rounded-lg border ${action.color} group-hover:scale-105 transition-transform`}>
                        <ActionIcon size={16} />
                      </span>
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">
                        {action.label}
                      </span>
                    </div>
                    <ChevronRight size={14} className="text-gray-400 group-hover:text-gray-600 group-hover:translate-x-0.5 transition-all" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* THIRD ROW (Announcements & Upcoming Holidays) */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
        {/* Left 2 Columns: Announcements Bulletin */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs md:col-span-2 overflow-hidden flex flex-col">
          <div className="pb-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Broadcasts & Announcements</h3>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Latest notices from human resources</p>
            </div>
            <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
              View All Bulletins
            </button>
          </div>

          <div className="pt-4 space-y-4">
            {announcements.map((announce) => (
              <div key={announce.id} className="flex gap-4 items-start p-3 bg-gray-50 border border-gray-150/60 rounded-xl hover:border-gray-250 transition-all">
                <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 mt-0.5 flex-shrink-0">
                  <Megaphone size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-indigo-700 uppercase tracking-wide">
                      {announce.category}
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium">{announce.date}</span>
                  </div>
                  <h4 className="text-sm font-bold text-gray-800 leading-snug mt-1">{announce.title}</h4>
                  <p className="text-xs text-gray-500 font-medium mt-1 leading-relaxed">{announce.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Column: Holidays */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col">
          <div className="pb-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Holidays</h3>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Upcoming office holidays</p>
            </div>
            <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
              Calendar
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-3.5 pt-4">
            {holidays.map((h) => (
              <div
                key={h.id}
                className="flex items-center gap-3.5 p-2.5 bg-gray-50 border border-gray-200/80 rounded-xl hover:border-gray-300 hover:bg-gray-100/40 transition-all duration-300 cursor-default"
              >
                {/* Visual Calendar Block */}
                <div className="flex flex-col items-center justify-center w-11 h-12 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl select-none flex-shrink-0">
                  <span className="text-[8px] font-bold tracking-wider leading-none uppercase">{h.month}</span>
                  <span className="text-base font-bold leading-none mt-0.5">{h.dayNum}</span>
                </div>

                {/* Holiday Info */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-gray-800 truncate leading-tight">{h.name}</h4>
                  <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-wide block mt-1">
                    {h.daysRemaining}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default EmployeeSummry;
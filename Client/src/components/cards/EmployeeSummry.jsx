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
  Award,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  Info,
  CalendarRange
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getEmployeeDashboard } from '../../store/dashboard/DashboardThunk';
import { checkIn, checkOut } from '../../store/attendance/AttendanceThunk';
import { getMyPayroll, getPayslipDetails } from '../../store/payroll/PayrollThunk';
import { downloadPayslipPDF } from '../../utils/pdfGenerator';

const EmployeeSummry = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { employeeStats } = useSelector((s) => s.dashboard);

  // States for live shift timer
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [clockInTime, setClockInTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState('00:00:00');
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [toast, setToast] = useState(null);
  const [clockLoading, setClockLoading] = useState(false);

  const showNotification = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    dispatch(getEmployeeDashboard());
  }, [dispatch]);

  // Sync clock status with backend todayAttendance
  useEffect(() => {
    if (employeeStats?.todayAttendance) {
      const att = employeeStats.todayAttendance;
      if (att.isClockedIn && att.checkIn) {
        setIsClockedIn(true);
        setClockInTime(new Date(att.checkIn));
      } else {
        setIsClockedIn(false);
        setClockInTime(null);
      }
    }
  }, [employeeStats]);

  // Live wall clock timer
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
        const diff = Math.max(0, new Date() - clockInTime);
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

  const handleClockToggle = async () => {
    setClockLoading(true);
    try {
      if (!isClockedIn) {
        const res = await dispatch(checkIn()).unwrap();
        showNotification(res.message || 'Clocked in successfully! Have a productive shift.');
      } else {
        const res = await dispatch(checkOut()).unwrap();
        showNotification(res.message || 'Clocked out successfully! Great work today.');
      }
      dispatch(getEmployeeDashboard());
    } catch (error) {
      showNotification(error?.message || 'Failed to update attendance', 'error');
    } finally {
      setClockLoading(false);
    }
  };

  const handleDownloadLatestPayslip = async () => {
    try {
      const payrolls = await dispatch(getMyPayroll()).unwrap();
      if (!payrolls || payrolls.length === 0) {
        showNotification('No payslips generated yet for your account.', 'error');
        return;
      }
      const latest = payrolls[0];
      const payslip = await dispatch(getPayslipDetails(latest._id)).unwrap();
      downloadPayslipPDF(payslip);
      showNotification('Latest payslip downloaded successfully!');
    } catch (error) {
      showNotification(error?.message || 'Failed to download payslip', 'error');
    }
  };

  // Authoritative Leave Metrics (Full Year & Month-Wise)
  const leaveBalance = employeeStats?.leaveBalance || {};
  const annualTotal = leaveBalance.annual?.total ?? leaveBalance.total ?? 0;
  const annualUsed = leaveBalance.annual?.used ?? leaveBalance.used ?? 0;
  const annualRemaining = leaveBalance.annual?.remaining ?? leaveBalance.remaining ?? 0;
  const annualPending = leaveBalance.annual?.pending ?? leaveBalance.pending ?? 0;
  const annualPendingDays = leaveBalance.annual?.pendingDays ?? leaveBalance.pendingDays ?? 0;

  const monthlyLeave = leaveBalance.monthly || {};
  const currentMonthName = monthlyLeave.monthName || new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const monthlyEntitlement = monthlyLeave.monthlyEntitlement ?? Number((annualTotal / 12).toFixed(1));
  const monthlyUsed = monthlyLeave.used ?? 0;
  const monthlyRemaining = monthlyLeave.remaining ?? Math.max(0, Number((monthlyEntitlement - monthlyUsed).toFixed(1)));
  const monthlyPending = monthlyLeave.pending ?? 0;
  const monthlyPendingDays = monthlyLeave.pendingDays ?? 0;
  const isMonthExhausted = monthlyLeave.isExhausted ?? (monthlyUsed >= monthlyEntitlement);

  // Authoritative Late Check-in & Attendance Health
  const lateSummary = employeeStats?.lateSummary || {};
  const lateCountThisMonth = lateSummary.lateCount ?? 0;
  const allowedGraceLimit = lateSummary.allowedGraceLimit ?? 3;
  const remainingGrace = lateSummary.remainingGrace ?? Math.max(0, allowedGraceLimit - lateCountThisMonth);
  const penaltyStatus = lateSummary.penaltyStatus || (lateCountThisMonth > allowedGraceLimit ? "Threshold Exceeded" : "Good Standing");
  const penaltyCount = lateSummary.penaltyCount ?? 0;
  const policyType = lateSummary.policyType || "warning";

  // Dynamic personal statistics cards
  const summaryCards = [
    {
      title: 'Annual Leave Quota',
      value: `${annualRemaining} / ${annualTotal} Days`,
      subtitle: `${annualUsed} Used • ${annualPending} Pending`,
      icon: CalendarDays,
      color: 'bg-indigo-600',
      lightBg: 'bg-indigo-50',
      textColor: 'text-indigo-600',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    },
    {
      title: 'Current Month Leave',
      value: `${monthlyRemaining} / ${monthlyEntitlement} Days`,
      subtitle: `${monthlyUsed}d Used • ${currentMonthName}`,
      icon: CalendarCheck,
      color: 'bg-blue-600',
      lightBg: 'bg-blue-50',
      textColor: 'text-blue-600',
      badgeColor: isMonthExhausted
        ? 'bg-amber-50 text-amber-700 border-amber-200'
        : 'bg-blue-50 text-blue-700 border-blue-100',
    },
    {
      title: 'Late Check-in Grace',
      value: `${remainingGrace} / ${allowedGraceLimit} Left`,
      subtitle: `${lateCountThisMonth} Late Arrivals (${currentMonthName})`,
      icon: lateCountThisMonth > allowedGraceLimit ? ShieldAlert : ShieldCheck,
      color: lateCountThisMonth > allowedGraceLimit ? 'bg-amber-500' : 'bg-emerald-600',
      lightBg: lateCountThisMonth > allowedGraceLimit ? 'bg-amber-50' : 'bg-emerald-50',
      textColor: lateCountThisMonth > allowedGraceLimit ? 'text-amber-600' : 'text-emerald-600',
      badgeColor: lateCountThisMonth > allowedGraceLimit
        ? 'bg-amber-50 text-amber-700 border-amber-100'
        : 'bg-emerald-50 text-emerald-700 border-emerald-100',
    },
    {
      title: 'Logged Time (This Month)',
      value: `${employeeStats?.loggedHoursThisMonth ?? 0} Hrs`,
      subtitle: 'Recorded Work Hours',
      icon: Clock,
      color: 'bg-purple-600',
      lightBg: 'bg-purple-50',
      textColor: 'text-purple-600',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-100',
    },
  ];

  const myRecentLeaves = employeeStats?.recentLeaves || [];
  const holidays = employeeStats?.upcomingHolidays || [];
  const announcements = employeeStats?.announcements || [];

  return (
    <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto selection:bg-indigo-600 selection:text-white w-full">
      
      {/* TOAST FEEDBACK */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} className="text-emerald-400" />
          ) : (
            <AlertCircle size={18} className="text-rose-400" />
          )}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* TOP HEADER */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-gray-200/80 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">My Workspace</h1>
          <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
            Welcome back, {user?.name || 'Employee'}. Here is your full leave, attendance and work overview for today.
          </p>
        </div>

        {/* Header Right Action Panel */}
        <div className="flex items-center gap-3.5 flex-wrap sm:flex-nowrap">
          <div className="relative hidden sm:block">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks, slips, or policy..."
              className="pl-9 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 w-44 md:w-56 transition-all shadow-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/employee-dashboard/leaves')}
              title="Leaves Hub"
              className="relative p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-xs group"
            >
              <Bell size={18} />
              {(annualPending > 0) && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full border border-white animate-pulse" />
              )}
            </button>

            <button
              onClick={() => navigate('/employee-dashboard/payslips')}
              title="Payslips"
              className="relative p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-xs"
            >
              <Mail size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-600 rounded-full border border-white" />
            </button>

            <button
              onClick={() => navigate('/employee-dashboard/profile')}
              title="Profile Settings"
              className="p-2 text-gray-500 hover:text-gray-900 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-xs"
            >
              <Settings size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* PERSONAL STATS SUMMARY CARDS (Row 1) */}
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

      {/* FULL-YEAR LEAVE MANAGEMENT & LATE ATTENDANCE HEALTH (Row 2) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-6">
        
        {/* Full-Year & Month-wise Leave Summary Card */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                  <CalendarRange size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Leave Balance & Entitlements</h3>
                  <p className="text-xs text-gray-400 font-medium">Full-year quota & {currentMonthName} usage</p>
                </div>
              </div>
              <button
                onClick={() => navigate('/employee-dashboard/leaves')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                Apply / View Details
              </button>
            </div>

            {/* Annual vs Monthly Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5">
              
              {/* Annual Sub-Card */}
              <div className="p-4 bg-gray-50/70 border border-gray-200/70 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Annual Leave</span>
                  <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                    Full Year
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div>
                    <span className="text-gray-400 text-[10px] block font-medium">Total Quota</span>
                    <span className="font-bold text-gray-800 text-sm">{annualTotal} Days</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] block font-medium">Approved Used</span>
                    <span className="font-bold text-blue-600 text-sm">{annualUsed} Days</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] block font-medium">Pending Requests</span>
                    <span className="font-bold text-amber-600 text-sm">{annualPending} ({annualPendingDays}d)</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] block font-medium">Remaining Annual</span>
                    <span className="font-bold text-emerald-600 text-sm">{annualRemaining} Days</span>
                  </div>
                </div>
              </div>

              {/* Monthly Sub-Card */}
              <div className="p-4 bg-blue-50/30 border border-blue-100/70 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wider">Current Month</span>
                  <span className="text-xs font-bold text-blue-700 bg-white border border-blue-200 px-2 py-0.5 rounded-md">
                    {currentMonthName}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div>
                    <span className="text-gray-400 text-[10px] block font-medium">Month Entitlement</span>
                    <span className="font-bold text-gray-800 text-sm">{monthlyEntitlement} Days</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] block font-medium">Month Leaves Used</span>
                    <span className="font-bold text-blue-600 text-sm">{monthlyUsed} Days</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] block font-medium">Month Pending</span>
                    <span className="font-bold text-amber-600 text-sm">{monthlyPending} ({monthlyPendingDays}d)</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] block font-medium">Month Remaining</span>
                    <span className={`font-bold text-sm ${isMonthExhausted ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {monthlyRemaining} Days
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Policy Clarification / Exhaustion Notification */}
            <div className="mt-4 p-3 bg-gray-50 border border-gray-150 rounded-xl flex items-start gap-2.5">
              <Info size={16} className="text-indigo-600 flex-shrink-0 mt-0.5" />
              <div className="text-[11px] text-gray-600 leading-relaxed">
                {isMonthExhausted ? (
                  <span className="text-amber-800 font-semibold">
                    Monthly guide allocation of {monthlyEntitlement} days reached for {currentMonthName}. Annual leave quota is shared across the year without restrictive forfeiture.
                  </span>
                ) : (
                  <span>
                    Annual leave balance is shared throughout the year. Monthly allocation ({monthlyEntitlement}d/mo) serves as an accrual guide; approved leaves deduct solely from your annual quota.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Monthly Late Check-in & Attendance Health Card */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
                  <Clock size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Attendance & Punctuality System</h3>
                  <p className="text-xs text-gray-400 font-medium">Late check-in grace policy for {currentMonthName}</p>
                </div>
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                lateCountThisMonth > allowedGraceLimit
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {penaltyStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5">
              <div className="p-3 bg-gray-50 border border-gray-200/70 rounded-xl text-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Late Arrivals</span>
                <span className="text-xl font-extrabold text-gray-900 block mt-1">{lateCountThisMonth}</span>
                <span className="text-[10px] text-gray-400 font-medium">this month</span>
              </div>
              <div className="p-3 bg-gray-50 border border-gray-200/70 rounded-xl text-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Grace Allowed</span>
                <span className="text-xl font-extrabold text-blue-600 block mt-1">{allowedGraceLimit}</span>
                <span className="text-[10px] text-gray-400 font-medium">incidents / mo</span>
              </div>
              <div className="p-3 bg-gray-50 border border-gray-200/70 rounded-xl text-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Remaining Grace</span>
                <span className="text-xl font-extrabold text-emerald-600 block mt-1">{remainingGrace}</span>
                <span className="text-[10px] text-gray-400 font-medium">allowance left</span>
              </div>
              <div className="p-3 bg-gray-50 border border-gray-200/70 rounded-xl text-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Penalty Status</span>
                <span className="text-xl font-extrabold text-gray-900 block mt-1">{penaltyCount}</span>
                <span className="text-[10px] text-gray-400 font-medium">{policyType === 'warning' ? 'advisory' : 'deduction'}</span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl flex items-start gap-2.5">
              <ShieldCheck size={16} className="text-emerald-600 flex-shrink-0 mt-0.5" />
              <div className="text-[11px] text-emerald-800 leading-relaxed">
                <strong>Configured Policy:</strong> Up to {allowedGraceLimit} late check-ins per month are permitted without penalty. Subsequent late arrivals register an informational warning for HR review. No unauthorized salary or leave deductions are executed.
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-400 font-medium">Official start: 09:00 AM • Grace up to: 11:00 AM</span>
            <button
              onClick={() => navigate('/employee-dashboard/attendance')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              View Full Shift Log
            </button>
          </div>
        </div>

      </section>

      {/* SECOND ROW (Leave Applications & Clock-In Widget / Actions) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6">
        
        {/* Left Column: My Recent Leaves applications */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs lg:col-span-2 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between pb-5 border-b border-gray-100">
            <div>
              <h3 className="text-base font-bold text-gray-900">My Leave Applications</h3>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Summary of my leave request statuses</p>
            </div>
            <button
              onClick={() => navigate('/employee-dashboard/leaves')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors cursor-pointer"
            >
              View Full History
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
                {myRecentLeaves.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-xs text-gray-400">
                      No leave requests filed yet. Click "Apply for Leave" below to submit one.
                    </td>
                  </tr>
                ) : (
                  myRecentLeaves.map((leave) => {
                    const startStr = new Date(leave.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                    const endStr = new Date(leave.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                    return (
                      <tr key={leave._id} className="hover:bg-gray-50/30 transition-colors">
                        <td className="py-3.5 px-6">
                          <span className="text-sm font-semibold text-gray-800">{leave.leaveType}</span>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold text-gray-600">
                          {startStr} - {endStr}
                        </td>
                        <td className="py-3.5 px-4 text-sm text-gray-500 font-medium">{leave.totalDays || leave.days || 1} d</td>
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
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Clock In/Out Widget & Quick Actions */}
        <div className="space-y-6 flex flex-col">
          {/* Clock In / Out Live Widget */}
          <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-gray-900">Shift Attendance</h3>
                <p className="text-[11px] text-gray-400 font-medium mt-0.5">Clock in to record daily hours</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-gray-800 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-md">
                  {currentTime}
                </span>
              </div>
            </div>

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

            <button
              disabled={clockLoading}
              onClick={handleClockToggle}
              className={`w-full py-2.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.01] border cursor-pointer ${
                isClockedIn
                  ? 'bg-rose-50 border-rose-100 text-rose-700 hover:bg-rose-100/70'
                  : 'bg-indigo-600 border-indigo-700 text-white hover:bg-indigo-700 shadow-sm'
              }`}
            >
              {clockLoading ? (
                <span className="text-xs">Processing...</span>
              ) : isClockedIn ? (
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

          {/* Quick Actions List */}
          <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex-1">
            <div>
              <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100">Workspace Tools</h3>
              <p className="text-xs text-gray-400 font-medium mt-1 pb-4">Quick employee actions</p>
            </div>

            <div className="flex flex-col gap-2.5">
              {[
                { label: 'Apply for Leave', icon: PlusCircle, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', action: () => navigate('/employee-dashboard/leaves') },
                { label: 'Download Last Payslip', icon: FileDown, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', action: handleDownloadLatestPayslip },
                { label: 'Attendance History', icon: Receipt, color: 'text-amber-600 bg-amber-50 border-amber-100', action: () => navigate('/employee-dashboard/attendance') },
                { label: 'Update Profile Info', icon: UserCog, color: 'text-purple-600 bg-purple-50 border-purple-100', action: () => navigate('/employee-dashboard/profile') },
              ].map((item, idx) => {
                const ActionIcon = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={item.action}
                    className="flex items-center justify-between w-full p-2.5 rounded-xl border border-gray-150/80 hover:bg-gray-50/50 hover:border-gray-300/80 transition-all duration-200 group text-left outline-none cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`p-2 rounded-lg border ${item.color} group-hover:scale-105 transition-transform`}>
                        <ActionIcon size={16} />
                      </span>
                      <span className="text-sm font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">
                        {item.label}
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

      {/* THIRD ROW (Announcements & Upcoming Holidays) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
        
        {/* Left 2 Columns: Announcements Bulletin */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs md:col-span-2 overflow-hidden flex flex-col">
          <div className="pb-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Broadcasts & Announcements</h3>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Latest notices from human resources</p>
            </div>
            <span className="text-xs font-semibold text-indigo-600">Company Bulletins</span>
          </div>

          <div className="pt-4 space-y-4">
            {announcements.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">No current announcements published.</p>
            ) : (
              announcements.map((announce) => (
                <div key={announce._id} className="flex gap-4 items-start p-3 bg-gray-50 border border-gray-150/60 rounded-xl hover:border-gray-250 transition-all">
                  <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 mt-0.5 shrink-0">
                    <Megaphone size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-indigo-700 uppercase tracking-wide">
                        {announce.category || 'Notice'}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {new Date(announce.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-gray-800 leading-snug mt-1">{announce.title}</h4>
                    <p className="text-xs text-gray-500 font-medium mt-1 leading-relaxed">{announce.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right 1 Column: Holidays */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col">
          <div className="pb-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Holidays</h3>
              <p className="text-xs text-gray-400 font-medium mt-0.5">Upcoming corporate holidays</p>
            </div>
            <span className="text-xs font-semibold text-indigo-600">Calendar</span>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-3.5 pt-4">
            {holidays.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">No upcoming holidays scheduled.</p>
            ) : (
              holidays.map((h) => {
                const month = h.month || (h.date ? new Date(h.date).toLocaleString('default', { month: 'short' }).toUpperCase() : 'CAL');
                const dayNum = h.dayNum || (h.date ? String(new Date(h.date).getDate()).padStart(2, '0') : '--');
                const daysRemaining = h.daysRemaining || 'Upcoming';
                return (
                  <div
                    key={h._id || h.id}
                    className="flex items-center gap-3.5 p-2.5 bg-gray-50 border border-gray-200/80 rounded-xl hover:border-gray-300 hover:bg-gray-100/40 transition-all duration-300 cursor-default"
                  >
                    <div className="flex flex-col items-center justify-center w-11 h-12 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl select-none shrink-0">
                      <span className="text-[8px] font-bold tracking-wider leading-none uppercase">{month}</span>
                      <span className="text-base font-bold leading-none mt-0.5">{dayNum}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-gray-800 truncate leading-tight">{h.name}</h4>
                      <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-wide block mt-1">
                        {daysRemaining}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </section>
    </div>
  );
};

export default EmployeeSummry;
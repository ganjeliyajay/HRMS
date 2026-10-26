import React, { useEffect, useState, useMemo } from 'react';
import {
  CalendarDays,
  PlusCircle,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Calendar,
  CalendarRange,
  Info,
  Search,
  Filter,
  X,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { applyLeave, cancelLeave, getLeaveBalance, getMyLeaves } from '../../store/leaves/LeaveThunk';
import { getHolidays } from '../../store/holidays/HolidayThunk';
import Pagination from '../../components/common/Pagination';

const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Paid Leave', 'Unpaid Leave'];

const EmployeeLeaves = () => {
  const dispatch = useDispatch();
  const { myLeaves, leaveBalance, loading } = useSelector((s) => s.leave);
  const { holidays } = useSelector((s) => s.holiday || { holidays: [] });

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  // Active view tab: 'my-leaves' | 'holidays'
  const [activeTab, setActiveTab] = useState('my-leaves');

  // Search & Filter for Leave History
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  // Pagination for Leave History
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Modal & Form State
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    leaveType: 'Casual Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [formErrors, setFormErrors] = useState({});

  const showNotification = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    dispatch(getMyLeaves());
    dispatch(getHolidays());
  }, [dispatch]);

  useEffect(() => {
    dispatch(getLeaveBalance({ month: selectedMonth, year: selectedYear }));
  }, [dispatch, selectedMonth, selectedYear]);

  // Reset to page 1 on search or status change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterStatus]);

  // Quota computations
  const annualTotal = leaveBalance?.annual?.total ?? leaveBalance?.total ?? 0;
  const annualUsed = leaveBalance?.annual?.used ?? leaveBalance?.used ?? 0;
  const annualRemaining = leaveBalance?.annual?.remaining ?? leaveBalance?.remaining ?? 0;
  const annualPendingDays = leaveBalance?.annual?.pendingDays ?? leaveBalance?.pendingDays ?? 0;

  const monthlyLeave = leaveBalance?.monthly || {};
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const monthName = monthlyLeave.monthName || `${monthNames[selectedMonth - 1]} ${selectedYear}`;
  const monthlyEntitlement = monthlyLeave.monthlyEntitlement ?? Number((annualTotal / 12).toFixed(1));
  const monthlyUsed = monthlyLeave.used ?? 0;
  const monthlyRemaining = monthlyLeave.remaining ?? Math.max(0, Number((monthlyEntitlement - monthlyUsed).toFixed(1)));
  const monthlyPendingDays = monthlyLeave.pendingDays ?? 0;
  const isMonthExhausted = monthlyLeave.isExhausted ?? (monthlyUsed >= monthlyEntitlement);

  // Calculate live requested day count
  const requestedDayCount = useMemo(() => {
    if (!formData.startDate || !formData.endDate) return 0;
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;
    // Difference in calendar days + 1
    const diffTime = end.getTime() - start.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }, [formData.startDate, formData.endDate]);

  // Validate form in real-time
  const validateForm = () => {
    const errors = {};
    if (!formData.leaveType) {
      errors.leaveType = 'Please select a leave type';
    }

    if (!formData.startDate) {
      errors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      errors.endDate = 'End date is required';
    } else if (formData.startDate && new Date(formData.endDate) < new Date(formData.startDate)) {
      errors.endDate = 'End date cannot be earlier than start date';
    }

    if (!formData.reason.trim()) {
      errors.reason = 'Reason for leave is required';
    } else if (formData.reason.trim().length < 5) {
      errors.reason = 'Please provide a clear reason (at least 5 characters)';
    }

    // Balance check warning (non-blocking for unpaid, but highlighted)
    if (
      formData.leaveType !== 'Unpaid Leave' &&
      requestedDayCount > 0 &&
      requestedDayCount > annualRemaining
    ) {
      errors.balanceWarning = `Requested ${requestedDayCount} days exceeds your remaining annual balance (${annualRemaining} days). Unpaid Leave may be used if quota is exhausted.`;
    }

    setFormErrors(errors);
    return Object.keys(errors).filter(k => k !== 'balanceWarning').length === 0;
  };

  const handleOpenApplyModal = () => {
    setFormData({
      leaveType: 'Casual Leave',
      startDate: '',
      endDate: '',
      reason: ''
    });
    setFormErrors({});
    setIsApplyModalOpen(true);
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await dispatch(applyLeave(formData)).unwrap();
      showNotification('Leave application submitted successfully!');
      setIsApplyModalOpen(false);
      setFormData({ leaveType: 'Casual Leave', startDate: '', endDate: '', reason: '' });
      setFormErrors({});
      dispatch(getMyLeaves());
      dispatch(getLeaveBalance({ month: selectedMonth, year: selectedYear }));
    } catch (error) {
      const msg = error?.message || 'Failed to submit leave request';
      setFormErrors((prev) => ({ ...prev, api: msg }));
      showNotification(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this pending leave request?')) return;
    try {
      await dispatch(cancelLeave(id)).unwrap();
      showNotification('Leave request cancelled successfully.');
      dispatch(getMyLeaves());
      dispatch(getLeaveBalance({ month: selectedMonth, year: selectedYear }));
    } catch (error) {
      showNotification(error?.message || 'Failed to cancel leave', 'error');
    }
  };

  // Filtered leave records
  const filteredLeaves = useMemo(() => {
    return (myLeaves || []).filter((l) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        l.leaveType?.toLowerCase().includes(q) ||
        l.reason?.toLowerCase().includes(q);

      const matchesStatus = filterStatus === 'All' || l.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [myLeaves, searchQuery, filterStatus]);

  // Paginated leave records
  const paginatedLeaves = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLeaves.slice(start, start + pageSize);
  }, [filteredLeaves, currentPage, pageSize]);

  return (
    <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full space-y-6">
      {/* Toast Feedback */}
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

      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-gray-200/80 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
            <span>Leave Center</span>
            <span className="bg-blue-50 text-blue-700 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border border-blue-100">
              Employee Portal
            </span>
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
            Apply for time off, track annual quota, and review leave approval history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Month / Year Selector */}
          <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 text-xs shadow-xs">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="bg-transparent font-bold text-gray-700 outline-none cursor-pointer"
            >
              {monthNames.map((name, idx) => (
                <option key={idx} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent font-bold text-gray-700 outline-none cursor-pointer border-l border-gray-200 pl-1.5"
            >
              {[2025, 2026, 2027].map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          {/* Apply Leave Action Button */}
          <button
            onClick={handleOpenApplyModal}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-xs hover:scale-[1.01] cursor-pointer"
          >
            <PlusCircle size={15} />
            <span>Apply for Leave</span>
          </button>
        </div>
      </header>

      {/* Metric Section: Annual Quota & Month Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Annual Leave Entitlement */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <CalendarRange size={16} className="text-indigo-600" />
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                  Full-Year Quota ({selectedYear})
                </h3>
              </div>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                Annual Allocation
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
              <div className="p-3 bg-gray-50 border border-gray-200/70 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Total Quota
                </span>
                <span className="text-xl font-extrabold text-gray-900 block mt-1">
                  {annualTotal} <span className="text-xs font-semibold text-gray-500">Days</span>
                </span>
              </div>
              <div className="p-3 bg-gray-50 border border-gray-200/70 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Used
                </span>
                <span className="text-xl font-extrabold text-blue-600 block mt-1">
                  {annualUsed} <span className="text-xs font-semibold text-gray-500">Days</span>
                </span>
              </div>
              <div className="p-3 bg-gray-50 border border-gray-200/70 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Pending
                </span>
                <span className="text-xl font-extrabold text-amber-600 block mt-1">
                  {annualPendingDays} <span className="text-xs font-semibold text-gray-500">Days</span>
                </span>
              </div>
              <div className="p-3 bg-gray-50 border border-gray-200/70 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Remaining
                </span>
                <span className="text-xl font-extrabold text-emerald-600 block mt-1">
                  {annualRemaining} <span className="text-xs font-semibold text-gray-500">Days</span>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>Annual Balance Status:</span>
            <span className="font-bold text-gray-800">
              {annualRemaining > 0 ? `${annualRemaining} Days Available` : 'Quota Fully Utilized'}
            </span>
          </div>
        </div>

        {/* Card 2: Month-Wise Breakdown */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-blue-600" />
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                  Month Usage ({monthName})
                </h3>
              </div>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-md border ${
                  isMonthExhausted
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-blue-50 text-blue-700 border-blue-200'
                }`}
              >
                {isMonthExhausted ? 'Monthly Guideline Reached' : 'Within Allocation'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
              <div className="p-3 bg-blue-50/40 border border-blue-100 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Entitlement
                </span>
                <span className="text-xl font-extrabold text-gray-900 block mt-1">
                  {monthlyEntitlement} <span className="text-xs font-semibold text-gray-500">d</span>
                </span>
              </div>
              <div className="p-3 bg-blue-50/40 border border-blue-100 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Paid Used
                </span>
                <span className="text-xl font-extrabold text-blue-600 block mt-1">
                  {monthlyLeave.paidDays ?? Math.min(monthlyUsed, monthlyEntitlement)} <span className="text-xs font-semibold text-gray-500">d</span>
                </span>
              </div>
              <div className="p-3 bg-rose-50/40 border border-rose-100 rounded-xl">
                <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider block">
                  Excess / Unpaid
                </span>
                <span className="text-xl font-extrabold text-rose-600 block mt-1">
                  {monthlyLeave.excessDays ?? 0} <span className="text-xs font-semibold text-gray-500">d</span>
                </span>
              </div>
              <div className="p-3 bg-emerald-50/40 border border-emerald-100 rounded-xl">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Paid Remaining
                </span>
                <span className="text-xl font-extrabold text-emerald-600 block mt-1">
                  {monthlyRemaining} <span className="text-xs font-semibold text-gray-500">d</span>
                </span>
              </div>
            </div>

            {/* Excess Leave Salary Impact Notice */}
            {(monthlyLeave.excessDays > 0 || (monthlyLeave.estimatedExcessDeduction || 0) > 0) && (
              <div className="mt-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-rose-800 font-semibold">
                  <AlertTriangle size={14} className="text-rose-600 shrink-0" />
                  <span>
                    Excess Leave Deduction: ₹{(monthlyLeave.estimatedExcessDeduction || 0).toLocaleString("en-IN")} ({monthlyLeave.excessDays} unpaid days @ ₹{monthlyLeave.dailyRate}/day)
                  </span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                  monthlyLeave.isDeductedInPayroll
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                    : "bg-amber-100 text-amber-800 border border-amber-300"
                }`}>
                  {monthlyLeave.isDeductedInPayroll ? "Deducted in Payroll" : "Estimated For Next Payroll"}
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 text-[11px] text-gray-500 flex items-center gap-1.5">
            <Info size={14} className="text-blue-600 shrink-0" />
            <span>
              Approved leave beyond monthly entitlement is classified as excess leave and deducted at daily salary rate.
            </span>
          </div>
        </div>
      </div>

      {/* Tabs: My Leaves History vs Corporate Holidays */}
      <div className="flex items-center gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('my-leaves')}
          className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'my-leaves'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          My Leave History ({myLeaves?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('holidays')}
          className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
            activeTab === 'holidays'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          Corporate Holidays ({holidays?.length || 0})
        </button>
      </div>

      {/* TAB 1: My Leave History */}
      {activeTab === 'my-leaves' && (
        <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
          {/* Filters Bar */}
          <div className="p-4 sm:p-5 border-b border-gray-150 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <input
                type="text"
                placeholder="Search by leave type or reason..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-250 rounded-xl text-xs text-gray-800 placeholder-gray-400 outline-none focus:bg-white focus:border-blue-500 transition-all"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-250 px-2.5 py-1.5 rounded-xl text-xs">
                <Filter size={13} className="text-gray-400" />
                <span className="font-semibold text-gray-500">Status:</span>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="bg-transparent font-bold text-gray-800 outline-none cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-150 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Leave Type</th>
                  <th className="py-3.5 px-6">Dates</th>
                  <th className="py-3.5 px-4">Duration</th>
                  <th className="py-3.5 px-6">Reason & Admin Notes</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-xs text-gray-400 font-medium">
                      Loading leave applications...
                    </td>
                  </tr>
                ) : filteredLeaves.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-xs text-gray-400 font-medium">
                      No leave requests match your search or filter.
                    </td>
                  </tr>
                ) : (
                  paginatedLeaves.map((l) => {
                    const startStr = new Date(l.startDate).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    });
                    const endStr = new Date(l.endDate).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    });

                    return (
                      <tr key={l._id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-6 font-bold text-xs text-gray-900">
                          <span className="px-2 py-0.5 rounded-lg bg-gray-100 border border-gray-200">
                            {l.leaveType}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-700 font-semibold">
                          {startStr} — {endStr}
                        </td>
                        <td className="py-4 px-4 text-xs font-extrabold text-gray-900">
                          {l.totalDays} {l.totalDays === 1 ? 'day' : 'days'}
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-600 max-w-xs">
                          <p className="truncate font-medium">{l.reason}</p>
                          {l.adminComment && (
                            <p className="text-[10px] text-indigo-600 font-semibold mt-0.5 truncate">
                              Reviewer Note: {l.adminComment}
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                              l.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : l.status === 'Pending'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : l.status === 'Cancelled'
                                ? 'bg-gray-100 text-gray-600 border-gray-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {l.status}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          {l.status === 'Pending' ? (
                            <button
                              onClick={() => handleCancel(l._id)}
                              className="px-2.5 py-1 rounded-lg border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400 font-medium">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalRecords={filteredLeaves.length}
            pageSize={pageSize}
            onPageChange={(page) => setCurrentPage(page)}
            onPageSizeChange={(newSize) => setPageSize(newSize)}
            pageSizeOptions={[5, 10, 20]}
          />
        </div>
      )}

      {/* TAB 2: Corporate Holidays Calendar */}
      {activeTab === 'holidays' && (
        <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="p-5 border-b border-gray-150 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Corporate Holidays Calendar</h3>
              <p className="text-xs text-gray-400 font-medium mt-0.5">
                Official company-wide holidays and optional observances
              </p>
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg">
              {holidays?.length || 0} Scheduled
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[650px]">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-150 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Holiday Name</th>
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6">Day</th>
                  <th className="py-3.5 px-6">Classification</th>
                  <th className="py-3.5 px-6">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150">
                {(!holidays || holidays.length === 0) ? (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-xs text-gray-400">
                      No holidays scheduled in the system.
                    </td>
                  </tr>
                ) : (
                  holidays.map((h) => {
                    const d = new Date(h.date);
                    const formatted = !isNaN(d.getTime())
                      ? d.toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })
                      : '—';
                    const dayName = !isNaN(d.getTime())
                      ? d.toLocaleDateString('en-IN', { weekday: 'long' })
                      : '—';

                    return (
                      <tr key={h._id || h.name} className="hover:bg-gray-50/50">
                        <td className="py-4 px-6 font-bold text-xs text-gray-900">
                          {h.name}
                        </td>
                        <td className="py-4 px-6 font-mono text-xs font-bold text-gray-700">
                          {formatted}
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-600 font-medium">
                          {dayName}
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                              h.isOptional
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {h.isOptional ? 'Optional' : 'Mandatory'}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-xs text-gray-500">
                          {h.description || '—'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* UPGRADED RESPONSIVE APPLY LEAVE MODAL */}
      {/* ========================================================================= */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-gray-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-6 pb-4 border-b border-gray-150 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Apply for Leave</h3>
                  <p className="text-xs text-gray-400 font-medium">
                    Available Annual Balance: <span className="font-bold text-emerald-600">{annualRemaining} Days</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsApplyModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleApply} className="p-6 space-y-4 overflow-y-auto">
              {/* API Error Notification */}
              {formErrors.api && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-700 font-semibold">
                  <AlertTriangle size={15} className="shrink-0" />
                  <span>{formErrors.api}</span>
                </div>
              )}

              {/* Leave Type */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                  Leave Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.leaveType}
                  onChange={(e) => {
                    setFormData({ ...formData, leaveType: e.target.value });
                    if (formErrors.leaveType) setFormErrors({ ...formErrors, leaveType: null });
                  }}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-250 rounded-xl text-xs font-bold text-gray-800 outline-none focus:bg-white focus:border-blue-500 transition-all cursor-pointer"
                >
                  {LEAVE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {formErrors.leaveType && (
                  <span className="text-[11px] text-rose-500 font-semibold block mt-1">
                    {formErrors.leaveType}
                  </span>
                )}
              </div>

              {/* Start Date & End Date Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                    Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => {
                      setFormData({ ...formData, startDate: e.target.value });
                      if (formErrors.startDate) setFormErrors({ ...formErrors, startDate: null });
                    }}
                    className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-xs font-bold text-gray-800 outline-none focus:bg-white transition-all ${
                      formErrors.startDate ? 'border-rose-400 bg-rose-50/20' : 'border-gray-250 focus:border-blue-500'
                    }`}
                  />
                  {formErrors.startDate && (
                    <span className="text-[11px] text-rose-500 font-semibold block mt-1">
                      {formErrors.startDate}
                    </span>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                    End Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    min={formData.startDate || undefined}
                    value={formData.endDate}
                    onChange={(e) => {
                      setFormData({ ...formData, endDate: e.target.value });
                      if (formErrors.endDate) setFormErrors({ ...formErrors, endDate: null });
                    }}
                    className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-xs font-bold text-gray-800 outline-none focus:bg-white transition-all ${
                      formErrors.endDate ? 'border-rose-400 bg-rose-50/20' : 'border-gray-250 focus:border-blue-500'
                    }`}
                  />
                  {formErrors.endDate && (
                    <span className="text-[11px] text-rose-500 font-semibold block mt-1">
                      {formErrors.endDate}
                    </span>
                  )}
                </div>
              </div>

              {/* Live Requested Days Badge & Calculation Feedback */}
              {requestedDayCount > 0 && (
                <div className="p-3 bg-blue-50/60 border border-blue-150 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock size={15} className="text-blue-600" />
                    <span className="text-xs font-bold text-gray-800">
                      Calculated Duration:
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-blue-700 bg-white border border-blue-200 px-2.5 py-0.5 rounded-lg">
                    {requestedDayCount} {requestedDayCount === 1 ? 'Calendar Day' : 'Calendar Days'}
                  </span>
                </div>
              )}

              {/* Balance Overdraft Warning */}
              {formErrors.balanceWarning && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-800">
                  <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
                  <span className="font-semibold">{formErrors.balanceWarning}</span>
                </div>
              )}

              {/* Reason */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                  Reason for Time Off <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows="3"
                  placeholder="State the reason for your time-off request clearly..."
                  value={formData.reason}
                  onChange={(e) => {
                    setFormData({ ...formData, reason: e.target.value });
                    if (formErrors.reason) setFormErrors({ ...formErrors, reason: null });
                  }}
                  className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-xs font-medium text-gray-800 outline-none focus:bg-white transition-all ${
                    formErrors.reason ? 'border-rose-400 bg-rose-50/20' : 'border-gray-250 focus:border-blue-500'
                  }`}
                />
                {formErrors.reason && (
                  <span className="text-[11px] text-rose-500 font-semibold block mt-1">
                    {formErrors.reason}
                  </span>
                )}
              </div>

              {/* Modal Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsApplyModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:scale-[1.01] cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting Application...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeLeaves;

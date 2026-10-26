import React, { useEffect, useState } from 'react';
import {
    CalendarDays,
    Clock,
    CheckCircle2,
    XCircle,
    Search,
    Filter,
    FileText,
    Building2,
    User,
    X,
    AlertCircle,
    Check,
    Briefcase,
    Sparkles,
    Calendar,
    ArrowUpRight,
    Settings,
    DollarSign,
    AlertTriangle,
    Eye,
    TrendingDown,
    Layers,
    RotateCcw
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import {
    approveLeave,
    getAllLeaves,
    rejectLeave,
    getLeavePolicy,
    updateLeavePolicy,
    getAdminExcessLeaveSummary
} from '../../../store/leaves/LeaveThunk';
import { getDepartment } from '../../../store/department/DepartmentThunk';
import Pagination from '../../../components/common/Pagination';

const LEAVE_TYPES = ['Sick Leave', 'Casual Leave', 'Paid Leave', 'Unpaid Leave'];

const LeavesDashboard = () => {
    const dispatch = useDispatch();
    const API = import.meta.env.VITE_API_IMAGE;

    const { leaves, loading, leavePolicy, adminExcessLeave } = useSelector((s) => s.leave);
    const { department } = useSelector((s) => s.department || { department: [] });

    // Active Tab: 'applications' | 'excess-ledger'
    const [activeTab, setActiveTab] = useState('applications');

    // Search and filters for Applications Tab
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDept, setSelectedDept] = useState('All');
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [selectedType, setSelectedType] = useState('All');
    const [toast, setToast] = useState(null);

    // Month & Year selection for Excess Ledger
    const now = new Date();
    const [ledgerMonth, setLedgerMonth] = useState(now.getMonth() + 1);
    const [ledgerYear, setLedgerYear] = useState(now.getFullYear());
    const [ledgerSearch, setLedgerSearch] = useState('');
    const [ledgerDept, setLedgerDept] = useState('All');

    // Pagination state for Applications
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Pagination state for Ledger
    const [ledgerPage, setLedgerPage] = useState(1);
    const [ledgerPageSize, setLedgerPageSize] = useState(10);

    // Modal state for review
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [reviewingRecord, setReviewingRecord] = useState(null);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Modal state for Leave Policy & Divisor config
    const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
    const [policyForm, setPolicyForm] = useState({
        payrollDivisor: 26,
        annualLeaveQuotaDefault: 24,
        salaryBasis: 'gross',
        name: 'Default Leave & Excess Deduction Policy',
        description: 'Approved leave exceeding monthly entitlement is deducted from payroll at daily salary rate.'
    });

    // Modal state for inspecting employee excess leave details
    const [selectedAuditEmployee, setSelectedAuditEmployee] = useState(null);

    useEffect(() => {
        dispatch(getAllLeaves());
        dispatch(getDepartment());
        dispatch(getLeavePolicy());
    }, [dispatch]);

    useEffect(() => {
        if (activeTab === 'excess-ledger') {
            dispatch(getAdminExcessLeaveSummary({
                month: ledgerMonth,
                year: ledgerYear,
                department: ledgerDept,
                search: ledgerSearch
            }));
        }
    }, [dispatch, activeTab, ledgerMonth, ledgerYear, ledgerDept, ledgerSearch]);

    useEffect(() => {
        if (leavePolicy) {
            setPolicyForm({
                payrollDivisor: leavePolicy.payrollDivisor ?? 26,
                annualLeaveQuotaDefault: leavePolicy.annualLeaveQuotaDefault ?? 24,
                salaryBasis: leavePolicy.salaryBasis || 'gross',
                name: leavePolicy.name || 'Default Leave & Excess Deduction Policy',
                description: leavePolicy.description || ''
            });
        }
    }, [leavePolicy]);

    // Trigger toast notification
    const showNotification = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Calculate core metrics for applications
    const totalRequests = leaves?.length || 0;
    const pendingRequests = leaves?.filter(r => r.status === 'Pending').length || 0;
    const approvedRequests = leaves?.filter(r => r.status === 'Approved').length || 0;
    const rejectedRequests = leaves?.filter(r => r.status === 'Rejected').length || 0;

    // Filter applications
    const filteredRecords = (leaves || []).filter(rec => {
        const empName = rec.employeeId?.userId?.name || rec.name || '';
        const empId = rec.employeeId?.employeeId || rec.employeeId || '';
        const empDesig = rec.employeeId?.designation || rec.designation || '';
        const deptName = rec.employeeId?.department?.dep_name || rec.department || '';

        const matchesSearch =
            empName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            empId.toLowerCase().includes(searchQuery.toLowerCase()) ||
            empDesig.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesDept = selectedDept === 'All' || deptName === selectedDept;
        const matchesStatus = selectedStatus === 'All' || rec.status === selectedStatus;
        const matchesType = selectedType === 'All' || rec.leaveType === selectedType;

        return matchesSearch && matchesDept && matchesStatus && matchesType;
    });

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, selectedDept, selectedStatus, selectedType]);

    const paginatedRecords = filteredRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    // Ledger records & stats
    const ledgerStats = adminExcessLeave?.stats || {
        totalEmployeesTracked: 0,
        totalEmployeesWithExcess: 0,
        totalExcessDays: 0,
        totalEstimatedDeductions: 0,
        totalDeductedInPayroll: 0
    };
    const ledgerSummaries = adminExcessLeave?.employeeSummaries || [];
    const paginatedLedger = ledgerSummaries.slice((ledgerPage - 1) * ledgerPageSize, ledgerPage * ledgerPageSize);

    // Format dates nicely
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val || 0);
    };

    // Open review modal
    const handleReviewClick = (record) => {
        setReviewingRecord(record);
        setComment(record.adminComment || '');
        setIsReviewModalOpen(true);
    };

    // Process leave decision (Approve/Reject)
    const handleProcessDecision = async (decisionStatus) => {
        if (!reviewingRecord) return;
        setIsSubmitting(true);
        try {
            if (decisionStatus === 'Approved') {
                await dispatch(approveLeave({ id: reviewingRecord._id, adminComment: comment })).unwrap();
            } else {
                await dispatch(rejectLeave({ id: reviewingRecord._id, adminComment: comment })).unwrap();
            }

            showNotification(`Leave request for ${reviewingRecord.employeeId?.userId?.name || 'Employee'} marked as ${decisionStatus.toLowerCase()}!`);
            setIsReviewModalOpen(false);
            setReviewingRecord(null);
            dispatch(getAllLeaves());
            if (activeTab === 'excess-ledger') {
                dispatch(getAdminExcessLeaveSummary({ month: ledgerMonth, year: ledgerYear }));
            }
        } catch (error) {
            showNotification(error?.message || 'Failed to update leave status', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSavePolicy = async (e) => {
        e.preventDefault();
        try {
            await dispatch(updateLeavePolicy(policyForm)).unwrap();
            showNotification('Leave & Divisor Policy updated successfully!');
            setIsPolicyModalOpen(false);
            if (activeTab === 'excess-ledger') {
                dispatch(getAdminExcessLeaveSummary({ month: ledgerMonth, year: ledgerYear }));
            }
        } catch (error) {
            showNotification(error?.message || 'Failed to update policy', 'error');
        }
    };

    const getProfileImage = (profileImage) => {
        if (!profileImage) return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80';
        if (profileImage.startsWith('http') || profileImage.startsWith('data:')) return profileImage;
        return `${API}/${profileImage}`;
    };

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">

            {/* TOAST FEEDBACK */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
                    {toast.type === 'success' ? (
                        <CheckCircle2 size={18} className="text-emerald-400" />
                    ) : (
                        <AlertCircle size={18} className="text-red-400" />
                    )}
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}

            {/* HEADER */}
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200/80 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <span>Leave & Excess Deduction Management</span>
                        <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-0.5 rounded-full font-bold border border-blue-100">
                            HR Portal
                        </span>
                    </h1>
                    <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
                        Authorize employee leaves, configure payroll divisors, and audit excess-leave salary deductions.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsPolicyModalOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                    >
                        <Settings size={15} className="text-blue-600" />
                        <span>Policy & Divisor ({leavePolicy?.payrollDivisor ?? 26}d)</span>
                    </button>
                </div>
            </header>

            {/* TAB SELECTOR */}
            <section className="pt-6">
                <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
                    <button
                        onClick={() => setActiveTab('applications')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                            activeTab === 'applications'
                                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                        }`}
                    >
                        <FileText size={14} />
                        <span>Leave Applications ({leaves?.length || 0})</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('excess-ledger')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                            activeTab === 'excess-ledger'
                                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                        }`}
                    >
                        <TrendingDown size={14} />
                        <span>Monthly Entitlement & Excess Deduction Ledger</span>
                    </button>
                </div>
            </section>

            {/* TAB 1: LEAVE APPLICATIONS */}
            {activeTab === 'applications' && (
                <>
                    {/* CORE METRICS SUMMARY CARDS */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
                        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md transition-all">
                            <div className="space-y-1">
                                <span className="text-xs font-semibold text-gray-400 block">Total Requests</span>
                                <span className="text-2xl font-extrabold text-gray-900 block tracking-tight">{totalRequests}</span>
                                <span className="text-[10px] text-gray-500 font-medium block">All Recorded Filings</span>
                            </div>
                            <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl border border-blue-100/50">
                                <CalendarDays size={20} />
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md transition-all">
                            <div className="space-y-1">
                                <span className="text-xs font-semibold text-gray-400 block">Pending Review</span>
                                <span className="text-2xl font-extrabold text-amber-600 block tracking-tight">{pendingRequests}</span>
                                <span className="text-[10px] text-amber-700 font-medium block">Action Required</span>
                            </div>
                            <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl border border-amber-100/50">
                                <Clock size={20} />
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md transition-all">
                            <div className="space-y-1">
                                <span className="text-xs font-semibold text-gray-400 block">Approved</span>
                                <span className="text-2xl font-extrabold text-emerald-600 block tracking-tight">{approvedRequests}</span>
                                <span className="text-[10px] text-emerald-700 font-medium block">Authorized Absences</span>
                            </div>
                            <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl border border-emerald-100/50">
                                <CheckCircle2 size={20} />
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md transition-all">
                            <div className="space-y-1">
                                <span className="text-xs font-semibold text-gray-400 block">Rejected</span>
                                <span className="text-2xl font-extrabold text-rose-600 block tracking-tight">{rejectedRequests}</span>
                                <span className="text-[10px] text-rose-700 font-medium block">Declined Inquiries</span>
                            </div>
                            <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl border border-rose-100/50">
                                <XCircle size={20} />
                            </div>
                        </div>
                    </section>

                    {/* APPLICATIONS TABLE SECTION */}
                    <section className="pt-6">
                        <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col">
                            {/* Filter Bar */}
                            <div className="p-4 sm:p-5 border-b border-gray-150 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white">
                                <div className="relative flex-1 max-w-sm">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                                    <input
                                        type="text"
                                        placeholder="Search by employee name or ID..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 outline-none focus:bg-white focus:border-blue-500 transition-all"
                                    />
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-2.5 py-1.5 rounded-xl text-xs">
                                        <Building2 size={13} className="text-gray-400" />
                                        <select
                                            value={selectedDept}
                                            onChange={(e) => setSelectedDept(e.target.value)}
                                            className="bg-transparent border-none text-gray-700 font-medium focus:ring-0 cursor-pointer"
                                        >
                                            <option value="All">All Departments</option>
                                            {(department || []).map(d => (
                                                <option key={d._id} value={d.dep_name}>{d.dep_name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-2.5 py-1.5 rounded-xl text-xs">
                                        <Filter size={13} className="text-gray-400" />
                                        <select
                                            value={selectedStatus}
                                            onChange={(e) => setSelectedStatus(e.target.value)}
                                            className="bg-transparent border-none text-gray-700 font-medium focus:ring-0 cursor-pointer"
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
                            <div className="overflow-x-auto w-full">
                                <table className="w-full text-left border-collapse min-w-[850px]">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                            <th className="py-4 px-6">Employee</th>
                                            <th className="py-4 px-6">Leave Type</th>
                                            <th className="py-4 px-6">Duration</th>
                                            <th className="py-4 px-6">Dates</th>
                                            <th className="py-4 px-6">Status</th>
                                            <th className="py-4 px-6 text-right w-44">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-150">
                                        {loading ? (
                                            <tr>
                                                <td colSpan="6" className="py-8 text-center text-sm text-gray-400">
                                                    Loading applications...
                                                </td>
                                            </tr>
                                        ) : paginatedRecords.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="py-12 text-center text-sm text-gray-400 font-medium">
                                                    No leave records matched your filters.
                                                </td>
                                            </tr>
                                        ) : (
                                            paginatedRecords.map((r) => {
                                                const empName = r.employeeId?.userId?.name || 'Staff';
                                                const empId = r.employeeId?.employeeId || 'EMP';
                                                const deptName = r.employeeId?.department?.dep_name || 'General';

                                                return (
                                                    <tr key={r._id} className="hover:bg-gray-50/50 transition-colors">
                                                        <td className="py-4 px-6">
                                                            <div className="flex items-center gap-3">
                                                                <img
                                                                    src={getProfileImage(r.employeeId?.userId?.profileImage)}
                                                                    alt={empName}
                                                                    className="w-8 h-8 rounded-full object-cover border border-gray-200"
                                                                />
                                                                <div>
                                                                    <span className="text-sm font-bold text-gray-900 block">{empName}</span>
                                                                    <span className="text-xs text-gray-400 font-mono">{empId} • {deptName}</span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-6">
                                                            <span className="inline-block px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                                                                {r.leaveType}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-6 text-sm font-bold text-gray-900 font-mono">
                                                            {r.totalDays} Day{r.totalDays > 1 ? 's' : ''}
                                                        </td>
                                                        <td className="py-4 px-6 text-xs text-gray-500 font-medium">
                                                            {formatDate(r.startDate)} → {formatDate(r.endDate)}
                                                        </td>
                                                        <td className="py-4 px-6">
                                                            <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border ${
                                                                r.status === 'Approved'
                                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                    : r.status === 'Pending'
                                                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                                            }`}>
                                                                {r.status}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-6 text-right">
                                                            {r.status === 'Pending' ? (
                                                                <button
                                                                    onClick={() => handleReviewClick(r)}
                                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-all cursor-pointer"
                                                                >
                                                                    <CheckCircle2 size={13} />
                                                                    <span>Review</span>
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    onClick={() => handleReviewClick(r)}
                                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl transition-all cursor-pointer"
                                                                >
                                                                    <Eye size={13} />
                                                                    <span>Details</span>
                                                                </button>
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
                                totalRecords={filteredRecords.length}
                                pageSize={pageSize}
                                onPageChange={(p) => setCurrentPage(p)}
                                onPageSizeChange={(s) => setPageSize(s)}
                            />
                        </div>
                    </section>
                </>
            )}

            {/* TAB 2: MONTHLY ENTITLEMENT & EXCESS DEDUCTION LEDGER */}
            {activeTab === 'excess-ledger' && (
                <>
                    {/* Period Selector & Policy Info Banner */}
                    <div className="mt-6 bg-linear-to-r from-blue-900 to-indigo-900 rounded-2xl p-6 text-white shadow-md">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-300 bg-blue-800/60 px-2.5 py-1 rounded-full border border-blue-700">
                                    Authoritative Payroll Daily-Rate Policy
                                </span>
                                <h2 className="text-xl font-black mt-2 text-white">
                                    Monthly Entitlement & Excess Deduction Ledger
                                </h2>
                                <p className="text-xs text-blue-200 font-medium mt-1">
                                    Monthly paid entitlement = Annual Quota / 12 ({((leavePolicy?.annualLeaveQuotaDefault ?? 24) / 12).toFixed(1)} days/mo). Excess approved days are deducted from payroll @ Daily Rate (Salary / {leavePolicy?.payrollDivisor ?? 26} payable days).
                                </p>
                            </div>

                            {/* Month & Year Controls */}
                            <div className="flex items-center gap-2 bg-white/10 p-2 rounded-xl backdrop-blur-xs border border-white/20">
                                <select
                                    value={ledgerMonth}
                                    onChange={(e) => setLedgerMonth(Number(e.target.value))}
                                    className="bg-blue-950 text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-blue-700 focus:outline-none cursor-pointer"
                                >
                                    {[
                                        'January', 'February', 'March', 'April', 'May', 'June',
                                        'July', 'August', 'September', 'October', 'November', 'December'
                                    ].map((mName, idx) => (
                                        <option key={idx + 1} value={idx + 1}>{mName}</option>
                                    ))}
                                </select>
                                <select
                                    value={ledgerYear}
                                    onChange={(e) => setLedgerYear(Number(e.target.value))}
                                    className="bg-blue-950 text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-blue-700 focus:outline-none cursor-pointer"
                                >
                                    {[2025, 2026, 2027].map(yr => (
                                        <option key={yr} value={yr}>{yr}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* LEDGER KPI CARDS */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
                        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                            <div className="space-y-1">
                                <span className="text-xs font-semibold text-gray-400 block">Employees Tracked</span>
                                <span className="text-2xl font-extrabold text-gray-900 block tracking-tight">
                                    {ledgerStats.totalEmployeesTracked}
                                </span>
                                <span className="text-[10px] text-gray-500 font-medium block">Active Workforce</span>
                            </div>
                            <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl border border-blue-100">
                                <User size={20} />
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                            <div className="space-y-1">
                                <span className="text-xs font-semibold text-gray-400 block">Exceeding Entitlement</span>
                                <span className="text-2xl font-extrabold text-rose-600 block tracking-tight">
                                    {ledgerStats.totalEmployeesWithExcess}
                                </span>
                                <span className="text-[10px] text-rose-700 font-medium block">Subject to Salary Deductions</span>
                            </div>
                            <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl border border-rose-100">
                                <AlertTriangle size={20} />
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                            <div className="space-y-1">
                                <span className="text-xs font-semibold text-gray-400 block">Excess Unpaid Days</span>
                                <span className="text-2xl font-extrabold text-amber-600 block tracking-tight">
                                    {ledgerStats.totalExcessDays} <span className="text-xs font-semibold text-gray-500">Days</span>
                                </span>
                                <span className="text-[10px] text-amber-700 font-medium block">Beyond Monthly Paid Quota</span>
                            </div>
                            <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl border border-amber-100">
                                <Clock size={20} />
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                            <div className="space-y-1">
                                <span className="text-xs font-semibold text-gray-400 block">Total Excess Deductions</span>
                                <span className="text-2xl font-extrabold text-rose-600 block tracking-tight">
                                    {formatCurrency(ledgerStats.totalEstimatedDeductions)}
                                </span>
                                <span className="text-[10px] text-emerald-700 font-medium block">
                                    {formatCurrency(ledgerStats.totalDeductedInPayroll)} Finalized in Payroll
                                </span>
                            </div>
                            <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl border border-rose-100">
                                <DollarSign size={20} />
                            </div>
                        </div>
                    </section>

                    {/* LEDGER TABLE */}
                    <section className="pt-6">
                        <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col">
                            {/* Filter Bar */}
                            <div className="p-4 sm:p-5 border-b border-gray-150 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white">
                                <div className="relative flex-1 max-w-sm">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                                    <input
                                        type="text"
                                        placeholder="Search by employee name or ID..."
                                        value={ledgerSearch}
                                        onChange={(e) => setLedgerSearch(e.target.value)}
                                        className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 outline-none focus:bg-white focus:border-blue-500 transition-all"
                                    />
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-2.5 py-1.5 rounded-xl text-xs">
                                        <Building2 size={13} className="text-gray-400" />
                                        <select
                                            value={ledgerDept}
                                            onChange={(e) => setLedgerDept(e.target.value)}
                                            className="bg-transparent border-none text-gray-700 font-medium focus:ring-0 cursor-pointer"
                                        >
                                            <option value="All">All Departments</option>
                                            {(department || []).map(d => (
                                                <option key={d._id} value={d.dep_name}>{d.dep_name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Table */}
                            <div className="overflow-x-auto w-full">
                                <table className="w-full text-left border-collapse min-w-[950px]">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                            <th className="py-4 px-6">Employee</th>
                                            <th className="py-4 px-6">Annual Quota</th>
                                            <th className="py-4 px-6">Monthly Paid Quota</th>
                                            <th className="py-4 px-6">Approved Days</th>
                                            <th className="py-4 px-6">Paid Days</th>
                                            <th className="py-4 px-6">Excess / Unpaid</th>
                                            <th className="py-4 px-6">Daily Rate</th>
                                            <th className="py-4 px-6">Salary Deduction</th>
                                            <th className="py-4 px-6">Payroll Status</th>
                                            <th className="py-4 px-6 text-right">Details</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-150">
                                        {paginatedLedger.length === 0 ? (
                                            <tr>
                                                <td colSpan="10" className="py-12 text-center text-sm text-gray-400 font-medium">
                                                    No employees recorded for this period.
                                                </td>
                                            </tr>
                                        ) : (
                                            paginatedLedger.map((item) => (
                                                <tr key={item.employee._id} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="py-4 px-6">
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-bold text-gray-900">{item.employee.name}</span>
                                                            <span className="text-xs text-gray-400 font-mono">{item.employee.employeeId} • {item.employee.department}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-4 px-6 text-xs font-mono text-gray-700">
                                                        {item.annualQuota} Days
                                                    </td>
                                                    <td className="py-4 px-6 text-xs font-mono font-bold text-blue-600">
                                                        {item.monthlyEntitlement} Days
                                                    </td>
                                                    <td className="py-4 px-6 text-xs font-mono font-bold text-gray-900">
                                                        {item.totalApprovedDaysInMonth} Days
                                                    </td>
                                                    <td className="py-4 px-6 text-xs font-mono text-emerald-600 font-bold">
                                                        {item.paidDaysInMonth} Days
                                                    </td>
                                                    <td className="py-4 px-6">
                                                        {item.excessDaysInMonth > 0 ? (
                                                            <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                                                                {item.excessDaysInMonth} Days
                                                            </span>
                                                        ) : (
                                                            <span className="text-xs font-mono text-gray-400">0</span>
                                                        )}
                                                    </td>
                                                    <td className="py-4 px-6 text-xs font-mono text-gray-600">
                                                        ₹{item.dailyRate}/d
                                                    </td>
                                                    <td className="py-4 px-6 text-sm font-bold font-mono">
                                                        {item.totalExcessDeduction > 0 ? (
                                                            <span className="text-rose-600">
                                                                -{formatCurrency(item.totalExcessDeduction)}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400">₹0</span>
                                                        )}
                                                    </td>
                                                    <td className="py-4 px-6">
                                                        <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border ${
                                                            item.isDeductedInPayroll
                                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                : item.totalExcessDeduction > 0
                                                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                                : 'bg-gray-50 text-gray-600 border-gray-200'
                                                        }`}>
                                                            {item.isDeductedInPayroll ? 'Deducted in Payroll' : item.totalExcessDeduction > 0 ? 'Pending Payroll' : 'No Deductions'}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-6 text-right">
                                                        <button
                                                            onClick={() => setSelectedAuditEmployee(item)}
                                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-all cursor-pointer"
                                                        >
                                                            <Eye size={12} />
                                                            <span>Audit</span>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <Pagination
                                currentPage={ledgerPage}
                                totalRecords={ledgerSummaries.length}
                                pageSize={ledgerPageSize}
                                onPageChange={(p) => setLedgerPage(p)}
                                onPageSizeChange={(s) => setLedgerPageSize(s)}
                            />
                        </div>
                    </section>
                </>
            )}

            {/* POLICY & DIVISOR CONFIGURATION MODAL */}
            {isPolicyModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-xs">
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-150 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-6 pb-4 border-b border-gray-150">
                            <div className="flex items-center gap-2.5">
                                <Settings size={18} className="text-blue-600" />
                                <h3 className="text-base font-bold text-gray-900">Configure Leave & Excess Divisor Policy</h3>
                            </div>
                            <button
                                onClick={() => setIsPolicyModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSavePolicy} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                    Payroll Divisor (Working Days Per Month)
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    max="31"
                                    required
                                    value={policyForm.payrollDivisor}
                                    onChange={(e) => setPolicyForm({ ...policyForm, payrollDivisor: Number(e.target.value) })}
                                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 font-mono font-bold"
                                />
                                <p className="text-[11px] text-gray-400 mt-1">
                                    Default is 26 payable days per month. Daily deduction rate = Monthly Salary ÷ Divisor.
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                    Annual Leave Quota Default
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    required
                                    value={policyForm.annualLeaveQuotaDefault}
                                    onChange={(e) => setPolicyForm({ ...policyForm, annualLeaveQuotaDefault: Number(e.target.value) })}
                                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 font-mono font-bold"
                                />
                                <p className="text-[11px] text-gray-400 mt-1">
                                    Default is 24 days/year (yields 2.0 paid days/month).
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                    Salary Basis for Daily Rate
                                </label>
                                <select
                                    value={policyForm.salaryBasis}
                                    onChange={(e) => setPolicyForm({ ...policyForm, salaryBasis: e.target.value })}
                                    className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 font-medium cursor-pointer"
                                >
                                    <option value="gross">Gross Salary / Monthly CTC</option>
                                    <option value="basic">Basic Salary Component Only</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                    Policy Description
                                </label>
                                <textarea
                                    rows="2"
                                    value={policyForm.description}
                                    onChange={(e) => setPolicyForm({ ...policyForm, description: e.target.value })}
                                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 text-gray-700"
                                />
                            </div>

                            <div className="pt-3 border-t border-gray-150 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsPolicyModalOpen(false)}
                                    className="flex-1 py-2 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-xs"
                                >
                                    Save Policy
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* EMPLOYEE AUDIT BREAKDOWN MODAL */}
            {selectedAuditEmployee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-xs">
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-150 max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-6 pb-4 border-b border-gray-150 bg-gray-50/50">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">
                                    Leave & Deduction Audit: {selectedAuditEmployee.employee.name}
                                </h3>
                                <p className="text-xs text-gray-400 font-mono mt-0.5">
                                    {selectedAuditEmployee.employee.employeeId} • {selectedAuditEmployee.month}/{selectedAuditEmployee.year}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedAuditEmployee(null)}
                                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/60">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Entitlement</span>
                                    <span className="text-base font-extrabold text-blue-600 block mt-0.5">
                                        {selectedAuditEmployee.monthlyEntitlement} d
                                    </span>
                                </div>
                                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/60">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Approved Days</span>
                                    <span className="text-base font-extrabold text-gray-900 block mt-0.5">
                                        {selectedAuditEmployee.totalApprovedDaysInMonth} d
                                    </span>
                                </div>
                                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/60">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Paid Days</span>
                                    <span className="text-base font-extrabold text-emerald-600 block mt-0.5">
                                        {selectedAuditEmployee.paidDaysInMonth} d
                                    </span>
                                </div>
                                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200/60">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Excess Days</span>
                                    <span className="text-base font-extrabold text-rose-600 block mt-0.5">
                                        {selectedAuditEmployee.excessDaysInMonth} d
                                    </span>
                                </div>
                            </div>

                            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-between text-xs">
                                <div>
                                    <span className="text-gray-600 font-medium">Daily Salary Rate (Salary ÷ {selectedAuditEmployee.payrollDivisor}):</span>
                                    <span className="font-bold text-gray-900 ml-1 font-mono">₹{selectedAuditEmployee.dailyRate}/day</span>
                                </div>
                                <div>
                                    <span className="text-gray-600 font-medium">Total Deduction:</span>
                                    <span className="font-extrabold text-rose-600 ml-1 font-mono">
                                        -{formatCurrency(selectedAuditEmployee.totalExcessDeduction)}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                                    Itemized Approved Leaves This Month
                                </h4>
                                {selectedAuditEmployee.items?.length === 0 ? (
                                    <p className="text-xs text-gray-400 italic">No approved leave requests for this month.</p>
                                ) : (
                                    <div className="space-y-2 max-h-48 overflow-y-auto">
                                        {selectedAuditEmployee.items.map((it, idx) => (
                                            <div key={idx} className="p-2.5 rounded-xl border border-gray-200 text-xs flex items-center justify-between">
                                                <div>
                                                    <span className="font-bold text-gray-800">{it.leaveType}</span>
                                                    <span className="text-gray-400 ml-2">({formatDate(it.startDate)} → {formatDate(it.endDate)})</span>
                                                    <div className="text-[11px] text-gray-500 mt-0.5">
                                                        Days in Month: {it.daysInMonth}d • Paid: {it.paidDays}d • Excess: {it.excessDays}d
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <span className="font-mono font-bold text-rose-600">
                                                        -{formatCurrency(it.deductionAmount)}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-4 border-t border-gray-150 text-right">
                            <button
                                onClick={() => setSelectedAuditEmployee(null)}
                                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* REVIEW MODAL FOR LEAVE APPROVAL */}
            {isReviewModalOpen && reviewingRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-xs">
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-150 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-6 pb-4 border-b border-gray-150">
                            <h3 className="text-base font-bold text-gray-900">
                                Review Leave Request: {reviewingRecord.employeeId?.userId?.name || 'Employee'}
                            </h3>
                            <button
                                onClick={() => setIsReviewModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="p-3 bg-gray-50 rounded-xl border border-gray-150 flex items-center justify-between text-xs">
                                <div>
                                    <span className="text-gray-500 font-medium">Type:</span>
                                    <span className="font-bold text-gray-900 ml-1">{reviewingRecord.leaveType}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500 font-medium">Duration:</span>
                                    <span className="font-bold text-blue-600 ml-1 font-mono">{reviewingRecord.totalDays} Day(s)</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                                    Reason Provided
                                </label>
                                <div className="p-3 bg-gray-50 rounded-xl border border-gray-150 text-xs text-gray-700 italic">
                                    "{reviewingRecord.reason}"
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                                    Admin Response / Note (Optional)
                                </label>
                                <textarea
                                    rows="2"
                                    placeholder="Add feedback or conditions..."
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 font-medium text-gray-800"
                                />
                            </div>
                        </div>

                        <div className="p-6 pt-3 border-t border-gray-150 flex gap-3">
                            <button
                                disabled={isSubmitting}
                                onClick={() => handleProcessDecision('Rejected')}
                                className="flex-1 py-2.5 px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                                <XCircle size={15} />
                                <span>Reject Request</span>
                            </button>

                            <button
                                disabled={isSubmitting}
                                onClick={() => handleProcessDecision('Approved')}
                                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm shadow-emerald-600/20 cursor-pointer"
                            >
                                <Check size={15} />
                                <span>{isSubmitting ? 'Processing...' : 'Approve Request'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default LeavesDashboard;
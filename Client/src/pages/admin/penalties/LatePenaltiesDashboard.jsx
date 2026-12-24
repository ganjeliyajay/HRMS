import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    AlertTriangle,
    ShieldAlert,
    Clock,
    Users,
    CheckCircle2,
    XCircle,
    Search,
    Filter,
    Settings,
    RefreshCw,
    Sliders,
    Eye,
    RotateCcw,
    Calendar,
    Building2,
    Wallet,
    Info,
    ChevronRight,
    X,
    FileText
} from 'lucide-react';
import {
    getAdminLateTracking,
    getAdminLatePenalties,
    waivePenalty,
    getLatePolicy,
    updateLatePolicy
} from '../../../store/attendance/AttendanceThunk';
import { getDepartment } from '../../../store/department/DepartmentThunk';
import Pagination from '../../../components/common/Pagination';

const LatePenaltiesDashboard = () => {
    const dispatch = useDispatch();

    const {
        adminLateTracking,
        adminLatePenalties,
        latePolicy,
        att_loading
    } = useSelector((state) => state.attendance);
    const { department: departments } = useSelector((state) => state.department);

    // Selected Month & Year (Default to current)
    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

    // View Mode: 'employees' or 'incidents'
    const [viewMode, setViewMode] = useState('employees');

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('All');
    const [selectedStatus, setSelectedStatus] = useState('All');

    // Pagination
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Modals
    const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
    const [policyForm, setPolicyForm] = useState({
        monthlyGraceLimit: 3,
        penaltyType: 'warning',
        penaltyAmount: 0,
        description: ''
    });

    const [selectedPenalty, setSelectedPenalty] = useState(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

    const [waiveModalData, setWaiveModalData] = useState(null);
    const [waiverReason, setWaiverReason] = useState('');
    const [isSubmittingWaive, setIsSubmittingWaive] = useState(false);

    const [toast, setToast] = useState(null);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    // Load initial data
    const refreshData = useCallback(() => {
        dispatch(getAdminLateTracking({ month: selectedMonth, year: selectedYear }));
        dispatch(getAdminLatePenalties({
            month: selectedMonth,
            year: selectedYear,
            status: selectedStatus,
            department: selectedDepartment,
            search: searchTerm,
            page,
            limit: pageSize
        }));
        dispatch(getLatePolicy());
        dispatch(getDepartment());
    }, [dispatch, selectedMonth, selectedYear, selectedStatus, selectedDepartment, searchTerm, page, pageSize]);

    useEffect(() => {
        refreshData();
    }, [refreshData]);

    // Populate policy form when latePolicy loads
    useEffect(() => {
        if (latePolicy) {
            setPolicyForm({
                monthlyGraceLimit: latePolicy.monthlyGraceLimit ?? 3,
                penaltyType: latePolicy.penaltyType || 'warning',
                penaltyAmount: latePolicy.penaltyAmount || 0,
                description: latePolicy.description || ''
            });
        }
    }, [latePolicy]);

    // Handle policy update
    const handleSavePolicy = async (e) => {
        e.preventDefault();
        try {
            const limit = Number(policyForm.monthlyGraceLimit);
            const amt = Number(policyForm.penaltyAmount);

            if (isNaN(limit) || limit < 0) {
                showToast('Monthly grace limit must be 0 or higher', 'error');
                return;
            }
            if (policyForm.penaltyType === 'monetary_deduction' && (isNaN(amt) || amt < 0)) {
                showToast('Penalty amount must be 0 or higher', 'error');
                return;
            }

            await dispatch(updateLatePolicy({
                monthlyGraceLimit: limit,
                penaltyType: policyForm.penaltyType,
                penaltyAmount: amt,
                description: policyForm.description
            })).unwrap();

            showToast('Late attendance policy updated successfully!');
            setIsPolicyModalOpen(false);
            refreshData();
        } catch (err) {
            showToast(err?.message || 'Failed to update policy', 'error');
        }
    };

    // Handle penalty waiver
    const handleConfirmWaive = async () => {
        if (!waiverReason.trim()) {
            showToast('Please provide a legitimate reason for administrative audit log', 'error');
            return;
        }
        try {
            setIsSubmittingWaive(true);
            await dispatch(waivePenalty({
                id: waiveModalData._id,
                waiverReason: waiverReason.trim()
            })).unwrap();

            showToast('Penalty waived successfully!');
            setWaiveModalData(null);
            setWaiverReason('');
            refreshData();
        } catch (err) {
            showToast(err?.message || 'Failed to waive penalty', 'error');
        } finally {
            setIsSubmittingWaive(false);
        }
    };

    const monthNames = [
        '', 'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    // Filter employee summaries
    const selectedDeptObj = (departments || []).find((d) => d._id === selectedDepartment);
    const trackingList = adminLateTracking?.tracking || [];
    const filteredTracking = trackingList.filter((item) => {
        const matchesSearch =
            !searchTerm ||
            item.employee?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.employee?.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.employee?.email?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDept =
            selectedDepartment === 'All' ||
            item.employee?.department === selectedDepartment ||
            (selectedDeptObj && item.employee?.department === selectedDeptObj.dep_name);

        const matchesStatus =
            selectedStatus === 'All' ||
            (selectedStatus === 'Exceeded' && item.lateCount > (adminLateTracking?.allowedGraceLimit ?? 3)) ||
            (selectedStatus === 'Good' && item.lateCount <= (adminLateTracking?.allowedGraceLimit ?? 3));

        return matchesSearch && matchesDept && matchesStatus;
    });

    const paginatedEmployees = filteredTracking.slice((page - 1) * pageSize, page * pageSize);

    const stats = adminLateTracking?.stats || {};
    const penaltiesList = adminLatePenalties?.penalties || [];
    const penaltiesPagination = adminLatePenalties?.pagination || { total: 0, totalPages: 1 };

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto w-full selection:bg-blue-600 selection:text-white">
            {/* Toast Notification */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800 animate-fade-in">
                    {toast.type === 'success' ? (
                        <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                    ) : (
                        <AlertTriangle size={18} className="text-rose-400 shrink-0" />
                    )}
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}

            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-gray-200/80 gap-4 mb-6">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 shadow-2xs">
                            <Clock size={20} />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
                                Late Attendance & Penalties
                            </h1>
                            <p className="text-xs md:text-sm text-gray-500 font-medium mt-0.5">
                                Automated tracking of free late arrivals (3/mo), threshold policy enforcement, and payroll deductions.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Month Selector */}
                    <div className="flex items-center bg-white border border-gray-200 rounded-xl px-3 py-1.5 shadow-2xs">
                        <Calendar size={14} className="text-gray-400 mr-2" />
                        <select
                            value={selectedMonth}
                            onChange={(e) => {
                                setSelectedMonth(Number(e.target.value));
                                setPage(1);
                            }}
                            className="text-xs font-bold text-gray-800 bg-transparent outline-none cursor-pointer"
                        >
                            {monthNames.map((m, idx) => idx > 0 && (
                                <option key={idx} value={idx}>{m}</option>
                            ))}
                        </select>
                        <select
                            value={selectedYear}
                            onChange={(e) => {
                                setSelectedYear(Number(e.target.value));
                                setPage(1);
                            }}
                            className="text-xs font-bold text-gray-800 bg-transparent outline-none ml-2 border-l pl-2 border-gray-200 cursor-pointer"
                        >
                            {[2024, 2025, 2026, 2027].map((yr) => (
                                <option key={yr} value={yr}>{yr}</option>
                            ))}
                        </select>
                    </div>

                    {/* Policy Settings Button */}
                    <button
                        onClick={() => setIsPolicyModalOpen(true)}
                        className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer"
                    >
                        <Settings size={14} className="text-gray-500" />
                        <span>Policy Settings</span>
                    </button>

                    {/* Refresh Button */}
                    <button
                        onClick={refreshData}
                        disabled={att_loading}
                        className="p-2 text-gray-500 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer"
                        title="Refresh Data"
                    >
                        <RefreshCw size={15} className={att_loading ? 'animate-spin text-blue-600' : ''} />
                    </button>
                </div>
            </header>

            {/* Active Policy Summary Banner */}
            <div className="bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-white border border-blue-100 rounded-2xl p-4.5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                        <Sliders size={18} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2.5">
                            <span className="text-xs font-extrabold text-blue-900 uppercase tracking-wider">Active Company Rule</span>
                            <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                                latePolicy?.penaltyType === 'monetary_deduction'
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}>
                                {latePolicy?.penaltyType === 'monetary_deduction' ? 'Monetary Salary Deduction' : 'Advisory Warning Policy'}
                            </span>
                        </div>
                        <p className="text-xs text-gray-600 font-medium mt-1 leading-relaxed">
                            {latePolicy?.penaltyType === 'monetary_deduction' ? (
                                <>
                                    Employees receive <strong>{latePolicy?.monthlyGraceLimit ?? 3} free late check-ins</strong> each month. Starting on the <strong>{(latePolicy?.monthlyGraceLimit ?? 3) + 1}th late check-in</strong>, a verified penalty of <strong>₹{latePolicy?.penaltyAmount ?? 0}</strong> is applied and deducted in monthly payroll.
                                </>
                            ) : (
                                <>
                                    Employees receive <strong>{latePolicy?.monthlyGraceLimit ?? 3} free late check-ins</strong> each month. Exceeding arrivals receive an <strong>advisory warning (₹0 monetary deduction)</strong> with full audit visibility.
                                </>
                            )}
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => setIsPolicyModalOpen(true)}
                    className="self-start md:self-center text-xs font-bold text-blue-600 hover:text-blue-800 bg-white border border-blue-200 hover:border-blue-300 px-3.5 py-1.5 rounded-xl transition-all shrink-0 cursor-pointer shadow-2xs"
                >
                    Configure Policy
                </button>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                {/* 1. Exceeded Free Allowance */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                        <Users size={22} />
                    </div>
                    <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Exceeded Limit</span>
                        <div className="text-2xl font-black text-rose-600 mt-0.5">
                            {stats.totalEmployeesExceeding ?? 0}
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">Employees &gt; 3 lates</span>
                    </div>
                </div>

                {/* 2. Penalties Generated */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                        <AlertTriangle size={22} />
                    </div>
                    <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Penalties</span>
                        <div className="text-2xl font-black text-amber-600 mt-0.5">
                            {stats.totalPenaltiesGenerated ?? 0}
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">Exceeding grace this mo</span>
                    </div>
                </div>

                {/* 3. Pending Deduction Amount */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                        <Clock size={22} />
                    </div>
                    <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Pending Deductions</span>
                        <div className="text-2xl font-black text-gray-900 mt-0.5">
                            ₹{(stats.totalPendingPenaltyAmount ?? 0).toLocaleString('en-IN')}
                        </div>
                        <span className="text-[10px] text-orange-600 font-medium">Awaiting next payroll run</span>
                    </div>
                </div>

                {/* 4. Deducted in Payroll */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                        <CheckCircle2 size={22} />
                    </div>
                    <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Deducted in Payroll</span>
                        <div className="text-2xl font-black text-emerald-600 mt-0.5">
                            ₹{(stats.totalDeductedPenaltyAmount ?? 0).toLocaleString('en-IN')}
                        </div>
                        <span className="text-[10px] text-emerald-600 font-medium">Disbursed & finalized</span>
                    </div>
                </div>

                {/* 5. Waived / Reversed */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0">
                        <ShieldAlert size={22} />
                    </div>
                    <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Waived Penalties</span>
                        <div className="text-2xl font-black text-purple-600 mt-0.5">
                            {stats.totalWaivedCount ?? 0}
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">Administrative waivers</span>
                    </div>
                </div>
            </div>

            {/* View Selector & Filter Controls */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs mb-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    {/* View Switcher Tabs */}
                    <div className="flex items-center bg-gray-100/80 p-1 rounded-xl w-fit">
                        <button
                            onClick={() => {
                                setViewMode('employees');
                                setPage(1);
                            }}
                            className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                                viewMode === 'employees'
                                    ? 'bg-white text-gray-900 shadow-xs'
                                    : 'text-gray-500 hover:text-gray-900'
                            }`}
                        >
                            Employees Monthly Summary ({filteredTracking.length})
                        </button>
                        <button
                            onClick={() => {
                                setViewMode('incidents');
                                setPage(1);
                            }}
                            className={`px-4 py-2 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                                viewMode === 'incidents'
                                    ? 'bg-white text-gray-900 shadow-xs'
                                    : 'text-gray-500 hover:text-gray-900'
                            }`}
                        >
                            All Penalty Incidents Ledger ({penaltiesPagination.total})
                        </button>
                    </div>

                    {/* Search & Filters */}
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Search Input */}
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search employee..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setPage(1);
                                }}
                                className="pl-9 pr-4 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 w-48 sm:w-56"
                            />
                        </div>

                        {/* Department Filter */}
                        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1">
                            <Building2 size={13} className="text-gray-400 mr-1.5" />
                            <select
                                value={selectedDepartment}
                                onChange={(e) => {
                                    setSelectedDepartment(e.target.value);
                                    setPage(1);
                                }}
                                className="text-xs font-semibold text-gray-700 bg-transparent outline-none cursor-pointer"
                            >
                                <option value="All">All Departments</option>
                                {(departments || []).map((dep) => (
                                    <option key={dep._id} value={dep._id}>{dep.dep_name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1">
                            <Filter size={13} className="text-gray-400 mr-1.5" />
                            <select
                                value={selectedStatus}
                                onChange={(e) => {
                                    setSelectedStatus(e.target.value);
                                    setPage(1);
                                }}
                                className="text-xs font-semibold text-gray-700 bg-transparent outline-none cursor-pointer"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Exceeded">Exceeded Grace</option>
                                <option value="Applied">Applied (Active)</option>
                                <option value="Deducted">Deducted in Payroll</option>
                                <option value="Waived">Waived</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* VIEW MODE 1: EMPLOYEES SUMMARY TABLE */}
            {viewMode === 'employees' && (
                <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden mb-8">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[850px]">
                            <thead>
                                <tr className="bg-gray-50/70 border-b border-gray-150 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                    <th className="py-3.5 px-6">Employee</th>
                                    <th className="py-3.5 px-6">Department</th>
                                    <th className="py-3.5 px-6 text-center">Late Check-ins</th>
                                    <th className="py-3.5 px-6 text-center">Free Grace Status</th>
                                    <th className="py-3.5 px-6 text-center">Exceeded Count</th>
                                    <th className="py-3.5 px-6 text-center">Active Penalties</th>
                                    <th className="py-3.5 px-6 text-center">Standing</th>
                                    <th className="py-3.5 px-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-xs">
                                {paginatedEmployees.length > 0 ? (
                                    paginatedEmployees.map((item) => {
                                        const isExceeded = item.lateCount > (adminLateTracking?.allowedGraceLimit ?? 3);
                                        const freeUsed = Math.min(item.lateCount, adminLateTracking?.allowedGraceLimit ?? 3);
                                        const exceededCount = Math.max(0, item.lateCount - (adminLateTracking?.allowedGraceLimit ?? 3));

                                        return (
                                            <tr key={item.employee?._id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-700 text-xs shrink-0">
                                                            {item.employee?.name?.charAt(0) || 'E'}
                                                        </div>
                                                        <div>
                                                            <div className="font-extrabold text-gray-900 text-sm">
                                                                {item.employee?.name}
                                                            </div>
                                                            <div className="text-[10px] font-mono text-gray-400">
                                                                {item.employee?.employeeId} • {item.employee?.designation}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6 text-gray-600 font-medium">
                                                    {item.employee?.department}
                                                </td>
                                                <td className="py-4 px-6 text-center font-bold text-sm text-gray-900 font-mono">
                                                    {item.lateCount}
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    <span className="inline-flex items-center font-mono font-bold text-xs bg-gray-100 px-2.5 py-0.5 rounded-md text-gray-700">
                                                        {freeUsed}/{adminLateTracking?.allowedGraceLimit ?? 3} Used
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    {exceededCount > 0 ? (
                                                        <span className="font-extrabold font-mono text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full text-xs">
                                                            +{exceededCount} Exceeded
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400 font-medium">0</span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    <span className={`font-bold font-mono text-xs ${
                                                        item.activePenaltiesCount > 0 ? 'text-amber-600' : 'text-gray-400'
                                                    }`}>
                                                        {item.activePenaltiesCount}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                                                        isExceeded
                                                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    }`}>
                                                        {isExceeded ? <XCircle size={11} /> : <CheckCircle2 size={11} />}
                                                        <span>{isExceeded ? 'Exceeded' : 'Good Standing'}</span>
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6 text-right">
                                                    <button
                                                        onClick={() => {
                                                            setSearchTerm(item.employee?.name || '');
                                                            setViewMode('incidents');
                                                            setPage(1);
                                                        }}
                                                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                                                    >
                                                        <span>View Incidents</span>
                                                        <ChevronRight size={13} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="py-12 text-center text-gray-400 font-medium">
                                            No employee records matching selected filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="p-4 border-t border-gray-150">
                        <Pagination
                            currentPage={page}
                            totalRecords={filteredTracking.length}
                            pageSize={pageSize}
                            onPageChange={(p) => setPage(p)}
                            onPageSizeChange={(sz) => setPageSize(sz)}
                        />
                    </div>
                </div>
            )}

            {/* VIEW MODE 2: ALL PENALTY INCIDENTS TABLE */}
            {viewMode === 'incidents' && (
                <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden mb-8">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[950px]">
                            <thead>
                                <tr className="bg-gray-50/70 border-b border-gray-150 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                    <th className="py-3.5 px-6">Attendance Date</th>
                                    <th className="py-3.5 px-6">Employee</th>
                                    <th className="py-3.5 px-6">Check-in Time</th>
                                    <th className="py-3.5 px-6 text-center">Late Occurrence</th>
                                    <th className="py-3.5 px-6 text-center">Allowance Status</th>
                                    <th className="py-3.5 px-6">Penalty Amount</th>
                                    <th className="py-3.5 px-6 text-center">Status</th>
                                    <th className="py-3.5 px-6">Payroll Action</th>
                                    <th className="py-3.5 px-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-xs">
                                {penaltiesList.length > 0 ? (
                                    penaltiesList.map((p) => {
                                        const empName = p.employeeId?.userId?.name || 'Staff';
                                        const empId = p.employeeId?.employeeId || 'EMP';
                                        const isExceeded = p.isExceedingGrace;
                                        const isDeducted = p.isDeductedInPayroll;
                                        const isWaived = p.status === 'Waived';

                                        return (
                                            <tr key={p._id} className="hover:bg-gray-50/50 transition-colors">
                                                <td className="py-4 px-6 font-mono font-bold text-gray-900">
                                                    {new Date(p.date).toLocaleDateString('en-IN', {
                                                        day: '2-digit',
                                                        month: 'short',
                                                        year: 'numeric'
                                                    })}
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="font-bold text-gray-900">{empName}</div>
                                                    <div className="text-[10px] font-mono text-gray-400">
                                                        {empId} • {p.employeeId?.department?.dep_name || 'Dept'}
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6 font-mono text-gray-600">
                                                    {p.checkInTime ? new Date(p.checkInTime).toLocaleTimeString('en-IN', {
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        hour12: true
                                                    }) : 'N/A'}
                                                </td>
                                                <td className="py-4 px-6 text-center font-mono font-bold text-sm">
                                                    #{p.lateArrivalNumber}
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    {isExceeded ? (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                                                            Exceeded Free Limit
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                            Within Free Grace
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-6 font-mono font-extrabold">
                                                    {p.penaltyAmount > 0 ? (
                                                        <span className="text-rose-600">₹{p.penaltyAmount.toLocaleString('en-IN')}</span>
                                                    ) : (
                                                        <span className="text-gray-400">₹0 (Warning)</span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                                                        isWaived
                                                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                                                            : isDeducted
                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                            : isExceeded
                                                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                            : 'bg-gray-50 text-gray-600 border-gray-200'
                                                    }`}>
                                                        {isWaived ? 'Waived' : isDeducted ? 'Deducted' : p.status}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6">
                                                    {isDeducted ? (
                                                        <div className="flex flex-col">
                                                            <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                                                                <CheckCircle2 size={11} />
                                                                <span>Deducted</span>
                                                            </span>
                                                            <span className="text-[9px] text-gray-400 font-mono">
                                                                {p.payrollId ? `Payroll ${p.payrollId.month}/${p.payrollId.year}` : 'Processed'}
                                                            </span>
                                                        </div>
                                                    ) : isWaived ? (
                                                        <span className="text-[10px] text-gray-400 italic">Excluded from payroll</span>
                                                    ) : isExceeded && p.penaltyAmount > 0 ? (
                                                        <span className="text-[10px] font-bold text-amber-600 flex items-center gap-1">
                                                            <Clock size={11} />
                                                            <span>Pending Payroll</span>
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] text-gray-400">No deduction</span>
                                                    )}
                                                </td>
                                                <td className="py-4 px-6 text-right space-x-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedPenalty(p);
                                                            setIsDetailModalOpen(true);
                                                        }}
                                                        className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                                        title="View Incident Audit"
                                                    >
                                                        <Eye size={15} />
                                                    </button>
                                                    {!isDeducted && !isWaived && isExceeded && (
                                                        <button
                                                            onClick={() => {
                                                                setWaiveModalData(p);
                                                                setWaiverReason('');
                                                            }}
                                                            className="p-1.5 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
                                                            title="Waive Penalty"
                                                        >
                                                            <RotateCcw size={15} />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="9" className="py-12 text-center text-gray-400 font-medium">
                                            No penalty incidents found for selected month and filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="p-4 border-t border-gray-150">
                        <Pagination
                            currentPage={page}
                            totalRecords={penaltiesPagination.total}
                            pageSize={pageSize}
                            onPageChange={(p) => setPage(p)}
                            onPageSizeChange={(sz) => setPageSize(sz)}
                        />
                    </div>
                </div>
            )}

            {/* MODAL 1: POLICY SETTINGS */}
            {isPolicyModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
                    <div className="bg-white border border-gray-200 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden">
                        <div className="p-6 border-b border-gray-150 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                                    <Settings size={20} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-gray-900 tracking-tight">Late Attendance Policy</h3>
                                    <p className="text-xs text-gray-500">Configure monthly free grace limit and penalty deduction rule.</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsPolicyModalOpen(false)}
                                className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSavePolicy} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Free Late Arrivals Limit (Per Month)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="31"
                                    value={policyForm.monthlyGraceLimit}
                                    onChange={(e) => setPolicyForm({ ...policyForm, monthlyGraceLimit: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600"
                                    required
                                />
                                <span className="text-[11px] text-gray-400 mt-1 block">
                                    Standard company default is 3 free late arrivals per employee each calendar month.
                                </span>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Penalty Type
                                </label>
                                <select
                                    value={policyForm.penaltyType}
                                    onChange={(e) => setPolicyForm({ ...policyForm, penaltyType: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600"
                                >
                                    <option value="warning">Advisory Warning Only (₹0 Deduction)</option>
                                    <option value="monetary_deduction">Monetary Salary Deduction</option>
                                    <option value="leave_deduction">Leave Quota Deduction</option>
                                    <option value="attendance_deduction">Half-Day Attendance Mark</option>
                                </select>
                            </div>

                            {policyForm.penaltyType === 'monetary_deduction' && (
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                        Penalty Amount (₹ Per Occurrence Exceeding Limit)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-sm">₹</span>
                                        <input
                                            type="number"
                                            min="0"
                                            value={policyForm.penaltyAmount}
                                            onChange={(e) => setPolicyForm({ ...policyForm, penaltyAmount: e.target.value })}
                                            className="w-full pl-8 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 font-mono"
                                            placeholder="Enter amount (e.g. 500)"
                                            required
                                        />
                                    </div>
                                    <span className="text-[11px] text-amber-600 font-medium mt-1 block">
                                        Monetary deductions require explicit administrative configuration before becoming active.
                                    </span>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Policy Description / Notice to Employees
                                </label>
                                <textarea
                                    rows="3"
                                    value={policyForm.description}
                                    onChange={(e) => setPolicyForm({ ...policyForm, description: e.target.value })}
                                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 resize-none"
                                    placeholder="Explanation of the policy..."
                                />
                            </div>

                            <div className="pt-3 border-t border-gray-150 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsPolicyModalOpen(false)}
                                    className="px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs cursor-pointer"
                                >
                                    Save Policy
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: INCIDENT DETAIL AUDIT */}
            {isDetailModalOpen && selectedPenalty && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
                    <div className="bg-white border border-gray-200 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden">
                        <div className="p-6 border-b border-gray-150 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                                    <FileText size={20} />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-gray-900 tracking-tight">Penalty Incident Audit</h3>
                                    <p className="text-xs text-gray-400">Complete verification timeline</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsDetailModalOpen(false)}
                                className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4 text-xs">
                            <div className="bg-gray-50 border border-gray-200/80 rounded-2xl p-4 space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-gray-400 font-bold">Employee:</span>
                                    <span className="font-bold text-gray-900">{selectedPenalty.employeeId?.userId?.name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400 font-bold">Employee ID:</span>
                                    <span className="font-mono text-gray-700">{selectedPenalty.employeeId?.employeeId}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400 font-bold">Department:</span>
                                    <span className="font-medium text-gray-700">{selectedPenalty.employeeId?.department?.dep_name}</span>
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <div className="flex justify-between py-1 border-b border-gray-100">
                                    <span className="text-gray-500">Attendance Date:</span>
                                    <span className="font-bold text-gray-900">
                                        {new Date(selectedPenalty.date).toLocaleDateString('en-IN', {
                                            weekday: 'short',
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric'
                                        })}
                                    </span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-100">
                                    <span className="text-gray-500">Check-in Timestamp:</span>
                                    <span className="font-mono font-bold text-gray-900">
                                        {selectedPenalty.checkInTime ? new Date(selectedPenalty.checkInTime).toLocaleTimeString('en-IN') : 'N/A'}
                                    </span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-100">
                                    <span className="text-gray-500">Shift Grace Threshold:</span>
                                    <span className="font-mono font-medium text-gray-700">09:00 AM Start (Late after 11:00 AM)</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-100">
                                    <span className="text-gray-500">Monthly Late Number:</span>
                                    <span className="font-mono font-extrabold text-blue-600">Incident #{selectedPenalty.lateArrivalNumber}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-100">
                                    <span className="text-gray-500">Allowance Status:</span>
                                    <span className={`font-bold ${selectedPenalty.isExceedingGrace ? 'text-rose-600' : 'text-emerald-600'}`}>
                                        {selectedPenalty.isExceedingGrace ? 'Exceeded 3 Free Lates' : 'Within Free Grace (1-3)'}
                                    </span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-100">
                                    <span className="text-gray-500">Penalty Amount:</span>
                                    <span className="font-mono font-black text-gray-900">₹{selectedPenalty.penaltyAmount}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-100">
                                    <span className="text-gray-500">Payroll Deduction:</span>
                                    <span className="font-bold text-gray-800">
                                        {selectedPenalty.isDeductedInPayroll ? 'Deducted in Payroll' : 'Pending Payroll Run'}
                                    </span>
                                </div>
                                {selectedPenalty.waiverReason && (
                                    <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 mt-2">
                                        <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Waiver Reason:</span>
                                        <p className="text-xs text-purple-900 mt-0.5">{selectedPenalty.waiverReason}</p>
                                    </div>
                                )}
                            </div>

                            <div className="pt-2 flex justify-end">
                                <button
                                    onClick={() => setIsDetailModalOpen(false)}
                                    className="px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl cursor-pointer"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 3: WAIVE PENALTY */}
            {waiveModalData && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
                    <div className="bg-white border border-gray-200 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden">
                        <div className="p-6 border-b border-gray-150 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                                    <RotateCcw size={20} />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-gray-900 tracking-tight">Waive Penalty</h3>
                                    <p className="text-xs text-gray-400">Administrative audit waiver</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setWaiveModalData(null)}
                                className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4 text-xs">
                            <p className="text-gray-600 leading-relaxed">
                                You are waiving late penalty incident #{waiveModalData.lateArrivalNumber} for <strong>{waiveModalData.employeeId?.userId?.name || 'employee'}</strong> on {new Date(waiveModalData.date).toLocaleDateString('en-IN')}. This will exclude this incident from payroll deduction.
                            </p>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Legitimate Waiver Reason (Required for Audit Log)
                                </label>
                                <textarea
                                    rows="3"
                                    value={waiverReason}
                                    onChange={(e) => setWaiverReason(e.target.value)}
                                    placeholder="e.g. Approved emergency transit delay, verified client meeting, or manager authorized..."
                                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-600 resize-none"
                                    required
                                />
                            </div>

                            <div className="pt-2 flex items-center justify-end gap-3">
                                <button
                                    onClick={() => setWaiveModalData(null)}
                                    disabled={isSubmittingWaive}
                                    className="px-4 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleConfirmWaive}
                                    disabled={isSubmittingWaive}
                                    className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-xs cursor-pointer"
                                >
                                    {isSubmittingWaive ? 'Waiving...' : 'Confirm Waiver'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LatePenaltiesDashboard;

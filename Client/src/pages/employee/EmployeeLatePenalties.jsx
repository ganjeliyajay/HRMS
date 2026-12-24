import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    Clock,
    AlertCircle,
    CheckCircle2,
    Calendar,
    Wallet,
    FileText,
    Receipt,
    RefreshCw,
    Info,
    ShieldAlert,
    ChevronRight,
    AlertTriangle
} from 'lucide-react';
import { getMyLatePenalties, getMyLateSummary } from '../../store/attendance/AttendanceThunk';
import Pagination from '../../components/common/Pagination';

const EmployeeLatePenalties = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { myLatePenalties, myLateSummary, att_loading } = useSelector((state) => state.attendance);

    const currentDate = new Date();
    const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
    const [selectedStatus, setSelectedStatus] = useState('All');

    // Pagination
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const monthNames = [
        '', 'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const loadData = useCallback(() => {
        dispatch(getMyLatePenalties({
            month: selectedMonth,
            year: selectedYear,
            status: selectedStatus,
            page,
            limit: pageSize
        }));
        dispatch(getMyLateSummary({ month: selectedMonth, year: selectedYear }));
    }, [dispatch, selectedMonth, selectedYear, selectedStatus, page, pageSize]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const summary = myLatePenalties?.summary || myLateSummary || {};
    const penalties = myLatePenalties?.penalties || [];
    const pagination = myLatePenalties?.pagination || { total: 0, totalPages: 1 };

    const freeLimit = summary.allowedGraceLimit ?? summary.freeLateLimit ?? 3;
    const lateCount = summary.lateCount ?? 0;
    const remainingGrace = summary.remainingGrace ?? summary.remainingFreeLates ?? Math.max(0, freeLimit - lateCount);
    const exceededCount = summary.exceededCount ?? Math.max(0, lateCount - freeLimit);
    const totalPenalty = summary.totalPenaltyAmount ?? 0;
    const deductedPenalty = summary.deductedPenaltyAmount ?? 0;
    const pendingPenalty = summary.pendingPenaltyAmount ?? 0;

    const isExceeded = lateCount > freeLimit;
    const isExhausted = lateCount === freeLimit;

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto w-full selection:bg-blue-600 selection:text-white">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-gray-200/80 gap-4 mb-6">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 shadow-2xs">
                            <Clock size={20} />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                                <span>My Late Penalties</span>
                                <span className="bg-amber-50 text-amber-700 text-[10px] px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider border border-amber-200">
                                    Attendance Audit
                                </span>
                            </h1>
                            <p className="text-xs md:text-sm text-gray-500 font-medium mt-0.5">
                                Monthly free late allowance status, incident history, and payroll deduction ledger.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Month / Year Selector */}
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

                    <button
                        onClick={loadData}
                        disabled={att_loading}
                        className="p-2 text-gray-500 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer"
                        title="Refresh"
                    >
                        <RefreshCw size={15} className={att_loading ? 'animate-spin text-blue-600' : ''} />
                    </button>
                </div>
            </header>

            {/* Contextual Policy Notification Banner */}
            <div className={`border rounded-2xl p-4.5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                isExceeded
                    ? 'bg-rose-50/60 border-rose-200 text-rose-950'
                    : isExhausted
                    ? 'bg-amber-50/60 border-amber-200 text-amber-950'
                    : 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
            }`}>
                <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs mt-0.5 ${
                        isExceeded
                            ? 'bg-rose-600 text-white'
                            : isExhausted
                            ? 'bg-amber-600 text-white'
                            : 'bg-emerald-600 text-white'
                    }`}>
                        {isExceeded ? <AlertTriangle size={18} /> : isExhausted ? <Clock size={18} /> : <CheckCircle2 size={18} />}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider">
                                {isExceeded
                                    ? 'Free Late Allowance Exceeded'
                                    : isExhausted
                                    ? 'Free Late Allowance Exhausted (3/3 Used)'
                                    : 'Good Standing — Free Late Allowance Active'}
                            </span>
                        </div>
                        <p className="text-xs opacity-90 font-medium mt-1 leading-relaxed">
                            {isExceeded ? (
                                <>
                                    You have exceeded your monthly free late allowance by <strong>{exceededCount} time{exceededCount > 1 ? 's' : ''}</strong>. Under company policy ({summary.policyType === 'monetary_deduction' ? `₹${summary.policyAmount} per occurrence` : 'Advisory Warning'}), penalties are documented and deducted in payroll where applicable.
                                </>
                            ) : isExhausted ? (
                                <>
                                    You have used all <strong>3 of your free late arrivals</strong> for {monthNames[selectedMonth]} {selectedYear}. No penalty was applied for this third arrival, but any subsequent late check-in will trigger a penalty.
                                </>
                            ) : (
                                <>
                                    You have recorded <strong>{lateCount} of your {freeLimit} free late arrivals</strong>. You have <strong>{remainingGrace} free late check-in{remainingGrace > 1 ? 's' : ''} remaining</strong> for this calendar month.
                                </>
                            )}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    <button
                        onClick={() => navigate('/employee-dashboard/attendance')}
                        className="text-xs font-bold bg-white px-3.5 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer"
                    >
                        Check Attendance Log
                    </button>
                </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {/* 1. Monthly Late Count & Free Allowance */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                        <Clock size={22} />
                    </div>
                    <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Late Check-ins</span>
                        <div className="flex items-baseline gap-1 mt-0.5">
                            <span className="text-2xl font-black text-gray-900">{lateCount}</span>
                            <span className="text-xs font-bold text-gray-400 font-mono">/ {freeLimit} free</span>
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">{monthNames[selectedMonth]} {selectedYear}</span>
                    </div>
                </div>

                {/* 2. Free Remaining vs Exceeded */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                        isExceeded
                            ? 'bg-rose-50 border-rose-100 text-rose-600'
                            : 'bg-emerald-50 border-emerald-100 text-emerald-600'
                    }`}>
                        {isExceeded ? <ShieldAlert size={22} /> : <CheckCircle2 size={22} />}
                    </div>
                    <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                            {isExceeded ? 'Exceeded Allowance' : 'Free Lates Left'}
                        </span>
                        <div className={`text-2xl font-black mt-0.5 ${isExceeded ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {isExceeded ? `+${exceededCount}` : remainingGrace}
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">
                            {isExceeded ? 'Beyond monthly grace' : `Out of ${freeLimit} allowed`}
                        </span>
                    </div>
                </div>

                {/* 3. Total Penalty Amount */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                        <Wallet size={22} />
                    </div>
                    <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Penalty</span>
                        <div className="text-2xl font-black text-gray-900 mt-0.5">
                            ₹{totalPenalty.toLocaleString('en-IN')}
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">
                            {summary.policyType === 'monetary_deduction' ? 'Monetary policy' : 'Advisory warning (₹0)'}
                        </span>
                    </div>
                </div>

                {/* 4. Deducted in Payroll */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0">
                        <Receipt size={22} />
                    </div>
                    <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Deducted in Payroll</span>
                        <div className="text-2xl font-black text-purple-600 mt-0.5">
                            ₹{deductedPenalty.toLocaleString('en-IN')}
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">
                            {pendingPenalty > 0 ? `₹${pendingPenalty} pending` : 'All cleared'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Table Header Controls */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-4.5 shadow-xs mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h3 className="text-base font-extrabold text-gray-900 tracking-tight">Late Incident Ledger</h3>
                    <p className="text-xs text-gray-400 font-medium">Detailed breakdown of each recorded check-in exceeding shift timing.</p>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-500">Filter Status:</span>
                    <select
                        value={selectedStatus}
                        onChange={(e) => {
                            setSelectedStatus(e.target.value);
                            setPage(1);
                        }}
                        className="text-xs font-bold text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 outline-none cursor-pointer"
                    >
                        <option value="All">All Incidents</option>
                        <option value="Exceeded">Exceeded Grace</option>
                        <option value="Deducted">Deducted in Payroll</option>
                        <option value="Waived">Waived</option>
                    </select>
                </div>
            </div>

            {/* Penalty History Table */}
            <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden mb-8">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[850px]">
                        <thead>
                            <tr className="bg-gray-50/70 border-b border-gray-150 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                <th className="py-3.5 px-6">Attendance Date</th>
                                <th className="py-3.5 px-6">Check-in Time</th>
                                <th className="py-3.5 px-6 text-center">Month Occurrence</th>
                                <th className="py-3.5 px-6 text-center">Allowance Status</th>
                                <th className="py-3.5 px-6">Penalty Amount</th>
                                <th className="py-3.5 px-6 text-center">Audit Status</th>
                                <th className="py-3.5 px-6">Payroll Ledger</th>
                                <th className="py-3.5 px-6 text-right">Payslip</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-xs">
                            {penalties.length > 0 ? (
                                penalties.map((p) => {
                                    const isExceededIncident = p.isExceedingGrace;
                                    const isDeducted = p.isDeductedInPayroll;
                                    const isWaived = p.status === 'Waived';

                                    return (
                                        <tr key={p._id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="py-4 px-6 font-mono font-bold text-gray-900">
                                                {new Date(p.date).toLocaleDateString('en-IN', {
                                                    weekday: 'short',
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric'
                                                })}
                                            </td>
                                            <td className="py-4 px-6 font-mono text-gray-600">
                                                {p.checkInTime ? new Date(p.checkInTime).toLocaleTimeString('en-IN', {
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                    hour12: true
                                                }) : 'N/A'}
                                            </td>
                                            <td className="py-4 px-6 text-center font-mono font-bold text-sm text-gray-900">
                                                Incident #{p.lateArrivalNumber}
                                            </td>
                                            <td className="py-4 px-6 text-center">
                                                {isExceededIncident ? (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                                                        Exceeded Limit (4+)
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                        Free Allowance (1-3)
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-6 font-mono font-black">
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
                                                        : isExceededIncident
                                                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                        : 'bg-gray-100 text-gray-600 border-gray-200'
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
                                                            {p.deductionDate
                                                                ? new Date(p.deductionDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
                                                                : 'Processed'}
                                                        </span>
                                                    </div>
                                                ) : isWaived ? (
                                                    <span className="text-[10px] text-purple-600 italic">Waived by Admin</span>
                                                ) : isExceededIncident && p.penaltyAmount > 0 ? (
                                                    <span className="text-[10px] font-bold text-amber-600 flex items-center gap-1">
                                                        <Clock size={11} />
                                                        <span>Pending Payroll</span>
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] text-gray-400 font-medium">No deduction</span>
                                                )}
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                {isDeducted ? (
                                                    <button
                                                        onClick={() => navigate('/employee-dashboard/payslips')}
                                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                                                        title="View Associated Payslip"
                                                    >
                                                        <FileText size={12} />
                                                        <span>View Slip</span>
                                                    </button>
                                                ) : (
                                                    <span className="text-[10px] text-gray-300">--</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="8" className="py-12 text-center text-gray-400 font-medium">
                                        No late arrivals recorded for {monthNames[selectedMonth]} {selectedYear}. Keep up the great punctuality!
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
                        totalRecords={pagination.total}
                        pageSize={pageSize}
                        onPageChange={(p) => setPage(p)}
                        onPageSizeChange={(sz) => setPageSize(sz)}
                    />
                </div>
            </div>
        </div>
    );
};

export default EmployeeLatePenalties;

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Wallet,
    FileDown,
    Calendar,
    CheckCircle2,
    Clock,
    AlertCircle,
    Download,
    Receipt,
    RefreshCw,
    Search
} from "lucide-react";
import { getMyPayroll, getPayslipDetails } from "../../store/payroll/payrollThunk";
import { downloadPayslipPDF } from "../../utils/pdfGenerator";
import Pagination from "../../components/common/Pagination";

const EmployeePayslips = () => {
    const dispatch = useDispatch();
    const { myPayrolls, loading } = useSelector((state) => state.payroll);

    const [downloadingId, setDownloadingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [toast, setToast] = useState(null);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    const showToast = (message, type = "success") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    useEffect(() => {
        dispatch(getMyPayroll());
    }, [dispatch]);

    const handleDownloadPayslip = async (payrollId) => {
        try {
            setDownloadingId(payrollId);
            const payslip = await dispatch(getPayslipDetails(payrollId)).unwrap();
            downloadPayslipPDF(payslip);
            showToast("Payslip downloaded successfully!");
        } catch (error) {
            showToast(error?.message || "Failed to download payslip", "error");
        } finally {
            setDownloadingId(null);
        }
    };

    const monthNames = [
        "", "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const getMonthName = (m) => monthNames[m] || `Month ${m}`;

    // Filter payrolls by search term (month name or year)
    const filteredPayrolls = (myPayrolls || []).filter((p) => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        const mName = getMonthName(p.month).toLowerCase();
        const yearStr = String(p.year);
        return mName.includes(term) || yearStr.includes(term) || (p.paymentStatus || "").toLowerCase().includes(term);
    });

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const paginatedPayrolls = filteredPayrolls.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    // Summary calculations
    const totalEarnings = (myPayrolls || []).reduce((acc, curr) => acc + (curr.netSalary || 0), 0);
    const latestPayroll = (myPayrolls && myPayrolls.length > 0) ? myPayrolls[0] : null;

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto w-full selection:bg-indigo-600 selection:text-white">
            {/* Toast Notification */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
                    {toast.type === "success" ? (
                        <CheckCircle2 size={18} className="text-emerald-400" />
                    ) : (
                        <AlertCircle size={18} className="text-rose-400" />
                    )}
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}

            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-gray-200/80 gap-4 mb-6">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <span>My Payslips</span>
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border border-indigo-100">
                            Payroll History
                        </span>
                    </h1>
                    <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
                        Access and download your monthly salary statements, tax breakdown, and payslips.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => dispatch(getMyPayroll())}
                        disabled={loading}
                        className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-2xs"
                    >
                        <RefreshCw size={14} className={loading ? "animate-spin text-indigo-600" : "text-gray-400"} />
                        <span>Refresh</span>
                    </button>
                    {latestPayroll && (
                        <button
                            onClick={() => handleDownloadPayslip(latestPayroll._id)}
                            disabled={downloadingId === latestPayroll._id}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
                        >
                            <Download size={14} />
                            <span>Download Latest</span>
                        </button>
                    )}
                </div>
            </header>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                        <Wallet size={22} />
                    </div>
                    <div>
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Total Net Disbursed</span>
                        <div className="text-xl font-extrabold text-gray-900 mt-0.5">
                            ₹{totalEarnings.toLocaleString("en-IN")}
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">Across all records</span>
                    </div>
                </div>

                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                        <Receipt size={22} />
                    </div>
                    <div>
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Latest Net Salary</span>
                        <div className="text-xl font-extrabold text-emerald-700 mt-0.5">
                            ₹{(latestPayroll?.netSalary ?? 0).toLocaleString("en-IN")}
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">
                            {latestPayroll ? `${getMonthName(latestPayroll.month)} ${latestPayroll.year}` : "No payslips yet"}
                        </span>
                    </div>
                </div>

                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0">
                        <Calendar size={22} />
                    </div>
                    <div>
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Payslip Count</span>
                        <div className="text-xl font-extrabold text-gray-900 mt-0.5">
                            {(myPayrolls || []).length} Statement{(myPayrolls || []).length === 1 ? "" : "s"}
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">Generated by HR</span>
                    </div>
                </div>
            </div>

            {/* Payslips Table Section */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs overflow-hidden flex flex-col w-full">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-gray-100 mb-4 gap-3">
                    <div>
                        <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
                            <Receipt size={18} className="text-indigo-600" />
                            <span>Salary Statements</span>
                        </h3>
                        <p className="text-xs text-gray-400 font-medium mt-0.5">
                            Download authenticated PDF payslips containing earnings and deductions breakdown
                        </p>
                    </div>

                    <div className="relative">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Filter by month or year..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 w-full sm:w-56 transition-all"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto -mx-6">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                            <tr className="bg-gray-50/60 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                <th className="py-3 px-6">Pay Period</th>
                                <th className="py-3 px-6">Basic Pay</th>
                                <th className="py-3 px-6">Allowances</th>
                                <th className="py-3 px-6">Deductions</th>
                                <th className="py-3 px-6">Net Take-Home</th>
                                <th className="py-3 px-6">Status</th>
                                <th className="py-3 px-6">Disbursement Date</th>
                                <th className="py-3 px-6 text-right">Payslip PDF</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredPayrolls.length > 0 ? (
                                paginatedPayrolls.map((payroll) => {
                                    const isPaid = payroll.paymentStatus === "Paid";
                                    const isDownloading = downloadingId === payroll._id;

                                    return (
                                        <tr key={payroll._id} className="hover:bg-gray-50/40 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="font-bold text-gray-900 text-sm">
                                                    {getMonthName(payroll.month)} {payroll.year}
                                                </div>
                                                <span className="text-[10px] font-mono text-gray-400">
                                                    ID: {payroll._id.slice(-6).toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-xs font-mono text-gray-700">
                                                ₹{(payroll.basicSalary || 0).toLocaleString("en-IN")}
                                            </td>
                                            <td className="py-4 px-6 text-xs font-mono text-emerald-600">
                                                +₹{(payroll.allowances || 0).toLocaleString("en-IN")}
                                            </td>
                                            <td className="py-4 px-6 text-xs font-mono">
                                                <div className="text-rose-600 font-bold">-₹{(payroll.deductions || 0).toLocaleString("en-IN")}</div>
                                                {payroll.lateDeductions > 0 && (
                                                    <span className="inline-block mt-0.5 text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                                                        Late Pen: -₹{payroll.lateDeductions.toLocaleString("en-IN")}
                                                    </span>
                                                )}
                                                {payroll.excessLeaveDeductions > 0 && (
                                                    <span className="inline-block mt-0.5 ml-1 text-[9px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded">
                                                        Excess Leave: -₹{payroll.excessLeaveDeductions.toLocaleString("en-IN")}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className="text-sm font-mono font-bold text-gray-900">
                                                    ₹{(payroll.netSalary || 0).toLocaleString("en-IN")}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                                        isPaid
                                                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                                            : "bg-amber-50 text-amber-700 border-amber-100"
                                                    }`}
                                                >
                                                    {isPaid ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                                                    <span>{payroll.paymentStatus || "Pending"}</span>
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-xs text-gray-500 font-medium">
                                                {payroll.paymentDate
                                                    ? new Date(payroll.paymentDate).toLocaleDateString("en-IN", {
                                                          day: "2-digit",
                                                          month: "short",
                                                          year: "numeric"
                                                      })
                                                    : "--"}
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                <button
                                                    onClick={() => handleDownloadPayslip(payroll._id)}
                                                    disabled={isDownloading}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 rounded-xl text-xs font-bold transition-all disabled:opacity-50 shadow-2xs"
                                                >
                                                    {isDownloading ? (
                                                        <>
                                                            <RefreshCw size={12} className="animate-spin" />
                                                            <span>Building...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <FileDown size={14} />
                                                            <span>PDF</span>
                                                        </>
                                                    )}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="8" className="py-12 text-center text-gray-400 text-sm">
                                        <Wallet size={32} className="mx-auto text-gray-300 mb-2" />
                                        No payslips found matching your criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Integrated Pagination Component */}
                <Pagination
                    currentPage={currentPage}
                    totalRecords={filteredPayrolls.length}
                    pageSize={pageSize}
                    onPageChange={(page) => setCurrentPage(page)}
                    onPageSizeChange={(newSize) => setPageSize(newSize)}
                    pageSizeOptions={[5, 10, 20]}
                />
            </div>
        </div>
    );
};

export default EmployeePayslips;

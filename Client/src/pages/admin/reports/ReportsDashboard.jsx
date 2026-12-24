import React, { useState, useEffect } from 'react';
import {
    PieChart,
    Users,
    CalendarCheck,
    CalendarDays,
    Wallet,
    Download,
    Search,
    Filter,
    AlertCircle,
    RefreshCw
} from 'lucide-react';
import API from '../../../services/axios';
import { exportTableToCSV } from '../../../utils/pdfGenerator';

const ReportsDashboard = () => {
    const [activeTab, setActiveTab] = useState('employees');
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Filters
    const [departmentFilter, setDepartmentFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [departments, setDepartments] = useState([]);

    // Fetch departments for filter dropdown
    useEffect(() => {
        const fetchDepts = async () => {
            try {
                const res = await API.get('department');
                if (Array.isArray(res.data?.department)) {
                    setDepartments(res.data.department);
                } else if (Array.isArray(res.data?.departments)) {
                    setDepartments(res.data.departments);
                }
            } catch (err) {
                console.error("Failed to fetch departments", err);
            }
        };
        fetchDepts();
    }, []);

    // Fetch report data based on active tab and filters
    const fetchReport = React.useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            let endpoint = `reports/${activeTab}`;
            const params = {};
            if (departmentFilter !== 'All') params.department = departmentFilter;
            if (statusFilter !== 'All') params.status = statusFilter;
            if (searchTerm.trim()) params.search = searchTerm.trim();

            const res = await API.get(endpoint, { params });
            if (res.data?.report) {
                setReportData(res.data.report);
            } else {
                setReportData([]);
            }
        } catch (err) {
            setError(err.message || 'Failed to generate report');
            setReportData([]);
        } finally {
            setLoading(false);
        }
    }, [activeTab, departmentFilter, statusFilter, searchTerm]);

    useEffect(() => {
        fetchReport();
    }, [fetchReport]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        fetchReport();
    };

    const handleExportCSV = () => {
        if (!reportData.length) return;
        exportTableToCSV(reportData, `${activeTab}_report_${Date.now()}.csv`);
    };

    const tabs = [
        { id: 'employees', name: 'Employee Report', icon: Users },
        { id: 'attendance', name: 'Attendance Report', icon: CalendarCheck },
        { id: 'leaves', name: 'Leave Report', icon: CalendarDays },
        { id: 'payroll', name: 'Payroll Report', icon: Wallet },
        { id: 'salary', name: 'Salary Report', icon: PieChart },
    ];

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200/80 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Reports & Analytics</h1>
                    <p className="text-sm text-gray-500 font-medium mt-1">
                        Export structured workforce, attendance, leaves, payroll, and salary summaries.
                    </p>
                </div>

                <button
                    onClick={handleExportCSV}
                    disabled={!reportData.length || loading}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                    <Download size={15} />
                    <span>Export CSV</span>
                </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto py-4 border-b border-gray-200/60 scrollbar-none">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id);
                                setSearchTerm('');
                                setStatusFilter('All');
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                                isActive
                                    ? 'bg-blue-600 text-white shadow-xs'
                                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                        >
                            <Icon size={14} />
                            <span>{tab.name}</span>
                        </button>
                    );
                })}
            </div>

            {/* Filter Bar */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 my-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={`Search ${activeTab} report...`}
                            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-blue-500 focus:bg-white text-gray-900"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                        Search
                    </button>
                </form>

                <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
                    {/* Department filter */}
                    <div className="flex items-center gap-1.5">
                        <Filter size={14} className="text-gray-400" />
                        <select
                            value={departmentFilter}
                            onChange={(e) => setDepartmentFilter(e.target.value)}
                            className="bg-gray-50 border border-gray-200 rounded-xl text-xs px-3 py-2 text-gray-700 outline-none cursor-pointer"
                        >
                            <option value="All">All Departments</option>
                            {departments.map((d) => (
                                <option key={d._id} value={d._id}>
                                    {d.dep_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Status filter if applicable */}
                    {(activeTab === 'attendance' || activeTab === 'leaves' || activeTab === 'payroll' || activeTab === 'salary') && (
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-gray-50 border border-gray-200 rounded-xl text-xs px-3 py-2 text-gray-700 outline-none cursor-pointer"
                        >
                            <option value="All">All Statuses</option>
                            {activeTab === 'attendance' && (
                                <>
                                    <option value="present">Present</option>
                                    <option value="late">Late</option>
                                    <option value="half_day">Half Day</option>
                                </>
                            )}
                            {activeTab === 'leaves' && (
                                <>
                                    <option value="Pending">Pending</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Rejected">Rejected</option>
                                    <option value="Cancelled">Cancelled</option>
                                </>
                            )}
                            {activeTab === 'payroll' && (
                                <>
                                    <option value="Paid">Paid</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Processing">Processing</option>
                                </>
                            )}
                            {activeTab === 'salary' && (
                                <>
                                    <option value="active">Active</option>
                                    <option value="archived">Archived</option>
                                </>
                            )}
                        </select>
                    )}

                    <button
                        onClick={fetchReport}
                        className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                        title="Refresh Report"
                    >
                        <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            {/* Table / Results State */}
            <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
                {loading ? (
                    <div className="flex flex-col items-center justify-center p-12 text-gray-400">
                        <RefreshCw size={24} className="animate-spin text-blue-600 mb-2" />
                        <span className="text-xs font-medium">Generating {activeTab} report...</span>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center p-12 text-rose-600">
                        <AlertCircle size={28} className="mb-2" />
                        <span className="text-sm font-semibold">{error}</span>
                        <button
                            onClick={fetchReport}
                            className="mt-3 px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-lg text-xs font-medium hover:bg-rose-100 cursor-pointer"
                        >
                            Retry
                        </button>
                    </div>
                ) : !reportData.length ? (
                    <div className="flex flex-col items-center justify-center p-12 text-gray-400">
                        <PieChart size={36} className="text-gray-300 mb-2" />
                        <span className="text-sm font-semibold text-gray-600">No report records found</span>
                        <span className="text-xs text-gray-400 mt-0.5">Try adjusting your filters or search query</span>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/75 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                    {Object.keys(reportData[0]).map((col) => (
                                        <th key={col} className="py-3.5 px-4 whitespace-nowrap">
                                            {col.replace(/([A-Z])/g, ' $1').trim()}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                                {reportData.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                        {Object.entries(row).map(([key, val], cIdx) => (
                                            <td key={cIdx} className="py-3 px-4 whitespace-nowrap">
                                                {key.toLowerCase().includes('salary') || key.toLowerCase().includes('deduction') || key.toLowerCase().includes('allowance') || key.toLowerCase().includes('bonus') || key.toLowerCase().includes('overtime') ? (
                                                    <span className="font-semibold text-gray-900">
                                                        ₹{Number(val || 0).toLocaleString('en-IN')}
                                                    </span>
                                                ) : key === 'status' || key === 'paymentStatus' ? (
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                        val === 'Paid' || val === 'Approved' || val === 'present' || val === 'active'
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                                            : val === 'Pending' || val === 'late'
                                                            ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                                            : 'bg-rose-50 text-rose-700 border border-rose-100'
                                                    }`}>
                                                        {val}
                                                    </span>
                                                ) : (
                                                    <span>{String(val ?? 'N/A')}</span>
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReportsDashboard;

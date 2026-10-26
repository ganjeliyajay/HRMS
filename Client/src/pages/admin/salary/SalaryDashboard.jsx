import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Wallet,
    Coins,
    TrendingUp,
    Users,
    Building2,
    Search,
    ChevronRight,
    Edit3,
    X,
    Filter,
    CheckCircle2,
    AlertTriangle,
    ArrowUpRight,
    Sparkles,
    Briefcase,
    FileDown,
    Play,
    RefreshCw
} from 'lucide-react';
import { getEmployees, updateEmployee } from '../../../store/employees/EmployeesThunk';
import { getDepartment } from '../../../store/department/DepartmentThunk';
import { fetchAllPayroll, generatePayroll, getPayslipDetails, markPaymentStatus, recalculatePayroll } from '../../../store/payroll/PayrollThunk';
import { downloadPayslipPDF } from '../../../utils/pdfGenerator';
import Pagination from '../../../components/common/Pagination';

const SalaryDashboard = () => {
    const dispatch = useDispatch();
    const API = import.meta.env.VITE_API_IMAGE;

    // Redux selectors
    const { employees: reduxEmployees, emp_loading } = useSelector((s) => s.employee);
    const { department: reduxDepartments } = useSelector((s) => s.department);
    const { payrolls, loading: payrollLoading } = useSelector((s) => s.payroll);

    // Filter and UI states
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDeptFilter, setSelectedDeptFilter] = useState('All');
    const [toast, setToast] = useState(null);
    const [activeTab, setActiveTab] = useState('salaries'); // 'salaries' | 'payroll'

    // Pagination states
    const [salaryPage, setSalaryPage] = useState(1);
    const [salaryPageSize, setSalaryPageSize] = useState(10);
    const [payrollPage, setPayrollPage] = useState(1);
    const [payrollPageSize, setPayrollPageSize] = useState(10);

    // Modal state for editing salary
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [newSalary, setNewSalary] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Modal state for generating payroll
    const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
    const [payrollMonth, setPayrollMonth] = useState(new Date().getMonth() + 1);
    const [payrollYear, setPayrollYear] = useState(new Date().getFullYear());
    const [isGenerating, setIsGenerating] = useState(false);

    // Fetch live data on mount
    useEffect(() => {
        dispatch(getEmployees());
        dispatch(getDepartment());
        dispatch(fetchAllPayroll());
    }, [dispatch]);

    const employees = reduxEmployees || [];
    const departmentsList = reduxDepartments || [];

    // Toast helper
    const showNotification = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Currency Formatter
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(value || 0);
    };

    // Calculations: Basic stats
    const totalCount = employees.length;
    const totalPayroll = employees.reduce((sum, emp) => sum + (Number(emp.salary) || 0), 0);
    const averageSalary = totalCount > 0 ? Math.round(totalPayroll / totalCount) : 0;
    const topEarnerCount = employees.filter(emp => (Number(emp.salary) || 0) >= 100000).length;

    // Calculations: Department breakdown
    const departmentStatsMap = {};
    if (departmentsList) {
        departmentsList.forEach((dep) => {
            departmentStatsMap[dep._id] = {
                id: dep._id,
                name: dep.dep_name,
                count: 0,
                totalBudget: 0,
                min: Infinity,
                max: -Infinity
            };
        });
    }

    if (employees) {
        employees.forEach((emp) => {
            const deptId = emp.department?._id || emp.department;
            const deptName = emp.department?.dep_name || 'Unassigned';
            const sal = Number(emp.salary) || 0;

            if (!departmentStatsMap[deptId]) {
                departmentStatsMap[deptId] = {
                    id: deptId,
                    name: deptName,
                    count: 0,
                    totalBudget: 0,
                    min: Infinity,
                    max: -Infinity
                };
            }

            const stat = departmentStatsMap[deptId];
            stat.count += 1;
            stat.totalBudget += sal;
            if (sal < stat.min) stat.min = sal;
            if (sal > stat.max) stat.max = sal;
        });
    }

    const deptStats = Object.values(departmentStatsMap)
        .map((stat) => ({
            ...stat,
            min: stat.count > 0 ? stat.min : 0,
            max: stat.count > 0 ? stat.max : 0,
            average: stat.count > 0 ? Math.round(stat.totalBudget / stat.count) : 0
        }))
        .sort((a, b) => b.totalBudget - a.totalBudget);

    const highestBudgetDept = deptStats.length > 0 && deptStats[0].totalBudget > 0 ? deptStats[0] : null;

    // Salary Band Distribution
    let bandJunior = 0;       // < 30k
    let bandIntermediate = 0; // 30k - 60k
    let bandAdvanced = 0;     // 60k - 100k
    let bandExecutive = 0;    // > 100k

    employees.forEach((emp) => {
        const sal = Number(emp.salary) || 0;
        if (sal < 30000) bandJunior++;
        else if (sal < 60000) bandIntermediate++;
        else if (sal < 100000) bandAdvanced++;
        else bandExecutive++;
    });

    const totalMatchedBands = (bandJunior + bandIntermediate + bandAdvanced + bandExecutive) || 1;
    const salaryBands = [
        { name: 'Junior (< ₹30k)', count: bandJunior, percent: Math.round((bandJunior / totalMatchedBands) * 100), color: 'from-blue-500 to-indigo-600', textColor: 'text-blue-600', bgColor: 'bg-blue-50' },
        { name: 'Intermediate (₹30k - ₹60k)', count: bandIntermediate, percent: Math.round((bandIntermediate / totalMatchedBands) * 100), color: 'from-purple-500 to-pink-600', textColor: 'text-purple-600', bgColor: 'bg-purple-50' },
        { name: 'Advanced (₹60k - ₹100k)', count: bandAdvanced, percent: Math.round((bandAdvanced / totalMatchedBands) * 100), color: 'from-amber-500 to-orange-600', textColor: 'text-amber-600', bgColor: 'bg-amber-50' },
        { name: 'Executive (> ₹100k)', count: bandExecutive, percent: Math.round((bandExecutive / totalMatchedBands) * 100), color: 'from-emerald-500 to-teal-600', textColor: 'text-emerald-600', bgColor: 'bg-emerald-50' }
    ];

    // Filtering employees list
    const filteredEmployees = employees.filter(emp => {
        const matchesSearch =
            emp.userId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.employeeId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.designation?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.userId?.email?.toLowerCase().includes(searchQuery.toLowerCase());

        const deptName = emp.department?.dep_name || 'Unassigned';
        const matchesDept = selectedDeptFilter === 'All' || deptName === selectedDeptFilter;

        return matchesSearch && matchesDept;
    });

    useEffect(() => {
        setSalaryPage(1);
    }, [searchQuery, selectedDeptFilter]);

    const paginatedEmployees = filteredEmployees.slice((salaryPage - 1) * salaryPageSize, salaryPage * salaryPageSize);
    const paginatedPayrolls = (payrolls || []).slice((payrollPage - 1) * payrollPageSize, payrollPage * payrollPageSize);

    // Helper to get image path or null
    const getProfileImage = (profileImage) => {
        if (!profileImage) return null;
        if (profileImage.startsWith('http://') || profileImage.startsWith('https://') || profileImage.startsWith('data:')) {
            return profileImage;
        }
        return `${API}/${profileImage}`;
    };

    // Open edit modal
    const handleAdjustSalaryClick = (emp) => {
        setEditingEmployee(emp);
        setNewSalary(emp.salary || '');
        setIsEditModalOpen(true);
    };

    // Handle submit salary update
    const handleSaveSalary = async (e) => {
        e.preventDefault();
        const salaryNum = Number(newSalary);

        if (!newSalary || isNaN(salaryNum) || salaryNum <= 0) {
            showNotification('Please enter a valid positive salary amount.', 'error');
            return;
        }

        setIsSaving(true);

        try {
            const updatePayload = {
                name: editingEmployee.userId?.name || '',
                email: editingEmployee.userId?.email || '',
                employeeId: editingEmployee.employeeId || '',
                dob: editingEmployee.dob ? editingEmployee.dob.split('T')[0] : '',
                gender: editingEmployee.gender || 'Male',
                maritalStatus: editingEmployee.maritalStatus || 'Single',
                designation: editingEmployee.designation || '',
                department: editingEmployee.department?._id || editingEmployee.department || '',
                salary: salaryNum,
                role: editingEmployee.userId?.role || 'employee',
                phone: editingEmployee.userId?.phone || '',
                address: editingEmployee.userId?.address || ''
            };

            await dispatch(updateEmployee({ id: editingEmployee._id, formData: updatePayload })).unwrap();
            showNotification(`Salary for ${editingEmployee.userId?.name} updated to ${formatCurrency(salaryNum)}!`);
            setIsEditModalOpen(false);
            setEditingEmployee(null);

            dispatch(getEmployees());
        } catch (error) {
            console.error('Failed to update salary:', error);
            showNotification(error?.message || 'Failed to update employee salary.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    // Run payroll generation
    const handleRunPayroll = async (e) => {
        e.preventDefault();
        setIsGenerating(true);
        try {
            const res = await dispatch(generatePayroll({ month: payrollMonth, year: payrollYear })).unwrap();
            showNotification(res.message || 'Payroll generated successfully!');
            setIsGenerateModalOpen(false);
            dispatch(fetchAllPayroll());
            setActiveTab('payroll');
        } catch (error) {
            showNotification(error?.message || 'Failed to generate payroll.', 'error');
        } finally {
            setIsGenerating(false);
        }
    };

    // Mark payroll paid
    const handleMarkPaid = async (payrollId) => {
        try {
            await dispatch(markPaymentStatus({ id: payrollId, paymentStatus: 'Paid' })).unwrap();
            showNotification('Payroll marked as Paid successfully!');
            dispatch(fetchAllPayroll());
        } catch (error) {
            showNotification(error?.message || 'Failed to update payment status', 'error');
        }
    };

    // Download PDF payslip
    const handleDownloadPayslip = async (payrollId) => {
        try {
            const payslip = await dispatch(getPayslipDetails(payrollId)).unwrap();
            downloadPayslipPDF(payslip);
            showNotification('Payslip PDF downloaded successfully!');
        } catch (error) {
            showNotification(error?.message || 'Failed to download payslip PDF', 'error');
        }
    };

    // Recalculate & Sync Payroll
    const [recalculatingId, setRecalculatingId] = useState(null);
    const handleRecalculate = async (payrollId) => {
        setRecalculatingId(payrollId);
        try {
            await dispatch(recalculatePayroll(payrollId)).unwrap();
            showNotification('Payroll synchronized & recalculated successfully!');
            dispatch(fetchAllPayroll());
        } catch (error) {
            showNotification(error?.message || 'Failed to recalculate payroll', 'error');
        } finally {
            setRecalculatingId(null);
        }
    };

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">
            
            {/* TOAST FEEDBACK */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
                    {toast.type === 'success' ? (
                        <CheckCircle2 size={18} className="text-emerald-400" />
                    ) : (
                        <AlertTriangle size={18} className="text-red-400" />
                    )}
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}

            {/* HEADER SECTION */}
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200/80 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <span>Salary & Payroll Dashboard</span>
                        <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full font-bold">
                            Live Metrics
                        </span>
                    </h1>
                    <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
                        Overview of corporate salary expenditures, departmental budget allocation, and monthly payroll disbursement.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsGenerateModalOpen(true)}
                        className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-blue-600/20 flex items-center gap-2 hover:scale-[1.01] cursor-pointer"
                    >
                        <Play size={14} className="fill-current" />
                        <span>Generate Monthly Payroll</span>
                    </button>
                </div>
            </header>

            {/* OVERVIEW STAT CARDS */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
                
                {/* Metric 1 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Total Payroll Cost</span>
                        <span className="text-2xl font-extrabold text-gray-900 block tracking-tight">
                            {formatCurrency(totalPayroll)}
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block">Monthly Expenditure</span>
                    </div>
                    <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl border border-blue-100/50 group-hover:scale-105 transition-transform duration-300">
                        <Wallet size={20} />
                    </div>
                </div>

                {/* Metric 2 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Average Salary</span>
                        <span className="text-2xl font-extrabold text-gray-900 block tracking-tight">
                            {formatCurrency(averageSalary)}
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block">Per Staff Member</span>
                    </div>
                    <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl border border-emerald-100/50 group-hover:scale-105 transition-transform duration-300">
                        <Coins size={20} />
                    </div>
                </div>

                {/* Metric 3 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">High Earners</span>
                        <span className="text-2xl font-extrabold text-gray-900 block tracking-tight">
                            {topEarnerCount} Employees
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block">Earning ≥ ₹1,00,000 / mo</span>
                    </div>
                    <div className="bg-purple-50 text-purple-600 p-3.5 rounded-xl border border-purple-100/50 group-hover:scale-105 transition-transform duration-300">
                        <TrendingUp size={20} />
                    </div>
                </div>

                {/* Metric 4 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 group cursor-default">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Top Budget Dept</span>
                        <span className="text-base font-bold text-gray-900 block truncate max-w-[150px] leading-tight">
                            {highestBudgetDept?.name || 'Technology'}
                        </span>
                        <span className="text-[10px] text-gray-500 font-medium block">
                            {highestBudgetDept ? formatCurrency(highestBudgetDept.totalBudget) : '₹0'} Allocated
                        </span>
                    </div>
                    <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl border border-amber-100/50 group-hover:scale-105 transition-transform duration-300">
                        <Building2 size={20} />
                    </div>
                </div>

            </section>

            {/* TAB SELECTOR: SALARIES VS PAYROLL */}
            <section className="pt-6">
                <div className="flex items-center gap-3 border-b border-gray-200 pb-3">
                    <button
                        onClick={() => setActiveTab('salaries')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            activeTab === 'salaries'
                                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                        }`}
                    >
                        Employee Salaries Directory ({employees.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('payroll')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            activeTab === 'payroll'
                                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                        }`}
                    >
                        Payroll Records & Payslips ({payrolls?.length || 0})
                    </button>
                </div>
            </section>

            {/* SECTION 1: SALARIES VIEW */}
            {activeTab === 'salaries' && (
                <>
                    {/* DEPARTMENT BUDGET BREAKDOWN & SALARY BANDS */}
                    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6">
                        
                        {/* Department Budget Breakdown */}
                        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs lg:col-span-2">
                            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                                <div>
                                    <h3 className="text-sm font-bold text-gray-900">Department Budget Allocation</h3>
                                    <p className="text-xs text-gray-400 font-medium mt-0.5">Corporate spend segregated across departments</p>
                                </div>
                                <span className="text-xs font-bold text-gray-500 bg-gray-50 border border-gray-150 px-2.5 py-1 rounded-lg">
                                    {departmentsList?.length || 0} Departments
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5">
                                {deptStats.map((dept) => (
                                    <div key={dept.id} className="p-4 rounded-xl border border-gray-150/80 bg-gray-50/50 hover:bg-white hover:border-gray-300 transition-all duration-200">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-bold text-gray-900 truncate">{dept.name}</span>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                                                {dept.count} Staff
                                            </span>
                                        </div>
                                        <div className="flex items-baseline justify-between mt-3">
                                            <span className="text-xs text-gray-500 font-medium">Allocated Budget</span>
                                            <span className="text-base font-extrabold text-gray-900">{formatCurrency(dept.totalBudget)}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-[11px] text-gray-400 mt-1">
                                            <span>Avg: {formatCurrency(dept.average)}</span>
                                            <span>Range: {formatCurrency(dept.min)} - {formatCurrency(dept.max)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Salary Bands Distribution */}
                        <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100">Compensation Tiers</h3>
                                <p className="text-xs text-gray-400 font-medium mt-1 pb-4">Workforce salary tier distribution</p>
                            </div>

                            <div className="space-y-4 py-2 flex-1 flex flex-col justify-center">
                                {salaryBands.map((band, idx) => (
                                    <div key={idx} className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs font-semibold">
                                            <span className="text-gray-700">{band.name}</span>
                                            <span className={band.textColor}>{band.count} ({band.percent}%)</span>
                                        </div>
                                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full bg-gradient-to-r ${band.color} transition-all duration-500`}
                                                style={{ width: `${band.percent}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-4 border-t border-gray-100 text-[11px] text-gray-400 flex items-center justify-between">
                                <span>Total Tracked</span>
                                <span className="font-bold text-gray-700">{totalCount} Active Employees</span>
                            </div>
                        </div>

                    </section>

                    {/* SEARCH & FILTERS */}
                    <section className="pt-6">
                        <div className="bg-white border border-gray-200/80 rounded-2xl p-4.5 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
                            
                            {/* Search */}
                            <div className="relative w-full md:max-w-sm">
                                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search Employee, ID, Designation..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all font-medium"
                                />
                            </div>

                            {/* Department filter */}
                            <div className="flex items-center gap-2 w-full md:w-auto">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1">
                                    <Building2 size={12} />
                                    <span>Dept:</span>
                                </span>
                                <select
                                    value={selectedDeptFilter}
                                    onChange={(e) => setSelectedDeptFilter(e.target.value)}
                                    className="w-full sm:w-auto px-3.5 py-2.5 bg-gray-55 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                                >
                                    <option value="All">All Departments</option>
                                    {departmentsList.map((dept) => (
                                        <option key={dept._id} value={dept.dep_name}>{dept.dep_name}</option>
                                    ))}
                                </select>
                            </div>

                        </div>
                    </section>

                    {/* EMPLOYEES SALARIES TABLE */}
                    <section className="pt-6">
                        <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col">
                            <div className="overflow-x-auto w-full">
                                <table className="w-full text-left border-collapse min-w-[900px]">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200/80 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                            <th className="py-4 px-6">Employee ID</th>
                                            <th className="py-4 px-6">Name</th>
                                            <th className="py-4 px-6">Department</th>
                                            <th className="py-4 px-6">Designation</th>
                                            <th className="py-4 px-6">Base Salary</th>
                                            <th className="py-4 px-6 text-right w-36">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-150/60">
                                        {emp_loading ? (
                                            <tr>
                                                <td colSpan="6" className="py-8 text-center text-sm font-semibold text-gray-400">
                                                    Loading employee salaries...
                                                </td>
                                            </tr>
                                        ) : filteredEmployees.length > 0 ? (
                                            paginatedEmployees.map((emp) => {
                                                const deptName = emp.department?.dep_name || 'Unassigned';
                                                return (
                                                    <tr key={emp._id} className="hover:bg-gray-50/30 transition-all duration-200">
                                                        
                                                        {/* ID */}
                                                        <td className="py-3.5 px-6">
                                                            <span className="text-xs font-bold font-mono text-gray-500 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg">
                                                                {emp.employeeId}
                                                            </span>
                                                        </td>

                                                        {/* Name */}
                                                        <td className="py-3.5 px-6">
                                                            <div className="flex items-center gap-3">
                                                                {getProfileImage(emp.userId?.profileImage) ? (
                                                                    <img
                                                                        src={getProfileImage(emp.userId.profileImage)}
                                                                        alt={emp.userId?.name}
                                                                        onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }}
                                                                        className="w-10 h-10 rounded-full object-cover border border-gray-200 shrink-0"
                                                                    />
                                                                ) : (
                                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                                                                        {emp.userId?.name ? emp.userId.name.charAt(0).toUpperCase() : 'E'}
                                                                    </div>
                                                                )}
                                                                <div className="flex flex-col min-w-0">
                                                                    <span className="text-sm font-bold text-gray-900 leading-snug">{emp.userId?.name}</span>
                                                                    <span className="text-[11px] text-gray-400 truncate font-semibold leading-none mt-1">{emp.userId?.email}</span>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        {/* Department */}
                                                        <td className="py-3.5 px-6">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                                                                    <Building2 size={14} />
                                                                </div>
                                                                <span className="text-sm font-semibold text-gray-700">{deptName}</span>
                                                            </div>
                                                        </td>

                                                        {/* Designation */}
                                                        <td className="py-3.5 px-6">
                                                            <div className="flex items-center gap-2 text-sm text-gray-800 font-bold">
                                                                <Briefcase size={13} className="text-gray-400" />
                                                                <span>{emp.designation || 'Staff'}</span>
                                                            </div>
                                                        </td>

                                                        {/* Salary */}
                                                        <td className="py-3.5 px-6">
                                                            <span className="text-sm font-extrabold text-gray-900">
                                                                {formatCurrency(emp.salary)}
                                                            </span>
                                                        </td>

                                                        {/* Actions */}
                                                        <td className="py-3.5 px-6 text-right">
                                                            <button
                                                                onClick={() => handleAdjustSalaryClick(emp)}
                                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-xl transition-all outline-none cursor-pointer hover:scale-[1.01]"
                                                                title="Adjust Employee Salary"
                                                            >
                                                                <Edit3 size={12} />
                                                                <span>Adjust</span>
                                                            </button>
                                                        </td>

                                                    </tr>
                                                );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="py-12 text-center text-sm font-medium text-gray-400">
                                                    No employee records matched your search parameters.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination for Salaries Table */}
                            <Pagination
                                currentPage={salaryPage}
                                totalRecords={filteredEmployees.length}
                                pageSize={salaryPageSize}
                                onPageChange={(page) => setSalaryPage(page)}
                                onPageSizeChange={(newSize) => setSalaryPageSize(newSize)}
                            />
                        </div>
                    </section>
                </>
            )}

            {/* SECTION 2: PAYROLL RECORDS VIEW */}
            {activeTab === 'payroll' && (
                <section className="pt-6">
                    <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col">
                        <div className="overflow-x-auto w-full">
                            <table className="w-full text-left border-collapse min-w-[950px]">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200/80 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                        <th className="py-4 px-6">Period</th>
                                        <th className="py-4 px-6">Employee</th>
                                        <th className="py-4 px-6">Gross Pay</th>
                                        <th className="py-4 px-6">Base Deductions</th>
                                        <th className="py-4 px-6">Late Penalties</th>
                                        <th className="py-4 px-6">Excess Leave</th>
                                        <th className="py-4 px-6">Total Deductions</th>
                                        <th className="py-4 px-6">Net Take-Home</th>
                                        <th className="py-4 px-6">Status</th>
                                        <th className="py-4 px-6 text-right w-44">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-150">
                                    {payrollLoading ? (
                                        <tr>
                                            <td colSpan="10" className="py-8 text-center text-sm text-gray-400">
                                                Loading payroll records...
                                            </td>
                                        </tr>
                                    ) : (payrolls || []).length === 0 ? (
                                        <tr>
                                            <td colSpan="10" className="py-12 text-center text-sm text-gray-400 font-medium">
                                                No payrolls generated yet. Click "Generate Monthly Payroll" to run calculation.
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedPayrolls.map((p) => {
                                            const monthName = new Date(p.year, p.month - 1).toLocaleString('default', { month: 'short' });
                                            const empName = p.employeeId?.userId?.name || 'Staff';
                                            const empId = p.employeeId?.employeeId || 'EMP';
                                            const baseDeductions = Math.max(0, (p.deductions || 0) - (p.lateDeductions || 0) - (p.excessLeaveDeductions || 0));

                                            return (
                                                <tr key={p._id} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="py-4 px-6">
                                                        <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                                                             {monthName} {p.year}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-6">
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-bold text-gray-900">{empName}</span>
                                                            <span className="text-xs text-gray-400 font-mono">{empId}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-4 px-6 text-sm font-semibold text-gray-700">
                                                        {formatCurrency(p.grossSalary)}
                                                    </td>
                                                    <td className="py-4 px-6 text-sm font-semibold text-gray-500 font-mono">
                                                        {formatCurrency(baseDeductions)}
                                                    </td>
                                                    <td className="py-4 px-6 text-sm">
                                                        {p.lateDeductions > 0 ? (
                                                            <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md text-xs">
                                                                -{formatCurrency(p.lateDeductions)}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400 font-mono text-xs">₹0</span>
                                                        )}
                                                    </td>
                                                    <td className="py-4 px-6 text-sm">
                                                        {p.excessLeaveDeductions > 0 ? (
                                                            <span className="inline-flex items-center gap-1 font-mono font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md text-xs">
                                                                -{formatCurrency(p.excessLeaveDeductions)}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400 font-mono text-xs">₹0</span>
                                                        )}
                                                    </td>
                                                    <td className="py-4 px-6 text-sm font-semibold text-rose-600 font-mono">
                                                        {formatCurrency(p.deductions)}
                                                    </td>
                                                    <td className="py-4 px-6 text-sm font-extrabold text-emerald-600 font-mono">
                                                        {formatCurrency(p.netSalary)}
                                                    </td>
                                                    <td className="py-4 px-6">
                                                        <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider border ${
                                                            p.paymentStatus === 'Paid'
                                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                : 'bg-amber-50 text-amber-700 border-amber-200'
                                                        }`}>
                                                            {p.paymentStatus}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-6 text-right space-x-2">
                                                        {p.paymentStatus !== 'Paid' && (
                                                            <>
                                                                <button
                                                                    onClick={() => handleRecalculate(p._id)}
                                                                    disabled={recalculatingId === p._id}
                                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                                                                    title="Recalculate & Sync Penalties / Deductions"
                                                                >
                                                                    <RefreshCw size={11} className={recalculatingId === p._id ? "animate-spin" : ""} />
                                                                    <span>Sync</span>
                                                                </button>
                                                                <button
                                                                    onClick={() => handleMarkPaid(p._id)}
                                                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-all shadow-xs cursor-pointer"
                                                                >
                                                                    Pay
                                                                </button>
                                                            </>
                                                        )}
                                                        <button
                                                            onClick={() => handleDownloadPayslip(p._id)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-bold transition-all cursor-pointer"
                                                            title="Download PDF Payslip"
                                                        >
                                                            <FileDown size={13} />
                                                            <span>PDF</span>
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination for Payroll Records Table */}
                        <Pagination
                            currentPage={payrollPage}
                            totalRecords={(payrolls || []).length}
                            pageSize={payrollPageSize}
                            onPageChange={(page) => setPayrollPage(page)}
                            onPageSizeChange={(newSize) => setPayrollPageSize(newSize)}
                        />
                    </div>
                </section>
            )}

            {/* ADJUST SALARY MODAL */}
            {isEditModalOpen && editingEmployee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        onClick={() => setIsEditModalOpen(false)}
                        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
                    />

                    <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-3xl p-6 shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <h3 className="text-base font-bold text-gray-900">Adjust Base Salary</h3>
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="mt-4 flex items-center gap-3.5 bg-gray-50 border border-gray-150 rounded-2xl p-3.5">
                            {getProfileImage(editingEmployee.userId?.profileImage) ? (
                                <img
                                    src={getProfileImage(editingEmployee.userId.profileImage)}
                                    alt={editingEmployee.userId?.name}
                                    className="w-11 h-11 rounded-full object-cover border border-gray-200 shrink-0"
                                />
                            ) : (
                                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                                    {editingEmployee.userId?.name ? editingEmployee.userId.name.charAt(0).toUpperCase() : 'E'}
                                </div>
                            )}
                            <div className="flex flex-col min-w-0">
                                <span className="text-sm font-bold text-gray-900 leading-snug">{editingEmployee.userId?.name}</span>
                                <span className="text-[11px] text-gray-400 font-bold tracking-wide uppercase mt-0.5">
                                    {editingEmployee.designation || 'Staff'} • {editingEmployee.employeeId}
                                </span>
                            </div>
                        </div>

                        <form onSubmit={handleSaveSalary} className="mt-5 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                                    New Base Monthly Salary (₹)
                                </label>
                                <div className="relative rounded-xl shadow-xs">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 font-bold text-sm">
                                        ₹
                                    </div>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        placeholder="e.g. 75000"
                                        value={newSalary}
                                        onChange={(e) => setNewSalary(e.target.value)}
                                        className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all"
                                    />
                                </div>
                                <span className="text-[10px] text-gray-400 block mt-1 leading-snug">
                                    Current Base: <span className="font-bold text-gray-700">{formatCurrency(editingEmployee.salary)}</span>
                                </span>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-bold transition-all flex items-center gap-2 hover:scale-[1.01] cursor-pointer"
                                >
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* GENERATE PAYROLL MODAL */}
            {isGenerateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        onClick={() => setIsGenerateModalOpen(false)}
                        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
                    />

                    <div className="relative w-full max-w-md bg-white border border-gray-200 rounded-3xl p-6 shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <h3 className="text-base font-bold text-gray-900">Run Monthly Payroll</h3>
                            <button
                                onClick={() => setIsGenerateModalOpen(false)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleRunPayroll} className="mt-5 space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                                        Month
                                    </label>
                                    <select
                                        value={payrollMonth}
                                        onChange={(e) => setPayrollMonth(parseInt(e.target.value, 10))}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800"
                                    >
                                        {[
                                            'January', 'February', 'March', 'April', 'May', 'June',
                                            'July', 'August', 'September', 'October', 'November', 'December'
                                        ].map((m, i) => (
                                            <option key={i + 1} value={i + 1}>{m}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1">
                                        Year
                                    </label>
                                    <input
                                        type="number"
                                        value={payrollYear}
                                        onChange={(e) => setPayrollYear(parseInt(e.target.value, 10))}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800"
                                    />
                                </div>
                            </div>

                            <p className="text-xs text-gray-500 font-medium leading-relaxed bg-blue-50/70 p-3 rounded-xl border border-blue-100">
                                This will compute base pay, allowances, deductions, and net salary for all {totalCount} active staff members and create individual payslips.
                            </p>

                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsGenerateModalOpen(false)}
                                    className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isGenerating}
                                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-bold transition-all flex items-center gap-2 hover:scale-[1.01] cursor-pointer"
                                >
                                    {isGenerating ? 'Processing...' : 'Run Payroll Calculation'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default SalaryDashboard;

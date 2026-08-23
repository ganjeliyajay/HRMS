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
    Briefcase
} from 'lucide-react';
import { getEmployees, updateEmployee } from '../../../store/employees/EmployeesThunk';
import { getDepartment } from '../../../store/department/DepartmentThunk';

// Premium fallback dummy data
const DUMMY_DEPARTMENTS = [
    { _id: 'dummy-dept-1', dep_name: 'Technology' },
    { _id: 'dummy-dept-2', dep_name: 'Creative & Design' },
    { _id: 'dummy-dept-3', dep_name: 'Marketing & Sales' },
    { _id: 'dummy-dept-4', dep_name: 'Operations' }
];

const DUMMY_EMPLOYEES = [
    {
        _id: 'dummy-emp-1',
        employeeId: 'EMP-20260001',
        userId: {
            _id: 'dummy-user-1',
            name: 'Alexander Wright',
            email: 'alex.wright@company.com',
            role: 'admin',
            profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&q=80'
        },
        department: { _id: 'dummy-dept-1', dep_name: 'Technology' },
        designation: 'Lead Architect',
        salary: 145000,
        status: 'Active',
        createAt: '2024-01-15T00:00:00.000Z'
    },
    {
        _id: 'dummy-emp-2',
        employeeId: 'EMP-20260002',
        userId: {
            _id: 'dummy-user-2',
            name: 'Samantha Vance',
            email: 'samantha.v@company.com',
            role: 'employee',
            profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=256'
        },
        department: { _id: 'dummy-dept-2', dep_name: 'Creative & Design' },
        designation: 'Lead UI/UX Designer',
        salary: 112000,
        status: 'Active',
        createAt: '2024-03-22T00:00:00.000Z'
    },
    {
        _id: 'dummy-emp-3',
        employeeId: 'EMP-20260003',
        userId: {
            _id: 'dummy-user-3',
            name: 'Marcus Thorne',
            email: 'm.thorne@company.com',
            role: 'employee',
            profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80'
        },
        department: { _id: 'dummy-dept-3', dep_name: 'Marketing & Sales' },
        designation: 'Growth Manager',
        salary: 85000,
        status: 'Active',
        createAt: '2024-06-10T00:00:00.000Z'
    },
    {
        _id: 'dummy-emp-4',
        employeeId: 'EMP-20260004',
        userId: {
            _id: 'dummy-user-4',
            name: 'Elena Rostova',
            email: 'e.rostova@company.com',
            role: 'employee',
            profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=100&q=80'
        },
        department: { _id: 'dummy-dept-1', dep_name: 'Technology' },
        designation: 'Frontend Engineer',
        salary: 72000,
        status: 'Active',
        createAt: '2025-02-01T00:00:00.000Z'
    },
    {
        _id: 'dummy-emp-5',
        employeeId: 'EMP-20260005',
        userId: {
            _id: 'dummy-user-5',
            name: 'David Kim',
            email: 'david.kim@company.com',
            role: 'employee',
            profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80'
        },
        department: { _id: 'dummy-dept-4', dep_name: 'Operations' },
        designation: 'Ops Specialist',
        salary: 48000,
        status: 'Active',
        createAt: '2025-05-18T00:00:00.000Z'
    },
    {
        _id: 'dummy-emp-6',
        employeeId: 'EMP-20260006',
        userId: {
            _id: 'dummy-user-6',
            name: 'Aisha Patel',
            email: 'aisha.p@company.com',
            role: 'employee',
            profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
        },
        department: { _id: 'dummy-dept-2', dep_name: 'Creative & Design' },
        designation: 'Junior Designer',
        salary: 28000,
        status: 'Active',
        createAt: '2025-11-05T00:00:00.000Z'
    }
];

const SalaryDashboard = () => {
    const dispatch = useDispatch();
    const API = import.meta.env.VITE_API_IMAGE;

    // Redux selectors
    const { employees: reduxEmployees, emp_loading } = useSelector((s) => s.employee);
    const { department: reduxDepartments } = useSelector((s) => s.department);

    // Local states initialized with fallback values
    const [employees, setEmployees] = useState(DUMMY_EMPLOYEES);
    const [departmentsList, setDepartmentsList] = useState(DUMMY_DEPARTMENTS);
    const [isDemoMode, setIsDemoMode] = useState(true);

    // Local filter and UI states
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedDeptFilter, setSelectedDeptFilter] = useState('All');
    const [toast, setToast] = useState(null);

    // Modal state for editing salary
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [newSalary, setNewSalary] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    // Fetch data on mount
    useEffect(() => {
        dispatch(getEmployees());
        dispatch(getDepartment());
    }, [dispatch]);

    // Update working state when redux returns loaded objects
    useEffect(() => {
        if (reduxEmployees && reduxEmployees.length > 0) {
            setEmployees(reduxEmployees);
            setIsDemoMode(false);
        } else {
            setEmployees(DUMMY_EMPLOYEES);
            setIsDemoMode(true);
        }
    }, [reduxEmployees]);

    useEffect(() => {
        if (reduxDepartments && reduxDepartments.length > 0) {
            setDepartmentsList(reduxDepartments);
        } else {
            setDepartmentsList(DUMMY_DEPARTMENTS);
        }
    }, [reduxDepartments]);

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
        }).format(value);
    };

    // 1. Calculations: Basic stats
    const totalCount = employees?.length || 0;
    const totalPayroll = employees?.reduce((sum, emp) => sum + (Number(emp.salary) || 0), 0) || 0;
    const averageSalary = totalCount > 0 ? Math.round(totalPayroll / totalCount) : 0;
    const topEarnerCount = employees?.filter(emp => (Number(emp.salary) || 0) >= 100000).length || 0;

    // 2. Calculations: Department breakdown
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

    // 3. Calculations: Salary Band Distribution
    let bandJunior = 0;       // < 30k
    let bandIntermediate = 0; // 30k - 60k
    let bandAdvanced = 0;     // 60k - 100k
    let bandExecutive = 0;    // > 100k

    if (employees) {
        employees.forEach((emp) => {
            const sal = Number(emp.salary) || 0;
            if (sal < 30000) bandJunior++;
            else if (sal < 60000) bandIntermediate++;
            else if (sal < 100000) bandAdvanced++;
            else bandExecutive++;
        });
    }

    const totalMatchedBands = (bandJunior + bandIntermediate + bandAdvanced + bandExecutive) || 1;
    const salaryBands = [
        { name: 'Junior (< ₹30k)', count: bandJunior, percent: Math.round((bandJunior / totalMatchedBands) * 100), color: 'from-blue-500 to-indigo-600', textColor: 'text-blue-600', bgColor: 'bg-blue-50' },
        { name: 'Intermediate (₹30k - ₹60k)', count: bandIntermediate, percent: Math.round((bandIntermediate / totalMatchedBands) * 100), color: 'from-purple-500 to-pink-600', textColor: 'text-purple-600', bgColor: 'bg-purple-50' },
        { name: 'Advanced (₹60k - ₹100k)', count: bandAdvanced, percent: Math.round((bandAdvanced / totalMatchedBands) * 100), color: 'from-amber-500 to-orange-600', textColor: 'text-amber-600', bgColor: 'bg-amber-50' },
        { name: 'Executive (> ₹100k)', count: bandExecutive, percent: Math.round((bandExecutive / totalMatchedBands) * 100), color: 'from-emerald-500 to-teal-600', textColor: 'text-emerald-600', bgColor: 'bg-emerald-50' }
    ];

    // 4. Filtering employees list
    const filteredEmployees = employees?.filter(emp => {
        const matchesSearch =
            emp.userId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.employeeId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.userId?.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.userId?.email?.toLowerCase().includes(searchQuery.toLowerCase());

        const deptName = emp.department?.dep_name || 'Unassigned';
        const matchesDept = selectedDeptFilter === 'All' || deptName === selectedDeptFilter;

        return matchesSearch && matchesDept;
    }) || [];

    // Helper to get image path or null
    const getProfileImage = (profileImage) => {
        if (profileImage) {
            if (profileImage.startsWith('http://') || profileImage.startsWith('https://') || profileImage.startsWith('data:')) {
                return profileImage;
            }
            return `${API}/${profileImage}`;
        }
        return null;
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
            if (isDemoMode || editingEmployee._id.startsWith('dummy-')) {
                // Adjust value locally inside fallback demo environment
                setEmployees(prev => prev.map(emp => {
                    if (emp._id === editingEmployee._id) {
                        return { ...emp, salary: salaryNum };
                    }
                    return emp;
                }));
                showNotification(`[Demo Mode] Salary for ${editingEmployee.userId?.name} updated to ${formatCurrency(salaryNum)}!`);
                setIsEditModalOpen(false);
                setEditingEmployee(null);
                setIsSaving(false);
                return;
            }

            // Real DB-connected submission
            const updatePayload = {
                name: editingEmployee.userId?.name || '',
                email: editingEmployee.userId?.email || '',
                employeeId: editingEmployee.employeeId || '',
                dob: editingEmployee.dob ? editingEmployee.dob.split('T')[0] : '',
                gender: editingEmployee.gender || 'Male',
                maritalStatus: editingEmployee.maritalStatus || 'Single',
                designation: editingEmployee.userId?.role || editingEmployee.designation || '',
                department: editingEmployee.department?._id || editingEmployee.department || '',
                salary: salaryNum,
                role: editingEmployee.userId?.role || 'employee',
                profileImage: editingEmployee.userId?.profileImage || ''
            };

            await dispatch(updateEmployee({ id: editingEmployee._id, formData: updatePayload })).unwrap();
            showNotification(`Salary for ${editingEmployee.userId?.name} updated successfully!`);
            setIsEditModalOpen(false);
            setEditingEmployee(null);

            // Refetch directory to update totals in UI
            dispatch(getEmployees());
        } catch (error) {
            console.error('Failed to update salary:', error);
            showNotification(error?.message || 'Failed to update employee salary.', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">
            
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
                        {isDemoMode ? (
                            <span className="bg-amber-100 text-amber-800 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                                Demo Fallback Mode
                            </span>
                        ) : (
                            <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full font-bold">
                                Live Metrics
                            </span>
                        )}
                    </h1>
                    <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
                        Overview of corporate salary expenditures, departmental budget allocation, and inline payroll adjustments.
                    </p>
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
                            {highestBudgetDept ? highestBudgetDept.name : 'None'}
                        </span>
                        <span className="text-[11px] font-bold text-blue-600 block mt-1">
                            {highestBudgetDept ? formatCurrency(highestBudgetDept.totalBudget) : '₹0'}
                        </span>
                    </div>
                    <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl border border-amber-100/50 group-hover:scale-105 transition-transform duration-300">
                        <Building2 size={20} />
                    </div>
                </div>

            </section>

            {/* VISUAL CHARTS ROW */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6">
                
                {/* Departmental Allocation List and Budgets */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs lg:col-span-2 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">Departmental Salary Allocation</h3>
                                <p className="text-xs text-gray-400 font-medium mt-0.5">Budget distributions across corporate divisions</p>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">
                                {deptStats.length} Depts
                            </span>
                        </div>

                        <div className="overflow-y-auto max-h-[300px] mt-4 space-y-4 pr-1">
                            {deptStats.length > 0 ? (
                                deptStats.map((stat) => {
                                    const percentOfTotal = totalPayroll > 0 ? Math.round((stat.totalBudget / totalPayroll) * 100) : 0;
                                    return (
                                        <div key={stat.id} className="space-y-1.5">
                                            <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-bold text-gray-900">{stat.name}</span>
                                                    <span className="text-gray-400">({stat.count} staff)</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-gray-900 font-bold">{formatCurrency(stat.totalBudget)}</span>
                                                    <span className="text-gray-400 font-normal">| {percentOfTotal}%</span>
                                                </div>
                                            </div>
                                            
                                            {/* Progress Bar */}
                                            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-blue-600 rounded-full transition-all duration-500 ease-out"
                                                    style={{ width: `${percentOfTotal}%` }}
                                                />
                                            </div>

                                            {/* Extra Mini-Details */}
                                            <div className="flex items-center justify-between text-[10px] text-gray-400 font-medium">
                                                <span>Avg: {formatCurrency(stat.average)}</span>
                                                <span>Range: {formatCurrency(stat.min)} - {formatCurrency(stat.max)}</span>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="text-center py-8 text-sm text-gray-400">No department statistics available.</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Salary Bands Distribution Chart */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                    <div>
                        <div className="pb-4 border-b border-gray-100">
                            <h3 className="text-base font-bold text-gray-900">Salary Bands</h3>
                            <p className="text-xs text-gray-400 font-medium mt-0.5">Staff headcount ratio by pay tier</p>
                        </div>

                        <div className="mt-6 space-y-4.5">
                            {salaryBands.map((band, idx) => (
                                <div key={idx} className="space-y-1.5">
                                    <div className="flex items-center justify-between text-xs font-semibold">
                                        <span className="text-gray-700">{band.name}</span>
                                        <span className={`${band.textColor} bg-gray-50 border border-gray-150 px-2 py-0.5 rounded-md font-bold`}>
                                            {band.count} Staff ({band.percent}%)
                                        </span>
                                    </div>
                                    
                                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full bg-gradient-to-r ${band.color} rounded-full transition-all duration-500 ease-out`}
                                            style={{ width: `${band.percent}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="pt-4 border-t border-gray-100 mt-4 flex items-center gap-2 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                        <Sparkles size={12} className="text-amber-500 animate-pulse" />
                        <span>Dynamic bracket categorization</span>
                    </div>
                </div>

            </section>

            {/* SEARCH AND FILTERS */}
            <section className="pt-6">
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4.5 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
                    
                    {/* Search Field */}
                    <div className="relative w-full md:max-w-sm">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search Name, Employee ID, Designation..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all placeholder-gray-400 text-gray-800 font-medium"
                        />
                    </div>

                    {/* Department Dropdown Filter */}
                    <div className="flex items-center gap-2 bg-gray-55 w-full md:w-auto self-end md:self-auto">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wide flex items-center gap-1">
                            <Filter size={12} />
                            <span>Dept:</span>
                        </span>
                        <select
                            value={selectedDeptFilter}
                            onChange={(e) => setSelectedDeptFilter(e.target.value)}
                            className="w-full md:w-auto px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                        >
                            <option value="All">All Departments</option>
                            {departmentsList && departmentsList.map((dep) => (
                                <option key={dep._id} value={dep.dep_name}>
                                    {dep.dep_name}
                                </option>
                            ))}
                        </select>
                    </div>

                </div>
            </section>

            {/* EMPLOYEES SALARY TABLE */}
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
                                {emp_loading && !isDemoMode ? (
                                    <tr>
                                        <td colSpan="6" className="py-8 text-center text-sm font-semibold text-gray-400">
                                            Loading employee salaries...
                                        </td>
                                    </tr>
                                ) : filteredEmployees.length > 0 ? (
                                    filteredEmployees.map((emp) => {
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
                                                                className="w-10 h-10 rounded-full object-cover border border-gray-200 flex-shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs flex-shrink-0">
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
                                                        <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                                                            <Building2 size={14} />
                                                        </div>
                                                        <span className="text-sm font-semibold text-gray-700">{deptName}</span>
                                                    </div>
                                                </td>

                                                {/* Designation */}
                                                <td className="py-3.5 px-6">
                                                    <div className="flex items-center gap-2 text-sm text-gray-800 font-bold">
                                                        <Briefcase size={13} className="text-gray-400" />
                                                        <span>{emp.userId?.role || emp.designation || 'Staff'}</span>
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
                </div>
            </section>

            {/* ADJUST SALARY GLASSMORPHIC MODAL */}
            {isEditModalOpen && editingEmployee && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    
                    {/* Backdrop */}
                    <div
                        onClick={() => setIsEditModalOpen(false)}
                        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
                    />

                    {/* Modal Content */}
                    <div className="relative w-full max-w-md bg-white/95 backdrop-blur-md border border-gray-200/80 rounded-3xl p-6 shadow-2xl overflow-hidden transition-all duration-300 transform scale-100 animate-in zoom-in-95">
                        
                        {/* Header */}
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <h3 className="text-base font-bold text-gray-900">Adjust Base Salary</h3>
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Employee Card Info */}
                        <div className="mt-4 flex items-center gap-3.5 bg-gray-50 border border-gray-150 rounded-2xl p-3.5">
                            {getProfileImage(editingEmployee.userId?.profileImage) ? (
                                <img
                                    src={getProfileImage(editingEmployee.userId.profileImage)}
                                    alt={editingEmployee.userId?.name}
                                    className="w-11 h-11 rounded-full object-cover border border-gray-200"
                                />
                            ) : (
                                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs flex-shrink-0">
                                    {editingEmployee.userId?.name ? editingEmployee.userId.name.charAt(0).toUpperCase() : 'E'}
                                </div>
                            )}
                            <div className="flex flex-col min-w-0">
                                <span className="text-sm font-bold text-gray-900 leading-snug">{editingEmployee.userId?.name}</span>
                                <span className="text-[11px] text-gray-400 font-bold tracking-wide uppercase mt-0.5">
                                    {editingEmployee.userId?.role || editingEmployee.designation || 'Staff'} • {editingEmployee.employeeId}
                                </span>
                            </div>
                        </div>

                        {/* Form */}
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

                            {/* Actions */}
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
                                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-bold transition-all flex items-center gap-2 hover:scale-[1.01]"
                                >
                                    {isSaving ? (
                                        <>
                                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            <span>Saving...</span>
                                        </>
                                    ) : (
                                        <span>Save Changes</span>
                                    )}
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

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    Search,
    Plus,
    Edit2,
    Trash2,
    Building2,
    UserCheck,
    UserMinus,
    Coins,
    Eye,
    Grid,
    List,
    Briefcase,
    CheckCircle2
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { getDepartment } from '../../../store/department/DepartmentThunk';
import { deleteEmployee, getEmployees } from '../../../store/employees/EmployeesThunk';
import DeleteModal from '../../../components/common/DeleteModal';
import Pagination from '../../../components/common/Pagination';

const EmployeesList = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch()
    const IMAGE_URL = import.meta.env.VITE_API_IMAGE

    const { employees, emp_loading } = useSelector(s => s.employee)
    const { department } = useSelector(s => s.department)



    useEffect(() => {
        dispatch(getEmployees()).unwrap()
        dispatch(getDepartment()).unwrap()
    }, [dispatch])

    // Layout View Mode (Table List or Card Grid)
    const [viewMode, setViewMode] = useState('list');

    // Interactive Toast Notifications
    const [toast, setToast] = useState(null);
    const showNotification = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };


    // Interactivity and filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [filterDept, setFilterDept] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Detail Modal & Delete States
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [employeeToDelete, setEmployeeToDelete] = useState(null);

    // Filters logic
    const filteredEmployees = employees?.filter(emp => {
        const matchesSearch =
            emp.userId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp?.employeeId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp?.userId?.role?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp?.userId?.email?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesDept = filterDept === 'All' || emp.department.dep_name === filterDept;
        const matchesStatus = filterStatus === 'All' || emp.status === filterStatus;

        return matchesSearch && matchesDept && matchesStatus;
    });

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, filterDept, filterStatus]);

    const paginatedEmployees = filteredEmployees.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    // Calculate high-level stats
    const totalCount = employees.length;
    const activeCount = employees.filter(e => e.status === 'Active').length;
    const leaveCount = employees.filter(e => e.status === 'On Leave').length;
    const averageSalary = 0
    //  Math.round(
    //     employees.reduce((acc, curr) => acc + Number(curr.salary.replace(/[^0-9]/g, '')), 0) / totalCount
    // );

    const confirmDelete = async () => {
        try {
            await dispatch(deleteEmployee(employeeToDelete)).unwrap()
            await dispatch(getEmployees()).unwrap();
            showNotification('Employee record updated successfully!');
            setIsDeleteOpen(false);
            setEmployeeToDelete(null);
        } catch (error) {
            showNotification(error?.message || 'Failed to update employee status', 'error');
        }
    }


    if (emp_loading) {
        return <p>Loading...</p>;
    }

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">

            {/* ========================================== */}
            {/* TOAST FEEDBACK */}
            {/* ========================================== */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
                    <CheckCircle2 size={18} className="text-emerald-400" />
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}

            {/* ========================================================================= */}
            {/* HEADER SECTION */}
            {/* ========================================================================= */}
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200/80 gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                        <span>Employees Directory</span>
                        <span className="bg-blue-100 text-blue-800 text-xs px-2.5 py-1 rounded-full font-bold">
                            {employees.length} Staff
                        </span>
                    </h1>
                    <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
                        Register new team members, adjust salaries, allocate departments, and configure credentials.
                    </p>
                </div>

                <div>
                    <button
                        onClick={() => navigate('/admin-dashboard/add-employees')}
                        className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4.5 py-2.5 rounded-xl transition-all duration-200 shadow-sm shadow-blue-600/10 flex items-center justify-center gap-2 hover:scale-[1.01] cursor-pointer"
                    >
                        <Plus size={18} />
                        <span>Add New Employee</span>
                    </button>
                </div>
            </header>


            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
                {/* Stat 1 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 cursor-default group">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Total Directory size</span>
                        <span className="text-2xl font-bold text-gray-900 block tracking-tight">{totalCount} Employees</span>
                    </div>
                    <div className="bg-blue-50 text-blue-600 p-3 rounded-xl border border-blue-100/50 group-hover:scale-105 transition-transform">
                        <Users size={20} />
                    </div>
                </div>

                {/* Stat 2 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 cursor-default group">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Active Employees</span>
                        <span className="text-2xl font-bold text-gray-900 block tracking-tight text-emerald-600">{activeCount} Staff</span>
                    </div>
                    <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl border border-emerald-100/50 group-hover:scale-105 transition-transform">
                        <UserCheck size={20} />
                    </div>
                </div>

                {/* Stat 3 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 cursor-default group">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Staff on Leave</span>
                        <span className="text-2xl font-bold text-gray-900 block tracking-tight text-amber-600">{leaveCount} Members</span>
                    </div>
                    <div className="bg-amber-50 text-amber-600 p-3 rounded-xl border border-amber-100/50 group-hover:scale-105 transition-transform">
                        <UserMinus size={20} />
                    </div>
                </div>

                {/* Stat 4 */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between hover:shadow-md hover:scale-[1.01] transition-all duration-300 cursor-default group">
                    <div className="space-y-1">
                        <span className="text-xs font-semibold text-gray-400 block">Avg Monthly Salary</span>
                        <span className="text-2xl font-bold text-gray-900 block tracking-tight">₹{averageSalary.toLocaleString()}</span>
                    </div>
                    <div className="bg-purple-50 text-purple-600 p-3 rounded-xl border border-purple-100/50 group-hover:scale-105 transition-transform">
                        <Coins size={20} />
                    </div>
                </div>
            </section>

            <section className="pt-6">
                <div className="bg-white border border-gray-200/80 rounded-2xl p-4.5 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">

                    {/* Search Box */}
                    <div className="relative w-full md:max-w-sm">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search Name, Employee ID, Role..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all placeholder-gray-400 text-gray-800 font-medium"
                        />
                    </div>

                    {/* Selector filters & toggle */}
                    <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full md:w-auto">
                        {/* Department Filter */}
                        <div className="flex items-center gap-2 bg-gray-55 w-full sm:w-auto">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide hidden lg:inline">Dept:</span>
                            <select
                                value={filterDept}
                                onChange={(e) => setFilterDept(e.target.value)}
                                className="w-full sm:w-auto px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                            >
                                <option value="All">All Departments</option>
                                {department && department.map((dep) => <option key={dep._id} value={dep.dep_name}>{dep.dep_name}</option>)}
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide hidden lg:inline">Status:</span>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="w-full sm:w-auto px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Active">Active</option>
                                <option value="On Leave">On Leave</option>
                            </select>
                        </div>

                        {/* Layout Toggle Toggles */}
                        <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden self-stretch sm:self-auto flex-shrink-0">
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2.5 flex-1 sm:flex-none flex items-center justify-center transition-colors ${viewMode === 'list' ? 'bg-blue-50 text-blue-600' : 'bg-white hover:bg-gray-50 text-gray-400'
                                    }`}
                                title="List View"
                            >
                                <List size={16} />
                            </button>
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2.5 flex-1 sm:flex-none flex items-center justify-center border-l border-gray-200 transition-colors ${viewMode === 'grid' ? 'bg-blue-50 text-blue-600' : 'bg-white hover:bg-gray-50 text-gray-400'
                                    }`}
                                title="Grid Card View"
                            >
                                <Grid size={16} />
                            </button>
                        </div>

                    </div>
                </div>
            </section>

            <section className="pt-6">

                {/* MODE A: TABLE LIST MODE */}
                {viewMode === 'list' ? (
                    <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col">
                        <div className="overflow-x-auto w-full">
                            <table className="w-full text-left border-collapse min-w-[900px]">
                                <thead>
                                    <tr className="bg-gray-55/30 bg-gray-50 border-b border-gray-200/80 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                        <th className="py-4 px-6">Employee ID</th>
                                        <th className="py-4 px-6">Name</th>
                                        <th className="py-4 px-6">Department</th>
                                        <th className="py-4 px-6">Role/Designation</th>
                                        <th className="py-4 px-6">Date of Joining</th>
                                        <th className="py-4 px-6 text-right w-36">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-150/60">
                                    {filteredEmployees.length > 0 ? (
                                        paginatedEmployees.map((emp) => (
                                            <tr
                                                key={emp._id}
                                                className="hover:bg-gray-50/30 transition-all duration-200 cursor-pointer"
                                            >
                                                <td className="py-3.5 px-6">
                                                    <span className="text-xs font-bold font-mono text-gray-500 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg">
                                                        {emp.employeeId}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-6">
                                                    <div className="flex items-center gap-3">
                                                        {emp.userId?.profileImage ? (
                                                            <img
                                                                src={`${IMAGE_URL}/${emp.userId.profileImage}`}
                                                                alt={emp.userId?.name || "Employee"}
                                                                onError={(e) => {
                                                                    const name = emp.userId?.name?.trim();
                                                                    const initial = name ? name.charAt(0).toUpperCase() : "E";

                                                                    const avatar = document.createElement("div");
                                                                    avatar.className =
                                                                        "w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm border border-gray-200 flex-shrink-0";
                                                                    avatar.textContent = initial;

                                                                    e.currentTarget.replaceWith(avatar);
                                                                }}
                                                                className="w-10 h-10 rounded-full object-cover border border-gray-250 flex-shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm border border-gray-200 flex-shrink-0">
                                                                {emp.userId?.name?.trim()?.charAt(0)?.toUpperCase() || "E"}
                                                            </div>
                                                        )}

                                                        <div className="flex flex-col min-w-0">
                                                            <span className="text-sm font-bold text-gray-900 leading-snug">
                                                                {emp.userId?.name || "Unknown Employee"}
                                                            </span>

                                                            <span className="text-[11px] text-gray-400 truncate font-semibold leading-none mt-1">
                                                                {emp.userId?.email || ""}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-6">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                                                            <Building2 size={14} />
                                                        </div>
                                                        <span className="text-sm font-semibold text-gray-700">{emp.department.dep_name}</span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-6">
                                                    <span className="text-sm font-bold text-gray-800">{emp.userId.role}</span>
                                                </td>
                                                <td className="py-3.5 px-6 text-sm text-gray-500 font-semibold">
                                                    {emp.createdAt
                                                        ? new Date(emp.createdAt).toLocaleDateString("en-GB")
                                                        : "N/A"}
                                                </td>
                                                <td className="py-3.5 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            onClick={() => navigate(`/admin-dashboard/employees/${emp._id}`)}
                                                            className="p-2 rounded-xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all outline-none cursor-pointer"
                                                            title="View Profile Details"
                                                        >
                                                            <Eye size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => navigate(`/admin-dashboard/employees/edit-employee/${emp._id}`)}

                                                            className="p-2 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 transition-all outline-none cursor-pointer"
                                                            title="Edit Credentials & Info"
                                                        >
                                                            <Edit2 size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setIsDeleteOpen(true); setEmployeeToDelete(emp._id)

                                                            }}
                                                            className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all outline-none cursor-pointer"
                                                            title="Delete Record"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="py-14 text-center text-gray-400 text-sm font-medium">
                                                No employees found matching the filters.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination for Table View */}
                        <Pagination
                            currentPage={currentPage}
                            totalRecords={filteredEmployees.length}
                            pageSize={pageSize}
                            onPageChange={(page) => setCurrentPage(page)}
                            onPageSizeChange={(newSize) => setPageSize(newSize)}
                        />
                    </div>
                ) : (

                    // MODE B: CARD GRID VIEW
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredEmployees.length > 0 ? (
                                paginatedEmployees.map((emp) => (
                                    <div
                                        key={emp._id}
                                        className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:scale-[1.01] transition-all duration-300 cursor-pointer flex flex-col justify-between group"
                                    >
                                        <div>
                                            {/* Card Header Profile */}
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={
                                                            emp.userId?.profileImage
                                                                ? `${IMAGE_URL}/${emp.userId.profileImage}`
                                                                : "/default-avatar.png"
                                                        }
                                                        alt={emp.userId.name}
                                                        className="w-12 h-12 rounded-full object-cover border border-gray-200"
                                                    />
                                                    <div className="flex flex-col">
                                                        <span className="text-base font-bold text-gray-900 group-hover:text-blue-600 transition-colors leading-tight">
                                                            {emp.userId.name}
                                                        </span>
                                                        <span className="text-[10px] font-bold text-gray-400 font-mono mt-1">
                                                            {emp.employeeId}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${emp.status === 'Active'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                    : 'bg-amber-50 text-amber-700 border-amber-100'
                                                    }`}>
                                                    {emp.status}
                                                </span>
                                            </div>

                                            {/* Department badge & Designation */}
                                            <div className="mt-5 space-y-2">
                                                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                                                    <Building2 size={13} className="text-blue-600" />
                                                    <span>{emp.department.dep_name} Dept</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                                                    <Briefcase size={13} className="text-gray-400" />
                                                    <span>{emp.designation}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions & details panel */}
                                        <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-semibold" onClick={(e) => e.stopPropagation()}>
                                            <span>
                                                Joined: {new Date(emp.createAt).toLocaleDateString("en-GB")}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => navigate(`/admin-dashboard/employees/${emp._id}`)}
                                                    className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all outline-none cursor-pointer"
                                                >
                                                    <Eye size={13} />
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/admin-dashboard/employees/edit-employee/${emp._id}`)}
                                                    className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 transition-all outline-none cursor-pointer"
                                                    title="Edit Credentials & Info"
                                                >
                                                    <Edit2 size={13} />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setIsDeleteOpen(true);
                                                        setEmployeeToDelete(emp._id)
                                                    }}
                                                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all outline-none cursor-pointer"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-full bg-white border border-gray-200 rounded-2xl py-14 text-center text-gray-400 text-sm font-medium">
                                    No employees found matching the filters.
                                </div>
                            )}
                        </div>

                        {/* Pagination for Grid View */}
                        <div className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs">
                            <Pagination
                                currentPage={currentPage}
                                totalRecords={filteredEmployees.length}
                                pageSize={pageSize}
                                onPageChange={(page) => setCurrentPage(page)}
                                onPageSizeChange={(newSize) => setPageSize(newSize)}
                            />
                        </div>
                    </div>
                )}

            </section>
            <DeleteModal
                isOpen={isDeleteOpen}
                title="Delete Employee"
                message="Are you sure you want to permanently delete this employee?"
                onCancel={() => {
                    setIsDeleteOpen(false);
                    setEmployeeToDelete(null);
                }}
                onConfirm={confirmDelete}
                loading={emp_loading}
            />
        </div>
    );
};

export default EmployeesList;

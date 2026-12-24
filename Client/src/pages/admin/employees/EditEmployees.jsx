import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    User,
    ArrowLeft,
    Briefcase,
    Coins,
    Shield,
    Upload,
    CheckCircle,
    Mail,
    Calendar,
    Building2,
    Heart,
    UserCheck,
    CheckCircle2,
    AlertCircle,
    Sparkles
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { getDepartment } from '../../../store/department/DepartmentThunk';
import { getEmployee, updateEmployee } from '../../../store/employees/EmployeesThunk';
import { resolveProfileImageUrl, validateImageFile } from '../../../utils/imageUrl';


const EditEmployees = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    // Fetch department list & employees list from store
    const { department } = useSelector(state => state.department || { department: [] });
    const { singleEmployee } = useSelector(state => state.employee)


    useEffect(() => {
        dispatch(getEmployee(id)).unwrap().catch(() => {});
    }, [dispatch, id]);

    useEffect(() => {
        dispatch(getDepartment());
    }, [dispatch]);

    const activeEmployee = singleEmployee;

    // Form data state
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        employeeId: '',
        dob: '',
        gender: '',
        maritalStatus: '',
        designation: '',
        department: '',
        salary: '',
        role: 'employee',
        profileImage: ''
    });

    const [imagePreview, setImagePreview] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        return () => {
            if (imagePreview?.startsWith('blob:')) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    const showNotification = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };


    useEffect(() => {
        if (activeEmployee) {
            setFormData({
                name: activeEmployee.userId?.name || '',
                email: activeEmployee.userId?.email || '',
                employeeId: activeEmployee.employeeId || '',
                dob: activeEmployee.dob ? activeEmployee.dob.split('T')[0] : '',
                gender: activeEmployee.gender || 'Male',
                maritalStatus: activeEmployee.maritalStatus || 'Single',
                designation: activeEmployee.designation || '',
                department: activeEmployee.department?._id || activeEmployee.department || '',
                salary: activeEmployee.salary || '',
                role: activeEmployee.userId?.role || 'employee',
                phone: activeEmployee.userId?.phone || '',
                address: activeEmployee.userId?.address || '',
                city: activeEmployee.userId?.city || '',
                state: activeEmployee.userId?.state || '',
                zip: activeEmployee.userId?.zip || '',
                country: activeEmployee.userId?.country || '',
                profileImage: null
            });

            setImagePreview(resolveProfileImageUrl(activeEmployee.userId?.profileImage));
        }
    }, [activeEmployee]);

    const handleInputChange = (e) => {
        const { name, value, files } = e.target;
        if (name === "profileImage") {
            const file = files?.[0];
            if (!file) return;

            const validation = validateImageFile(file);
            if (!validation.valid) {
                showNotification(validation.error, 'error');
                e.target.value = '';
                return;
            }

            setFormData((prev) => ({ ...prev, [name]: file }));
            setImagePreview(URL.createObjectURL(file));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            await dispatch(updateEmployee({ id, formData })).unwrap();

            showNotification("Employee profile updated successfully!");

            setTimeout(() => {
                navigate("/admin-dashboard/employees");
            }, 1000);

        } catch (error) {
            showNotification(error?.message || "Failed to update employee", "error");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">

            {/* Breadcrumb Back Option */}
            <div className="max-w-4xl mx-auto mb-4 animate-in fade-in duration-200">
                <button
                    onClick={() => navigate('/admin-dashboard/employees')}
                    className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors uppercase tracking-wider cursor-pointer"
                >
                    <ArrowLeft size={14} />
                    <span>Back to Directory</span>
                </button>
            </div>

            {/* Form Card Container */}
            <div className="max-w-4xl mx-auto bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">

                {/* Visual Banner Header */}
                <div className="p-6 md:p-8 border-b border-gray-150 bg-gray-50/20">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                            <UserCheck size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Edit Employee Profile</h2>
                            <p className="text-xs text-gray-500 font-medium mt-0.5">
                                Modify employee information, adjust designation and salary, and update security role configuration.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">

                    {/* SECTION 1: PERSONAL DETAILS */}
                    <div className="space-y-5">
                        <h3 className="text-xs font-bold text-gray-450 uppercase tracking-widest flex items-center gap-2 border-b border-gray-100 pb-2">
                            <User size={14} className="text-blue-500" />
                            <span>Personal Details</span>
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                            {/* Profile Image Drag/Click Widget */}
                            <div className="flex flex-col items-center justify-center p-5 bg-gray-50 border border-dashed border-gray-300 rounded-2xl text-center gap-3 h-full min-h-[190px] relative overflow-hidden group">
                                {imagePreview ? (
                                    <>
                                        <img
                                            src={imagePreview}
                                            alt="Profile Preview"
                                            onError={() => setImagePreview(null)}
                                            className="w-24 h-24 rounded-full object-cover border-2 border-white shadow-md bg-white group-hover:scale-105 transition-transform duration-300"
                                        />
                                        <label className="text-[10px] font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer">
                                            Change Portrait
                                            <input
                                                type="file"
                                                name="profileImage"
                                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                                className="hidden"
                                                onChange={handleInputChange}
                                            />
                                        </label>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 group-hover:scale-105 transition-transform duration-200">
                                            <Upload size={18} />
                                        </div>
                                        <div className="space-y-0.5">
                                            <span className="text-[11px] font-bold text-gray-700 block">Upload Portrait</span>
                                            <span className="text-[9px] text-gray-400 block">JPG, PNG, WEBP up to 5MB</span>
                                        </div>
                                        <label className="px-3 py-1 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-[10px] font-bold text-gray-700 shadow-xs cursor-pointer">
                                            Browse Files
                                            <input
                                                type="file"
                                                name="profileImage"
                                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                                className="hidden"
                                                onChange={handleInputChange}
                                            />
                                        </label>
                                    </>
                                )}
                            </div>

                            {/* Details Input Block */}
                            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* Full Name */}
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                                        Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        placeholder="e.g. Samantha Vance"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
                                    />
                                </div>

                                {/* Email Address */}
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                                        Email Address <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            placeholder="e.g. samantha.vance@company.com"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className="w-full pl-9 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Date of Birth */}
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                                        Date of Birth
                                    </label>
                                    <div className="relative">
                                        <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="date"
                                            name="dob"
                                            value={formData.dob}
                                            onChange={handleInputChange}
                                            className="w-full pl-9 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium text-gray-700 transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Gender Selection */}
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                                        Gender
                                    </label>
                                    <select
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleInputChange}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium text-gray-700 transition-all cursor-pointer"
                                    >
                                        <option>Male</option>
                                        <option>Female</option>
                                        <option>Other</option>
                                    </select>
                                </div>

                                {/* Marital Status */}
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                                        Marital Status
                                    </label>
                                    <select
                                        name="maritalStatus"
                                        value={formData.maritalStatus}
                                        onChange={handleInputChange}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium text-gray-700 transition-all cursor-pointer"
                                    >
                                        <option>Single</option>
                                        <option>Married</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: JOB & PLACEMENT DETAILS */}
                    <div className="space-y-5">
                        <h3 className="text-xs font-bold text-gray-450 uppercase tracking-widest flex items-center gap-2 border-b border-gray-100 pb-2">
                            <Briefcase size={14} className="text-indigo-500" />
                            <span>Job & Placement Details</span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                            {/* Employee ID */}
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                                    Employee ID <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="employeeId"
                                    disabled
                                    value={formData.employeeId}
                                    onChange={handleInputChange}
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-mono transition-all"
                                />
                            </div>

                            {/* Department Dropdown */}
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                                    Department
                                </label>
                                <select
                                    value={formData.department}
                                    onChange={handleInputChange}
                                    name="department"
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium text-gray-700 transition-all cursor-pointer"
                                >
                                    <option value="">Select Department</option>
                                    {department?.map((dep) => (
                                        <option key={dep._id} value={dep._id}>{dep.dep_name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Designation */}
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                                    Designation / Role
                                </label>
                                <input
                                    type="text"
                                    name="designation"
                                    placeholder="e.g. Senior Software Engineer"
                                    value={formData.designation}
                                    onChange={handleInputChange}
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    {/* SECTION 3: SALARY & ACCESS ROLES */}
                    <div className="space-y-5">
                        <h3 className="text-xs font-bold text-gray-450 uppercase tracking-widest flex items-center gap-2 border-b border-gray-100 pb-2">
                            <Coins size={14} className="text-purple-500" />
                            <span>Compensation & Access Roles</span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {/* Monthly Salary */}
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                                    Monthly Basic Salary (₹)
                                </label>
                                <div className="relative">
                                    <Coins size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="number"
                                        name="salary"
                                        placeholder="e.g. 75000"
                                        value={formData.salary}
                                        onChange={handleInputChange}
                                        className="w-full pl-9 pr-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
                                    />
                                </div>
                            </div>

                            {/* System Role */}
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                                    System Security Role
                                </label>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleInputChange}
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium text-gray-700 transition-all cursor-pointer"
                                >
                                    <option value="employee">Employee (Standard Access)</option>
                                    <option value="admin">Admin (Full Control privileges)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* ACTIONS BAR */}
                    <div className="flex gap-4 pt-6 border-t border-gray-150">
                        <button
                            type="button"
                            onClick={() => navigate('/admin-dashboard/employees')}
                            className="flex-1 bg-white hover:bg-gray-50 border border-gray-250 text-gray-700 font-semibold px-4 py-2.5 rounded-xl text-sm transition-all duration-200 hover:scale-[1.01] cursor-pointer text-center"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-500 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all duration-200 shadow-sm shadow-blue-600/10 flex items-center justify-center gap-2 hover:scale-[1.01] cursor-pointer"
                        >
                            {isSaving ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Saving Changes...</span>
                                </>
                            ) : (
                                <>
                                    <CheckCircle size={16} />
                                    <span>Save Employee Changes</span>
                                </>
                            )}
                        </button>
                    </div>

                </form>
            </div>

            {/* Notification Toast Alert */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-55 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
                    {toast.type === 'error' ? (
                        <AlertCircle size={18} className="text-red-400" />
                    ) : (
                        <CheckCircle2 size={18} className="text-emerald-400" />
                    )}
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}
        </div>
    );
};

export default EditEmployees;
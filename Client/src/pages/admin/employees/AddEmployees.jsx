import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    User,
    ArrowLeft,
    Briefcase,
    Coins,
    Shield,
    Upload,
    CheckCircle,
    AlertCircle,
    Mail,
    Lock,
    Phone,
    Calendar,
    Building,
    UserPlus,
    Heart,
    ChevronDown
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { getDepartment } from '../../../store/department/DepartmentThunk';
import { addEmployees } from '../../../store/employees/EmployeesThunk';
import { validateImageFile } from '../../../utils/imageUrl';

const AddEmployees = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch()

    const { department } = useSelector(state => state.department)

    //find Department
    useEffect(() => {
        dispatch(getDepartment()).unwrap().catch(() => {});
    }, [dispatch]);

    // Navigation Toast
    const [toast, setToast] = useState(null);
    const showNotification = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Form states
    const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee",

    phone: "",

    dob: "",
    gender: "",
    maritalStatus: "",

    designation: "",
    department: "",
    salary: "",

    address: "",
    city: "",
    state: "",
    zip: "",
    country: "",

    profileImage: null,
});

    // Avatar Upload State
    const [imagePreview, setImagePreview] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        return () => {
            if (imagePreview?.startsWith('blob:')) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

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

            setFormData((prev) => ({ ...prev, profileImage: file }));
            setImagePreview(URL.createObjectURL(file));
        }
        else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await dispatch(addEmployees(formData)).unwrap();
            showNotification('Employee added successfully!', 'success');
            setTimeout(() => {
                navigate('/admin-dashboard/employees');
            }, 1000);
        } catch (error) {
            showNotification(error?.message || 'Failed to add employee', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">

            {/* ========================================== */}
            {/* TOAST SYSTEM */}
            {/* ========================================== */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-50 animate-bounce flex items-center gap-3 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-xl border border-gray-800">
                    {toast.type === 'error' ? (
                        <AlertCircle size={18} className="text-red-400" />
                    ) : (
                        <CheckCircle size={18} className="text-emerald-400" />
                    )}
                    <span className="text-sm font-medium">{toast.message}</span>
                </div>
            )}

            {/* ========================================================================= */}
            {/* BREADCRUMB */}
            {/* ========================================================================= */}
            <div className="max-w-4xl mx-auto mb-4">
                <button
                    onClick={() => navigate('/admin-dashboard/employees')}
                    className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors uppercase tracking-wider cursor-pointer"
                >
                    <ArrowLeft size={14} />
                    <span>Back to Directory</span>
                </button>
            </div>

            {/* ========================================================================= */}
            {/* FORM CARD CONTAINER */}
            {/* ========================================================================= */}
            <div className="max-w-4xl mx-auto bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">

                {/* Banner header */}
                <div className="p-6 md:p-8 border-b border-gray-150 bg-gray-50/20">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                            <UserPlus size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">Add New Employee Profile</h2>
                            <p className="text-xs text-gray-500 font-medium mt-0.5">
                                Register employee details, configure designation, designate security roles, and setup credentials.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card Form */}
                <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">

                    {/* ========================================================== */}
                    {/* SECTION 1: PERSONAL DETAILS */}
                    {/* ========================================================== */}
                    <div className="space-y-5">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 border-b border-gray-100 pb-2">
                            <User size={14} className="text-blue-500" />
                            <span>Personal Details</span>
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                            {/* Profile Image Drag Drop Widget */}
                            <div className="flex flex-col items-center justify-center p-4 bg-gray-50 border border-dashed border-gray-300 rounded-2xl text-center gap-3 min-h-[220px] group">

                                {imagePreview ? (
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        className="w-28 h-28 rounded-full object-cover border-2 border-gray-200 shadow-md"
                                    />
                                ) : (
                                    <>
                                        <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                                            <Upload size={20} />
                                        </div>

                                        <div>
                                            <p className="text-sm font-semibold text-gray-700">
                                                Upload Portrait
                                            </p>

                                            <p className="text-xs text-gray-400">
                                                JPG, PNG, WEBP up to 5MB
                                            </p>
                                        </div>
                                    </>
                                )}

                                <label
                                    htmlFor="image"
                                    className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition"
                                >
                                    {imagePreview ? "Change Image" : "Choose Image"}
                                </label>

                                <input
                                    id="image"
                                    type="file"
                                    name="profileImage"
                                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                    onChange={handleInputChange}
                                    className="hidden"
                                />
                            </div>  


                            {/* Personal Details Right Block */}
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
                                        placeholder="e.g. John Doe"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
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
                                            placeholder="e.g. john.doe@company.com"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Phone */}
                                {/* <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                                        Phone Number
                                    </label>
                                    <div className="relative">
                                        <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="text"
                                            name="phone"
                                            placeholder="e.g. +91 98765 43210"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
                                        />
                                    </div>
                                </div> */}

                                {/* DOB */}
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
                                            className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium text-gray-700 transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Gender */}
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                                        Gender
                                    </label>
                                    <select
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleInputChange}
                                        className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium text-gray-700 transition-all cursor-pointer"
                                    >
                                        <option value={""}>Select Gender</option>
                                        <option value={"Male"}>Male</option>
                                        <option value={"Female"}>Female</option>
                                        <option value={"Other"}>Other</option>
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
                                        className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium text-gray-700 transition-all cursor-pointer"
                                    >
                                        <option value={""}>Select Marital Status</option>
                                        <option value={"Single"}>Single</option>
                                        <option value={"Married"}>Married</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Address */}
                        {/* <div className="space-y-1.5">
                            <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                                Permanent Address
                            </label>
                            <textarea
                                name="address"
                                rows="2"
                                placeholder="e.g. H-24, Sector 62, Noida, UP, India"
                                value={formData.address}
                                onChange={handleInputChange}
                                className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all resize-none"
                            />
                        </div> */}
                    </div>

                    {/* ========================================================== */}
                    {/* SECTION 2: WORK & PLACEMENT DETAILS */}
                    {/* ========================================================== */}
                    <div className="space-y-5">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 border-b border-gray-100 pb-2">
                            <Briefcase size={14} className="text-indigo-500" />
                            <span>Job & Placement Details</span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                            {/* Employee ID */}
                            {/* <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                                    Employee ID <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="employeeId"
                                    required
                                    placeholder="e.g. EMP-2026104"
                                    value={formData.employeeId}
                                    onChange={handleInputChange}
                                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-mono transition-all"
                                />
                            </div> */}

                            {/* Department */}
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                                    Department
                                </label>
                                <select
                                    value={formData.department}
                                    onChange={handleInputChange}
                                    name="department"
                                    required
                                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium text-gray-700 transition-all cursor-pointer"
                                >
                                    <option value="">Select Department</option>
                                    {department?.map((e) => <option key={e._id} value={e._id}>{e.dep_name}</option>)}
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
                                    required
                                    placeholder="e.g. Senior Software Engineer"
                                    value={formData.designation}
                                    onChange={handleInputChange}
                                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    {/* ========================================================== */}
                    {/* SECTION 3: SALARY & ROLE ALLOCATION */}
                    {/* ========================================================== */}
                    <div className="space-y-5">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 border-b border-gray-100 pb-2">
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
                                        required
                                        min="0"
                                        placeholder="e.g. 75000"
                                        value={formData.salary}
                                        onChange={handleInputChange}
                                        className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
                                    />
                                </div>
                            </div>

                            {/* Portal Security Role */}
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold text-gray-455 uppercase tracking-wider">
                                    System Security Role
                                </label>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleInputChange}
                                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium text-gray-700 transition-all cursor-pointer"
                                >
                                    <option value="employee">Employee (Standard Access)</option>
                                    <option value="admin">Admin (Full Control privileges)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* ========================================================== */}
                    {/* SECTION 4: LOGIN PASSWORD */}
                    {/* ========================================================== */}
                    <div className="space-y-5">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2 border-b border-gray-100 pb-2">
                            <Shield size={14} className="text-emerald-500" />
                            <span>Portal Credentials Setup</span>
                        </h3>

                        <div className="space-y-1.5 max-w-md">
                            <label className="block text-[10px] font-bold text-gray-450 uppercase tracking-wider">
                                Portal Security Password <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="password"
                                    name="password"
                                    required
                                    placeholder="Create portal login password..."
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    {/* ========================================================== */}
                    {/* FORM SUBMISSIONS */}
                    {/* ========================================================== */}
                    <div className="flex gap-4 pt-4 border-t border-gray-150">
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
                                    <span>Registering Member...</span>
                                </>
                            ) : (
                                <>
                                    <CheckCircle size={16} />
                                    <span>Register Employee</span>
                                </>
                            )}
                        </button>
                    </div>

                </form>

            </div>

        </div>
    );
};

export default AddEmployees;

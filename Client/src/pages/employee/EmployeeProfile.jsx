import React, { useEffect, useState } from 'react';
import { Briefcase, User, Edit3, Key, X, CheckCircle2, AlertCircle, Camera } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { changeMyPassword, getMyProfile, updateMyProfile } from '../../store/employees/EmployeesThunk';
import { DEFAULT_AVATAR_URL, resolveProfileImageUrl, validateImageFile } from '../../utils/imageUrl';

const EmployeeProfile = () => {
    const dispatch = useDispatch();

    const { singleEmployee } = useSelector((state) => state.employee);

    // Modal states
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [toast, setToast] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    // Profile form state
    const [profileData, setProfileData] = useState({
        name: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        country: '',
        profileImage: null
    });
    const [imagePreview, setImagePreview] = useState(null);

    // Password form state
    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const showNotification = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    useEffect(() => {
        dispatch(getMyProfile());
    }, [dispatch]);

    useEffect(() => {
        return () => {
            if (imagePreview?.startsWith('blob:')) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    useEffect(() => {
        if (singleEmployee?.userId) {
            setProfileData({
                name: singleEmployee.userId.name || '',
                phone: singleEmployee.userId.phone || '',
                address: singleEmployee.userId.address || '',
                city: singleEmployee.userId.city || '',
                state: singleEmployee.userId.state || '',
                zip: singleEmployee.userId.zip || '',
                country: singleEmployee.userId.country || '',
                profileImage: null
            });
            setImagePreview(resolveProfileImageUrl(singleEmployee.userId.profileImage));
        }
    }, [singleEmployee]);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const formData = {
                name: profileData.name,
                phone: profileData.phone,
                address: profileData.address,
                city: profileData.city,
                state: profileData.state,
                zip: profileData.zip,
                country: profileData.country
            };
            if (profileData.profileImage) {
                formData.profileImage = profileData.profileImage;
            }

            await dispatch(updateMyProfile(formData)).unwrap();
            showNotification('Profile updated successfully!');
            setIsEditModalOpen(false);
            dispatch(getMyProfile());
        } catch (error) {
            showNotification(error?.message || 'Failed to update profile', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showNotification('New password and confirmation do not match', 'error');
            return;
        }
        if (passwordData.newPassword.length < 6) {
            showNotification('Password must be at least 6 characters long', 'error');
            return;
        }

        setIsSaving(true);
        try {
            await dispatch(changeMyPassword({
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword
            })).unwrap();
            showNotification('Password changed successfully!');
            setIsPasswordModalOpen(false);
            setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            showNotification(error?.message || 'Failed to change password', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const avatarUrl = imagePreview || DEFAULT_AVATAR_URL;

    return (
        <div className="p-4 sm:p-6 md:p-8 space-y-6 w-full">
            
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

            {/* Profile Card Header */}
            <div className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden shadow-xs">
                <div className="h-32 bg-gradient-to-r from-blue-500 via-indigo-500 to-indigo-700 relative">
                    <div className="absolute inset-0 bg-grid-white/[0.04] bg-[size:16px_16px]" />
                </div>

                <div className="px-6 md:px-8 pb-6 relative">
                    <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between -mt-16 gap-4">
                        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
                            <img
                                src={avatarUrl}
                                alt={singleEmployee?.userId?.name || 'Staff'}
                                onError={() => {
                                    if (imagePreview) {
                                        setImagePreview(null);
                                    }
                                }}
                                className="w-28 h-28 rounded-full border-4 border-white object-cover shadow-md z-10 bg-white"
                            />
                            <div className="pb-1">
                                <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 leading-tight">
                                    {singleEmployee?.userId?.name || 'Loading...'}
                                </h2>
                                <span className="text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full inline-block mt-1">
                                    {singleEmployee?.designation || 'Staff'}
                                </span>
                            </div>
                        </div>
                        <div className="pb-1 flex items-center gap-2.5">
                            <button
                                onClick={() => setIsPasswordModalOpen(true)}
                                className="px-3.5 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-50 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                            >
                                <Key size={14} />
                                <span>Change Password</span>
                            </button>
                            <button
                                onClick={() => setIsEditModalOpen(true)}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                            >
                                <Edit3 size={14} />
                                <span>Edit Profile</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Details Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Professional Work Details Card */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs">
                    <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
                        <Briefcase size={16} className="text-blue-600" />
                        <span>Professional Information</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-y-4 pt-4 text-sm font-semibold text-gray-700">
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Employee ID</span>
                            <span className="mt-0.5 text-gray-900 font-mono text-xs">{singleEmployee?.employeeId || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Department</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.department?.dep_name || 'General'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Role</span>
                            <span className="mt-0.5 text-gray-800 capitalize">{singleEmployee?.userId?.role || 'Employee'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Date of Joining</span>
                            <span className="mt-0.5 text-gray-800">
                                {singleEmployee?.createdAt ? new Date(singleEmployee.createdAt).toLocaleDateString() : 'N/A'}
                            </span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Office Email</span>
                            <span className="mt-0.5 text-gray-800 text-xs truncate block">{singleEmployee?.userId?.email || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Designation</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.designation || 'Staff'}</span>
                        </div>
                    </div>
                </div>

                {/* Personal Information Card */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-xs">
                    <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
                        <User size={16} className="text-indigo-600" />
                        <span>Personal Profile Info</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-y-4 pt-4 text-sm font-semibold text-gray-700">
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Date of Birth</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.dob ? new Date(singleEmployee.dob).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Gender</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.gender || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Marital Status</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.maritalStatus || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Phone Number</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.userId?.phone || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">City</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.userId?.city || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">State</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.userId?.state || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Pincode</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.userId?.zip || 'N/A'}</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Country</span>
                            <span className="mt-0.5 text-gray-800">{singleEmployee?.userId?.country || 'India'}</span>
                        </div>
                        <div className="col-span-2">
                            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">Residential Address</span>
                            <span className="mt-0.5 text-gray-800 leading-relaxed font-medium block">
                                {singleEmployee?.userId?.address || 'N/A'}
                            </span>
                        </div>
                    </div>
                </div>

            </div>

            {/* EDIT PROFILE MODAL */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-xs">
                    <div className="bg-white rounded-3xl max-w-lg w-full border border-gray-200 shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="p-6 pb-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-base font-bold text-gray-900">Update Profile Details</h3>
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleProfileSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={profileData.name}
                                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                        Phone
                                    </label>
                                    <input
                                        type="text"
                                        value={profileData.phone}
                                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                        City
                                    </label>
                                    <input
                                        type="text"
                                        value={profileData.city}
                                        onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                        State
                                    </label>
                                    <input
                                        type="text"
                                        value={profileData.state}
                                        onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                        ZIP Code
                                    </label>
                                    <input
                                        type="text"
                                        value={profileData.zip}
                                        onChange={(e) => setProfileData({ ...profileData, zip: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                        Country
                                    </label>
                                    <input
                                        type="text"
                                        value={profileData.country}
                                        onChange={(e) => setProfileData({ ...profileData, country: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                    Residential Address
                                </label>
                                <textarea
                                    rows="2"
                                    value={profileData.address}
                                    onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                    Profile Picture
                                </label>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;

                                        const validation = validateImageFile(file);
                                        if (!validation.valid) {
                                            showNotification(validation.error, 'error');
                                            e.target.value = '';
                                            return;
                                        }

                                        setProfileData({ ...profileData, profileImage: file });
                                        setImagePreview(URL.createObjectURL(file));
                                    }}
                                    className="w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                                />
                                <p className="text-[11px] text-gray-400 mt-1">JPG, PNG, WEBP up to 5MB</p>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                                >
                                    {isSaving ? 'Saving...' : 'Save Profile Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* CHANGE PASSWORD MODAL */}
            {isPasswordModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-xs">
                    <div className="bg-white rounded-3xl max-w-md w-full border border-gray-200 shadow-2xl overflow-hidden animate-in zoom-in-95">
                        <div className="p-6 pb-4 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-base font-bold text-gray-900">Change Your Password</h3>
                            <button
                                onClick={() => setIsPasswordModalOpen(false)}
                                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                    Current Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={passwordData.oldPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                    New Password (min 6 chars)
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength="6"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                                    Confirm New Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength="6"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsPasswordModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                                >
                                    {isSaving ? 'Updating...' : 'Change Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default EmployeeProfile;
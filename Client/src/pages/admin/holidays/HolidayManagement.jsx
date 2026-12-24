import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Calendar,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Tag,
  FileText,
  X,
  AlertTriangle
} from 'lucide-react';
import {
  getHolidays,
  createHoliday,
  updateHoliday,
  deleteHoliday
} from '../../../store/holidays/HolidayThunk';
import { clearHolidayStatus } from '../../../store/holidays/HolidaySlice';
import Pagination from '../../../components/common/Pagination';
import DeleteModal from '../../../components/common/DeleteModal';

const HolidayManagement = () => {
  const dispatch = useDispatch();
  const { holidays, loading, error: holidayError, successMessage } = useSelector((state) => state.holiday);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All'); // 'All' | 'Mandatory' | 'Optional'

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    description: '',
    isOptional: false
  });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [holidayToDelete, setHolidayToDelete] = useState(null);

  // Toast State
  const [toast, setToast] = useState(null);

  const showNotification = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    dispatch(getHolidays());
  }, [dispatch]);

  useEffect(() => {
    if (successMessage) {
      showNotification(successMessage, 'success');
      dispatch(clearHolidayStatus());
    }
    if (holidayError) {
      showNotification(holidayError, 'error');
      dispatch(clearHolidayStatus());
    }
  }, [successMessage, holidayError, dispatch]);

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterType]);

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return { formatted: '', dayName: '', isPast: false };
    const d = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const formatted = d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
    const dayName = d.toLocaleDateString('en-IN', { weekday: 'long' });
    const isPast = d < today;

    return { formatted, dayName, isPast };
  };

  // Filtered & Searched Holidays
  const filteredHolidays = useMemo(() => {
    return (holidays || []).filter((h) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        h.name?.toLowerCase().includes(q) ||
        h.description?.toLowerCase().includes(q);

      const matchesType =
        filterType === 'All' ||
        (filterType === 'Optional' && h.isOptional) ||
        (filterType === 'Mandatory' && !h.isOptional);

      return matchesSearch && matchesType;
    });
  }, [holidays, searchQuery, filterType]);

  // Paginated Sliced Records
  const paginatedHolidays = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredHolidays.slice(start, start + pageSize);
  }, [filteredHolidays, currentPage, pageSize]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingHoliday(null);
    setFormData({
      name: '',
      date: '',
      description: '',
      isOptional: false
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (h) => {
    setEditingHoliday(h);
    // Format date as YYYY-MM-DD for HTML input
    const d = new Date(h.date);
    const dateStr = !isNaN(d.getTime()) ? d.toISOString().split('T')[0] : '';

    setFormData({
      name: h.name || '',
      date: dateStr,
      description: h.description || '',
      isOptional: Boolean(h.isOptional)
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Validate Form
  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Holiday name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Holiday name must be at least 2 characters';
    }

    if (!formData.date) {
      errors.date = 'Holiday date is required';
    } else {
      const parsed = new Date(formData.date);
      if (isNaN(parsed.getTime())) {
        errors.date = 'Please select a valid date';
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Add or Edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      if (editingHoliday) {
        await dispatch(
          updateHoliday({
            id: editingHoliday._id,
            data: {
              name: formData.name.trim(),
              date: formData.date,
              description: formData.description.trim(),
              isOptional: formData.isOptional
            }
          })
        ).unwrap();
        showNotification('Holiday updated successfully!');
      } else {
        await dispatch(
          createHoliday({
            name: formData.name.trim(),
            date: formData.date,
            description: formData.description.trim(),
            isOptional: formData.isOptional
          })
        ).unwrap();
        showNotification('Holiday added successfully!');
      }
      setIsModalOpen(false);
      setEditingHoliday(null);
      dispatch(getHolidays());
    } catch (err) {
      const msg = err?.message || 'Failed to save holiday';
      setFormErrors((prev) => ({ ...prev, api: msg }));
      showNotification(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirm Delete
  const handleDeleteConfirm = async () => {
    if (!holidayToDelete) return;
    try {
      await dispatch(deleteHoliday(holidayToDelete._id)).unwrap();
      showNotification('Holiday deleted successfully.');
      setIsDeleteOpen(false);
      setHolidayToDelete(null);
      dispatch(getHolidays());
    } catch (err) {
      showNotification(err?.message || 'Failed to delete holiday', 'error');
    }
  };

  // Metrics
  const totalCount = holidays?.length || 0;
  const mandatoryCount = holidays?.filter((h) => !h.isOptional).length || 0;
  const optionalCount = holidays?.filter((h) => h.isOptional).length || 0;
  const upcomingCount =
    holidays?.filter((h) => new Date(h.date) >= new Date().setHours(0, 0, 0, 0))
      .length || 0;

  return (
    <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">
      {/* Toast Notification */}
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

      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200/80 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
            <span>Corporate Holiday Management</span>
            <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-0.5 rounded-full font-bold border border-blue-100">
              Admin Workspace
            </span>
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
            Manage the official annual corporate holiday calendar, mandatory observances, and optional leaves.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm hover:scale-[1.01] cursor-pointer"
        >
          <Plus size={16} />
          <span>Add New Holiday</span>
        </button>
      </header>

      {/* Metric Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 block">Total Holidays</span>
            <span className="text-2xl font-extrabold text-gray-900 block tracking-tight">
              {totalCount}
            </span>
            <span className="text-[10px] text-gray-500 font-medium block">Annual Calendar</span>
          </div>
          <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl border border-blue-100/50">
            <Calendar size={20} />
          </div>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 block">Upcoming</span>
            <span className="text-2xl font-extrabold text-indigo-600 block tracking-tight">
              {upcomingCount}
            </span>
            <span className="text-[10px] text-indigo-700 font-medium block">Remaining This Year</span>
          </div>
          <div className="bg-indigo-50 text-indigo-600 p-3.5 rounded-xl border border-indigo-100/50">
            <Clock size={20} />
          </div>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 block">Mandatory</span>
            <span className="text-2xl font-extrabold text-emerald-600 block tracking-tight">
              {mandatoryCount}
            </span>
            <span className="text-[10px] text-emerald-700 font-medium block">Company-wide Closed</span>
          </div>
          <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-xl border border-emerald-100/50">
            <Tag size={20} />
          </div>
        </div>

        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-400 block">Optional / Floating</span>
            <span className="text-2xl font-extrabold text-amber-600 block tracking-tight">
              {optionalCount}
            </span>
            <span className="text-[10px] text-amber-700 font-medium block">Restricted Selection</span>
          </div>
          <div className="bg-amber-50 text-amber-600 p-3.5 rounded-xl border border-amber-100/50">
            <Sparkles size={20} />
          </div>
        </div>
      </section>

      {/* Main Table Container */}
      <section className="mt-8 bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden">
        {/* Table Filters Bar */}
        <div className="p-5 border-b border-gray-150 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search holidays by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50/70 border border-gray-200 rounded-xl text-xs font-medium text-gray-900 placeholder-gray-400 focus:bg-white focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl text-xs">
              <Filter size={14} className="text-gray-400" />
              <span className="font-semibold text-gray-600">Type:</span>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-transparent font-bold text-gray-800 outline-none cursor-pointer"
              >
                <option value="All">All Types</option>
                <option value="Mandatory">Mandatory Only</option>
                <option value="Optional">Optional Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-150 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="py-3.5 px-6">Holiday Name</th>
                <th className="py-3.5 px-6">Date</th>
                <th className="py-3.5 px-6">Day</th>
                <th className="py-3.5 px-6">Classification</th>
                <th className="py-3.5 px-6">Description</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-sm text-gray-500 font-medium">
                    Loading holiday calendar...
                  </td>
                </tr>
              ) : filteredHolidays.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-sm text-gray-400 font-medium">
                    No holidays match your current filter or search criteria.
                  </td>
                </tr>
              ) : (
                paginatedHolidays.map((h) => {
                  const { formatted, dayName, isPast } = formatDate(h.date);
                  return (
                    <tr
                      key={h._id}
                      className={`hover:bg-gray-50/60 transition-colors ${
                        isPast ? 'opacity-70 bg-gray-50/20' : ''
                      }`}
                    >
                      {/* Name */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                              h.isOptional
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            <Calendar size={14} />
                          </div>
                          <div>
                            <span className="text-sm font-bold text-gray-900 block leading-tight">
                              {h.name}
                            </span>
                            {isPast && (
                              <span className="text-[10px] text-gray-400 font-medium">
                                Past Holiday
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-6">
                        <span className="font-mono text-xs font-bold text-gray-800 bg-gray-100 px-2.5 py-1 rounded-lg">
                          {formatted}
                        </span>
                      </td>

                      {/* Day of the Week */}
                      <td className="py-4 px-6">
                        <span className="text-xs font-semibold text-gray-700">
                          {dayName}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                            h.isOptional
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {h.isOptional ? 'Optional' : 'Mandatory'}
                        </span>
                      </td>

                      {/* Description */}
                      <td className="py-4 px-6">
                        <span className="text-xs text-gray-500 max-w-xs block truncate">
                          {h.description || '—'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(h)}
                            className="p-2 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 transition-all cursor-pointer"
                            title="Edit Holiday"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => {
                              setHolidayToDelete(h);
                              setIsDeleteOpen(true);
                            }}
                            className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all cursor-pointer"
                            title="Delete Holiday"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Integrated Pagination Component */}
        <Pagination
          currentPage={currentPage}
          totalRecords={filteredHolidays.length}
          pageSize={pageSize}
          onPageChange={(page) => setCurrentPage(page)}
          onPageSizeChange={(newSize) => setPageSize(newSize)}
        />
      </section>

      {/* Add / Edit Holiday Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full border border-gray-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-6 pb-4 border-b border-gray-150 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                  <Calendar size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {editingHoliday ? 'Edit Corporate Holiday' : 'Add Corporate Holiday'}
                  </h3>
                  <p className="text-xs text-gray-400 font-medium">
                    Corporate calendar entry
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formErrors.api && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700 font-semibold">
                  <AlertTriangle size={15} className="shrink-0" />
                  <span>{formErrors.api}</span>
                </div>
              )}

              {/* Holiday Name */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                  Holiday Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Independence Day, Diwali, Eid..."
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (formErrors.name) setFormErrors({ ...formErrors, name: null });
                  }}
                  className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-xs font-bold text-gray-800 outline-none transition-all ${
                    formErrors.name ? 'border-red-400 bg-red-50/20' : 'border-gray-200 focus:border-blue-500'
                  }`}
                />
                {formErrors.name && (
                  <span className="text-[11px] text-red-500 font-semibold block mt-1">
                    {formErrors.name}
                  </span>
                )}
              </div>

              {/* Holiday Date */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => {
                    setFormData({ ...formData, date: e.target.value });
                    if (formErrors.date) setFormErrors({ ...formErrors, date: null });
                  }}
                  className={`w-full px-3.5 py-2.5 bg-gray-50 border rounded-xl text-xs font-bold text-gray-800 outline-none transition-all ${
                    formErrors.date ? 'border-red-400 bg-red-50/20' : 'border-gray-200 focus:border-blue-500'
                  }`}
                />
                {formErrors.date && (
                  <span className="text-[11px] text-red-500 font-semibold block mt-1">
                    {formErrors.date}
                  </span>
                )}
              </div>

              {/* Is Optional Holiday Toggle */}
              <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl">
                <div>
                  <span className="text-xs font-bold text-gray-800 block">
                    Optional / Floating Holiday
                  </span>
                  <span className="text-[11px] text-gray-400 block mt-0.5">
                    Toggle on if this is an optional or elective observance
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isOptional}
                    onChange={(e) => setFormData({ ...formData, isOptional: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-250 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider block mb-1">
                  Description / Observance Details
                </label>
                <textarea
                  rows="3"
                  placeholder="Optional details or note regarding this holiday..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-800 outline-none focus:border-blue-500 transition-all"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:scale-[1.01] cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting
                    ? 'Saving...'
                    : editingHoliday
                    ? 'Save Changes'
                    : 'Create Holiday'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={isDeleteOpen}
        onCancel={() => {
          setIsDeleteOpen(false);
          setHolidayToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        loading={loading}
        title="Delete Holiday"
        message={`Are you sure you want to remove '${holidayToDelete?.name}' from the corporate calendar? This will delete the entry permanently.`}
      />
    </div>
  );
};

export default HolidayManagement;

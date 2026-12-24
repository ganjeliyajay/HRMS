import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Building2,
  ArrowLeft,
  CheckCircle,
  FileText
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { getDepartment, getDepartmentById, updateDepartment } from '../../../store/department/DepartmentThunk';

const EditDepartment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch()

  const { dep_loading, singleDepartment } = useSelector(state => state.department)

  // Controlled form input state
  const [formData, setFormData] = useState({
    dep_name: '',
    dep_description: ''
  });

  const [formError, setFormError] = useState('');

  useEffect(() => {
    dispatch(getDepartmentById(id)).unwrap().catch((err) => {
      setFormError(err?.message || 'Failed to load department details.');
    });
  }, [dispatch, id])

  useEffect(() => {
    if (singleDepartment) {
      setFormData({
        dep_name: singleDepartment.dep_name,
        dep_description: singleDepartment.dep_description
      })
    }
  }, [singleDepartment])

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      const data = await dispatch(updateDepartment({ id, formData })).unwrap()
      if (data.success) {
        await dispatch(getDepartment()).unwrap().catch(() => {});
        navigate('/admin-dashboard/departments');
      }
    } catch (err) {
      setFormError(err?.message || 'Failed to update department.');
    }
  };

  if (dep_loading) {
    return (<p>Please wait...</p>)
  }

  return (
    <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">

      {/* BREADCRUMB & BACK ACTION */}
      <div className="max-w-2xl mx-auto mb-4">
        <button
          onClick={() => navigate('/admin-dashboard/departments')}
          className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft size={14} />
          <span>Back to Departments</span>
        </button>
      </div>

      {/* FORM CARD CONTAINER */}
      <div className="max-w-2xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
        {/* Card Header */}
        <div className="p-6 md:p-8 border-b border-gray-150 bg-gray-50/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <Building2 size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Edit Department</h2>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                Update the department's name and description details.
              </p>
            </div>
          </div>
        </div>

        {/* Card Form */}
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              {formError}
            </div>
          )}
          {/* Department Name */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
              Department Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Building2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="dep_name"
                required
                placeholder="e.g. Artificial Intelligence, Customer Relations"
                value={formData.dep_name}
                onChange={handleChange}
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
              />
            </div>
          </div>

          {/* Department Description */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
              Department Description
            </label>
            <div className="relative">
              <FileText size={16} className="absolute left-3 top-3 text-gray-400" />
              <textarea
                name="dep_description"
                rows="4"
                placeholder="Provide a brief summary of the department's role and operations within the organization..."
                value={formData.dep_description}
                onChange={handleChange}
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all resize-none"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => navigate('/admin-dashboard/departments')}
              className="flex-1 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold px-4 py-2.5 rounded-xl text-sm transition-all duration-200 hover:scale-[1.01]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all duration-200 shadow-sm shadow-blue-600/10 flex items-center justify-center gap-2 hover:scale-[1.01]"
            >
              <CheckCircle size={16} />
              <span>Update Department</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDepartment;
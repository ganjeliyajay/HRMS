import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  User,
  MapPin,
  Coins,
  ArrowLeft,
  CheckCircle,
  FileText
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addDepartment, getDepartment } from '../../../store/department/DepartmentThunk';

const AddDepartment = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch()
  const { dep_loading, dep_error, department } = useSelector(s => s.department)

  // Form input states
  const [formData, setFormData] = useState({
    dep_name: '',
    // manager: '',
    // employees: '',
    // location: 'HQ - Building A',
    // budget: '',
    dep_description: ''
  });


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await dispatch(addDepartment({ formData })).unwrap()
      if (data.success) {
        await dispatch(getDepartment()).unwrap()
        navigate('/admin-dashboard/departments')
      }
    } catch (error) {
      console.log(error)
    }
  };

  // const managersList = [
  //   'Cody Fisher',
  //   'Theresa Webb',
  //   'Jerome Bell',
  //   'Alene Fisher',
  //   'Ronald Richards',
  //   'Albert Flores',
  //   'Kathryn Murphy'
  // ];

  // const locationsList = [
  //   'HQ - Building A',
  //   'HQ - Building B',
  //   'SF Office',
  //   'Tokyo Office',
  //   'Remote'
  // ];

  return (
    <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 pt-20 md:pt-8 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">
      {/* ========================================================================= */}
      {/* BREADCRUMB & BACK ACTION */}
      {/* ========================================================================= */}
      <div className="max-w-2xl mx-auto mb-4">
        <button
          onClick={() => navigate('/admin-dashboard/departments')}
          className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft size={14} />
          <span>Back to Departments</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* FORM CARD CONTAINER */}
      {/* ========================================================================= */}
      <div className="max-w-2xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
        {/* Card Header */}
        <div className="p-6 md:p-8 border-b border-gray-150 bg-gray-50/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <Building2 size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Add New Department</h2>
              <p className="text-xs text-gray-500 font-medium mt-0.5">
                Set up department identity, leadership, location, and operational budget.
              </p>
            </div>
          </div>
        </div>

        {/* Card Form */}
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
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
                value={formData.name}
                onChange={handleChange}
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
              />
            </div>
          </div>

          {/* Department Manager & Location Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Manager Dropdown */}
            {/* <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                Department Manager <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  name="manager"
                  required
                  value={formData.manager}
                  onChange={handleChange}
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all appearance-none cursor-pointer"
                >
                  <option value="" disabled>Select Manager</option>
                  {managersList.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-xs">▼</div>
              </div>
            </div> */}

            {/* Location Dropdown */}
            {/* <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                Office Location
              </label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all appearance-none cursor-pointer"
                >
                  {locationsList.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400 text-xs">▼</div>
              </div>
            </div> */}
          </div>

          {/* Employees & Budget Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Initial Employees */}
            {/* <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                Employees Count
              </label>
              <input
                type="number"
                name="employees"
                placeholder="e.g. 0"
                value={formData.employees}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
              />
            </div> */}

            {/* Monthly Budget */}
            {/* <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                Monthly Budget (₹)
              </label>
              <div className="relative">
                <Coins size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  name="budget"
                  placeholder="e.g. 150000"
                  value={formData.budget}
                  onChange={handleChange}
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 focus:bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 text-sm font-medium transition-all"
                />
              </div>
            </div> */}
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
                value={formData.description}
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

              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-500 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all duration-200 shadow-sm shadow-blue-600/10 flex items-center justify-center gap-2 hover:scale-[1.01]"
            >
              {dep_loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle size={16} />
                  <span>Save Department</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDepartment;
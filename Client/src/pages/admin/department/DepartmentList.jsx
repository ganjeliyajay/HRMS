import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Building2,
  Search,
  Plus,
  Edit2,
  Trash2,
  Users,
  Coins,
  User,
} from 'lucide-react';
import { deleteDepartment, getDepartment } from '../../../store/department/DepartmentThunk';
import { useEffect } from 'react';
import DeleteModal from '../../../components/common/DeleteModal'
import { getEmployees } from '../../../store/employees/EmployeesThunk';
import Pagination from '../../../components/common/Pagination';

const DepartmentList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch()

  const { department, dep_loading } = useSelector(state => state.department)
  const { employees } = useSelector(state => state.employee)
  const totalEmployees = employees?.length || 0;
  const avgEmployees = Math.ceil(totalEmployees / department?.length) || 0;

  const departmentsWithEmployees = department?.filter((dept) =>
    employees?.some(
      (employee) => employee.department?._id === dept._id
    )
  ).length || 0;

  const departmentCoverage =
    department?.length > 0
      ? Math.round((departmentsWithEmployees / department?.length) * 100)
      : 0;

  useEffect(() => {
    dispatch(getDepartment()).unwrap().catch(() => {});
    dispatch(getEmployees()).unwrap().catch(() => {});
  }, [dispatch])


  // Interactivity states
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDeptId, setSelectedDeptId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleDeleteDepartment = async () => {
    try {
      setDeleteError('');
      await dispatch(deleteDepartment(selectedDeptId)).unwrap();
      await dispatch(getDepartment()).unwrap();
      setIsDeleteModalOpen(false);
      setSelectedDeptId(null);
    } catch (err) {
      setDeleteError(err?.message || 'Unable to delete department.');
      setIsDeleteModalOpen(false);
      setSelectedDeptId(null);
    }
  };


  const filteredDepartments = department?.filter((dept) =>
    dept.dep_name
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase())
  ) || [];

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const paginatedDepartments = filteredDepartments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  if (dep_loading) {
    return <p>Loading...</p>;
  }

  return (
    <div className="flex-1 min-h-screen bg-gray-50/50 p-4 sm:p-6 md:p-8 overflow-y-auto selection:bg-blue-600 selection:text-white w-full">
      {/* ========================================================================= */}
      {/* HEADER SECTION */}
      {/* ========================================================================= */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-gray-200/80 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Departments</h1>
          <p className="text-sm text-gray-500 font-medium mt-1 leading-relaxed">
            Manage organization departments, track employee distribution, and budget allocations.
          </p>
        </div>

        <div>
          <button
            onClick={() => navigate('/admin-dashboard/add-department')}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-xl transition-all duration-200 shadow-sm shadow-blue-600/10 flex items-center justify-center gap-2 hover:scale-[1.01]"
          >
            <Plus size={18} />
            <span>Add Department</span>
          </button>
        </div>
      </header>

      {deleteError && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <span>{deleteError}</span>
          <button
            type="button"
            onClick={() => setDeleteError(null)}
            className="ml-4 rounded-lg px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STATS OVERVIEW SECTION */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
        {/* Stat 1 */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between cursor-default">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-500 block">Total Departments</span>
            <span className="text-2xl font-bold text-gray-900 block">{department?.length}</span>
          </div>
          <div className="bg-blue-50 text-blue-600 p-3 rounded-xl border border-blue-100/50">
            <Building2 size={20} />
          </div>
        </div>

        {/* Stat 2 */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between cursor-default">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-500 block">Total Employees</span>
            <span className="text-2xl font-bold text-gray-900 block">{totalEmployees}</span>
          </div>
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl border border-emerald-100/50">
            <Users size={20} />
          </div>
        </div>

        {/* Stat 3 */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between cursor-default">
          <div className="space-y-1">
            <span className="text-2xl font-bold text-gray-900 block">
              {departmentCoverage}%
            </span>

            <span className="text-xs text-gray-400">
              {departmentsWithEmployees} of {department?.length} departments
            </span>
          </div>
          <div className="bg-purple-50 text-purple-600 p-3 rounded-xl border border-purple-100/50">
            <Coins size={20} />
          </div>
        </div>

        {/* Stat 4 */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between cursor-default">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-gray-500 block">Avg. Employees / Dept.</span>
            <span className="text-2xl font-bold text-gray-900 block">
              {avgEmployees}
            </span>
          </div>
          <div className="bg-orange-50 text-orange-600 p-3 rounded-xl border border-orange-100/50">
            <User size={20} />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* FILTER & ACTIONS BAR */}
      {/* ========================================================================= */}
      <section className="pt-6">
        <div className="bg-white border border-gray-200/80 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search departments, managers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 transition-all"
            />
          </div>

          <div className="text-xs font-semibold text-gray-500 self-center cursor-pointer">
            Showing {filteredDepartments.length} of {department?.length} departments
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* DEPARTMENTS TABLE */}
      {/* ========================================================================= */}
      <section className="pt-6">
        <div className="bg-white border border-gray-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-gray-50/60 border-b border-gray-200/80 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <th className="py-3.5 px-6 w-16 text-center">S.No</th>
                  <th className="py-3.5 px-6">Department Name</th>
                  {/* <th className="py-3.5 px-6">Department Manager</th> */}
                  {/* <th className="py-3.5 px-6">Total Employees</th> */}
                  {/* <th className="py-3.5 px-6">Budget Allocation</th> */}
                  {/* <th className="py-3.5 px-6">Location</th> */}
                  <th className="py-3.5 px-6 text-center w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-150/60">
                {filteredDepartments.length > 0 ? (
                  paginatedDepartments.map((dept, idx) => (
                    <tr key={dept._id} className="hover:bg-gray-50/20 transition-all duration-200">
                      <td className="py-4 px-6 text-sm font-semibold text-gray-400 text-center">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                            <Building2 size={16} />
                          </div>
                          <span className="text-sm font-bold text-gray-900">{dept.dep_name}</span>
                        </div>
                      </td>
                      {/* <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={dept.managerAvatar}
                            alt={dept.manager}
                            className="w-8 h-8 rounded-full object-cover border border-gray-200 flex-shrink-0"
                          />
                          <span className="text-sm font-semibold text-gray-700">{dept.manager}</span>
                        </div>
                      </td> */}
                      {/*                       
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-gray-800 w-8">{dept.employees}</span>
                          
                          <div className="w-24 bg-gray-100 h-1.5 rounded-full overflow-hidden hidden sm:block">
                            <div
                              className="bg-blue-600 h-full rounded-full"
                              style={{ width: `${Math.min((dept.employees / 400) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      </td> */}

                      {/* <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-emerald-600 bg-emerald-50/50 border border-emerald-100/60 px-2.5 py-1 rounded-lg w-fit">
                          <Coins size={14} />
                          {dept.budget}
                        </div>
                      </td> */}

                      {/* <td className="py-4 px-6">
                        <div className="flex items-center gap-1.5 text-sm text-gray-500">
                          <MapPin size={14} className="text-gray-400" />
                          <span>{dept.location}</span>
                        </div>
                      </td> */}

                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 transition-all outline-none"
                            onClick={() => navigate(`/admin-dashboard/edit-department/${dept._id}`)}>
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => { setIsDeleteModalOpen(true); setSelectedDeptId(dept._id) }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-all outline-none"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-gray-400 text-sm font-medium">
                      No departments found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Integrated Pagination Component */}
          <Pagination
            currentPage={currentPage}
            totalRecords={filteredDepartments.length}
            pageSize={pageSize}
            onPageChange={(page) => setCurrentPage(page)}
            onPageSizeChange={(newSize) => setPageSize(newSize)}
          />
        </div>
      </section>
      <DeleteModal isOpen={isDeleteModalOpen}
        title={'Delete Department'}
        message={"Are you sure you want to delete this department?"}
        onCancel={() => {
          setIsDeleteModalOpen(false)
          setSelectedDeptId(null)
        }}
        onConfirm={handleDeleteDepartment}
        loading={dep_loading}
      />

    </div>
  );
};

export default DepartmentList;
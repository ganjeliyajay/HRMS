import { Outlet } from 'react-router-dom'
import EmployeeSidebar from '../components/sidebar/EmployeeSidebar'

const EmployeeDashboard = () => { 
  return (
    <div className="flex min-h-screen">
      <EmployeeSidebar />

      <div className="flex-1 p-6 bg-gray-50">
        <Outlet />
      </div>
    </div>
  )
}

export default EmployeeDashboard
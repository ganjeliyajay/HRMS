import { Outlet } from 'react-router-dom';
import EmployeeSidebar from '../components/sidebar/EmployeeSidebar';

const EmployeeLayout = () => { 
  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-gray-50/50 overflow-hidden">
      <EmployeeSidebar />

      <main className="flex-1 min-w-0 h-full overflow-y-auto overflow-x-hidden pt-16 md:pt-0">
        <Outlet />
      </main>
    </div>
  );
};

export default EmployeeLayout;
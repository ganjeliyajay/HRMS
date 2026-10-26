import { Outlet } from "react-router-dom";

import AdminSidebar from "../components/sidebar/AdminSidebar";

const AdminLayout = () => {
  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-gray-50/50 overflow-hidden">
      <AdminSidebar />

      <main className="flex-1 min-w-0 h-full overflow-y-auto overflow-x-hidden pt-16 md:pt-0">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
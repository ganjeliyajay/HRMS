import { Outlet } from "react-router-dom";

import AdminSidebar from "../components/sidebar/AdminSidebar";

const AdminLayout = () => {

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50/50 w-full overflow-x-hidden">
      <AdminSidebar />

      <main className="flex-1 min-w-0 w-full">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
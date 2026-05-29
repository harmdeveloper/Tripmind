import React from "react";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";


const AdminLayout = () => {
  return ( 
    <div className="flex w-full  mt-4 mb-4 bg-white ">
      
      {/* Sidebar */}
      <Sidebar />

      {/* Main Area */}
      <div className="flex-1 flex flex-col">
        
        {/* Page Content */}
        <div className="p-5 overflow-y-auto">
          <Outlet />
        </div>

      </div>
    </div>
  );
};

export default AdminLayout;
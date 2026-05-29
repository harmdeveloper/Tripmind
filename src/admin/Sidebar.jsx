import React from "react";
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const linkClass = ({ isActive }) =>
    `block px-4 py-3  font-semibold ${
      isActive ? "border-2 border-[#651b4d] rounded-l-lg p-2 text-white font-bold bg-linear-to-r from-[#651b4d] to-[#fa1fb1] hover:shadow-[0_0_15px_#d391b0]": "text-[#651b4d] border-2 border-[#651b4d] rounded-l-lg  p-2 bg-white  font-semibold hover:shadow-[0_0_15px_#d391b0]"
    }`; 

  return (
    <div className="border-r border-r-[#651b4d] border-t-0 border-l-0 border-b-0  p-5 pr-0 bg-white  font-semibold">
      
      <h1 className="font-bold text-2xl text-center mb-3 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
            Admin
    </h1>
 
      <nav className="flex flex-col gap-2">

        <NavLink to="/admin" end className={linkClass}>
          Admin Panel
        </NavLink>

        <NavLink to="/admin/requests" className={linkClass}>
          Hotel Requests
        </NavLink>

        <NavLink to="/admin/providers" className={linkClass}>
          Providers
        </NavLink>

        <NavLink to="/admin/analytics" className={linkClass}>
          Dashboard
        </NavLink>

        <NavLink to="/admin/reports" className={linkClass}>
          Reports
        </NavLink>

      </nav>
    </div>
  );
};

export default Sidebar;
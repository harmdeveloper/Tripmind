import React from "react";
import adminImage from "../assets/admin ma.PNG";

function AdminPanel () {

  return (
    <div className="mb-12" >
      <h1 className="font-bold text-2xl mb-3 "><span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Dashboard</span></h1>
      <p className="text-xl text-[#651b4d] font-semibold duration-300 animate__animated animate__fadeInUp animate__infinite animate__slower">Welcome to Tripmind Admin Panel <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent font-bold underline">Ahsan</span> !</p>
      <div className=" flex flex-col-2 w-[80%] mt-8 bg-white p-4 border-2 text-[#651b4d] border-[#651b4d] rounded-lg font-semibold shadow-[0_0_15px_#d391b0] hover: cursor-pointer">
        <div className="w-[70%] mt-12">
          <p>Use the sidebar to navigate through different sections:</p>
        <ul className="list-disc list-inside mt-2 text-[#651b4d]">
          <li><strong>Hotel Requests:</strong> Review and manage hotel listing requests from providers.</li>
          <li><strong>Providers:</strong> View and manage registered hotel providers.</li>
          <li><strong>Analytics:</strong> View platform usage statistics and trends.</li>
          <li><strong>Reports:</strong> Monitor reported hotels and user feedback.</li>
        </ul>
        </div>
        <div className="w-[30%] justify-center items-center">
          <img className="object-contain " src={adminImage} alt="Admin Dashboard" />
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;

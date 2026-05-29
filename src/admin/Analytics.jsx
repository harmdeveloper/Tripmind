import React, { useEffect, useState } from "react";
import { db } from "@/service/FirebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import {
  Users,
  Hotel,
  Clock3,
  BadgeCheck,
  Ban,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";

const Analytics = () => {
  const [stats, setStats] = useState({
    users: 0,
    providers: 0,
    pending: 0,
    approved: 0,
    banned: 0,
  });

  const loadStats = async () => {
    const users = await getDocs(collection(db, "Users"));
    const hotels = await getDocs(collection(db, "hotelProviders"));

    const data = hotels.docs.map((d) => d.data());

    setStats({
      users: users.size,

      providers: users.docs.filter(
        (u) => u.data().role === "provider",
      ).length,

      pending: data.filter(
        (h) => h.status === "pending",
      ).length,

      approved: data.filter(
        (h) => h.status === "approved",
      ).length,

      banned: data.filter(
        (h) => h.status === "banned",
      ).length,
    });
  };

  useEffect(() => {
    loadStats();
  }, []);

  // BAR CHART DATA
  const barData = [
    {
      name: "Users",
      total: stats.users,
    },
    {
      name: "Providers",
      total: stats.providers,
    },
    {
      name: "Pending",
      total: stats.pending,
    },
    {
      name: "Approved",
      total: stats.approved,
    },
    {
      name: "Banned",
      total: stats.banned,
    },
  ];

  // PIE CHART DATA
  const pieData = [
    {
      name: "Approved",
      value: stats.approved,
      color: "#22c55e",
    },
    {
      name: "Pending",
      value: stats.pending,
      color: "#facc15",
    },
    {
      name: "Banned",
      value: stats.banned,
      color: "#ef4444",
    },
  ];

  return (
    <div className="min-h-screen mb-12 bg-white rounded-3xl p-5 border-2 border-[#651b4d] shadow-[0_0_20px_#f2b4d4] text-[#651b4d]">
      {/* HEADING */}
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold ">
         <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent"> Analytics Dashboard</span>
        </h1>

        <p className="text-[#8a4b73] mt-2 font-semibold">
          Monitor users, providers & hotel requests in real time
        </p>
      </div>

      {/* TOP STATS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5">

        {/* USERS */}
        <div className="bg-white rounded-3xl p-5 border-2 border-[#651b4d] shadow-[0_0_20px_#f2b4d4] cursor-pointer hover:scale-105 duration-300">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-semibold text-[#8a4b73]">
                Total Users
              </p>

              <h2 className="text-4xl font-extrabold mt-2">
                {stats.users}
              </h2>
            </div>

            <div className="bg-[#ffe5f4] p-4 rounded-2xl">
              <Users size={35} />
            </div>
          </div>
        </div>

        {/* PROVIDERS */}
        <div className="bg-white rounded-3xl p-5 border-2 border-[#651b4d] cursor-pointer shadow-[0_0_20px_#f2b4d4] hover:scale-105 duration-300">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-semibold text-[#8a4b73]">
                Providers
              </p>

              <h2 className="text-4xl font-extrabold mt-2">
                {stats.providers}
              </h2>
            </div>

            <div className="bg-[#ffe5f4] p-4 rounded-2xl">
              <Hotel size={35} />
            </div>
          </div>
        </div>

        {/* PENDING */}
        <div className="bg-white rounded-3xl p-5 border-2 border-yellow-400 cursor-pointer shadow-[0_0_20px_#fde68a] hover:scale-105 duration-300">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-semibold text-yellow-600">
                Pending
              </p>

              <h2 className="text-4xl font-extrabold mt-2 text-yellow-600">
                {stats.pending}
              </h2>
            </div>

            <div className="bg-yellow-100 p-4 rounded-2xl">
              <Clock3 size={35} className="text-yellow-600" />
            </div>
          </div>
        </div>

        {/* APPROVED */}
        <div className="bg-white rounded-3xl p-5 border-2 border-green-500 cursor-pointer shadow-[0_0_20px_#bbf7d0] hover:scale-105 duration-300">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-semibold text-green-600">
                Approved
              </p>

              <h2 className="text-4xl font-extrabold mt-2 text-green-600">
                {stats.approved}
              </h2>
            </div>

            <div className="bg-green-100 p-4 rounded-2xl">
              <BadgeCheck size={35} className="text-green-600" />
            </div>
          </div>
        </div>

        {/* BANNED */}
        <div className="bg-white rounded-3xl p-5 border-2 border-red-500 cursor-pointer shadow-[0_0_20px_#fecaca] hover:scale-105 duration-300">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-semibold text-red-600">
                Banned
              </p>

              <h2 className="text-4xl font-extrabold mt-2 text-red-600">
                {stats.banned}
              </h2>
            </div>

            <div className="bg-red-100 p-4 rounded-2xl">
              <Ban size={35} className="text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-10">

        {/* BAR CHART */}
        <div className="bg-white rounded-3xl p-6 border-2 border-[#651b4d]  shadow-[0_0_20px_#f2b4d4]">
          <h2 className="text-2xl font-bold mb-6">
          <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Platform Overview </span>
          </h2>

          <ResponsiveContainer width="100%" height={350}>
            <BarChart  data={barData}>
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="name" />

              <YAxis />

              <Tooltip />

              <Bar
                dataKey="total"
                fill="#ce1891"
                radius={[10, 10, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* PIE CHART */}
        <div className="bg-white rounded-3xl p-6 border-2 border-[#651b4d] shadow-[0_0_20px_#f2b4d4]">
          <h2 className="text-2xl font-bold mb-6">
          <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Hotel Request Status</span>
          </h2> 

          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                outerRadius={120}
                innerRadius={70}
                paddingAngle={5}
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={entry.color}
                  />
                ))}
              </Pie>

              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          {/* LEGEND */}
          <div className="flex justify-center gap-6 mt-4 flex-wrap">
            {pieData.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-2"
              >
                <div
                  className="w-4 h-4 rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

                <p className="font-semibold">
                  {item.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FOOTER CARD */}
      <div className="mt-10 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-3xl p-8 text-white shadow-2xl">
        <h2 className="text-3xl font-bold">
          Tripmind Admin Analytics
        </h2>

        <p className="mt-3 text-lg opacity-90">
          Keep track of hotel approvals, provider activities,
          user growth and platform moderation professionally.
        </p>
      </div>
    </div>
  );
};

export default Analytics;
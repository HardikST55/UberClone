// File: src/pages/Dashboard.jsx | Version: v1.6 | Phase: 5
// Description: Premium, highly polished Admin Dashboard UI powered by Tailwind CSS.

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Car,
  Map as MapIcon,
  LogOut,
  LayoutDashboard,
  DollarSign,
  Activity,
  AlertCircle,
} from "lucide-react";
import API_BASE_URL from "../config/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDrivers: 0,
    totalRides: 0,
    revenue: 0,
  });
  const [users, setUsers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [rides, setRides] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/");
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("adminToken");
        if (!token) return handleLogout();

        const headers = {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        };
        const baseUrl = `${API_BASE_URL}/admin`;

        if (activeTab === "overview") {
          const res = await fetch(`${baseUrl}/stats`, { headers });
          if (res.ok) setStats(await res.json());
          else if (res.status === 401 || res.status === 403) handleLogout();
        } else if (activeTab === "users") {
          const res = await fetch(`${baseUrl}/users`, { headers });
          if (res.ok) setUsers(await res.json());
        } else if (activeTab === "drivers") {
          const res = await fetch(`${baseUrl}/drivers`, { headers });
          if (res.ok) setDrivers(await res.json());
        } else if (activeTab === "rides") {
          const res = await fetch(`${baseUrl}/rides`, { headers });
          if (res.ok) setRides(await res.json());
        }
      } catch (err) {
        console.error("Fetch Error:", err);
        setError("Network error. Is the backend running?");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [activeTab, navigate]);

  return (
    <div className="flex flex-col md:flex-row h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden antialiased">
      {/* --- SIDEBAR --- */}
      <div className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 md:h-full shadow-xl z-20">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600/20">
              <MapIcon size={18} className="text-white" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white m-0">
              UberClone
            </h2>
          </div>
          <button
            onClick={handleLogout}
            className="md:hidden text-rose-400 hover:text-rose-300 transition-colors"
          >
            <LogOut size={22} />
          </button>
        </div>

        <nav className="flex-1 p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible no-scrollbar">
          <button
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap ${activeTab === "overview" ? "bg-blue-600 text-white shadow-md shadow-blue-600/20" : "hover:bg-slate-800 hover:text-white"}`}
            onClick={() => setActiveTab("overview")}
          >
            <LayoutDashboard
              size={20}
              className={
                activeTab === "overview" ? "text-white" : "text-slate-400"
              }
            />{" "}
            Overview
          </button>
          <button
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap ${activeTab === "users" ? "bg-blue-600 text-white shadow-md shadow-blue-600/20" : "hover:bg-slate-800 hover:text-white"}`}
            onClick={() => setActiveTab("users")}
          >
            <Users
              size={20}
              className={
                activeTab === "users" ? "text-white" : "text-slate-400"
              }
            />{" "}
            Users
          </button>
          <button
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap ${activeTab === "drivers" ? "bg-blue-600 text-white shadow-md shadow-blue-600/20" : "hover:bg-slate-800 hover:text-white"}`}
            onClick={() => setActiveTab("drivers")}
          >
            <Car
              size={20}
              className={
                activeTab === "drivers" ? "text-white" : "text-slate-400"
              }
            />{" "}
            Drivers
          </button>
          <button
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap ${activeTab === "rides" ? "bg-blue-600 text-white shadow-md shadow-blue-600/20" : "hover:bg-slate-800 hover:text-white"}`}
            onClick={() => setActiveTab("rides")}
          >
            <Activity
              size={20}
              className={
                activeTab === "rides" ? "text-white" : "text-slate-400"
              }
            />{" "}
            Rides
          </button>
        </nav>

        {/* Desktop Logout Button */}
        <div className="hidden md:block p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full p-3 bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white rounded-xl font-medium transition-all duration-200 group"
          >
            <LogOut
              size={18}
              className="group-hover:translate-x-1 transition-transform"
            />{" "}
            Logout
          </button>
        </div>
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Glassmorphism Header */}
        <header className="h-auto md:h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between p-4 md:px-8 flex-shrink-0 gap-3 md:gap-0 sticky top-0 z-10">
          <div>
            <h1 className="text-2xl text-slate-800 font-bold tracking-tight m-0">
              {activeTab === "overview" && "Dashboard Overview"}
              {activeTab === "users" && "User Management"}
              {activeTab === "drivers" && "Driver Management"}
              {activeTab === "rides" && "Live Ride Monitoring"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage your platform operations and analytics.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
              H
            </div>
            <span className="text-sm font-medium text-slate-700">
              Hardik (Admin)
            </span>
          </div>
        </header>

        <div className="p-4 md:p-8 overflow-y-auto flex-1 w-full max-w-7xl mx-auto">
          {error && (
            <div className="flex items-center gap-3 text-rose-700 bg-rose-50 p-4 rounded-xl border border-rose-200 mb-6 shadow-sm">
              <AlertCircle size={20} />
              <p className="font-medium">{error}</p>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 mb-1">
                    Total Users
                  </h3>
                  <p className="text-3xl font-bold text-slate-900">
                    {isLoading ? "..." : stats.totalUsers}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                  <Users size={24} />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 mb-1">
                    Active Drivers
                  </h3>
                  <p className="text-3xl font-bold text-slate-900">
                    {isLoading ? "..." : stats.totalDrivers}
                  </p>
                </div>
                <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">
                  <Car size={24} />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 mb-1">
                    Total Rides
                  </h3>
                  <p className="text-3xl font-bold text-slate-900">
                    {isLoading ? "..." : stats.totalRides}
                  </p>
                </div>
                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                  <MapIcon size={24} />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 mb-1">
                    Revenue
                  </h3>
                  <p className="text-3xl font-bold text-slate-900">
                    {isLoading ? "..." : `$${stats.revenue}`}
                  </p>
                </div>
                <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center text-amber-600">
                  <DollarSign size={24} />
                </div>
              </div>
            </div>
          )}

          {/* DATA TABLES */}
          {activeTab !== "overview" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              {isLoading ? (
                <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                  <p className="font-medium">Loading records...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        {activeTab === "users" && (
                          <>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              ID
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Name
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Email
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Phone
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Role
                            </th>
                          </>
                        )}
                        {activeTab === "drivers" && (
                          <>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Driver ID
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Name
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              License Number
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Status
                            </th>
                          </>
                        )}
                        {activeTab === "rides" && (
                          <>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Ride ID
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Rider
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Driver
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
                              Fare
                            </th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeTab === "users" &&
                        users.map((u) => (
                          <tr
                            key={u.id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="p-4 text-sm font-medium text-slate-900">
                              #{u.id}
                            </td>
                            <td className="p-4 text-sm font-semibold text-slate-800">
                              {u.first_name} {u.last_name}
                            </td>
                            <td className="p-4 text-sm text-slate-500">
                              {u.email}
                            </td>
                            <td className="p-4 text-sm text-slate-500">
                              {u.phone}
                            </td>
                            <td className="p-4">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                                {u.role}
                              </span>
                            </td>
                          </tr>
                        ))}

                      {activeTab === "drivers" &&
                        drivers.map((d) => (
                          <tr
                            key={d.id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="p-4 text-sm font-medium text-slate-900">
                              #{d.id}
                            </td>
                            <td className="p-4 text-sm font-semibold text-slate-800">
                              {d.user?.first_name} {d.user?.last_name}
                            </td>
                            <td className="p-4 text-sm text-slate-500">
                              {d.license_number}
                            </td>
                            <td className="p-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${d.is_online ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full mr-1.5 ${d.is_online ? "bg-emerald-500" : "bg-rose-500"}`}
                                ></span>
                                {d.is_online ? "ONLINE" : "OFFLINE"}
                              </span>
                            </td>
                          </tr>
                        ))}

                      {activeTab === "rides" &&
                        rides.map((r) => (
                          <tr
                            key={r.id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="p-4 text-sm font-medium text-slate-900">
                              #{r.id}
                            </td>
                            <td className="p-4 text-sm font-semibold text-slate-800">
                              {r.rider?.first_name} {r.rider?.last_name}
                            </td>
                            <td className="p-4 text-sm text-slate-500">
                              {r.driver ? (
                                `${r.driver.user?.first_name} ${r.driver.user?.last_name}`
                              ) : (
                                <span className="text-amber-500 italic">
                                  Unassigned
                                </span>
                              )}
                            </td>
                            <td className="p-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${
                                  r.status === "COMPLETED"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : r.status === "REQUESTED"
                                      ? "bg-amber-50 text-amber-700 border-amber-200"
                                      : "bg-blue-50 text-blue-700 border-blue-200"
                                }`}
                              >
                                {r.status}
                              </span>
                            </td>
                            <td className="p-4 text-sm font-bold text-slate-900">
                              ${r.fare_amount}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

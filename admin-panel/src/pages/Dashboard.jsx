// File: src/pages/Dashboard.jsx | Version: v2.4 | Phase: 6
// Description: Admin Dashboard with Middle Name, Country Code UI, and Required Indicators.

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
  Edit,
  Trash2,
  X,
  Search,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
  UserPlus,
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

  // Edit State
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    first_name: "",
    middle_name: "",
    last_name: "",
    email: "",
    countryCode: "+91",
    phone: "",
    role: "",
  });

  // Create State
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [createForm, setCreateForm] = useState({
    first_name: "",
    middle_name: "",
    last_name: "",
    email: "",
    countryCode: "+91",
    phone: "",
    role: "RIDER",
    password: "",
  });

  // Search & Sort State
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "id", direction: "asc" });

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/");
  };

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

  useEffect(() => {
    setSearchTerm("");
    setSortConfig({ key: "id", direction: "asc" });
    fetchDashboardData();
  }, [activeTab]);

  // --- CRUD ACTIONS ---
  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      // Merge country code and phone before sending
      const payload = {
        ...createForm,
        phone: `${createForm.countryCode}${createForm.phone}`,
      };

      const res = await fetch(`${API_BASE_URL}/admin/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setIsCreatingUser(false);
        setCreateForm({
          first_name: "",
          middle_name: "",
          last_name: "",
          email: "",
          countryCode: "+91",
          phone: "",
          role: "RIDER",
          password: "",
        });
        fetchDashboardData();
      } else {
        const data = await res.json();
        alert(`Failed to create user: ${data.message}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      // Merge country code and phone before sending
      const payload = {
        ...editForm,
        phone: `${editForm.countryCode}${editForm.phone}`,
      };

      const res = await fetch(`${API_BASE_URL}/admin/users/${editingUser}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setEditingUser(null);
        fetchDashboardData();
      } else alert("Failed to update user.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (id) => {
    if (
      !window.confirm("Are you sure you want to permanently delete this user?")
    )
      return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
      });
      if (res.ok) fetchDashboardData();
      else alert("Failed to delete user. They may be linked to active rides.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRide = async (id) => {
    if (!window.confirm("Are you sure you want to delete this ride record?"))
      return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/rides/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
      });
      if (res.ok) fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const openEditModal = (user) => {
    setEditingUser(user.id);

    // Auto-parse existing phone number to split country code from digits
    let parsedPhone = user.phone || "";
    let parsedCode = "+91";
    const prefixes = ["+91", "+1", "+44", "+61"];

    for (let prefix of prefixes) {
      if (parsedPhone.startsWith(prefix)) {
        parsedCode = prefix;
        parsedPhone = parsedPhone.replace(prefix, "");
        break;
      }
    }

    setEditForm({
      first_name: user.first_name || "",
      middle_name: user.middle_name || "",
      last_name: user.last_name || "",
      email: user.email || "",
      countryCode: parsedCode,
      phone: parsedPhone,
      role: user.role,
    });
  };

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc")
      direction = "desc";
    setSortConfig({ key, direction });
  };

  // Safe Name Combiner
  const getFullName = (first, middle, last) => {
    return `${first} ${middle ? middle + " " : ""}${last}`;
  };

  // --- NEW: Data Processing (Filter + Sort with Numeric Fix) ---
  const getProcessedData = () => {
    let data = [];
    if (activeTab === "users") data = [...users];
    if (activeTab === "drivers") data = [...drivers];
    if (activeTab === "rides") data = [...rides];

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      data = data.filter((item) =>
        JSON.stringify(item).toLowerCase().includes(lower),
      );
    }

    data.sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (activeTab === "users" && sortConfig.key === "name") {
        aVal = getFullName(
          a.first_name,
          a.middle_name,
          a.last_name,
        ).toLowerCase();
        bVal = getFullName(
          b.first_name,
          b.middle_name,
          b.last_name,
        ).toLowerCase();
      }
      if (activeTab === "drivers" && sortConfig.key === "name") {
        aVal = getFullName(
          a.user?.first_name,
          a.user?.middle_name,
          a.user?.last_name,
        ).toLowerCase();
        bVal = getFullName(
          b.user?.first_name,
          b.user?.middle_name,
          b.user?.last_name,
        ).toLowerCase();
      }
      if (activeTab === "rides") {
        if (sortConfig.key === "rider") {
          aVal = getFullName(
            a.rider?.first_name,
            a.rider?.middle_name,
            a.rider?.last_name,
          ).toLowerCase();
          bVal = getFullName(
            b.rider?.first_name,
            b.rider?.middle_name,
            b.rider?.last_name,
          ).toLowerCase();
        }
        if (sortConfig.key === "driver") {
          aVal = a.driver
            ? getFullName(
                a.driver.user?.first_name,
                a.driver.user?.middle_name,
                a.driver.user?.last_name,
              ).toLowerCase()
            : "";
          bVal = b.driver
            ? getFullName(
                b.driver.user?.first_name,
                b.driver.user?.middle_name,
                b.driver.user?.last_name,
              ).toLowerCase()
            : "";
        }
      }

      if (aVal == null) aVal = "";
      if (bVal == null) bVal = "";

      // 🚨 THE FIX: Force IDs and Fares to sort as actual numbers, not strings!
      if (sortConfig.key === "id" || sortConfig.key === "fare_amount") {
        const numA = Number(aVal) || 0;
        const numB = Number(bVal) || 0;
        return sortConfig.direction === "asc" ? numA - numB : numB - numA;
      }

      // Standard String Sorting Fallback
      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

    return data;
  };

  const SortableHeader = ({ label, sortKey }) => (
    <th
      className="p-4 text-xs font-bold text-slate-500 uppercase cursor-pointer hover:bg-slate-100 transition-colors group"
      onClick={() => handleSort(sortKey)}
    >
      <div className="flex items-center gap-1">
        {label}
        {sortConfig.key === sortKey ? (
          sortConfig.direction === "asc" ? (
            <ChevronUp size={14} className="text-blue-600" />
          ) : (
            <ChevronDown size={14} className="text-blue-600" />
          )
        ) : (
          <ArrowUpDown
            size={14}
            className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity"
          />
        )}
      </div>
    </th>
  );

  const processedData = getProcessedData();

  return (
    <div className="flex flex-col md:flex-row h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden antialiased relative">
      {/* --- CREATE USER MODAL --- */}
      {isCreatingUser && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">
                Create New User
              </h2>
              <button
                onClick={() => setIsCreatingUser(false)}
                className="text-slate-400 hover:text-rose-500 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    First <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={createForm.first_name}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        first_name: e.target.value,
                      })
                    }
                    className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Middle
                  </label>
                  <input
                    type="text"
                    value={createForm.middle_name}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        middle_name: e.target.value,
                      })
                    }
                    className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Last <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={createForm.last_name}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        last_name: e.target.value,
                      })
                    }
                    className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, email: e.target.value })
                  }
                  className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Phone <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={createForm.countryCode}
                      onChange={(e) =>
                        setCreateForm({
                          ...createForm,
                          countryCode: e.target.value,
                        })
                      }
                      className="w-2/5 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm bg-white"
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                      <option value="+61">+61</option>
                    </select>
                    <input
                      type="text"
                      value={createForm.phone}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, phone: e.target.value })
                      }
                      className="w-3/5 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm"
                      required
                      placeholder="00000 00000"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Role <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={createForm.role}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, role: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm bg-white"
                  >
                    <option value="RIDER">RIDER</option>
                    <option value="DRIVER">DRIVER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Temporary Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  value={createForm.password}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, password: e.target.value })
                  }
                  className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500"
                  required
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreatingUser(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT USER MODAL --- */}
      {editingUser && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">
                Edit User #{editingUser}
              </h2>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-rose-500 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUpdateUser} className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    First <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.first_name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, first_name: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Middle
                  </label>
                  <input
                    type="text"
                    value={editForm.middle_name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, middle_name: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Last <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editForm.last_name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, last_name: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Phone <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={editForm.countryCode}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          countryCode: e.target.value,
                        })
                      }
                      className="w-2/5 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm bg-white"
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+44">+44</option>
                      <option value="+61">+61</option>
                    </select>
                    <input
                      type="text"
                      value={editForm.phone}
                      onChange={(e) =>
                        setEditForm({ ...editForm, phone: e.target.value })
                      }
                      className="w-3/5 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    Role <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={editForm.role}
                    onChange={(e) =>
                      setEditForm({ ...editForm, role: e.target.value })
                    }
                    className="w-full border border-slate-200 rounded-lg p-2.5 outline-none focus:border-blue-500 text-sm bg-white"
                  >
                    <option value="RIDER">RIDER</option>
                    <option value="DRIVER">DRIVER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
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

          {/* DATA TABLES & SEARCH BAR */}
          {activeTab !== "overview" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              {/* Toolbar */}
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-4">
                <div className="relative w-full max-w-md">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder={`Search ${activeTab}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                {activeTab === "users" && (
                  <button
                    onClick={() => setIsCreatingUser(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl shadow-md shadow-emerald-600/20 transition-all whitespace-nowrap"
                  >
                    <UserPlus size={16} /> Add User
                  </button>
                )}
              </div>

              {isLoading ? (
                <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                  <p className="font-medium">Loading records...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-white border-b border-slate-200">
                        {activeTab === "users" && (
                          <>
                            <SortableHeader label="ID" sortKey="id" />
                            <SortableHeader label="Name" sortKey="name" />
                            <SortableHeader label="Email" sortKey="email" />
                            <SortableHeader label="Phone" sortKey="phone" />
                            <SortableHeader label="Role" sortKey="role" />
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">
                              Actions
                            </th>
                          </>
                        )}
                        {activeTab === "drivers" && (
                          <>
                            <SortableHeader label="Driver ID" sortKey="id" />
                            <SortableHeader label="Name" sortKey="name" />
                            <SortableHeader
                              label="License Number"
                              sortKey="license_number"
                            />
                            <SortableHeader
                              label="Status"
                              sortKey="is_online"
                            />
                          </>
                        )}
                        {activeTab === "rides" && (
                          <>
                            <SortableHeader label="Ride ID" sortKey="id" />
                            <SortableHeader label="Rider" sortKey="rider" />
                            <SortableHeader label="Driver" sortKey="driver" />
                            <SortableHeader label="Status" sortKey="status" />
                            <SortableHeader
                              label="Fare"
                              sortKey="fare_amount"
                            />
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">
                              Actions
                            </th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {processedData.length === 0 ? (
                        <tr>
                          <td
                            colSpan="6"
                            className="p-8 text-center text-slate-500"
                          >
                            No matching records found.
                          </td>
                        </tr>
                      ) : null}

                      {activeTab === "users" &&
                        processedData.map((u) => (
                          <tr
                            key={u.id}
                            className="hover:bg-slate-50/80 transition-colors group"
                          >
                            <td className="p-4 text-sm font-medium text-slate-900">
                              #{u.id}
                            </td>
                            <td className="p-4 text-sm font-semibold text-slate-800">
                              {getFullName(
                                u.first_name,
                                u.middle_name,
                                u.last_name,
                              )}
                            </td>
                            <td className="p-4 text-sm text-slate-500">
                              {u.email}
                            </td>
                            <td className="p-4 text-sm text-slate-500">
                              {u.phone}
                            </td>
                            <td className="p-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${u.role === "ADMIN" ? "bg-purple-50 text-purple-700 border-purple-200" : u.role === "DRIVER" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-blue-50 text-blue-700 border-blue-100"}`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="p-4 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => openEditModal(u)}
                                className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-2 text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}

                      {activeTab === "drivers" &&
                        processedData.map((d) => (
                          <tr
                            key={d.id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="p-4 text-sm font-medium text-slate-900">
                              #{d.id}
                            </td>
                            <td className="p-4 text-sm font-semibold text-slate-800">
                              {getFullName(
                                d.user?.first_name,
                                d.user?.middle_name,
                                d.user?.last_name,
                              )}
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
                        processedData.map((r) => (
                          <tr
                            key={r.id}
                            className="hover:bg-slate-50/80 transition-colors group"
                          >
                            <td className="p-4 text-sm font-medium text-slate-900">
                              #{r.id}
                            </td>
                            <td className="p-4 text-sm font-semibold text-slate-800">
                              {getFullName(
                                r.rider?.first_name,
                                r.rider?.middle_name,
                                r.rider?.last_name,
                              )}
                            </td>
                            <td className="p-4 text-sm text-slate-500">
                              {r.driver ? (
                                getFullName(
                                  r.driver.user?.first_name,
                                  r.driver.user?.middle_name,
                                  r.driver.user?.last_name,
                                )
                              ) : (
                                <span className="text-amber-500 italic">
                                  Unassigned
                                </span>
                              )}
                            </td>
                            <td className="p-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${r.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : r.status === "REQUESTED" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-blue-50 text-blue-700 border-blue-200"}`}
                              >
                                {r.status}
                              </span>
                            </td>
                            <td className="p-4 text-sm font-bold text-slate-900">
                              ${r.fare_amount}
                            </td>
                            <td className="p-4 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleDeleteRide(r.id)}
                                className="p-2 text-rose-600 bg-rose-50 rounded-lg hover:bg-rose-100"
                              >
                                <Trash2 size={16} />
                              </button>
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

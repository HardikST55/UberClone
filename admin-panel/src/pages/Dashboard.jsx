// File: src/pages/Dashboard.jsx | Version: v1.1 | Phase: 5
// Description: Main Admin Command Center layout with Sidebar and Data Tables.

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Car,
  Map as MapIcon,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/");
  };

  return (
    <div style={styles.container}>
      {/* --- SIDEBAR --- */}
      <div style={styles.sidebar}>
        <div style={styles.logoContainer}>
          <h2 style={styles.logoText}>UberClone Admin</h2>
        </div>

        <nav style={styles.nav}>
          <button
            style={
              activeTab === "overview" ? styles.activeNavItem : styles.navItem
            }
            onClick={() => setActiveTab("overview")}
          >
            <LayoutDashboard size={20} /> Overview
          </button>
          <button
            style={
              activeTab === "users" ? styles.activeNavItem : styles.navItem
            }
            onClick={() => setActiveTab("users")}
          >
            <Users size={20} /> Manage Users
          </button>
          <button
            style={
              activeTab === "drivers" ? styles.activeNavItem : styles.navItem
            }
            onClick={() => setActiveTab("drivers")}
          >
            <Car size={20} /> Manage Drivers
          </button>
          <button
            style={
              activeTab === "rides" ? styles.activeNavItem : styles.navItem
            }
            onClick={() => setActiveTab("rides")}
          >
            <MapIcon size={20} /> Active Rides
          </button>
        </nav>

        <div style={styles.logoutContainer}>
          <button onClick={handleLogout} style={styles.logoutButton}>
            <LogOut size={20} /> Logout
          </button>
        </div>
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div style={styles.mainContent}>
        {/* Top Header */}
        <header style={styles.header}>
          <h1 style={styles.headerTitle}>
            {activeTab === "overview" && "Dashboard Overview"}
            {activeTab === "users" && "User Management"}
            {activeTab === "drivers" && "Driver Management"}
            {activeTab === "rides" && "Live Ride Monitoring"}
          </h1>
          <div style={styles.adminBadge}>Admin: Hardik</div>
        </header>

        {/* Dynamic Content */}
        <div style={styles.contentArea}>
          {activeTab === "overview" && (
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <h3>Total Users</h3>
                <p style={styles.statNumber}>--</p>
              </div>
              <div style={styles.statCard}>
                <h3>Active Drivers</h3>
                <p style={styles.statNumber}>--</p>
              </div>
              <div style={styles.statCard}>
                <h3>Rides Today</h3>
                <p style={styles.statNumber}>--</p>
              </div>
              <div style={styles.statCard}>
                <h3>Revenue</h3>
                <p style={styles.statNumber}>$--</p>
              </div>
            </div>
          )}

          {activeTab !== "overview" && (
            <div style={styles.tableContainer}>
              <p style={{ color: "#6b7280", padding: "20px" }}>
                Fetching database records for {activeTab}... (API Integration
                Next!)
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Inline Styles for MVP Admin Panel
const styles = {
  container: {
    display: "flex",
    height: "100vh",
    backgroundColor: "#f3f4f6",
    fontFamily: "system-ui, sans-serif",
  },
  sidebar: {
    width: "260px",
    backgroundColor: "#111827",
    color: "white",
    display: "flex",
    flexDirection: "column",
  },
  logoContainer: { padding: "24px", borderBottom: "1px solid #374151" },
  logoText: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "bold",
    letterSpacing: "1px",
  },
  nav: {
    flex: 1,
    padding: "20px 10px",
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    backgroundColor: "transparent",
    color: "#9ca3af",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "500",
    transition: "all 0.2s",
    width: "100%",
    textAlign: "left",
  },
  activeNavItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    backgroundColor: "#374151",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "500",
    width: "100%",
    textAlign: "left",
  },
  logoutContainer: { padding: "20px", borderTop: "1px solid #374151" },
  logoutButton: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    width: "100%",
    padding: "12px",
    backgroundColor: "#ef4444",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  mainContent: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  header: {
    height: "70px",
    backgroundColor: "white",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 30px",
  },
  headerTitle: { margin: 0, fontSize: "20px", color: "#111827" },
  adminBadge: {
    backgroundColor: "#d1fae5",
    color: "#065f46",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "14px",
    fontWeight: "bold",
  },
  contentArea: { padding: "30px", overflowY: "auto", flex: 1 },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "30px",
  },
  statCard: {
    backgroundColor: "white",
    padding: "24px",
    borderRadius: "10px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
  statNumber: {
    fontSize: "32px",
    fontWeight: "bold",
    margin: "10px 0 0 0",
    color: "#111827",
  },
  tableContainer: {
    backgroundColor: "white",
    borderRadius: "10px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    minHeight: "400px",
  },
};

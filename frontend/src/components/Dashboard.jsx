import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, ResponsiveContainer
} from "recharts";

const Dashboard = () => {
  const [cases, setCases] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:4000/api/case-overview")
      .then((res) => setCases(res.data))
      .catch((err) => console.error("Error fetching case data:", err.message));
  }, []);

  // Chart 1: Cases by Status
  const statusData = [
    { name: "Open", value: cases.filter(c => c.Status === "Open").length },
    { name: "Closed", value: cases.filter(c => c.Status === "Closed").length },
  ];

  // Chart 2: Crime Type Distribution
  const crimeTypeData = Object.values(
    cases.reduce((acc, c) => {
      if (!acc[c.CrimeType]) acc[c.CrimeType] = { name: c.CrimeType, count: 0 };
      acc[c.CrimeType].count += 1;
      return acc;
    }, {})
  );

  // Chart 3: Case Count by Date
  const trendData = Object.values(
    cases.reduce((acc, c) => {
      const date = c.CrimeDate ? c.CrimeDate.substring(0, 10) : "Unknown";
      if (!acc[date]) acc[date] = { date, count: 0 };
      acc[date].count += 1;
      return acc;
    }, {})
  );

  const COLORS = ["#6366F1", "#22C55E", "#F59E0B", "#EF4444"];

  return (
    <div className="p-6 bg-white dark:bg-gray-800 shadow-md rounded-lg transition-colors duration-300">
      <h2 className="text-2xl font-semibold mb-6 text-gray-800 dark:text-gray-200">
        Dashboard Analytics
      </h2>

      {/* Responsive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Pie Chart */}
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-100 mb-3">
            Case Status Overview
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                outerRadius={70}
                label
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 2: Bar Chart */}
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-100 mb-3">
            Crimes by Type
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={crimeTypeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="#9CA3AF" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#6366F1" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 3: Line Chart */}
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg shadow-md md:col-span-2 lg:col-span-1">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-100 mb-3">
            Case Trends Over Time
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke="#9CA3AF" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#22C55E"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

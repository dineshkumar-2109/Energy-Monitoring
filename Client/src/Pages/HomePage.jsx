import React, { useContext, useEffect, useState } from 'react'
import { Link } from "react-router-dom";
import { UserContext } from '../Context/UserContext';
import { Zap, Activity, BarChart3, TrendingUp, Clock, Shield } from "lucide-react";
import Footer from '../Components/Footer.jsx';
import api from "../Helpers/api.js"


function HomePage() {
  const { user } = useContext(UserContext);
  const [details,setDetails]=useState(null);
  //Get normal Details
  useEffect(()=>{
    const getDetails=async()=>{
      const res=await api.get("/Home/summary");
      setDetails(res.data)
    }
    getDetails();
  },[])
  return (
    <div className="min-h-screen w-full bg-gray-50">
      

      {/* Hero Section */}
      <div className="relative overflow-hidden  pt-20 pb-32 px-4 sm:px-6 md:px-10">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-96 h-96 bg-blue-400/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
          <div className="absolute top-40 right-10 w-96 h-96 bg-indigo-400/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-20 left-1/2 w-96 h-96 bg-purple-400/20 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative max-w-6xl mx-auto flex flex-col items-center justify-center text-center min-h-[calc(100vh-7rem)]">
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-blue-900 mb-6 leading-tight">
            Industrial Energy Dashboard
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-blue-800 max-w-3xl mb-8 leading-relaxed">
            Track real-time power consumption across all industry production lines.
            Monitor peak demand times and understand energy usage patterns for better operational efficiency.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            {!user && (
              <Link
                to="/login"
                className="bg-blue-900 hover:bg-blue-950 text-white px-8 py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition font-semibold text-base"
              >
                Login
              </Link>
            )}
            {user && (
              <>
                <Link
                  to="/dashboard"
                  className="bg-blue-900 hover:bg-blue-950 text-white px-8 py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition font-semibold text-base"
                >
                  Dashboard
                </Link>
                <Link
                  to="/alerts"
                  className="bg-white hover:bg-gray-100 text-blue-900 px-8 py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition font-semibold text-base border-2 border-blue-900"
                >
                  Alerts
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Key Metrics Section */}
      <div className="relative bg-linear-to-r from-blue-900 via-blue-800 to-indigo-900 text-white py-4 px-4 sm:px-6 shadow-2xl">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-40"></div>

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="group bg-white/10 backdrop-blur-sm rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 border border-white/20 hover:scale-105 hover:shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <Zap className="w-10 h-10 text-yellow-300" />
              <TrendingUp className="w-6 h-6 text-green-300 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h2 className="text-2xl sm:text-2xl font-bold mb-2">{details?.totalConsumption.toFixed(0)} kWh</h2>
            <p className="text-lg text-blue-100 mb-1">Peak Power Consumption</p>
            <p className="text-sm text-blue-200/80">Current maximum demand</p>
          </div>

          <div className="group bg-white/10 backdrop-blur-sm rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 border border-white/20 hover:scale-105 hover:shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <Activity className="w-10 h-10 text-green-300" />
              <TrendingUp className="w-6 h-6 text-green-300 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h2 className="text-2xl sm:text-2xl font-bold mb-2">{details?.demandVariation.toFixed(0)}%</h2>
            <p className="text-lg text-blue-100 mb-1">Demand Variation</p>
            <p className="text-sm text-blue-200/80">Peak to low usage difference</p>
          </div>

          <div className="group bg-white/10 backdrop-blur-sm rounded-2xl p-8 hover:bg-white/15 transition-all duration-300 border border-white/20 hover:scale-105 hover:shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <BarChart3 className="w-10 h-10 text-purple-300" />
              <TrendingUp className="w-6 h-6 text-green-300 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <h2 className="text-2xl sm:text-2xl font-bold mb-2">{details?.activeMeters}+</h2>
            <p className="text-lg text-blue-100 mb-1">Active Meters</p>
            <p className="text-sm text-blue-200/80">Real-time monitoring points</p>
          </div>
        </div>
      </div>

      {/* Core Features */}
      <div className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Monitor Energy Consumption & Peak Demands
            </h2>
            <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto">
              Real-time visibility into your industrial power consumption and demand patterns
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-md hover:shadow-xl transition border-t-4 border-blue-600">

              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">Real-Time Consumption</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                View live power consumption data across all production lines with instant updates
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-md hover:shadow-xl transition border-t-4 border-blue-600">

              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">Peak Demand Tracking</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                Identify peak demand periods and understand when your facility uses the most energy
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-md hover:shadow-xl transition border-t-4 border-blue-600">

              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">Usage Patterns</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                Analyze consumption patterns over time to understand operational efficiency
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-md hover:shadow-xl transition border-t-4 border-blue-600">

              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">Smart Alerts</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                Get notified when consumption exceeds thresholds or unusual demand patterns occur
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-md hover:shadow-xl transition border-t-4 border-blue-600">

              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">Daily Reports</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                Access detailed daily and historical consumption reports for all your lines
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-white p-6 sm:p-8 rounded-xl shadow-md hover:shadow-xl transition border-t-4 border-blue-600">

              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3">Line-by-Line Analysis</h3>
              <p className="text-gray-600 text-sm sm:text-base">
                Monitor individual production lines to identify which areas consume the most power
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Information Section */}
      <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-slate-100 py-20 sm:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="bg-white rounded-2xl p-10 shadow-xl border border-slate-200">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900">
                  What You'll Know
                </h2>
              </div>
              <ul className="space-y-5">
                <li className="flex items-start gap-4 group">
                  <span className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    →
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 mb-1">Peak Demand Hours</p>
                    <p className="text-slate-600 text-sm">When your facility uses the most power</p>
                  </div>
                </li>
                <li className="flex items-start gap-4 group">
                  <span className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    →
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 mb-1">Line Consumption Breakdown</p>
                    <p className="text-slate-600 text-sm">Which production lines consume the most energy</p>
                  </div>
                </li>
                <li className="flex items-start gap-4 group">
                  <span className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    →
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 mb-1">Daily vs Peak Usage</p>
                    <p className="text-slate-600 text-sm">Understand your overall and peak consumption patterns</p>
                  </div>
                </li>
                <li className="flex items-start gap-4 group">
                  <span className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    →
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 mb-1">Consumption Trends</p>
                    <p className="text-slate-600 text-sm">Historical data to spot patterns and anomalies</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl p-10 shadow-xl border border-slate-200">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900">
                  Dashboard Capabilities
                </h2>
              </div>
              <ul className="space-y-5">
                <li className="flex items-start gap-4 group">
                  <span className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center text-green-600 font-bold group-hover:bg-green-600 group-hover:text-white transition-colors">
                    ✓
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 mb-1">Real-Time Monitoring</p>
                    <p className="text-slate-600 text-sm">Live data updates from all connected meters</p>
                  </div>
                </li>
                <li className="flex items-start gap-4 group">
                  <span className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center text-green-600 font-bold group-hover:bg-green-600 group-hover:text-white transition-colors">
                    ✓
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 mb-1">Alert Management</p>
                    <p className="text-slate-600 text-sm">Set thresholds and receive notifications</p>
                  </div>
                </li>
                <li className="flex items-start gap-4 group">
                  <span className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center text-green-600 font-bold group-hover:bg-green-600 group-hover:text-white transition-colors">
                    ✓
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 mb-1">Historical Analysis</p>
                    <p className="text-slate-600 text-sm">View and analyze past consumption data</p>
                  </div>
                </li>
                <li className="flex items-start gap-4 group">
                  <span className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center text-green-600 font-bold group-hover:bg-green-600 group-hover:text-white transition-colors">
                    ✓
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 mb-1">User Management</p>
                    <p className="text-slate-600 text-sm">Control access for your team members</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>



      {/* CTA Section */}
      <div className="bg-linear-to-r from-blue-900 to-blue-700 text-white py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6">
            Start Monitoring Your Energy Consumption Today
          </h2>
          <p className="text-base sm:text-lg text-blue-100 mb-6 sm:mb-8">
            Access real-time power consumption data and peak demand insights for all your production lines.
          </p>
          {!user && <Link
            to="/login"
            className="inline-block bg-white text-blue-900 px-8 sm:px-10 py-3 rounded-lg shadow-lg hover:shadow-xl font-bold text-base hover:scale-105 transition transform"
          >
            Login to Dashboard
          </Link>}
        </div>
      </div>
      <Footer/>
    </div>
  );
}
export default HomePage
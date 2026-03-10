import React from "react";



const LineCard = ({ lineName, peakConsumption, todayConsumption, meters, onDetails }) => {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-slate-50 border border-blue-100/50 shadow-md hover:shadow-xl transition-all duration-300 hover:border-blue-200">
      
      {/* Hover overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-blue-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      <div className="relative p-3">
        {/* Header */}
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors mb-6 text-center">
          {lineName}
        </h2>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {/* Peak Threshold */}
          <div className="bg-white rounded-lg p-2 border border-gray-200 hover:border-blue-300 transition-all hover:shadow-md text-center">
            <p className="text-xs text-gray-500 font-medium">Peak Consumption(kwh)</p>
            <p className="text-sm sm:text-base font-bold text-blue-700 mt-1">{peakConsumption}</p>
          </div>

          {/* Daily Threshold */}
          <div className="bg-white rounded-lg p-2 border border-gray-200 hover:border-blue-300 transition-all hover:shadow-md text-center">
            <p className="text-xs text-gray-500 font-medium">Today Consumption(kwh)</p>
            <p className="text-sm sm:text-base font-bold text-emerald-700 mt-1">{todayConsumption}</p>
          </div>

          {/* Meters */}
          <div className="bg-white  rounded-lg p-3 pt-4 border border-gray-200 hover:border-blue-300 transition-all hover:shadow-md text-center">
            <p className="text-xs text-gray-500 font-medium">Meters</p>
            <p className="text-sm sm:text-base font-bold text-purple-700 mt-1">{meters}</p>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onDetails}
          className="w-full py-2.5 rounded-lg font-semibold text-white text-sm bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-200 active:scale-95"
        >
          View Details 
        </button>
      </div>
    </div>
  );
};

export default LineCard;

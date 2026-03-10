import React, { useEffect, useState } from "react";
import LineCard from "../Components/LineCard";
import {useNavigate } from "react-router-dom";
import api from "../Helpers/api";
function LinesPage() {
  
 
  const navigate=useNavigate();
  const [linesData,setLinesData] = useState(null);
  //Get Lines detils
  useEffect(()=>{
    const fetchLinesData = async () => {
      const result=await api.get("/Energy/lines");
      setLinesData(result.data);

    }
    fetchLinesData();

  },[])
  
  if (!linesData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }



  return (
    <div className="h-[100%] w-full mt-8">
      {/* Line Cards  */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
        {linesData.map((line) => (
          <LineCard
            key={line.lineId}
            lineName={`Line ${line.lineId}`}
            peakConsumption={line.peakReading?.toFixed(2)}
            todayConsumption={line.totalConsumption?.toFixed(2)}
            meters={line.meterCount}
            onDetails={() => navigate(`/lines/${line.lineId}`)}
          />
        ))}
      </div>
    </div>
  );
}

export default LinesPage;

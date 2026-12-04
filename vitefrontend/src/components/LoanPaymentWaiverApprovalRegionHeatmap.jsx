import React, { useEffect, useState } from "react";
import analyticsService from "../services/analyticsService";

function LoanPaymentWaiverApprovalRegionHeatmap() {
  const [heatmapData, setHeatmapData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await analyticsService.getWaiverApprovalHeatmap();
        setHeatmapData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="floating-container p-4">
      <h2 className="text-xl font-bold mb-4">Waiver Approval Heatmap</h2>
      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : heatmapData.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(50px, 1fr))", gap: "2px" }}>
          {heatmapData.map((item, index) => (
            <div
              key={index}
              style={{
                backgroundColor: `rgba(255, 99, 132, ${item.value / 100})`,
                height: "50px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
              }}
            >
              {item.region}
            </div>
          ))}
        </div>
      ) : (
        <div>No data available.</div>
      )}
    </div>
  );
}

export default LoanPaymentWaiverApprovalRegionHeatmap;
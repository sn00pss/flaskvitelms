import React, { useEffect, useState } from "react";
import CalendarHeatmap from "react-calendar-heatmap";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleRegionGeoHeatmap({ userId }) {
  const [heatmapData, setHeatmapData] = useState([]);

  useEffect(() => {
    const fetchHeatmap = async () => {
      const res = await api.get(
        `/users/${userId}/auto-schedule-region-geo-heatmap`,
      );
      setHeatmapData(res.heatmap || []);
    };
    fetchHeatmap();
  }, [userId]);

  if (!heatmapData.length) return <div>Loading region geo heatmap...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto">
      <h2 className="text-lg font-bold mb-4">
        Auto Repayment Schedule Region Geo Heatmap
      </h2>
      <CalendarHeatmap
        startDate={heatmapData[0]?.date}
        endDate={heatmapData[heatmapData.length - 1]?.date}
        values={heatmapData}
        classForValue={(value) => {
          if (!value || !value.count) return "color-empty";
          if (value.count > 10) return "color-github-4";
          if (value.count > 5) return "color-github-3";
          if (value.count > 2) return "color-github-2";
          return "color-github-1";
        }}
        tooltipDataAttrs={(value) => ({
          "data-tip": value.date
            ? `${value.date}: ${value.count} schedules`
            : "",
        })}
      />
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleRegionGeoHeatmap;

import React, { useEffect, useState } from "react";
import Calendar from "react-calendar";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleRegionGeoCalendar({ userId }) {
  const [dates, setDates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDates = async () => {
      setLoading(true);
      try {
        const res = await api.get(
          `/users/${userId}/auto-schedule-region-geo-calendar`,
        );
        setDates((res.dates || []).map((d) => new Date(d)));
      } catch {
        setDates([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDates();
  }, [userId]);

  if (loading) return <div>Loading region geo auto-schedule calendar...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">
        Auto Repayment Schedule Region Geo Calendar
      </h2>
      <Calendar
        tileClassName={({ date }) =>
          dates.some((d) => d.toDateString() === date.toDateString())
            ? "bg-blue-200"
            : undefined
        }
      />
      <div className="text-xs text-gray-600 mt-2">
        Blue dates indicate region geo auto-schedules.
      </div>
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleRegionGeoCalendar;

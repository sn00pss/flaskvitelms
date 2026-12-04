import React, { useEffect, useState } from "react";
import Calendar from "react-calendar";
import api from "../services/api";

function AdminLoanExceptionRegionGeoCalendar() {
  const [dates, setDates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDates = async () => {
      setLoading(true);
      try {
        const res = await api.get("/exceptions/region-geo-calendar");
        setDates((res.dates || []).map((d) => new Date(d)));
      } catch {
        setDates([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDates();
  }, []);

  if (loading) return <div>Loading region geo exception calendar...</div>;

  return (
    <div className="bg-white rounded shadow p-4 max-w-xl mx-auto mb-4">
      <h2 className="text-lg font-bold mb-2">Exception Region Geo Calendar</h2>
      <Calendar
        tileClassName={({ date }) =>
          dates.some((d) => d.toDateString() === date.toDateString())
            ? "bg-red-200"
            : undefined
        }
      />
      <div className="text-xs text-gray-600 mt-2">
        Red dates indicate region geo exceptions.
      </div>
    </div>
  );
}

export default AdminLoanExceptionRegionGeoCalendar;

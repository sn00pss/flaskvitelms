import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import api from "../services/api";

function UserLoanRepaymentAutoScheduleMap({ userId }) {
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    const fetchLocations = async () => {
      const res = await api.get(`/users/${userId}/auto-schedule-map`);
      setLocations(res.locations || []);
    };
    fetchLocations();
  }, [userId]);

  if (!locations.length) return <div>Loading auto-schedule map...</div>;

  return (
    <div
      className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4"
      style={{ height: 500 }}
    >
      <h2 className="text-lg font-bold mb-2">Auto Repayment Schedule Map</h2>
      <MapContainer
        center={[0, 0]}
        zoom={2}
        style={{ height: 400, width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {locations.map((loc, idx) => (
          <Marker key={idx} position={[loc.lat, loc.lng]}>
            <Popup>
              <div>
                <div>
                  <strong>Schedule ID:</strong> {loc.schedule_id}
                </div>
                <div>
                  <strong>Status:</strong> {loc.status}
                </div>
                <div>
                  <strong>Repayment Day:</strong> {loc.repay_day}
                </div>
                <div>
                  <strong>Date:</strong>{" "}
                  {loc.date ? new Date(loc.date).toLocaleString() : ""}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default UserLoanRepaymentAutoScheduleMap;

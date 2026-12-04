import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import api from "../services/api";

function AdminLoanExceptionRegionGeoMap() {
  const [regions, setRegions] = useState([]);

  useEffect(() => {
    const fetchRegions = async () => {
      const res = await api.get("/exceptions/region-geo-map");
      setRegions(res.regions || []);
    };
    fetchRegions();
  }, []);

  if (!regions.length) return <div>Loading region geo map...</div>;

  return (
    <div
      className="bg-white rounded shadow p-4 max-w-2xl mx-auto mb-4"
      style={{ height: 500 }}
    >
      <h2 className="text-lg font-bold mb-2">Exception Region Geo Map</h2>
      <MapContainer
        center={[0, 0]}
        zoom={2}
        style={{ height: 400, width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {regions.map((region, idx) => (
          <Marker key={idx} position={[region.lat, region.lng]}>
            <Popup>
              <div>
                <div>
                  <strong>Region:</strong> {region.name}
                </div>
                <div>
                  <strong>Total Exceptions:</strong> {region.total}
                </div>
                <div>
                  <strong>Open:</strong> {region.open}
                </div>
                <div>
                  <strong>Resolved:</strong> {region.resolved}
                </div>
                <div>
                  <strong>Escalated:</strong> {region.escalated}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default AdminLoanExceptionRegionGeoMap;

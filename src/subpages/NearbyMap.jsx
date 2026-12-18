import { APIProvider, Map } from "@vis.gl/react-google-maps";

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY;
const DEFAULT_CENTER = { lat: 41.3874, lng: 2.1686 };

const NearbyMap = () => {
  if (!API_KEY) {
    return (
      <p>Google Maps key is missing. Check VITE_GOOGLE_MAPS_KEY in .env.</p>
    );
  }

  return (
    <>
      <h1>Board game places near you</h1>
      <div className="map-box">
        <APIProvider apiKey={API_KEY}>
          <Map
            defaultCenter={DEFAULT_CENTER}
            defaultZoom={12}
            style={{ width: "100%", height: "100%" }}
          />
        </APIProvider>
      </div>
    </>
  );
};

export default NearbyMap;

/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { toast } from "react-toastify";

//  Fix default Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Cute car icon 
const createCarIcon = (angle = 0) =>
  L.divIcon({
    html: `
      <div style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;transform:rotate(${angle}deg);transition:transform 0.25s linear;filter:drop-shadow(0 3px 6px rgba(101,27,77,0.55));">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" width="44" height="44">
          <ellipse cx="22" cy="39" rx="9" ry="3" fill="rgba(0,0,0,0.15)"/>
          <rect x="10" y="14" width="24" height="20" rx="6" fill="#fa1fb1"/>
          <rect x="13" y="7" width="18" height="13" rx="5" fill="#651b4d"/>
          <rect x="15" y="8" width="14" height="8" rx="3" fill="#fce4f4" opacity="0.9"/>
          <circle cx="15" cy="14" r="2.5" fill="#fffde7"/>
          <circle cx="29" cy="14" r="2.5" fill="#fffde7"/>
          <rect x="11" y="31" width="5" height="3" rx="1.5" fill="#ff4444"/>
          <rect x="28" y="31" width="5" height="3" rx="1.5" fill="#ff4444"/>
          <rect x="6"  y="15" width="5" height="9" rx="2.5" fill="#1a1a1a"/>
          <rect x="33" y="15" width="5" height="9" rx="2.5" fill="#1a1a1a"/>
          <rect x="6"  y="26" width="5" height="9" rx="2.5" fill="#1a1a1a"/>
          <rect x="33" y="26" width="5" height="9" rx="2.5" fill="#1a1a1a"/>
          <circle cx="22" cy="5" r="3" fill="#fa1fb1" stroke="white" stroke-width="1.5"/>
        </svg>
      </div>`,
    className: "",
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
// getBearing helper
function getBearing(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const dLon = toRad(lng2 - lng1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}
// Routing + animated car component
function Routing({ pickupCoords, destinationCoords, setInfo, setCarPosition }) {
  const map = useMap();
  const polylineRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!pickupCoords || !destinationCoords || !map) return;

    // Clear previous
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (polylineRef.current) {
      try { map.removeLayer(polylineRef.current); } catch (_) {
        toast.error("Failed to clear previous route. Map may be in an inconsistent state.");
      }
      polylineRef.current = null;
    }

    let isMounted = true;

    const getRoute = async () => {
      try {
        const token = import.meta.env.VITE_MAPBOX_TOKEN;
        const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${pickupCoords.lng},${pickupCoords.lat};${destinationCoords.lng},${destinationCoords.lat}?geometries=geojson&overview=full&access_token=${token}`;
        const res = await fetch(url);
        const data = await res.json();

        if (!isMounted) return;
        if (!data.routes?.length) {
          toast.error("Route not found. Try different locations.");
          return;
        }

        const route = data.routes[0];
        const coords = route.geometry.coordinates; // [lng, lat] pairs

        setInfo({
          distance: (route.distance / 1000).toFixed(2),
          time: Math.ceil(route.duration / 60),
        });

        // Draw polyline
        const latLngs = coords.map((c) => [c[1], c[0]]);
        polylineRef.current = L.polyline(latLngs, {
          color: "#651b4d",
          weight: 5,
          opacity: 0.9,
          dashArray: null,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(map);

        map.fitBounds(polylineRef.current.getBounds(), {
          padding: [80, 80],
          animate: true,
        });

        // Animate car along route
        let i = 0;
        intervalRef.current = setInterval(() => {
          if (!isMounted) return;
          if (i >= coords.length - 1) {
            clearInterval(intervalRef.current);
            return;
          }
          const start = coords[i];
          const end = coords[i + 1];
          if (!start || !end) { i++; return; }

          const angle = getBearing(start[1], start[0], end[1], end[0]);
          setCarPosition({
            lat: start[1] + (end[1] - start[1]) * 0.5,
            lng: start[0] + (end[0] - start[0]) * 0.5,
            angle,
          });
          i++;
        }, 120);
      } catch (err) {
        if (isMounted) toast.error("Failed to fetch route.");
      }
    };

    getRoute();

    return () => {
      isMounted = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (polylineRef.current) {
        try { map.removeLayer(polylineRef.current); } catch (_) {
          toast.error("Failed to clear route on unmount. Map may be in an inconsistent state.");
        }
      }
    };
  }, [pickupCoords, destinationCoords, map]);

  return null;
}
//  Geocoding helpers
const searchPlaces = async (text, setSuggestions) => {
  if (!text || text.length < 2) return setSuggestions([]);
  try {
    const token = import.meta.env.VITE_MAPBOX_TOKEN;
    const res = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(text)}.json?country=pk&autocomplete=true&limit=6&types=place,poi,address,locality,neighborhood&proximity=74.3587,31.5204&access_token=${token}`
    );
    const data = await res.json();
    setSuggestions(data.features || []);
  } catch (_) {
    setSuggestions([]);
  }
};
const getCoordinates = async (place) => {
  if (!place?.trim()) return null;
  try {
    const token = import.meta.env.VITE_MAPBOX_TOKEN;
    const res = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(place)}.json?access_token=${token}`
    );
    const data = await res.json();
    if (!data.features?.length) return null;
    return { lat: data.features[0].center[1], lng: data.features[0].center[0] };
  } catch (_) {
    return null;
  }
};
//  Suggestion Dropdown
function SuggestionList({ suggestions, onSelect }) {
  if (!suggestions.length) return null;
  return (
    <div className="absolute z-9999 w-full mt-1 bg-white border border-[#e8c9de] rounded-xl shadow-xl overflow-hidden">
      {suggestions.map((item, i) => (
        <div
          key={i}
          onMouseDown={(e) => {
            e.preventDefault(); // prevent onBlur firing before click
            onSelect(item);
          }}
          className="px-4 py-3 cursor-pointer hover:bg-[#fdf0f7] transition-colors border-b border-[#f5e6f0] last:border-0"
        >
          <div className="flex items-start gap-2">
            <span className="text-[#651b4d] mt-0.5 shrink-0">📍</span>
            <div>
              <p className="text-sm font-medium text-gray-800 leading-tight">
                {item.text}
              </p>
              <p className="text-xs text-gray-500 mt-0.5 truncate max-w-xs">
                {item.place_name}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
export default function TransportPage() {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState([]);
  const [pickupCoords, setPickupCoords] = useState(null);
  const [destinationCoords, setDestinationCoords] = useState(null);
  const [info, setInfo] = useState({ distance: null, time: null });
  const [carPosition, setCarPosition] = useState(null);
  const [mapReady, setMapReady] = useState(false);

  const pickupDebounce = useRef(null);
  const destDebounce = useRef(null);

  // Debounced autocomplete
  const handlePickupChange = (e) => {
    const val = e.target.value;
    setPickup(val);
    clearTimeout(pickupDebounce.current);
    pickupDebounce.current = setTimeout(() => searchPlaces(val, setPickupSuggestions), 300);
  };

  const handleDestChange = (e) => {
    const val = e.target.value;
    setDestination(val);
    clearTimeout(destDebounce.current);
    destDebounce.current = setTimeout(() => searchPlaces(val, setDestinationSuggestions), 300);
  };

  const handleUber = () => {
    if (!pickupCoords || !destinationCoords) {
      return toast.error("Please select both pickup & destination first");
    }

    const params = new URLSearchParams({
      action: "setPickup",
      "pickup[latitude]": pickupCoords.lat.toString(),
      "pickup[longitude]": pickupCoords.lng.toString(),
      "pickup[nickname]": pickup,
      "dropoff[latitude]": destinationCoords.lat.toString(),
      "dropoff[longitude]": destinationCoords.lng.toString(),
      "dropoff[nickname]": destination,
    });

    const uberLink = `https://www.uber.com/pk/en/start-riding/?uclick_id=65fbf0dc-7a50-4959-8d23-608b903e2fff?${params.toString()}`;
    window.open(uberLink, "_blank", "noopener,noreferrer");
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      return toast.error("Geolocation not supported");
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setPickup("My Current Location");
        setPickupCoords(coords);
        setPickupSuggestions([]);
        toast.success("Location set!");
      },
      () => toast.error("Location permission denied")
    );
  };

  return (
    <div className="max-w-4xl mx-auto mt-4 mb-10 p-6">
      {/* Header */}
      <h1 className="text-3xl font-extrabold">
        <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
          Find a Ride
        </span>
      </h1>
      <p className="mt-2 text-[#651b4d]">
        Book a ride to your destination or share your trip plan with your rider.
      </p>

      <div className="space-y-4 mt-4">
        {/* Pickup */}
        <div className="text-[#651b4d]  font-semibold">
          <label htmlFor="pickup">Pickup Location</label>
          <div className="relative mt-1">
            <Input
              id="pickup"
              value={pickup}
              onChange={handlePickupChange}
              onBlur={async () => {
                setPickupSuggestions([]);
                if (pickup && pickup !== "My Current Location" && !pickupCoords) {
                  const coords = await getCoordinates(pickup);
                  if (coords) setPickupCoords(coords);
                }
              }}
              placeholder="Enter pickup location..."
              className="border border-[#651b4d] shadow-[0_0_20px_#f2b4d4] focus:ring-[#651b4d]"
              autoComplete="off"
            />
            <SuggestionList
              suggestions={pickupSuggestions}
              onSelect={(item) => {
                setPickup(item.place_name);
                setPickupCoords({ lat: item.center[1], lng: item.center[0] });
                setPickupSuggestions([]);
              }}
            />
          </div>
        </div>

        {/* Destination */}
        <div className="text-[#651b4d] font-semibold">
          <label htmlFor="destination">Destination</label>
          <div className="relative mt-1">
            <Input
              id="destination"
              value={destination}
              onChange={handleDestChange}
              onBlur={async () => {
                setDestinationSuggestions([]);
                if (destination && !destinationCoords) {
                  const coords = await getCoordinates(destination);
                  if (coords) setDestinationCoords(coords);
                }
              }}
              placeholder="Where are you going?"
              className="border border-[#651b4d] shadow-[0_0_20px_#f2b4d4] focus:ring-[#651b4d]"
              autoComplete="off"
            />
            <SuggestionList
              suggestions={destinationSuggestions}
              onSelect={(item) => {
                setDestination(item.place_name);
                setDestinationCoords({ lat: item.center[1], lng: item.center[0] });
                setDestinationSuggestions([]);
              }}
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={useMyLocation}
            className="cursor-pointer mt-2 bg-linear-to-r shadow-[0_0_20px_#f2b4d4] from-[#651b4d] to-[#fa1fb1] text-white py-3 rounded-xl font-semibold hover:opacity-90 transition hover:border-2 border-[#651b4d]"
          >
            📍 Use My Location
          </Button>
          <Button
            onClick={handleUber}
            className="cursor-pointer mt-2 bg-linear-to-r shadow-[0_0_20px_#f2b4d4] from-[#651b4d] to-[#fa1fb1] text-white py-3 rounded-xl font-semibold hover:opacity-90 transition hover:border-2 border-[#651b4d]"
          >
            🚘 Ride with Uber
          </Button>
        </div>
      </div>

      {/* Map */}
      <div className="relative mt-10">
        {/* Info overlay */}
        {info.distance && (
          <div className="absolute top-4 left-10 z-1000 bg-white p-4 rounded-xl shadow-xl border border-[#651b4d]">
            <h3 className="font-bold text-[#651b4d]">🚗 Route Info</h3>
            <p className="text-sm mt-1">📏 Distance: {info.distance} km</p>
            <p className="text-sm">⏱️ Est. Time: {
              info.time >= 60
                ? `${Math.floor(info.time / 60)} hr${Math.floor(info.time / 60) > 1 ? "s" : ""} ${info.time % 60} min`
                : `${info.time} min`
            }</p>
          </div>
        )}

        <MapContainer
          center={[31.5204, 74.3587]}
          zoom={12}
          style={{ height: "420px", width: "100%" }}
          className="rounded-xl border-2 border-[#641b4d] shadow-[0_0_20px_#f2b4d4]"
          whenReady={() => setMapReady(true)}
        >
          {/* ✅ Working tile URL — no {s} subdomain issues */}
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            maxZoom={19}
          />

          {pickupCoords && (
            <Marker position={[pickupCoords.lat, pickupCoords.lng]}>
              <Popup>
                <strong>📍 Pickup</strong>
                <br />
                {pickup}
              </Popup>
            </Marker>
          )}

          {destinationCoords && (
            <Marker position={[destinationCoords.lat, destinationCoords.lng]}>
              <Popup>
                <strong>🏁 Destination</strong>
                <br />
                {destination}
              </Popup>
            </Marker>
          )}

          {carPosition && (
            <Marker
              position={[carPosition.lat, carPosition.lng]}
              icon={createCarIcon(carPosition.angle)}
            >
              <Popup>🚗 Your ride</Popup>
            </Marker>
          )}

          {pickupCoords && destinationCoords && (
            <Routing
              pickupCoords={pickupCoords}
              destinationCoords={destinationCoords}
              setInfo={setInfo}
              setCarPosition={setCarPosition}
            />
          )}
        </MapContainer>
      </div>
    </div>
  );
}
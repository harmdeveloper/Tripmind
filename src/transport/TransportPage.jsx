/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import L from "leaflet";
import "leaflet-routing-machine";
import { useMap } from "react-leaflet";
import { toast } from "react-toastify";

export default function TransportPage() {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
const [destinationSuggestions, setDestinationSuggestions] = useState([]);
  const [pickupCoords, setPickupCoords] = useState(null);
const [destinationCoords, setDestinationCoords] = useState(null);
const [info, setInfo] = useState({distance: null,time: null,});
const [carPosition, setCarPosition] = useState(null);

const handleUber = () => {
  if (!pickup || !destination) {
    toast.error("Pickup and destination required");
    return;
  }

  const url = `https://m.uber.com/ul/?action=setPickup&pickup[formatted_address]=${encodeURIComponent(
    pickup
  )}&dropoff[formatted_address]=${encodeURIComponent(destination)}`;

  window.open(url, "_blank");
};

function Routing({ pickupCoords, destinationCoords, setInfo, setCarPosition }) {
  const map = useMap();

  useEffect(() => {
    if (!pickupCoords || !destinationCoords || !map) return;

    let interval;
    let polyline;
    let isMounted = true;

    const getRoute = async () => {
      const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${pickupCoords.lng},${pickupCoords.lat};${destinationCoords.lng},${destinationCoords.lat}?geometries=geojson&overview=full&access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`;

      const res = await fetch(url);
      const data = await res.json();

      if (!data.routes?.length) return;

      const route = data.routes[0];
      const coords = route.geometry.coordinates || [];

      if (coords.length < 2) return;

      setInfo({
        distance: (route.distance / 1000).toFixed(2),
        time: Math.ceil(route.duration / 60),
      });

      if (polyline) {
        try {
          map.removeLayer(polyline);
        } catch (e) {
          toast.error("Failed to update route");
        }
      }

      polyline = L.polyline(
        coords.map((c) => [c[1], c[0]]),
        {
          color: "#ff2d95",
          weight: 6,
          opacity: 0.9,
        }
      ).addTo(map);

      map.fitBounds(polyline.getBounds(), {
        padding: [80, 80],
        animate: true,
      });

      let i = 0;

      interval = setInterval(() => {
        if (!isMounted) return;

        if (i >= coords.length - 1) {
          clearInterval(interval);
          return;
        }

        const start = coords[i];
        const end = coords[i + 1];

        if (!start || !end) return;

        setCarPosition({
          lat: start[1] + (end[1] - start[1]) * 0.5,
          lng: start[0] + (end[0] - start[0]) * 0.5,
          angle: getBearing(start[1], start[0], end[1], end[0]),
        });

        i++;
      }, 200);
    };

    getRoute();

    return () => {
      isMounted = false;
      if (interval) clearInterval(interval);
      if (polyline) {
        try {
          map.removeLayer(polyline);
        } catch (e) {
          toast.error("Failed to clean up route");
        }
      }
    };
  }, [pickupCoords, destinationCoords, map]);

  return null;
}

const getCoordinates = async (place) => {
  if (!place || place.trim() === "") {
    toast.error("Please enter a location first");
    return null;
  }

  try {
    const res = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(place)}.json?access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`
    );

    const data = await res.json();

    if (!data.features?.length) return null;

    return {
      lat: data.features[0].center[1],
      lng: data.features[0].center[0],
    };
  } catch (error) {
    toast.error("Location search failed");
    return null;
  }
};

function getBearing(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const toDeg = (rad) => (rad * 180) / Math.PI;

  const dLon = toRad(lng2 - lng1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.cos(dLon);

  let brng = toDeg(Math.atan2(y, x));
  return (brng + 360) % 360;
}

const searchPlaces = async (text, setSuggestions) => {
  if (!text) return setSuggestions([]);

  const res = await fetch(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
      text
    )}.json?country=pk&autocomplete=true&limit=8&types=place,poi,address&proximity=71.5249,30.1575&access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`
  );

  const data = await res.json();
  setSuggestions(data.features || []);
};

const carIcon = L.icon({
  iconUrl: "/src/assets/car.png",
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});



  return (
    <div className="max-w-4xl mx-auto mt-4 mb-4 p-6">

      <h1 className="text-3xl font-bold">
        <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Find a Ride</span></h1>
      <p className=" mt-2 text-[#651b4d] font-">
    Book a Ride to your destination. <br />
    Or share your Trip Plan with your Rider to coordinate pickup and drop-off locations and enjoy safe rides together!</p>

      <div className="space-y-4">

        <div className="mt-4 text-[#651b4d] font-semibold">
          <label htmlFor="pickup">Pickup Location</label>

        <Input
  id="pickup"
  value={pickup}
  onChange={(e) => {
    setPickup(e.target.value);
    searchPlaces(e.target.value, setPickupSuggestions);
  }}
onBlur={async () => {
  const coords = await getCoordinates(pickup);
  if (!coords) {
    toast.error("Pickup location not found");
    return;
  }
  setPickupCoords(coords);
}}
/>
{pickupSuggestions.map((item, i) => (
  <div
    key={i}
    onClick={() => {
      setPickup(item.place_name);
      setPickupCoords({
        lat: item.center[1],
        lng: item.center[0],
      });
      setPickupSuggestions([]);
    }}
    className="p-2 cursor-pointer bg-white border hover:bg-gray-100"
  >
    {item.place_name}
  </div>
))}

        </div>

        <div  className=" text-[#651b4d] font-semibold">
          <label htmlFor="destination">Destination</label>
        
<Input
  id="destination"
  value={destination}
  onChange={(e) => {
    setDestination(e.target.value);
    searchPlaces(e.target.value, setDestinationSuggestions);
  }}
 onBlur={async () => {
  const coords = await getCoordinates(destination);
  if (!coords) {
    toast.error("Destination location not found");
    return;
  }
  setDestinationCoords(coords);
}}
/>
{destinationSuggestions.map((item, i) => (
  <div
    key={i}
    onClick={() => {
      setDestination(item.place_name);
      setDestinationCoords({
        lat: item.center[1],
        lng: item.center[0],
      });
      setDestinationSuggestions([]);
    }}
    className="p-2 cursor-pointer bg-white border hover:bg-gray-100"
  >
    {item.place_name}
  </div>
))}
        </div>

        <div className="flex gap-3">

           <Button
         className=" cursor-pointer mt-2 bg-linear-to-r shadow-[0_0_20px_#f2b4d4] from-[#651b4d] to-[#fa1fb1] text-white py-3 rounded-xl font-semibold hover:border-2 border-[#641b4d] transition" 
  onClick={() => {
    navigator.geolocation.getCurrentPosition(
  (pos) => {
    const coords = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
    };

    setPickup("My Current Location");
    setPickupCoords(coords);
  },
  () => {
    toast.error("Location permission denied");
  }
);
  }}
>
  📍 Use My Location
</Button>

          <Button
          className=" cursor-pointer mt-2 bg-linear-to-r shadow-[0_0_20px_#f2b4d4] from-[#651b4d] to-[#fa1fb1] text-white py-3 rounded-xl font-semibold hover:border-2 border-[#641b4d] transition" 
           onClick={handleUber}>
            Ride with Uber
          </Button>

        </div>

      </div>

      <div className="relative mt-10">
  {info.distance && (
    <div className="absolute top-4 left-4  bg-white p-4 rounded-xl shadow-xl border border-[#651b4d]">
      <h3 className="font-bold text-[#651b4d]">
        🚗 Driver Arriving
      </h3>
      {/* <p>{info.time} min away</p> */}
       <p>📏 Distance: {info.distance} km</p>
    <p>⏱️ Estimated Time: {info.time} min</p>
    </div>
  )}
  


<MapContainer
  center={[31.5204, 74.3587]}
  zoom={13}
  whenCreated={(map) => console.log("Map loaded:", map)}
  style={{ height: "400px", width: "100%" }}
  className="h-[400px] w-full mt-10 rounded-xl border-2 border-[#641b4d] shadow-[0_0_20px_#f2b4d4]"
  
>
  {carPosition && (
  <Marker
    position={[carPosition.lat, carPosition.lng]}
    icon={carIcon}
  />
)}

  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

  {pickupCoords && (
    <Marker position={[pickupCoords.lat, pickupCoords.lng]}>
      <Popup>Pickup</Popup>
    </Marker>
  )}

  {destinationCoords && (
    <Marker position={[destinationCoords.lat, destinationCoords.lng]}>
      <Popup>Destination</Popup>
    </Marker>
  )}

  
<Routing
  pickupCoords={pickupCoords}
  destinationCoords={destinationCoords}
  setInfo={setInfo}
  setCarPosition={setCarPosition}
/>
    
</MapContainer>

      </div>
       </div>
  );
}

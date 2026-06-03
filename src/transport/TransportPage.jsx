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
  const [pickupCoords, setPickupCoords] = useState(null);
const [destinationCoords, setDestinationCoords] = useState(null);
const [info, setInfo] = useState({distance: null,time: null,});
const [carPosition, setCarPosition] = useState(null);

const handleUber = () => {
  const url = `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${encodeURIComponent(
    destination || "Destination"
  )}`;

  window.open(url, "_blank");
};

function Routing({ pickupCoords, destinationCoords, setInfo, setCarPosition }) {
  const map = useMap();

  useEffect(() => {
    if (!pickupCoords || !destinationCoords) return;

    let control;
    let interval;

    const getRoute = async () => {
      try {
        const url = `https://api.mapbox.com/directions/v5/mapbox/driving/` +
          `${pickupCoords.lng},${pickupCoords.lat};${destinationCoords.lng},${destinationCoords.lat}` +
          `?geometries=geojson&overview=full&access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`;

        const res = await fetch(url);
        const data = await res.json();

        if (!data.routes || !data.routes.length) {
          toast.error("Route not found");
          return;
        }

        const route = data.routes[0];
        const coords = route.geometry.coordinates;

        setInfo({
          distance: (route.distance / 1000).toFixed(2),
          time: Math.ceil(route.duration / 60),
        });

        // Draw polyline
        const polyline = L.polyline(
          coords.map(c => [c[1], c[0]]),
          { color: "#651b4d", weight: 5 }
        ).addTo(map);

        map.fitBounds(polyline.getBounds());

        // car animation
        let i = 0;

        interval = setInterval(() => {
          if (i >= coords.length) {
            clearInterval(interval);
            return;
          }

          setCarPosition({
            lat: coords[i][1],
            lng: coords[i][0],
          });

          i += 2;
        }, 150);

        return () => map.removeLayer(polyline);

      } catch (err) {
        console.log(err);
        toast.error("Map routing failed");
      }
    };

    getRoute();

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [pickupCoords, destinationCoords]);

  return null;
}

const getCoordinates = async (place) => {
  try {
    const res = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${place}.json?access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`
    );

    const data = await res.json();

    if (!data.features?.length) {
      return null;
    }

    return {
      lat: data.features[0].center[1],
      lng: data.features[0].center[0],
    };
  } catch (error) {
    toast.error("Location search failed");
    return null;
  }
};

    

  return (
    <div className="max-w-4xl mx-auto mt-4 mb-4 p-6">

      <h1 className="text-3xl font-bold">
        <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Find a Ride</span></h1>
      <p className=" mt-2 text-[#651b4d] font-">
    Book a Ride to your destination. <br />
    Or share your Trip Plan with your Rider to coordinate pickup and drop-off locations and enjoy safe rides together!</p>

      <div className="space-y-4">

        <div className="mt-4 text-[#651b4d] font-semibold">
          <label>Pickup Location</label>
        <Input
  placeholder="Enter pickup location"
  value={pickup}
  className="text-[#651b4d] shadow-[0_0_20px_#f2b4d4] border border-[#641b4d] mt-1"
  onChange={(e) => {
    setPickup(e.target.value);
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

        </div>

        <div  className=" text-[#651b4d] font-semibold">
          <label>Destination</label>
        
<Input
  placeholder="Enter destination"
  value={destination}
  className="text-[#651b4d] shadow-[0_0_20px_#f2b4d4] border border-[#641b4d] mt-1"
  onChange={(e) => {
    setDestination(e.target.value);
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
  style={{ height: "400px", width: "100%" }}
  className="h-[400px] w-full mt-10 rounded-xl border-2 border-[#641b4d] shadow-[0_0_20px_#f2b4d4]"
  
>
    {carPosition && (
  <Marker position={[carPosition.lat, carPosition.lng]}>
    <Popup>🚗 Driver on the way</Popup>
  </Marker>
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

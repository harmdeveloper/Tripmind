import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";
import LocationInput from "@/components/ui/locationInput";


export default function TransportPage() {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");

const handleUber = () => {
  const url = `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${encodeURIComponent(destination)}`;
  window.open(url, "_blank");
};

  const handleCareem = () => {
    window.open(
      "https://www.careem.com/",
      "_blank"
    );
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
            <LocationInput
    value={pickup}
    className="shadow-[0_0_20px_#f2b4d4]"
    onSelect={(value) => setPickup(value)}
  />
        </div>

        <div  className=" text-[#651b4d] font-semibold">
          <label>Destination</label>
           <LocationInput
            className="shadow-[0_0_20px_#f2b4d4]"
    value={destination}
    onSelect={(value) => setDestination(value)}
  />

        </div>

        <div className="flex gap-3">

          <Button
          className=" cursor-pointer mt-2 bg-linear-to-r shadow-[0_0_20px_#f2b4d4] from-[#651b4d] to-[#fa1fb1] text-white py-3 rounded-xl font-semibold hover:border-2 border-[#641b4d] transition" 
           onClick={handleUber}>
            Ride with Uber
          </Button>

          <Button
            className="cursor-pointer mt-2 bg-linear-to-r shadow-[0_0_20px_#f2b4d4] from-[#651b4d] to-[#fa1fb1] text-white py-3 rounded-xl font-semibold hover:border-2 border-[#641b4d] transition"
            onClick={handleCareem}
          >
            Ride with Careem
          </Button>

        </div>

      </div>

        <MapContainer
  center={[31.5204, 74.3587]}
  zoom={13}
  style={{ height: "400px", width: "100%" }}
  className="h-[400px] w-full mt-10 rounded-xl border-2 border-[#641b4d] shadow-[0_0_20px_#f2b4d4]"
>
  <TileLayer
    attribution='&copy; OpenStreetMap contributors'
    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  />

  <Marker position={[31.5204, 74.3587]}>
    <Popup>Lahore</Popup>
  </Marker>
</MapContainer>

      </div>

  );
}
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

export default function TransportPage() {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");

  const handleUber = () => {
    const url =
      `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${destination}`;

    window.open(url, "_blank");
  };

  const handleCareem = () => {
    window.open(
      "https://www.careem.com/",
      "_blank"
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6">

      <h1 className="text-3xl font-bold mb-6">
        Find a Ride
      </h1>

      <div className="space-y-4">

        <div>
          <label>Pickup Location</label>

          <Input
            placeholder="Enter pickup location"
            value={pickup}
            onChange={(e) =>
              setPickup(e.target.value)
            }
          />
        </div>

        <div>
          <label>Destination</label>

          <Input
            placeholder="Enter destination"
            value={destination}
            onChange={(e) =>
              setDestination(e.target.value)
            }
          />
        </div>

        <div className="flex gap-3">

          <Button onClick={handleUber}>
            Ride with Uber
          </Button>

          <Button
            variant="outline"
            onClick={handleCareem}
          >
            Ride with Careem
          </Button>

        </div>

      </div>

      <div className="mt-10 border rounded-xl h-[400px] flex items-center justify-center">
        <MapPin />
        <span className="ml-2">
          Route Map Will Appear Here
        </span>
      </div>

    </div>
  );
}
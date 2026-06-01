/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { db } from "@/service/FirebaseConfig";
import { doc, getDoc, addDoc, collection } from "firebase/firestore";
import { toast } from "react-toastify";
 import { auth } from "@/service/FirebaseConfig";

export default function BookingPage() {
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [date, setDate] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");

  const fetchHotel = async () => {
    const snap = await getDoc(doc(db, "hotelProviders", id));
    setHotel({ id: snap.id, ...snap.data() });
  };

  useEffect(() => {
    fetchHotel();
  }, []);

  const bookNow = async () => {
    if (!date || !selectedRoom)
      return toast.error("Please select date and room");

    const roomObj = hotel.rooms.find((r) => r.name === selectedRoom);

    if (!roomObj?.available) {
      return toast.error("Room not available");
    }

await addDoc(collection(db, "bookings"), {
  hotelId: id,
  hotelName: hotel.hotelName,

  userId: auth.currentUser.uid,
  userName: auth.currentUser.displayName || "Guest",
  userEmail: auth.currentUser.email,

  room: roomObj.name,
  roomPrice: roomObj.price,
  roomType: roomObj.capacity, // Single/Couple/Family

  bookingDate: date,

  payment: "pending",
  status: "pending",

  createdAt: new Date(),
});

    toast.success("Booking Request Submitted Successfully 🎉");
  };

  if (!hotel)
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-gray-500 animate-pulse">Loading hotel...</p>
      </div>
    );

  return (
    <div className="min-h-screen mt-4 mb-4 bg-white p-6">
      <div className="max-w-5xl mx-auto">

        {/* HOTEL HEADER */}
        <div className="bg-white shadow-[0_0_20px_#f2b4d4] rounded-2xl p-6 border-2 border-[#651b4d] text-[#651b4d]">
          <h1 className="text-3xl font-bold ">
            <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">{hotel.hotelName}</span> 
          </h1>

          <p className="text-[#651b4d] mt-1">
            📍{hotel.city}, {hotel.country}
          </p>

          <p className="mt-3 text-sm text-[#651b4d]">
            {hotel.description}
          </p>
        </div>

        {/* BOOKING SECTION */}
        <div className="grid md:grid-cols-2 gap-6 mt-6">

          {/* LEFT SIDE - FORM */}
          <div className="bg-white p-6 rounded-2xl cursor-pointer border-2 shadow-[0_0_20px_#f2b4d4] border-[#651b4d] text-[#651b4d]">

            <h2 className="text-xl font-semibold text-[#651b4d] mb-4">
                <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Book Your Stay</span> 
            </h2>

            {/* DATE */}
            <label className="text-sm  font-medium text-[#651b4d]">
              Select Date
            </label>
            <input
              type="date"
              className="border cursor-pointer border-[#651b4d] p-3 w-full rounded-lg mt-1 focus:ring-2 focus:ring-pink-300 outline-none"
              onChange={(e) => setDate(e.target.value)}
            />

            {/* ROOMS */}
            <label className="text-sm cursor-pointer font-medium text-[#651b4d] mt-4 block">
              Select Room
            </label>

            <select
              className="border p-3 cursor-pointer w-full rounded-lg mt-1 focus:ring-2 focus:ring-pink-300 outline-none"
              onChange={(e) => setSelectedRoom(e.target.value)}
            >
              <option value="">Choose a room</option>
              {hotel.rooms?.map((room) => (
                <option key={room.id} value={room.name}>
                  {room.name} - ${room.price}
                </option>
              ))}
            </select>

            {/* BUTTON */}
            <button
              onClick={bookNow}
              className="w-full mt-6 bg-linear-to-r from-[#651b4d] to-[#ce1891] cursor-pointer text-white py-3 rounded-xl font-semibold hover:scale-105 transition  hover:border-2 border-[#651b4d]"
            >
              Confirm Booking
            </button>
          </div>

          {/* RIGHT SIDE - ROOMS CARDS */}
          <div className="space-y-4">

            <h2 className="text-xl font-semibold text-[#651b4d]">
              Available Rooms
            </h2>

            {hotel.rooms?.map((room) => (
              <div
                key={room.id}
                className={`p-4 rounded-xl border border-[#651b4d] shadow-[0_0_20px_#f2b4d4] transition hover:shadow-xl cursor-pointer ${
                  selectedRoom === room.name
                    ? "border-green-500 bg-green-50"
                    : "bg-white"
                }`}
                onClick={() => setSelectedRoom(room.name)}
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-[#651b4d]">
                    {room.name}
                  </h3>

                  <span className="font-bold text-green-600">
                    ${room.price}
                  </span>
                </div>

                <p className="text-sm mt-2">
                  Status:{" "}
                  <span
                    className={`font-semibold ${
                      room.available
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {room.available ? "Available" : "Unavailable"}
                  </span>
                </p>

                {!room.available && (
                  <p className="text-xs text-red-400 mt-1">
                    Not available for booking
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
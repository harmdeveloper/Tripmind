/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { db, auth } from "@/service/FirebaseConfig";
import {
  doc,
  getDoc,
  addDoc,
  collection,
  query, where, onSnapshot
} from "firebase/firestore";
import { toast } from "react-toastify";
import tourist from "../assets/tourist.png";

export default function BookingPage() {
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);

  // FORM STATES
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");
  const [userName, setUserName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("pending");

  const fetchHotel = async () => {
    const snap = await getDoc(doc(db, "hotelProviders", id));
    setHotel({ id: snap.id, ...snap.data() });
  };

  useEffect(() => {
    fetchHotel();
  }, []);

  const bookNow = async () => {
    if (!fromDate || !toDate || !selectedRoom || !userName) {
      return toast.error("Please fill all fields");
    }

    const roomObj = hotel.rooms.find(
      (r) => r.name === selectedRoom
    );

    if (!roomObj?.available) {
      return toast.error("Room not available");
    }

    await addDoc(collection(db, "bookings"), {
      hotelId: id,
      hotelName: hotel.hotelName,

      userId: auth.currentUser.uid,
      userName: userName,
      userEmail: auth.currentUser.email,

      room: roomObj.name,
      roomPrice: roomObj.price,
      roomType: roomObj.capacity,

      bookingFrom: fromDate,
      bookingTo: toDate,

      payment: paymentMethod, // pending / advance / later
      status: "pending",

      createdAt: new Date(),
    });

    toast.success("Booking Submitted Successfully 🎉");
  };

  useEffect(() => {
  if (!auth.currentUser) return;

  const q = query(
    collection(db, "bookings"),
    where("userId", "==", auth.currentUser.uid)
  );

  const unsub = onSnapshot(q, (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === "modified") {
        const data = change.doc.data();

        if (data.status === "accepted") {
          toast.success("🎉 Your booking has been ACCEPTED!");
        }

        if (data.status === "rejected") {
          toast.error("❌ Your booking was REJECTED");
        }
      }
    });
  });

  return () => unsub();
}, []);

  if (!hotel) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-gray-500 animate-pulse">
          Loading hotel...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen mt-4 mb-4 bg-white p-6">
      <div className="max-w-5xl mx-auto">

        {/* HOTEL HEADER */}
        <div className="bg-white shadow-[0_0_20px_#f2b4d4] rounded-2xl p-6 border-2 border-[#651b4d] text-[#651b4d]">
          <h1 className="text-3xl font-bold">
            <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
              {hotel.hotelName}
            </span>
          </h1>

          <p className="mt-1">
            📍 {hotel.city}, {hotel.country}
          </p>

          <p className="mt-3 text-sm">
            {hotel.description}
          </p>

         <p className="mt-3 text-sm">
          <b>Contact us: </b> {hotel.phone}
          </p>
            
        </div>

        {/* BOOKING SECTION */}
        <div className="grid md:grid-cols-2 gap-6 mt-6">

          {/* FORM */}
          <div className="bg-white p-6 rounded-2xl border-2 shadow-[0_0_20px_#f2b4d4] border-[#651b4d] text-[#651b4d]">

            <h2 className="text-2xl font-semibold mb-4">
              <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Book Your Stay</span>
            </h2>

            <label className="text-sm font-medium">
              Your Name
            </label>
            <input
              type="text"
              className="border border-[#651b4d] p-3 w-full rounded-lg mt-1"
              placeholder="Enter your name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />

            <label className="text-sm  font-medium mt-4 block">
              From Date
            </label>
            <input
              type="date"
              className="border border-[#651b4d] cursor-pointer p-3 w-full rounded-lg mt-1"
              onChange={(e) => setFromDate(e.target.value)}
            />

            <label className="text-sm  font-medium mt-4 block">
              To Date
            </label>
            <input
              type="date"
              className="border border-[#651b4d] cursor-pointer p-3 w-full rounded-lg mt-1"
              onChange={(e) => setToDate(e.target.value)}
            />

            <label className="text-sm  font-medium mt-4 block">
              Select Room
            </label>
            <select
              className="border border-[#651b4d] cursor-pointer p-3 w-full rounded-lg mt-1"
              onChange={(e) => setSelectedRoom(e.target.value)}
            >
              <option value="">Choose room</option>
              {hotel.rooms?.map((room) => (
                <option key={room.id} value={room.name}>
                  
                  {room.name} - Capacity: {room.capacity} - ${room.price}
                </option>
              ))}
            </select>

            <label className="text-sm font-medium mt-4 block">
              Payment Option
            </label>
            <select
              className="border border-[#651b4d] cursor-pointer  p-3 w-full rounded-lg mt-1"
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value)
              }
            >
              <option value="pending">Pending</option>
              <option value="advance">Advance</option>
              <option value="later">Pay Later</option>
            </select>

            <button
              onClick={bookNow}
              className="w-full cursor-pointer mt-6 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] text-white py-3 rounded-xl font-semibold hover:border-2 border-[#641b4d] transition"
            >
              Confirm Booking
            </button>
          </div>

          {/* ROOMS*/}
          <div className="space-y-4">

            <h2 className="text-2xl font-semibold">
               <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent"> Available Rooms</span>
            </h2>

            {hotel.rooms?.map((room) => (
              <div
                key={room.id}
                onClick={() =>
                  setSelectedRoom(room.name)
                }
                className={`p-4 rounded-xl border border-[#651b4d] shadow-[0_0_20px_#f2b4d4] cursor-pointer ${
                  selectedRoom === room.name
                    ? "border-green-500 bg-green-50"
                    : "bg-white"
                }`}
              >
                <div className="flex text-[#651b4d] justify-between">
                  <h3 className="font-bold">
                    {room.name}
                  </h3>

                  <p className="text-sm mt-1 text-[#651b4d]">
     Capacity: <b>{room.capacity}</b>
    </p>

                  <span className="text-green-600 font-bold">
                    ${room.price}
                  </span>
                </div>

                <p className="text-sm text-[#651b4d] mt-2">
                  Status:{" "}
                  <span
                    className={
                      room.available
                        ? "text-green-500"
                        : "text-red-500"
                    }
                  >
                    {room.available
                      ? "Available"
                      : "Unavailable"}
                  </span>
                </p>
              </div>
            ))}

            {/*Transport */}
         <Link to="/transport">
  <div className="mt-6 p-4 rounded-2xl border border-[#651b4d] shadow-[0_0_20px_#f2b4d4] cursor-pointer animate__animated animate__fadeInUp animate__infinite animate__slower">
<h3 className="font-semibold text-2xl">
          <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
            Need Transportation ?
          </span>
        </h3>
    <div className="flex flex-col md:flex-row  ">
      <div className="flex-1 w-[70%]">
  
        <p className="mt-3  text-[#651b4d]">
          <b>Book a Ride </b> to your destination.
          <br />
          We have integrated with top ride-hailing services to provide you
          with the best transportation options. <br />
          Simply enter your pickup location and destination, and choose your
          preferred service to get started.
        </p>
      </div>
      <div className="flex w-[30%] justify-center">
        <img
          src={tourist}
          alt="Transport"
          className="w-56 md:w-72 object-cover"
        />
      </div>
    </div>

    {/* Button Bottom */}
    <button className="w-full cursor-pointer mt-6 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] text-white py-3 rounded-xl font-semibold hover:border-2 border-[#641b4d] transition">
      Find Ride
    </button>

  </div>
</Link>

          </div>


        </div>
      </div>
    </div>
  );
}

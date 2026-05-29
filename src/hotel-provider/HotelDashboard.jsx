import React, { useState } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "react-toastify";

export default function HotelDashboard() {
const [chartData] = useState([
  { month: "Jan", bookings: 12 },
  { month: "Feb", bookings: 20 },
  { month: "Mar", bookings: 18 },
  { month: "Apr", bookings: 30 },
  { month: "May", bookings: 25 },
]);

  const [pieData] = useState([
    { name: "Pending", value: 5 },
    { name: "Accepted", value: 15 },
    { name: "Rejected", value: 3 },
  ]);

  const [hotel, setHotel] = useState({
  name: "",
  description: "",
  price: "",
  services: "",
});

const [rooms, setRooms] = useState([]);

const [reviews] = useState([
  {
    id: 1,
    user: "Sara",
    comment: "Amazing experience ⭐⭐⭐⭐⭐",
  },
]);

const [hotelBookings, setHotelBookings] = useState([
  {
    id: 1,
    user: "Ali Khan",
    dates: "2026-05-28 - 2026-05-30",
    status: "pending",
    payment: "paid",
  },
]);

const addRoom = () => {
  setRooms([
    ...rooms,
    {
      id: Date.now(),
      name: `Room ${rooms.length + 1}`,
      price: 100,
    },
  ]);

  toast.success("Room Added Successfully");
};

const removeRoom = (id) => {
  setRooms(rooms.filter((room) => room.id !== id));

  toast.success("Room Deleted");
};

const updateBookingStatus = (id, status) => {
  setHotelBookings(
    hotelBookings.map((booking) =>
      booking.id === id
        ? { ...booking, status }
        : booking
    )
  );

  toast.success(`Booking ${status}`);
};

  const COLORS = ["#facc15", "#22c55e", "#ef4444"];

  const badgeColor = (status) => {
  switch (status) {
    case "accepted":
      return "bg-green-500";

    case "rejected":
      return "bg-red-500";

    default:
      return "bg-yellow-500";
  }
};

  return (
    <div className="min-h-screen mt-4 mb-12 p-6 bg-white text-[#651b4d]">

      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold ">
          <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Hotel Provider Analytics Dashboard </span>🏠</h1>
        <p className="text-[#651b4d] mt-2 ">
          Real-time insights of your hotel performance.
        </p>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">

        <Card className="shadow-[0_0_20px_#f2b4d4]  hover:scale-105 transition cursor-pointer">
          <CardContent className="p-4">
            <p className="text-[#651b4d] font-semibold">📅 Total Bookings </p>
            <h2 className="text-2xl text-[#651b4d] font-bold">78</h2>
          </CardContent>
        </Card>

        <Card className="shadow-[0_0_20px_#f2b4d4]  hover:scale-105 transition cursor-pointer">
          <CardContent className="p-4">
            <p className="text-[#651b4d] font-semibold">💰 Revenue</p>
            <h2 className="text-2xl  font-bold text-green-600">$5,420</h2>
          </CardContent>
        </Card>

        <Card className="shadow-[0_0_20px_#f2b4d4]  hover:scale-105 transition cursor-pointer">
          <CardContent className="p-4">
            <p className="text-[#651b4d] font-semibold">🛏 Active Rooms</p>
            <h2 className="text-2xl text-[#651b4d] font-bold">12</h2>
          </CardContent>
        </Card>

        <Card className="shadow-[0_0_20px_#f2b4d4]  hover:scale-105 transition cursor-pointer">
          <CardContent className="p-4">
            <p className="text-[#651b4d] font-semibold">⭐ Reviews</p>
            <h2 className="text-2xl text-[#651b4d] font-bold">34</h2>
          </CardContent>
        </Card>

      </div>

      {/* CHARTS */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">

        {/* LINE CHART */}
        <Card className="shadow-[0_0_20px_#f2b4d4] cursor-pointer">
          <CardContent className="p-4">
            <h2 className="font-bold mb-3 text-xl">📈 Monthly Bookings</h2>

            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="bookings"
                  stroke="#651b4d"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>

          </CardContent>
        </Card>

        {/* PIE CHART */}
        <Card className="shadow-[0_0_20px_#f2b4d4] cursor-pointer">
          <CardContent className="p-4">
            <h2 className="font-bold mb-3 text-xl">📊 Booking Status</h2>

            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  outerRadius={90}
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

          </CardContent>
        </Card>

      </div>

      {/* TABS */}
  < Tabs defaultValue="home">

  <TabsList className="bg-white shadow-[0_0_20px_#f2b4d4]  border border-[#651b4d]  mb-4 rounded-xl p-1 flex flex-wrap">

    <TabsTrigger className="cursor-pointer" value="home">🏠 Home</TabsTrigger>
    <TabsTrigger className="cursor-pointer" value="add">🏨 Add Hotel</TabsTrigger>
    <TabsTrigger className="cursor-pointer" value="rooms">🛏 Rooms</TabsTrigger>
    <TabsTrigger className="cursor-pointer" value="bookings">📅 Bookings</TabsTrigger>
    <TabsTrigger className="cursor-pointer" value="reviews">⭐ Reviews</TabsTrigger>

  </TabsList>

  {/* HOME */}
  <TabsContent value="home">
    <Card className="shadow-[0_0_20px_#f2b4d4] border bg-white/90 backdrop-blur">
      <CardContent className="p-6">
        <h2 className="text-2xl font-bold text-[#651b4d]">
          Welcome Back 👋
        </h2>

        <p className="text-[#651b4d] mt-2">
          Manage your hotel, rooms, bookings and reviews from one place.
        </p>

        <div className="grid md:grid-cols-3 gap-4 mt-6">
          <div className="p-4 rounded-xl  cursor-pointer bg-linear-to-r from-[#651b4d] to-[#ce1891] text-white">
            <h3 className="font-bold">Active Rooms</h3>
            <p className="text-2xl">{rooms.length}</p>
          </div>

          <div className="p-4 rounded-xl  cursor-pointer bg-green-500 text-white">
            <h3 className="font-bold">Bookings</h3>
            <p className="text-2xl">{hotelBookings.length}</p>
          </div>

          <div className="p-4 rounded-xl  cursor-pointer bg-yellow-500 text-white">
            <h3 className="font-bold">Reviews</h3>
            <p className="text-2xl">{reviews.length}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  </TabsContent>
  {/* ADD HOTEL */}
  <TabsContent value="add">
    <Card className="shadow-[0_0_20px_#f2b4d4]">
      <CardContent className="p-6 grid gap-4">

        <Input 
        className='hover: cursor-pointer shadow-[0_0_20px_#f2b4d4] '
          placeholder="Hotel Name"
          value={hotel.name}
          onChange={(e) =>
            setHotel({ ...hotel, name: e.target.value })
          }
        />

        <Textarea
          placeholder="Hotel Description"
          value={hotel.description}
          onChange={(e) =>
            setHotel({ ...hotel, description: e.target.value })
          }
        />

        <Input
          placeholder="Price Per Night"
          className='hover: cursor-pointer shadow-[0_0_20px_#f2b4d4] '
          value={hotel.price}
          onChange={(e) =>
            setHotel({ ...hotel, price: e.target.value })
          }
        />

        <Input
          placeholder="Services (WiFi, Pool, Gym)"
          className='hover: cursor-pointer shadow-[0_0_20px_#f2b4d4] '
          value={hotel.services}
          onChange={(e) =>
            setHotel({ ...hotel, services: e.target.value })
          }
        />

        <Button
          className="bg-linear-to-r from-[#651b4d] to-[#ce1891] cursor-pointer"
          onClick={() => toast.success("Hotel saved successfully")}
        >
          Save Hotel
        </Button>

      </CardContent>
    </Card>
  </TabsContent>
  {/* ROOMS */}
  <TabsContent value="rooms">
    <Card className="shadow-[0_0_20px_#f2b4d4]">
      <CardContent className="p-6">

        <Button
          onClick={addRoom}
          className="mb-4 bg-linear-to-r from-[#651b4d] to-[#ce1891] cursor-pointer"
        >
          + Add Room
        </Button>

        <div className="grid gap-3">
          {rooms.map((room) => (
            <div
              key={room.id}
              className="flex justify-between items-center p-4 bg-white rounded-xl border shadow"
            >
              <div>
                <h3 className="font-bold">{room.name}</h3>
                <p className="text-sm text-[#651b4d]">
                  Price: ${room.price}
                </p>
              </div>

              <Button
                variant="destructive"
                className='bg-red-600'
                onClick={() => removeRoom(room.id)}
              >
                Delete
              </Button>
            </div>
          ))}
        </div>

      </CardContent>
    </Card>
  </TabsContent>
  {/* BOOKINGS */}
  <TabsContent value="bookings">
    <Card className="shadow-xl">
      <CardContent className="p-6 grid gap-4">

        {hotelBookings.map((b) => (
          <div
            key={b.id}
            className="p-4 rounded-xl bg-white shadow border"
          >
            <h3 className="font-bold text-lg">{b.user}</h3>

            <p className="text-[#651b4d]">
              📅 {b.dates}
            </p>

            <p className="mt-2">
              Status:
              <span
                className={`ml-2 px-3 py-1 rounded-full text-white text-xs ${badgeColor(
                  b.status
                )}`}
              >
                {b.status}
              </span>
            </p>

            <p className="mt-2">
              Payment:
              <span className="font-semibold text-green-600 ml-1">
                {b.payment}
              </span>
            </p>

            <div className="flex gap-2 mt-4">
              <Button
                onClick={() =>
                  updateBookingStatus(b.id, "accepted")
                }
                className="bg-green-500 hover:bg-green-600"
              >
                Accept
              </Button>

              <Button
                onClick={() =>
                  updateBookingStatus(b.id, "rejected")
                }
                className="bg-red-500 hover:bg-red-600"
              >
                Reject
              </Button>
            </div>
          </div>
        ))}

      </CardContent>
    </Card>
  </TabsContent>
  {/* REVIEWS */}
  <TabsContent value="reviews">
    <Card className="shadow-xl">
      <CardContent className="p-6 grid gap-4">

        {reviews.map((r) => (
          <div
            key={r.id}
            className="p-4 bg-white rounded-xl shadow border"
          >
            <h3 className="font-bold text-[#651b4d]">
              {r.user}
            </h3>

            <p className="text-[#651b4d]">
              {r.comment}
            </p>
          </div>
        ))}

      </CardContent>
    </Card>
  </TabsContent>
</Tabs>

    </div>
  );
}
import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { onAuthStateChanged } from "firebase/auth";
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
import axios from "axios";
import { assets } from "../assets/assets";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  onSnapshot
} from "firebase/firestore";
import { db,auth } from "@/service/FirebaseConfig";
import { useMemo } from "react";


export default function HotelDashboard() {
const [loading, setLoading] = useState(true);
const [hotelBookings, setHotelBookings] = useState([]);
const [reviews, setReviews] = useState([]);
const [hotelInfo, setHotelInfo] = useState({
  hotelName: "",
  city: "",
  country: "",
  address: "",
  phone: "",
  description: "",
  services: [],
  images: [],
  cnicImage: null,
  rating: 0,
  ratingCount: 0 
});

 const fetchHotel = async (user) => {
  try {
    setLoading(true);
    const q = query(
      collection(db, "hotelProviders"),
      where("uid", "==", user.uid)
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      toast.error("Hotel not found");
      return;
    }

    const hotelDoc = querySnapshot.docs[0];

    setHotelInfo({
      id: hotelDoc.id,
      ...hotelDoc.data(),
    });

  } catch (error) {
    console.log(error);
    toast.error("Failed to load hotel");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (user) {
      fetchHotel(user);
    } else {
      setLoading(false);
      toast.error("Please login again");
    }
  });

  return () => unsubscribe();
}, []);

const getImageSrc = (img) => {
  if (!img) return assets.upload_area;
  if (typeof img === "string") return img;
  return URL.createObjectURL(img);
};

const updateHotelInDB = async (data) => {
  if (!hotelInfo?.id) return;

  await updateDoc(doc(db, "hotelProviders", hotelInfo.id), {
    ...data,
    updatedAt: new Date(),
  });
};

const monthlyData = useMemo(() => {
  return (hotelBookings || []).reduce((acc, booking) => {
    const month = new Date(
      booking.createdAt?.toDate?.() || Date.now()
    ).toLocaleString("default", { month: "short" });

    const existing = acc.find((x) => x.month === month);

    if (existing) {
      existing.bookings += 1;
    } else {
      acc.push({ month, bookings: 1 });
    }

    return acc;
  }, []);
}, [hotelBookings]);

 const pieData = useMemo(() => {
  return [
    {
      name: "Pending",
      value: hotelBookings.filter((b) => b.status === "pending").length,
    },
    {
      name: "Accepted",
      value: hotelBookings.filter((b) => b.status === "accepted").length,
    },
    {
      name: "Rejected",
      value: hotelBookings.filter((b) => b.status === "rejected").length,
    },
  ];
}, [hotelBookings]);

const updateHotelField = (field, value) => {
  setHotelInfo((prev) => ({
    ...prev,
    [field]: value,
  }));
};

const servicesList = [
  "Free Wifi",
  "Pool",
  "Parking",
  "Breakfast",
  "AC Rooms",
  "Gym",
  "Airport Pickup",
];

const handleServiceChange = (service) => {
  setHotelInfo((prev) => {
    const exists = (prev.services || []).includes(service);

    return {
      ...prev,
      services: exists
        ? prev.services.filter((s) => s !== service)
        : [...prev.services, service],
    };
  });
};

 const onImageChangeHandler = (e) => {
  const files = Array.from(e.target.files);

  const validImages = files.filter((file) =>
    file.type.startsWith("image/")
  );

  if (validImages.length !== files.length) {
    toast.error("Only images allowed");
    return;
  }

  if ((hotelInfo.images || []).length + validImages.length > 5) {
    toast.error("Max 5 images allowed");
    return;
  }

  setHotelInfo((prev) => ({
    ...prev,
    images: [...prev.images, ...validImages],
  }));
};

const onCnicChangeHandler = (e) => {
  const file = e.target.files[0];

  if (!file.type.startsWith("image/")) {
    toast.error("Only image allowed");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    toast.error("Max 2MB allowed");
    return;
  }

  setHotelInfo((prev) => ({
    ...prev,
    cnicImage: file,
  }));
};

  const uploadImageToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "hotel_uploads");

    const res = await axios.post(
      "https://api.cloudinary.com/v1_1/dqe2juhwe/image/upload",
      formData,
    );

    return res.data.secure_url;
  };

const removeImage = (index) => {
  setHotelInfo((prev) => ({
    ...prev,
    images: prev.images.filter((_, i) => i !== index),
  }));
};

 const replaceImage = (index, file) => {
  const updated = [...hotelInfo.images];
  updated[index] = file;

  setHotelInfo((prev) => ({
    ...prev,
    images: updated,
  }));
};

const updateRoomPrice = async (id, price) => {
  
  const updatedRooms = (hotelInfo.rooms || []).map((room) =>
    room.id === id
      ? { ...room, price }
      : room
  );

  setHotelInfo((prev) => ({
    ...prev,
    rooms: updatedRooms,
  }));

  await updateHotelInDB({
    rooms: updatedRooms,
  });
};

const toggleAvailability = async (roomId) => {
  const updated = (hotelInfo.rooms || []).map((r) =>
  r.id === roomId
    ? { ...r, available: !r.available }
    : r
);

  setHotelInfo((prev) => ({ ...prev, rooms: updated }));

  await updateHotelInDB({ rooms: updated });

  toast.success("Updated");
};

const saveHotelInfo = async () => {
  try {
    toast.success("Saving Info...");

    const imageUrls = await Promise.all(
  (hotelInfo.images || []).map(async (img) => {
    if (typeof img === "string") {
      return img;
    }

    return await uploadImageToCloudinary(img);
  })
);

let cnicUrl = hotelInfo.cnicImage;

if (
  hotelInfo.cnicImage &&
  typeof hotelInfo.cnicImage !== "string"
) {
  cnicUrl = await uploadImageToCloudinary(
    hotelInfo.cnicImage
  );
}

const updatedHotel = {
  ...hotelInfo,
  images: imageUrls,
  cnicImage: cnicUrl,
  updatedAt: new Date(),
};

await updateHotelInDB(updatedHotel);

    toast.success("Updated Successfully");
  } catch (err) {
    console.log(err);
    toast.error("Failed");
  }
};

useEffect(() => {
  if (!hotelInfo?.id) return;

  const q = query(
    collection(db, "bookings"),
    where("hotelId", "==", hotelInfo.id)
  );

  const unsub = onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setHotelBookings(data);

    snapshot.docChanges().forEach((change) => {
       const booking = change.doc.data();

      if (
        change.type === "added" &&
        booking.status === "pending"
      ) {
        toast.success("🔔 New Booking Received!");
      }
    });
  });

  return () => unsub();
}, [hotelInfo?.id]); 

const addRoom = async () => {
  const newRoom = {
  id: Date.now(),
  name: `Room ${(hotelInfo.rooms?.length || 0) + 1}`,
  price: 100,
  capacity: "1",
  available: true,
};

  const updated = [...(hotelInfo.rooms || []), newRoom];

  setHotelInfo((prev) => ({
    ...prev,
    rooms: updated,
  }));

  await updateHotelInDB({ rooms: updated });

  toast.success("Room added");
};

const removeRoom = async (id) => {
  const updatedRooms = (hotelInfo.rooms || []).filter(
  (r) => r.id !== id
);

  setHotelInfo((prev) => ({
    ...prev,
    rooms: updatedRooms
  }));

  await updateDoc(doc(db, "hotelProviders", hotelInfo.id), {
    rooms: updatedRooms
  });

  toast.success("Deleted");
};

const updateBookingStatus = async (id, status) => {
  try {
    
    await updateDoc(doc(db, "bookings", id), {
      status: status,
      updatedAt: new Date(),
    });

    // 2. Local UI update
    setHotelBookings((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, status } : b
      )
    );

    toast.success(`Booking ${status}`);
  } catch (error) {
    console.log(error);
    toast.error("Permission denied / update failed");
  }
};

const totalBookings = hotelBookings.length;

const totalRevenue = hotelBookings
  .filter((b) => b.payment === "paid")
  .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const totalReviews = reviews.length;

  const activeRooms = (hotelInfo.rooms || []).filter(
  (r) => r.available
).length;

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

useEffect(() => {
  if (!hotelInfo?.id) return;

  const bookingsQ = query(
    collection(db, "bookings"),
    where("hotelId", "==", hotelInfo.id)
  );

  const reviewsQ = query(
    collection(db, "hotelReviews"),
    where("hotelId", "==", hotelInfo.id)
  );

  const unsubBookings = onSnapshot(bookingsQ, (snapshot) => {
    setHotelBookings(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
  });

  const unsubReviews = onSnapshot(reviewsQ, (snapshot) => {
    setReviews(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
  });

  return () => {
    unsubBookings();
    unsubReviews();
  };
}, [hotelInfo?.id]);

if (loading) {
  return (
    <div className="h-screen flex items-center justify-center">
      <p>Loading dashboard...</p>
    </div>
  );
}

if (hotelInfo?.status === "banned") {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white mt-4 p-6">
      <Card className="w-full max-w-lg shadow-[0_0_20px_#f2b4d4]">
        <CardContent className="p-8 text-center">

          <div className="text-6xl mb-4">🚫</div>

          <h1 className="text-3xl font-bold text-red-600 mb-3">
            Account Banned
          </h1>

          <p className="text-[#96146d] text-lg">
            Your hotel provider account has been banned by the administrator.
          </p>

          <p className="text-[#d31396] mt-3">
            Please contact the admin <b> (ahsaneditz530@gmail.com) </b> <br /> for further information or to appeal this decision.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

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
            <h2 className="text-2xl text-[#651b4d] font-bold">{totalBookings}</h2>
          </CardContent>
        </Card>

        <Card className="shadow-[0_0_20px_#f2b4d4]  hover:scale-105 transition cursor-pointer">
          <CardContent className="p-4">
            <p className="text-[#651b4d] font-semibold">💰 Revenue </p>
            <h2 className="text-2xl  font-bold text-green-600">${totalRevenue || 0}</h2>
          </CardContent>
        </Card>

        <Card className="shadow-[0_0_20px_#f2b4d4]  hover:scale-105 transition cursor-pointer">
          <CardContent className="p-4">
            <p className="text-[#651b4d] font-semibold">🛏 Active Rooms</p>
            <h2 className="text-2xl text-[#651b4d] font-bold">{activeRooms}</h2>
          </CardContent>
        </Card>

        <Card className="shadow-[0_0_20px_#f2b4d4]  hover:scale-105 transition cursor-pointer">
          <CardContent className="p-4">
            <p className="text-[#651b4d] font-semibold">⭐ Reviews</p>
            <h2 className="text-2xl text-[#651b4d] font-bold">{totalReviews}</h2>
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
              <LineChart data={monthlyData}>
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

  <TabsList className="bg-white shadow-[0_0_20px_#f2b4d4]  border border-[#651b4d] mb-4 rounded-xl p-1  flex flex-wrap">

    <TabsTrigger className="cursor-pointer data-[state=active]:shadow-[0_0_20px_#f2b4d4] 
  data-[state=active]:border data-[state=active]:border-[#651b4d] rounded-xl
  data-[state=active]:text-[#651b4d]" value="home">🏠 Home</TabsTrigger>
   <TabsTrigger className="cursor-pointer data-[state=active]:shadow-[0_0_20px_#f2b4d4]
  data-[state=active]:border data-[state=active]:border-[#651b4d] rounded-xl
  data-[state=active]:text-[#651b4d]"value="hotelInfo">🏨 Hotel Info</TabsTrigger>
    <TabsTrigger className="cursor-pointer data-[state=active]:shadow-[0_0_20px_#f2b4d4] 
  data-[state=active]:border data-[state=active]:border-[#651b4d] rounded-xl
  data-[state=active]:text-[#651b4d]" value="rooms">🛏 Rooms</TabsTrigger>
    <TabsTrigger className="cursor-pointer data-[state=active]:shadow-[0_0_20px_#f2b4d4] 
  data-[state=active]:border data-[state=active]:border-[#651b4d] rounded-xl
  data-[state=active]:text-[#651b4d]" value="bookings">📅 Bookings</TabsTrigger>
    <TabsTrigger className="cursor-pointer data-[state=active]:shadow-[0_0_20px_#f2b4d4] 
  data-[state=active]:border data-[state=active]:border-[#651b4d] rounded-xl 
  data-[state=active]:text-[#651b4d]" value="reviews">⭐ Reviews</TabsTrigger>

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
            <p className="text-2xl">{(hotelInfo.rooms || []).length}</p>
          </div>

          <div className="p-4 rounded-xl  cursor-pointer bg-green-500 text-white">
            <h3 className="font-bold">Bookings</h3>
            <p className="text-2xl">{(hotelBookings || []).length}</p>
          </div>

          <div className="p-4 rounded-xl  cursor-pointer bg-yellow-500 text-white">
            <h3 className="font-bold">Reviews</h3>
            <p className="text-2xl">{(reviews || []).length}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  </TabsContent>
  {/* HOTEL INFO */}
<TabsContent value="hotelInfo">
  <Card className="shadow-[0_0_20px_#f2b4d4]">
    <CardContent className="p-6 grid gap-4">
      <label className="font-medium">Hotel Name </label>
      <Input
        value={hotelInfo.hotelName}
         onChange={(e) => updateHotelField("hotelName", e.target.value)}
        placeholder="Hotel Name"
      />
      <label className="font-medium">City</label>
      <Input
        value={hotelInfo.city}
        onChange={(e) => updateHotelField("city", e.target.value)}
        placeholder="City"
      />
      <label className="font-medium">Country</label>
      <Input
        value={hotelInfo.country}
        onChange={(e) => updateHotelField("country", e.target.value)}
        placeholder="Country"
      />
        <label className="font-medium">Address</label>
      <Input
        value={hotelInfo.address}
         onChange={(e) => updateHotelField("address", e.target.value)}
        placeholder="Address"
      />
      <label className="font-medium">Phone</label>
      <Input
        value={hotelInfo.phone}
        onChange={(e) => updateHotelField("phone", e.target.value)}
        placeholder="Phone"
      />
       <label className="font-medium">Phone</label>
      <Input
        value={hotelInfo.phone}
        onChange={(e) => updateHotelField("phone", e.target.value)}
        placeholder="Phone"
      />
       <label className="font-medium">Price per night</label>
      <Input
        value={hotelInfo.pricePerNight}
        onChange={(e) => updateHotelField("pricePerNight", e.target.value)}
        placeholder="Price per night"
      />

      <label className="font-medium">Description</label>
      <Textarea
        value={hotelInfo.description}
         onChange={(e) => updateHotelField("description", e.target.value)}
        placeholder="Description"
      />

    {/* SERVICES CHECKBOX */}
<div>
  <h3 className="font-bold mb-2">Services</h3>

  <div className="grid grid-cols-2 gap-2">
    {servicesList.map((service) => (
      <label key={service} className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={hotelInfo.services?.includes(service)}
          onChange={() => handleServiceChange(service)}
        />
        {service}
      </label>
    ))}
  </div>
</div>
 <div className="mt-6 flex flex-col gap-4">
          {/* HOTEL IMAGES */}
          <div>
            <p className="font-semibold">Hotel Images (Max 5)</p>

            <div className="flex gap-3 flex-wrap mt-3">
              {/* uploaded images */}
          {(hotelInfo.images || []).map((img, index) => (
  <div key={index} className="relative group">
    <img src={getImageSrc(img)}  className="w-[120px] h-[100px] " />

    <button
      onClick={() => removeImage(index)}
      className="absolute top-1 right-1 bg-red-500 text-white px-2"
    >
      ✕
    </button>

    <label className="absolute bottom-1 left-1 bg-[#651b4d] text-white text-xs px-2 py-1 rounded cursor-pointer opacity-0 group-hover:opacity-100">
      Replace
      <input
        type="file"
        hidden
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files[0];
          if (file) replaceImage(index, file);
        }}
      />
    </label>
  </div>
))}

              {/* upload button */}
              {(hotelInfo.images || []).length < 5 && (
                <label htmlFor="image" className="cursor-pointer">
                  <img
                    src={assets.upload_area}
                    alt="upload"
                    className="w-[120px] h-[100px] object-cover border-2 border-dashed border-[#651b4d] rounded-md p-2 hover:scale-105 duration-200"
                  />
                </label>
              )}
            </div>

            <input
              id="image"
              type="file"
              hidden
              multiple
              onChange={onImageChangeHandler}
            />

          </div>

          {/* CNIC IMAGE */}
          <div>
            <p className="font-semibold">CNIC / Business Proof</p>

            <label htmlFor="cnic" className="cursor-pointer ">
           <img
  src={hotelInfo.cnicImage ? getImageSrc(hotelInfo.cnicImage) : assets.upload_area}
   className="w-[120px] h-[100px] "/>
            </label>
            <input
              id="cnic"
              type="file"
              hidden
              onChange={onCnicChangeHandler}
            />

          </div>
        </div>

      <Button
        onClick={saveHotelInfo}
        className="bg-linear-to-r from-[#651b4d] to-[#ce1891] cursor-pointer"
      >
        Update Hotel Information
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
          {(hotelInfo.rooms || []).map((room) => (
            <div
  key={room.id}
  className="p-5 rounded-2xl border border-[#651b4d] bg-white shadow-[0_0_15px_#f2b4d4] hover:shadow-[0_0_25px_#f2b4d4] transition"
>

  <div className="flex justify-between items-center mb-3">
  <h3 className="text-lg font-bold text-[#651b4d]">
    🛏 {room.name}
  </h3>

  <span
    className={`px-3 py-1 rounded-full text-white text-xs ${
      room.available ? "bg-green-500" : "bg-red-500"
    }`}
  >
    {room.available ? "Available" : "Unavailable"}
  </span>
</div>
   
  <div className="mb-3">
  <p className="text-sm font-semibold text-[#651b4d] mb-1">
    💰 Room Price
  </p>

  <Input
    type="number"
    value={room.price}
    onChange={(e) =>
      updateRoomPrice(
        room.id,
        Number(e.target.value)
      )
    }
  />
</div>

 <div className="mb-3">
  <p className="text-sm font-semibold text-[#651b4d] mb-1">
    👥 Room Capacity
  </p>

  <select
    value={room.capacity}
    onChange={async (e) => {
  const newCapacity = e.target.value;

  const updatedRooms = hotelInfo.rooms.map((r) =>
    r.id === room.id
      ? { ...r, capacity: newCapacity }
      : r
  );
  
  setHotelInfo((prev) => ({
    ...prev,
    rooms: updatedRooms,
  }));

 
  await updateDoc(doc(db, "hotelProviders", hotelInfo.id), {
    rooms: updatedRooms,
  });

  toast.success("Capacity updated");
}}
    className="border border-[#651b4d] p-2 cursor-pointer rounded w-full"
  >
    <option value="Capacity">Select Capacity</option>
    <option value="1">1</option>
    <option value="2">2</option>
    <option value="3">3</option>
    <option value="4">4</option>
    <option value="5">5</option>
    <option value="6">6</option>
    <option value="7">7</option>
    <option value="8">8</option>
    <option value="9">9</option>
    <option value="10">10</option>
    <option value="10+">10+</option>
  </select>
</div>

  <p className="mt-2">
    Status:
    <span
      className={`ml-2 px-2 py-1 rounded text-white ${
        room.available
          ? "bg-green-500"
          : "bg-red-500"
      }`}
    >
      {room.available
        ? "Available"
        : "Unavailable"}
    </span>
  </p>

  <div className="flex gap-2 mt-3">
    <Button
      className="bg-yellow-500"
      onClick={() =>
        toggleAvailability(room.id)
      }
    >
      Toggle Status
    </Button>

    <Button
      className="bg-red-600"
      onClick={() =>
        removeRoom(room.id)
      }
    >
      Delete
    </Button>
  </div>
</div>
          ))}
        </div>

      </CardContent>
    </Card>
  </TabsContent>
  {/* BOOKINGS */}
  <TabsContent value="bookings">
    <Card className="shadow-[0_0_20px_#f2b4d4]">
      <CardContent className="p-6 grid gap-4">

        {hotelBookings.map((b) => (
          <div
            key={b.id}
            className="p-4 rounded-xl bg-white shadow-[0_0_20px_#f2b4d4] border border-[#651b4d]"
          >
            <h3 className="font-bold text-lg">{b.userName}</h3>
            <h4 className="font-semibold text-sm">{b.userEmail}</h4>

            <p className="text-[#651b4d] mt-2">
              📅 ({b.bookingFrom}) - ({b.bookingTo})
            </p>

            <p className="text-[#651b4d] mt-2">
              🛏 ({b.room}) - $ {b.roomPrice} - Capacity: ({b.roomType})
            </p>


            <p className="mt-2">
            <b>Status:</b>
              <span
                className={`ml-2 px-3 py-1 rounded-full text-white text-xs ${badgeColor(
                  b.status
                )}`}
              >
                {b.status}
              </span>
            </p>

            <p className="mt-2">
               <b>Payment:</b>
              <span className="font-semibold text-green-600 ml-1">
                {b.payment}
              </span>
            </p>

   {b.status.toLowerCase() === "pending" && (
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
            )}
          </div>
        ))}

      </CardContent>
    </Card>
  </TabsContent>
  {/* REVIEWS */}
  <TabsContent value="reviews">
    <Card className="shadow-[0_0_20px_#f2b4d4]">
      <CardContent className="p-6 grid gap-4">

      {/* REVIEWS LIST */}
  <div className="grid gap-3">
    {reviews.map((r) => (
  <div key={r.id} className="border p-3 rounded-lg">

    <p className="font-bold ">
      👤 {r.userName || "User"}
    </p>

    <div className="text-yellow-400">
      {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
    </div>

    <p className=" mt-1">{r.comment}</p>
  </div>
))}
  </div>

      </CardContent>
    </Card>
  </TabsContent>
</Tabs>

    </div>
  );
}
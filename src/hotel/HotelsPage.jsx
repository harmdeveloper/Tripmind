import React, { useEffect, useState } from "react";
import { db } from "@/service/FirebaseConfig";
import { collection, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";


export default function HotelsPage() {
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [hotels, setHotels] = useState([]);
  const navigate = useNavigate();

  const fetchHotels = async () => {
    const snap = await getDocs(collection(db, "hotelProviders"));

    const data = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const approved = data.filter((h) => h.status === "approved"&& h.rooms?.length > 0 );
    setHotels(approved);
  };

  useEffect(() => {
    fetchHotels();
  }, []);

  // 🔍 FILTER LOGIC
  const filteredHotels = hotels.filter((h) => {
    const matchSearch =
      h.hotelName?.toLowerCase().includes(search.toLowerCase());

    const matchCity =
      cityFilter === "" ||
      h.city?.toLowerCase().includes(cityFilter.toLowerCase());

    const matchPrice =
      priceFilter === "" ||
      Number(h.pricePerNight) <= Number(priceFilter);

    return matchSearch && matchCity && matchPrice;
  });
  // ⭐ Rating Stars
  const renderStars = (rating = 0) => {
  return [...Array(5)].map((_, i) => (
    <span key={i} className="text-yellow-400 text-sm">
      {i < Math.round(rating) ? "⭐" : "☆"}
    </span>
  ));
};


  return (
    <div className="min-h-screen bg-white mt-4 mb-4 p-6">

      {/* HERO SECTION */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-[#651b4d]">
<span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">   Find Your Perfect Stay </span>🏨</h1>
        <p className="text-[#651b4d] font-semibold mt-4">Discover top-rated hotels from our trusted partner network <br /> Search, filter and book your dream hotel </p>

        <div className="mt-4 cursor-pointer ">
          <span className="px-4 py-1 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] text-white rounded-full text-sm">
            Trusted • Verified • Premium Hotels
          </span>
        </div>
      </div>


      {/* 🔎 SEARCH + FILTER BAR */}
      <div className="grid md:grid-cols-4 gap-3 mb-8">

        <input
          type="text"
          placeholder="Search hotel..."
          className="border border-[#651b4d] text-[#651b4d] p-2 rounded-xl"
          onChange={(e) => setSearch(e.target.value)}
        />

        <input
          type="text"
          placeholder="City filter"
          className="border border-[#651b4d] text-[#651b4d] p-2 rounded-xl"
          onChange={(e) => setCityFilter(e.target.value)}
        />

        <input
          type="number"
          placeholder="Max price"
          className="border border-[#651b4d] text-[#651b4d] p-2 rounded-xl"
          onChange={(e) => setPriceFilter(e.target.value)}
        />

        <button
          onClick={() => {
            setSearch("");
            setCityFilter("");
            setPriceFilter("");
          }}
          className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] text-white rounded-xl cursor-pointer hover:border-2 border-[#651b4d] "
        >
          Reset
        </button>
      </div>

      {/* SECTION TITLE */}
      <h2 className="text-2xl font-bold mb-6">
        🏩<span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Our Partner Hotels </span> </h2>

      {/* HOTELS GRID */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

        {(filteredHotels || []).map((hotel) => (
          <div
            key={hotel.id}
            onClick={() => navigate(`/hotel/${hotel.id}`)}
            className="bg-white rounded-2xl overflow-hidden cursor-pointer
            shadow-md hover:shadow-[0_0_25px_#f2b4d4]
            transform hover:-translate-y-2 transition duration-300 border-2 border-[#651b4d]"
          >
            
            {/* IMAGE */}
            <div className="relative rounded-2xl  border-2 border-[#651b4d] m-3">
              <img
                src={hotel.images?.[0]}
                className="w-full h-48 object-cover rounded-2xl "
              />
               
              {/* badge */}
              <span className="absolute bottom-2 right-2 bg-green-500  text-white text-xs px-3 py-1 rounded-full">
                Verified
              </span>
            </div>

            {/* CONTENT */}
            <div className="p-4">

              <h2 className="text-xl font-bold">
            <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">{hotel.hotelName}</span></h2>

            <div className="flex items-center gap-1 mt-2">
  {renderStars(hotel.rating  || 4)}
  <span className="text-xs text-[#651b4d] ml-1">
    ({hotel.rating || 4}/5)
  </span>
</div>

              <p className="text-[#651b4d] text-sm mt-1">
                📍 {hotel.city}, {hotel.country}
              </p>

              <p className="text-[#651b4d] text-sm mt-2 line-clamp-2">
                {hotel.description} ....
              </p>

              {/* SERVICES */}
              <p className="text-xs text-[#651b4d] mt-1">
                ✨ {(hotel.services || []).join(", ")}
              </p>

              {/* PRICE + CTA */}
              <div className="flex justify-between items-center mt-4">

                <p className="text-[#651b4d] font-bold text-lg">
                  ${hotel.pricePerNight}
                  <span className="text-xs text-[#c50889]"> / night</span>
                </p>
                <button className="px-4 py-2 bg-linear-to-r from-[#651b4d] to-[#fa1fb1]
                text-white rounded-xl text-sm cursor-pointer hover:scale-105 transition">
                  View Details
                </button>
              </div>

            </div>
          </div>
        ))}

      </div>

    </div>
  );
}
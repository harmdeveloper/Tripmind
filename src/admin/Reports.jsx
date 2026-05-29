import React, { useEffect, useState } from "react";
import { db } from "@/service/FirebaseConfig";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { toast } from "react-toastify";

const Reports = () => {
  const [bannedProviders, setBannedProviders] = useState([]);

  const fetchBannedProviders = async () => {
    const snap = await getDocs(collection(db, "hotelProviders"));

    const data = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    const banned = data.filter((p) => p.status === "banned");
    setBannedProviders(banned);
  };

  useEffect(() => {
    fetchBannedProviders();
  }, []);

  // UNBAN FUNCTION
  const unbanProvider = async (id) => {
    try {
      await updateDoc(doc(db, "hotelProviders", id), {
        status: "approved",
      });

      toast.success("Provider unbanned");
      fetchBannedProviders();
    } catch (error) {
      console.log(error);
      toast.error("Failed to unban provider");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">
        <span className="text-2xl bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Reports (Banned Providers)</span>
      </h1>

      {bannedProviders.length === 0 ? (
        <div className="mt-4 bg-white border-2 text-[#651b4d] font-semibold border-[#651b4d] rounded-2xl p-5 shadow-[0_0_15px_#d391b0]">
          🚩 No banned hotels found
        </div>
      ) : (
        bannedProviders.map((p) => (
  <div
    key={p.id}
    className="mt-4 bg-white border-2 text-[#651b4d] border-[#651b4d] rounded-2xl p-5 shadow-[0_0_15px_#d391b0]"
  >
    <div className="flex flex-col lg:flex-row justify-between gap-6">

      {/* LEFT SIDE INFO */}
      <div className="lg:w-[45%]">
        <h2 className="text-2xl font-bold mb-4 text-red-600">
          {p.hotelName}
        </h2>

        <div className="space-y-2 font-semibold">
          <p>
            <span className="font-bold">Owner:</span> {p.ownerName}
          </p>

          <p>
            <span className="font-bold">Email:</span> {p.email}
          </p>

          <p>
            <span className="font-bold">City:</span> {p.city}
          </p>

          <p>
            <span className="font-bold">Country:</span> {p.country}
          </p>

          <p>
            <span className="font-bold">Phone:</span> {p.phone}
          </p>

          <p>
            <span className="font-bold">PricePerNight:</span> {p.pricePerNight}
          </p>

          <p>
            <span className="font-bold">Status:</span>{" "}
            <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm">
              {p.status}
            </span>
          </p>
        </div>

        {/* UNBAN BUTTON */}
        <button
          onClick={() => unbanProvider(p.id)}
          className="mt-5 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition cursor-pointer"
        >
          Unban Provider
        </button>
      </div>

      {/* RIGHT SIDE IMAGES */}
      <div className="lg:w-[55%]">

        {/* HOTEL IMAGES */}
        <h3 className="font-bold text-lg mb-2">
          Hotel Images
        </h3>

        <div className="flex flex-wrap gap-3 mb-5">
          {p.images?.map((img, i) => (
            <img
              key={i}
              src={img}
              alt=""
              className="w-32 h-32 object-cover rounded-xl border-2 border-[#651b4d] shadow-[0_0_15px_#d391b0]"
            />
          ))}
        </div>

        {/* CNIC IMAGE */}
        <h3 className="font-bold text-lg mb-2">
          CNIC Image
        </h3>

        {p.cnicImage && (
          <img
            src={p.cnicImage}
            alt="CNIC"
            className="w-52 h-32 object-cover rounded-xl border-2 border-[#651b4d] shadow-[0_0_15px_#d391b0]"
          />
        )}
      </div>
    </div>
  </div>
))
      )}
    </div>
  );
};

export default Reports;
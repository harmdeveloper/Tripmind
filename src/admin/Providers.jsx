import React, { useEffect, useState } from "react";
import { db } from "@/service/FirebaseConfig";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { toast } from "react-toastify";

const Providers = () => {
  const [providers, setProviders] = useState([]);

  const fetchProviders = async () => {
  const snap = await getDocs(collection(db, "hotelProviders"));

  const data = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
  // ONLY APPROVED PROVIDERS
  const approved = data.filter((p) => p.status === "approved");
  setProviders(approved);
};

const banUser = async (id) => {
  try {
    await updateDoc(doc(db, "hotelProviders", id), {
      status: "banned",
    });
    toast.success("Provider banned");
    fetchProviders();
  } catch (error) {
    console.log(error);
    toast.error("Failed to ban provider");
  }
};

  useEffect(() => {
    fetchProviders();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-12">
        <span className="text-2xl bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Providers</span></h1>

      {providers.map((p) => (
        <div
          key={p.id}
            className="bg-white border-2 border-[#651b4d] rounded-2xl p-5 shadow-[0_0_15px_#d391b0]">
             <h2 className="text-2xl font-bold mb-4">
                  <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
                    {p.hotelName}
                  </span>
                </h2>

                  <p className="mb-2 text-[#651b4d]">
                    <span className="font-bold text-[#651b4d]">Owner:</span> {p.ownerName}
                  </p>

                  <p className="mb-2 text-[#651b4d]">
                    <span className="font-bold text-[#651b4d]">Email:</span> {p.email}
                  </p>

                  <p className="mb-2 text-[#651b4d]">
                    <span className="font-bold text-[#651b4d]">City:</span> {p.city}
                  </p>

                  <p className="mb-2 text-[#651b4d]">
                    <span className="font-bold text-[#651b4d]">Country:</span> {p.country}
                  </p>

                  <p className="mb-2 text-[#651b4d]">
                    <span className="font-bold text-[#651b4d]">Address:</span> {p.address}
                  </p>

                  <p className="mb-2 text-[#651b4d]">
                    <span className="font-bold text-[#651b4d]">Payment Method:</span> {p.paymentMethod}
                  </p>

                  <p className="mb-2 text-[#651b4d]">
                    <span className="font-bold text-[#651b4d]">Phone:</span> {p.phone}
                  </p>

                  <p className="mb-2 text-[#651b4d]">
                    <span className="font-bold text-[#651b4d]">Price per night:</span> {p.pricePerNight}
                  </p>

                  <p className="mb-2 text-[#651b4d]">
                    <span className="font-bold text-[#651b4d]">Services:</span> {p.services.join(", ")}
                  </p>

                  <p className="mb-2 text-[#651b4d]">
                    <span className="font-bold text-[#651b4d]">Status:</span>{" "}<span
                      className={`px-3 py-1 rounded-full text-white cursor-pointer text-sm ${
                        p.status === "approved"
                          ? "bg-green-500"
                          : p.status === "rejected"
                            ? "bg-red-500"
                            : "bg-yellow-500"
                      }`}
                    >
                      {p.status}
                    </span>
                  </p>


          <button
            onClick={() => banUser(p.id)}
            className="mt-2 bg-red-500 text-white px-3 py-1 rounded cursor-pointer hover:bg-red-600 transition"
          >
            Ban Provider
          </button>
        </div>
      ))}
    </div>
  );
};

export default Providers;
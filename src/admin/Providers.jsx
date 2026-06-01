import React, { useEffect, useState } from "react";
import { db } from "@/service/FirebaseConfig";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { toast } from "react-toastify";

const Providers = () => {
  const [providers, setProviders] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);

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
  className="bg-white border-2 border-[#651b4d] rounded-2xl p-5 shadow-[0_0_15px_#d391b0]"
>
  <div className="flex flex-col lg:flex-row justify-between gap-6 text-[#651b4d]">

    {/* LEFT SIDE */}
    <div className="lg:w-1/2">

      <h2 className="text-2xl font-bold mb-4">
        <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
          {p.hotelName}
        </span>
      </h2>

      <p className="mb-2">
        <span className="font-bold">Owner:</span> {p.ownerName}
      </p>

      <p className="mb-2">
        <span className="font-bold">Email:</span> {p.email}
      </p>

      <p className="mb-2">
        <span className="font-bold">City:</span> {p.city}
      </p>

      <p className="mb-2">
        <span className="font-bold">Country:</span> {p.country}
      </p>

      <p className="mb-2">
        <span className="font-bold">Address:</span> {p.address}
      </p>

      <p className="mb-2">
        <span className="font-bold">Payment Method:</span>{" "}
        {p.paymentMethod}
      </p>

      <p className="mb-2">
        <span className="font-bold">Phone:</span> {p.phone}
      </p>

      <p className="mb-2">
        <span className="font-bold">Price per night:</span>{" "}
        {p.pricePerNight}
      </p>

      <p className="mb-2">
        <span className="font-bold">Services:</span>{" "}
        {p.services.join(", ")}
      </p>

      <p className="mb-2">
        <span className="font-bold">Status:</span>{" "}
        <span className="px-3 py-1 rounded-full bg-green-500 text-white text-sm">
          {p.status}
        </span>
      </p>

      <button
        onClick={() => banUser(p.id)}
        className="mt-4 bg-red-500 text-white px-4 py-2 rounded-xl cursor-pointer hover:bg-red-600"
      >
        Ban Provider
      </button>

    </div>

    {/* RIGHT SIDE */}
    <div className="lg:w-1/2">

      <h3 className="font-bold mb-2">Hotel Images</h3>

      <div className="flex flex-wrap gap-2">
        {p.images?.map((img, i) => (
          <img
            key={i}
            src={img}
            alt="hotel"
            onClick={() => setPreviewImage(img)}
            className="w-24 h-24 object-cover rounded-lg cursor-pointer border hover:scale-105 transition"
          />
        ))}
      </div>

      {p.cnicImage && (
        <div className="mt-4">
          <p className="font-bold mb-2">Business Proof</p>

          <img
            src={p.cnicImage}
            alt="cnic"
            onClick={() => setPreviewImage(p.cnicImage)}
            className="w-40 h-24 object-cover border rounded-lg cursor-pointer hover:scale-105 transition"
          />
        </div>
      )}

    </div>

  </div>
</div>
      ))}
      {/* IMAGE PREVIEW */}
{previewImage && (
  <div
    className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
    onClick={() => setPreviewImage(null)}
  >
    <img
      src={previewImage}
      alt="preview"
      className="max-w-[90%] max-h-[90vh] rounded-xl border-4 border-white"
    />
  </div>
)}
    </div>
  );
};

export default Providers;
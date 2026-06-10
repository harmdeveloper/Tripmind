/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/service/FirebaseConfig";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import React, { useEffect, useState } from "react";

function EditTrip() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    notes: "",
    status: "Planned",
    actualCost: "",
  });

  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);

  // FETCH OLD DATA
  useEffect(() => {
    GetTrip();
  }, []);

  const GetTrip = async () => {
    try {
      const docRef = doc(db, "Ai-Trips", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();

        setFormData({
          title: data.title || "",
          notes: data.notes || "",
          status: data.status || "Planned",
          actualCost: data.actualCost || "",
        });

        setIsFavorite(data.isFavorite || false);
      }

      setLoading(false);

    } catch (error) {
      console.error(error);
      toast.error("Failed to load trip ❌");
    }
  };

  // HANDLE CHANGE
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // TOGGLE FAVORITE
  const toggleFavorite = async () => {
  try {
    const docRef = doc(db, "Ai-Trips", id);

    await updateDoc(docRef, {
      isFavorite: !isFavorite
    });

    setIsFavorite(!isFavorite);
    toast.success("Updated to favorites ❤️");

  } catch (error) {
    toast.error("Error updating favorite ❌");
  }
};

  // UPDATE TRIP
  const handleUpdate = async () => {
    try {
      const docRef = doc(db, "Ai-Trips", id);

      await updateDoc(docRef, {
        ...formData,
        isFavorite: isFavorite
      });

      toast.success("Trip updated successfully ✨");
      navigate("/my-trips");

    } catch (error) {
      console.error(error);
      toast.error("Update failed ❌");
    }
  };

  if (loading) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  return (
    <div className="sm:px-10 md:px-32 lg:px-56 xl:px-72 px-5 mt-10 mb-12 text-[#651b4d]">

      <h2 className="font-bold text-4xl mb-2 ">
         <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
         Edit Trip</span>✏️</h2>

      {/* TITLE */}
      <input
        name="title"
        value={formData.title}
        onChange={handleChange}
        placeholder="Trip Title (e.g. Hunza Adventure)"
        className=" mt-4 mb-4 w-full  border-2 border-[#651b4d] rounded-lg p-2  font-semibold hover:shadow-[0_0_15px_#d391b0]  text-[#651b4d]"
      />

      {/* STATUS */}
      <select
        name="status"
        value={formData.status}
        onChange={handleChange}
        className=" mb-4 w-full cursor-pointer  border-2 border-[#651b4d] rounded-lg p-2  font-semibold hover:shadow-[0_0_15px_#d391b0]  text-[#651b4d]"
      >
        <option>Planned🟡</option>
        <option>Ongoing🔵</option>
        <option>Completed🟢</option>
      </select>

      {/* ACTUAL COST */}
      <input
        name="actualCost"
        value={formData.actualCost}
        onChange={handleChange}
        placeholder="Actual Spending (Rs)"
        className=" mt-2 mb-4 w-full  border-2 border-[#651b4d] rounded-lg p-2  font-semibold hover:shadow-[0_0_15px_#d391b0]  text-[#651b4d]"
      />

      {/* NOTES */}
      <textarea
        name="notes"
        value={formData.notes}
        onChange={handleChange}
        placeholder="Write your personal notes..."
        className=" h-28  mt-2 mb-4 w-full  border-2 border-[#651b4d] rounded-lg p-2  font-semibold hover:shadow-[0_0_15px_#d391b0]  text-[#651b4d]"
      />

      {/* FAVORITE BUTTON */}
      <button
        onClick={toggleFavorite}
        className={`mb-4 px-4 py-2 cursor-pointer hover:scale-110 transition-all hover:border-2 hover:border-[#b10686] rounded text-white ${
          isFavorite ? "bg-pink-500" : "bg-gray-400"
        }`}
      >
        {isFavorite ? "❤️ Favorited" : "🤍 Add to Favorite"}
      </button>

      {/* ACTION BUTTONS */}
      <div className="flex gap-3">
        <button
          onClick={handleUpdate}
          className="bg-green-500 cursor-pointer hover:scale-110 transition-all hover:border-2 hover:border-[#06b815]  text-white px-5 py-2 rounded w-full"
        >
          Save Changes
        </button>

        <button
          onClick={() => navigate("/my-trips")}
          className="bg-gray-400 cursor-pointer hover:scale-110 transition-all hover:border-2 hover:border-[#979196] text-white px-5 py-2 rounded w-full"
        >
          Cancel
        </button>
      </div>

    </div>
  );
}

export default EditTrip;
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react'
import { useNavigate, NavLink } from 'react-router-dom';
import { deleteDoc, doc } from "firebase/firestore";
import { db } from "@/service/FirebaseConfig";
import { toast } from "react-toastify";
import { MdDeleteOutline } from "react-icons/md";
import { MdModeEditOutline } from "react-icons/md";

function UserTripCardItem({trip, onDelete}) {

    const [photo, setPhoto] = useState("/placeholder.PNG");
      useEffect(() => {
        trip && GetPlacePhoto();
      }, []);
      const GetPlacePhoto = async () => {
        const location = trip?.userSelection?.location;
        if (!location) return;
        const parts = location.split(",");
        let place = parts[0].trim();
        // agar pehla part Urdu me ho to English part use karo
        if (/[\u0600-\u06FF]/.test(place) && parts[1]) {
          place = parts[1].trim();
        }
        try {
          const res = await fetch(
            `https://api.unsplash.com/photos/random?query=${encodeURIComponent(place)}&client_id=${import.meta.env.VITE_UNSPLASH_KEY}`,
          );
          // agar Unsplash limit exceed ho ya error aaye
          if (!res.ok) {
            console.warn("Unsplash limit reached, using LoremFlickr");
            setPhoto(
              `https://loremflickr.com/800/600/${encodeURIComponent(place)}`,
            );
            return;
          }
          const data = await res.json();
          if (data?.urls?.regular) {
            setPhoto(data.urls.regular);
          } else {
            setPhoto(
              `https://loremflickr.com/800/600/${encodeURIComponent(place)}`,
            );
          }
        } catch (error) {
          console.error("Error fetching image:", error);
          // network error bhi ho to LoremFlickr use ho
          setPhoto(`https://loremflickr.com/800/600/${encodeURIComponent(place)}`);
        }
      };
     const handleDelete = async (e) => {
  e.preventDefault();
e.stopPropagation(); 
  toast(
    ({ closeToast }) => (
      <div>
        <p className="text-sm font-semibold">Are you sure you want to delete?</p>

        <div className="flex gap-2 mt-2">
          <button
            onClick={async () => {
              try {
                await deleteDoc(doc(db, "Ai-Trips", trip.id));

                toast.success("Trip deleted successfully ✅");

                // UI update without reload
                onDelete(trip.id);

                closeToast();
              } catch (error) {
                console.error(error);
                toast.error("Failed to delete trip ❌");
              }
            }}
            className="px-3 py-1 cursor-pointer bg-red-500 text-white rounded"
          >
            Yes
          </button>

          <button
            onClick={closeToast}
            className="px-3 py-1 cursor-pointer bg-gray-300 rounded"
          >
            No
          </button>
        </div>
      </div>
    ),
    { autoClose: false }
  );
};
const navigate = useNavigate();

  return (
    <NavLink to={'/view-trip/'+trip?.id}>
      {/* hover:border-3 hover:border-[#b10e7d] rounded-xl p-1 */}
    <div className='hover:scale-105 transition-all cursor-pointer mb-2 '>
        {/* <img className='object-cover rounded-xl bg-[#fae5e5]  hover:border-3 hover:border-[#b10e7d]' src="/placeholder.PNG" alt="" /> */}
        <img
        className="w-full h-[220px] object-cover rounded-xl bg-[#fae5e5] hover:border-3 hover:border-[#b10e7d]"
        src={photo}
        alt={trip?.userSelection?.location}
        onError={(e) => {
          if (!e.target.dataset.fallback1) {
            e.target.dataset.fallback1 = "true";
            e.target.src = `https://loremflickr.com/800/600/${encodeURIComponent(trip?.userSelection?.location)}`;
          } else {
            e.target.src = "/placeholder.PNG";
          }
        }}
      />
        <div>
            <h2 className='font-bold text-lg  text-[#651b4d]'>{trip?.userSelection?.location}</h2>  
            <h2 className=' text-[#a71578] text-sm'>{trip?.userSelection?.NoOfDays} Days trip with {trip?.userSelection?.budget} Budget </h2> 
      </div>  

      <div className="flex gap-5 ">
       < h2 className="mt-2">
  {trip?.isFavorite ? (
    <span className="text-pink-500">❤️</span>
  ) : (
    <span onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        navigate(`/edit-trip/${trip.id}`);}}className="cursor-pointer hover:scale-110 transition-all">
      🤍 </span> )}
</h2>
        <button onClick={(e) => {
    e.preventDefault();
    e.stopPropagation(); 
    navigate(`/edit-trip/${trip.id}`);
  }}
  className=" mt-2  p-1 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d] text-white hover:shadow-[0_0_15px_#d391b0]">
 <MdModeEditOutline />
</button>
<button onClick={handleDelete}
   className=" mt-2 p-1 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d] text-white hover:shadow-[0_0_15px_#d391b0]">
 <MdDeleteOutline />
</button>
      </div>

  <div>
  {/* TITLE */}
  <h2 className='font-bold text-lg text-[#651b4d]'>
    {trip?.title || "Untitled Trip"}
  </h2>

  {/* STATUS */}
  <span className="text-sm font-semibold">
    {trip?.status || "Planned 🟡"}
  </span>

  {/* ACTUAL COST */}
  <h2 className='text-sm text-green-600 font-semibold mt-1'>
    💰 Spent: {trip?.actualCost || "0"}
  </h2>

  {/* NOTES */}
  <p className="text-xs text-gray-600 mt-1 line-clamp-2">
    📝 {trip?.notes || "No notes added yet..."}
  </p>
</div>
   
    </div>
    </NavLink>
  )
}

export default UserTripCardItem

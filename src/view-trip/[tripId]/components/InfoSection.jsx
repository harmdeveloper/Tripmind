/* eslint-disable react-hooks/exhaustive-deps */
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import { IoIosSend, IoIosShareAlt } from "react-icons/io";

function InfoSection({ trip }) {
  const [photo, setPhoto] = useState("/placeholder.PNG");
  useEffect(() => {
    trip && GetPlacePhoto();
  }, [trip]);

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
  return (
    <div>
      {/* <img className='w-full h-[380px] object-cover rounded-xl bg-[#fae5e5] border-2 border-[#b10e7d]  ' src={photo} alt={trip?.userSelection?.location} onError={(e)=>{e.target.src="/placeholder.PNG"}} /> */}
      <img
        className="w-full h-[380px] object-cover rounded-xl bg-[#fae5e5] border-2 border-[#b10e7d]"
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
      <div className="flex justify-between items-center">
        <div className="my-5 flex flex-col gap-2">
          <h2 className="font-bold text-3xl">
            {" "}
            <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
              {trip?.userSelection?.location}
            </span>
          </h2>
          <div className="flex gap-5">
            <h2 className="p-1 px-3 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-full text-[#ffff] font-semibold text-xs md:text-sm cursor-pointer">
              📅 {trip?.userSelection?.NoOfDays} Day
            </h2>
            <h2 className="p-1 px-3 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-full text-[#ffff] font-semibold text-xs md:text-sm cursor-pointer">
              💸 {trip?.userSelection?.budget} Budget
            </h2>
            <h2 className="p-1 px-3 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-full text-[#ffff] font-semibold text-xs md:text-sm cursor-pointer">
              🥂 No of Travelers: {trip?.userSelection?.travelers}
            </h2>
          </div>
        </div>
        <Button className="bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0]">
          <IoIosSend />
        </Button>
      </div>
    </div>
  );
}

export default InfoSection;

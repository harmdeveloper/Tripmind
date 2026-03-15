/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom';

function UserTripCardItem({trip}) {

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

  return (
    <NavLink to={'/view-trip/'+trip?.id}>
    <div className='hover:scale-105 transition-all cursor-pointer'>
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
   
    </div>
    </NavLink>
  )
}

export default UserTripCardItem

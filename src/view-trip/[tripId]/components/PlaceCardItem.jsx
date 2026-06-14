/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function PlaceCardItem({ place }) {
const [photo, setPhoto] = useState("/placeholder.PNG")
useEffect(()=>{
  place && GetPlacePhoto()
},[place])
const GetPlacePhoto = async () => {
  const location = place?.placeName
  if(!location) return
  const parts = location.split(",")
  let placeName = parts[0].trim()
  // Urdu detection
  if(/[\u0600-\u06FF]/.test(placeName) && parts[1]){
    placeName = parts[1].trim()
  }
  try{
    const res = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(placeName)}&client_id=${import.meta.env.VITE_UNSPLASH_KEY}`
    )
    //  Unsplash limit / error
    if(!res.ok){
      setPhoto(`https://loremflickr.com/800/600/${encodeURIComponent(placeName)}`)
      return
    }
    const data = await res.json()
    if(data?.urls?.regular){
      setPhoto(data.urls.regular)
    }else{
      setPhoto(`https://loremflickr.com/800/600/${encodeURIComponent(placeName)}`)
    }
  }catch(error){
    console.error("Image error:", error)
    // network error fallback
    setPhoto(`https://loremflickr.com/800/600/${encodeURIComponent(placeName)}`)
  }}

  return (
<Link to={"https://www.google.com/maps/search/?api=1&query="+place?.placeName} target="_blank">
<div className='border-2 border-[#b10e7d] rounded-xl p-3 mt-2 flex gap-5 hover:scale-105 transition-all hover:shadow-md cursor-pointer'>
 {/* <img className="w-[130px] h-[130px] rounded-xl object-cover" src={photo} alt={place.placeName} onError={(e)=>{e.target.src="/placeholder.PNG"}} /> */}
<img id={`place-${place.placeName}`} className="w-[130px] h-[130px] rounded-xl object-cover bg-[#fae5e5] " src={photo} alt={place?.placeName}
onError={(e)=>{
//  LoremFlickr → Placeholder fallback
if(!e.target.dataset.fallback1){
e.target.dataset.fallback1="true"
e.target.src=`https://loremflickr.com/800/600/${encodeURIComponent(place?.placeName)}`
}else{
e.target.src="/placeholder.PNG"
}}}/>

<div>
<h2 className='text-[#b10e7d] font-bold text-lg'>{place?.placeName}</h2>
<p className='text-[#c04699] text-sm'>{place?.details}{place?.placeDetails}</p>
<h2 className='text-[#b10e7d] text-sm mt-2'><span className="font-semibold">🎟️ Ticket Price: </span>{place?.ticketPricing?.trim() ? place.ticketPricing : "Free"}</h2>
<h2 className='text-[#b10e7d] text-sm'>🕒 <span className="font-semibold">Time Spent: </span> {place?.timeSpent?.trim() ? place.timeSpent : "No specific time"}</h2>
<h2 className='text-[#b10e7d] text-sm'>⭐ <span className="font-semibold">Rating: </span>{place?.rating} Stars</h2>
</div>
</div>
</Link>
  )}

export default PlaceCardItem
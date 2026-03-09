import React from 'react'
import { Link } from 'react-router-dom'

function PlaceCardItem({place}) {
  return (
    <Link to={"https://www.google.com/maps/search/?api=1&query="+place?.placeName} target="_blank" >
    <div className='border-2 border-[#b10e7d]  rounded-xl p-3 mt-2 flex gap-5 hover:scale-105 transition-all hover:shadow-md cursor-pointer'>
      <img className="w-[130px] h-[130px] rounded-xl" src="/placeholder.PNG" alt="hotel image"/>
      <div>
        <h2 className='text-[#b10e7d] font-bold text-lg '>{place.placeName}</h2>
        <p className='text-[#c04699] text-sm'>{place.details}</p>
        <h2 className='text-[#b10e7d] text-sm mt-2'><span className="font-semibold">🎟️ Ticket Price: </span> {place.ticketPricing}</h2>
        <h2 className='text-[#b10e7d] text-sm '>🕒<span className="font-semibold">Time Spent: </span>{place.timeSpent}</h2>
        <h2 className='text-[#b10e7d] text-sm '>⭐<span className="font-semibold">Rating: </span>{place.rating} Stars</h2>
      </div>
    </div>
    </Link>
  )
}

export default PlaceCardItem

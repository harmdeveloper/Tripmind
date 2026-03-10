import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function Hotels({trip}) {

const [hotelPhotos, setHotelPhotos] = useState({}) // object: hotelName => imageUrl

useEffect(()=>{
  if(trip?.TripData?.hotels){
    trip.TripData.hotels.forEach(async (hotel)=>{
      const location = hotel?.hotelName+","+hotel?.address
      if(!location) return
      const parts = location.split(",")
      let place = parts[0].trim()
      if(/[\u0600-\u06FF]/.test(place) && parts[1]){
        place = parts[1].trim()
      }
      try {
        const res = await fetch(
          `https://api.unsplash.com/photos/random?query=${encodeURIComponent(place)}&client_id=${import.meta.env.VITE_UNSPLASH_KEY}`
        )
        const data = await res.json()
        setHotelPhotos(prev=>({...prev, [hotel?.hotelName]: data.urls?.regular || "/placeholder.PNG"}))
      } catch(err){
        console.error(err)
        setHotelPhotos(prev=>({...prev, [hotel?.hotelName]: "/placeholder.PNG"}))
      }
    })
  }
}, [trip])

  return (
    <div>
      <h2 className="font-bold text-2xl mt-3"><span className='bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent'>Hotel recommendations</span> </h2>

      <div className='grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 mt-3'>
        {trip?.TripData?.hotels?.map((hotel,index)=>(
          <Link to={"https://www.google.com/maps/search/?api=1&query="+hotel?.hotelName+","+hotel?.address} target="_blank" key={index}>
            <div className='hover:scale-105 transition-all cursor-pointer'>
                <img className="rounded-lg bg-[#ffdddd] border-2 border-[#b10e7d] h-[180px] w-full object-cover" src={hotelPhotos[hotel?.hotelName]} alt={hotel?.hotelName} onError={(e)=>{e.target.src="/placeholder.PNG"}} />
                <div className='my-2 flex flex-col gap-2'>
                  <h2 className='font-medium  text-[#651b4d]'>{hotel?.hotelName}</h2>
                  <h2 className='text-[#dd21a2] text-xs'>📍 {hotel?.address}</h2>
                  <h2 className='text-[#651b4d] font-medium text-sm'>💸 {hotel?.price}</h2>
                  <h2 className='text-[#651b4d] font-medium text-sm'>⭐ {hotel?.rating} stars</h2>
                </div>
            </div>
            </Link>  
        ))}
      </div>
    </div>
  )
}

export default Hotels

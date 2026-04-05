import React, { useEffect, useState } from 'react' 
import { Link } from 'react-router-dom'

function Hotels({trip}) {
const [hotelPhotos, setHotelPhotos] = useState({}) 
useEffect(()=>{
  const fetchHotels = async ()=>{
    if(!trip?.TripData?.hotels) return
    const photos = {}
    await Promise.all(
      trip.TripData.hotels.map(async (hotel)=>{
        const location = hotel?.hotelName + "," + hotel?.address
        if(!location) return
        const parts = location.split(",")
        let place = parts[0].trim()
        if(/[\u0600-\u06FF]/.test(place) && parts[1]){
          place = parts[1].trim()
        }
        try{
          const query = `${place} tourism landmark`;

const res = await fetch(
  `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&client_id=${import.meta.env.VITE_UNSPLASH_KEY}`
);
          if(!res.ok){
            photos[hotel?.hotelName] =
              `https://loremflickr.com/800/600/${encodeURIComponent(place)}`
            return
          }
          const data = await res.json()
          photos[hotel?.hotelName] =
            data?.urls?.regular ||
            `https://loremflickr.com/800/600/${encodeURIComponent(place)}`
        // eslint-disable-next-line no-unused-vars
        }catch(err){
          photos[hotel?.hotelName] =
            `https://loremflickr.com/800/600/${encodeURIComponent(place)}`
        }}))
    // ⭐ state sirf ek baar update hogi
    setHotelPhotos(photos)
  }
  fetchHotels()
},[trip])

  return (
    <div>

      <h2 className="font-bold text-2xl mt-3"><span className='bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent'>Hotel recommendations</span></h2>
      <div className='grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 mt-3'>
       {trip?.TripData?.hotels?.length > 0 &&
 trip.TripData.hotels.map((hotel,index)=>(
          <Link  to={"https://www.google.com/maps/search/?api=1&query="+hotel?.hotelName+","+hotel?.address}  target="_blank"  key={index}>
            <div className='hover:scale-105 transition-all cursor-pointer'>
              {/* <img className="rounded-lg bg-[#ffdddd] border-2 border-[#b10e7d] h-[180px] w-full object-cover" src={hotelPhotos[hotel?.hotelName]} alt={hotel?.hotelName} onError={(e)=>{e.target.src="/placeholder.PNG"}} /> */}
              <img id={`hotel-${hotel.hotelName}`} className="w-full h-[180px] object-cover rounded-xl bg-[#fae5e5] hover:border-3 hover:border-[#b10e7d]" src={hotelPhotos[hotel?.hotelName]} alt={hotel?.hotelName}
                onError={(e)=>{
                  //LoremFlickr → Placeholder fallback
                  if(!e.target.dataset.fallback1){
                    e.target.dataset.fallback1="true"
                    e.target.src=`https://loremflickr.com/800/600/${encodeURIComponent(hotel?.hotelName)}`} 
                  else{
                    e.target.src="/placeholder.PNG"}}}/>
              <div className='my-2 flex flex-col gap-2'>
                <h2 className='font-medium text-[#651b4d]'>{hotel?.hotelName}</h2>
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
import React from 'react'
import PlaceCardItem from './PlaceCardItem';

function PlacesToVisit({ trip }) {

  return (
    <div className='mt-6'>
      <h2 className="font-bold text-2xl">
        <span className='bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent'>
          Places to visit
        </span>
      </h2>

      <div>
        {trip?.TripData?.itinerary?.map((item, index) => {

          // handle both AI structures
          const places = item.activities || item.plan;

          return (
            <div key={index}>
              <h2 className='font-bold text-lg text-[#651b4d] mt-4'>
                📅 Day {item.day}
              </h2>

              <div className='grid md:grid-cols-2 gap-5'>
                {places?.map((place, index) => (
                  <div key={index} className='my-3'>
                    <h2 className="font-medium text-sm text-[#dd21a2]">
                      <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
                        Best Time to Visit:
                      </span>{" "}
                      {place?.bestTimeToVisit}
                    </h2>

                    <PlaceCardItem place={place} />
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default PlacesToVisit
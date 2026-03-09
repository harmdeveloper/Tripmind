import { Button } from '@/components/ui/button'
import React from 'react'
import { IoIosSend,IoIosShareAlt  } from "react-icons/io";

function InfoSection({ trip }) {
  return (
    <div>
      <img className='w-full h-[340px] object-cover rounded-xl bg-[#fae5e5] border-2 border-[#b10e7d]  ' src="/placeholder.PNG" alt="Trip Image" />

      <div className='flex justify-between items-center'>
      <div className='my-5 flex flex-col gap-2'>
        <h2 className='font-bold text-3xl'> <span className='bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent'>{trip?.userSelection?.location}</span></h2>
        <div className='flex gap-5'>
            <h2 className='p-1 px-3 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-full text-[#ffff] font-semibold text-xs md:text-sm cursor-pointer'>📅 {trip?.userSelection?.NoOfDays} Day</h2>
            <h2 className='p-1 px-3 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-full text-[#ffff] font-semibold text-xs md:text-sm cursor-pointer'>💸 {trip?.userSelection?.budget} Budget</h2>
            <h2 className='p-1 px-3 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-full text-[#ffff] font-semibold text-xs md:text-sm cursor-pointer'>🥂 No of Travelers: {trip?.userSelection?.travelers}</h2>
        </div>
      </div>
        <Button className="bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0]"><IoIosSend/></Button>
      </div>
    </div>
  )
}

export default InfoSection

/* eslint-disable react-hooks/exhaustive-deps */
import { db } from '@/service/FirebaseConfig';
import { collection, getDocs, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom';
import UserTripCardItem from './components/userTripCardItem';

function MyTrips() {

  const navigate= useNavigate();
  const [userTrips, setUserTrips] = useState([]);

  useEffect(()=>{
    GetUserTrips();
  },[])
  // Get ALL user trips from firebase
  const GetUserTrips = async()=>{
    const user=JSON.parse(localStorage.getItem("user"));
    if(!user)
    {
      navigate("/");
      return;
    }
    const q = query(collection(db, "Ai-Trips"), where("userEmail", "==", user?.email));
    const querySnapshot = await getDocs(q);
    setUserTrips([]);
     querySnapshot.forEach((doc) => {
     console.log(doc.id, " => ", doc.data());
     setUserTrips(prevVal=>[...prevVal,doc.data()])

});

  }

  return (
    <div className='sm:px-10 md:px-32 lg:px-56 xl:px-72 px-5 mt-10 text-[#651b4d]'>
     <h2 className="font-bold text-3xl">  <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
         My Trips </span>🏕️🌴</h2>
         <div className='grid grid-cols-2 mt-10 md:grid-cols-3 gap-5 '>
          {userTrips?.length>0?userTrips.map((trip,index)=>(
            <UserTripCardItem trip={trip} key={index}/>
          ))
          :[1,2,3,4,5,6].map((item,index)=>(
            <div key={index} className='w-full h-[220px] bg-slate-200 animate-pulse rounded-xl'>

            </div>
          ))
        }
         </div>
    </div>
  )
}

export default MyTrips
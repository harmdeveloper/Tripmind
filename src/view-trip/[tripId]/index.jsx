/* eslint-disable react-hooks/exhaustive-deps */
import { db } from '@/service/FirebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import InfoSection from './components/InfoSection';
import Hotels from './components/Hotels';
import PlacesToVisit from './components/PlacesToVisit';

const Viewtrip = () => {
    // Access the tripId parameter from the URL
    const {tripId}=useParams();

const [trip, setTrip] = useState(null);

useEffect(()=>{
    tripId&&GetTripData();
},[tripId])

//use to fetch tripinformation  from firebase
   const GetTripData = async () => {
    const docRef = doc(db, 'Ai-Trips', tripId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        console.log("Document:", data);

        // travelPlan 
        const travelData = data?.TripData?.travelPlan 
                        || data?.travelPlan 
                        || data?.TripData 
                        || {};

        // hotels normalize(hotels ya hotelOptions)
        const normalized = {
            ...data,
            TripData: {
                ...travelData,
                hotels: travelData?.hotels || travelData?.hotelOptions || []
            }
        };
        setTrip(normalized);
    } else {
        console.log("No such document!");
        toast("No trip found!");
    }
}


  return (
    <div id="trip-container" className='p-10 md:px-20 lg:px-44 '>
        {/* information section */}
        <InfoSection trip={trip}/>
        {/* recommneded hotels */}
        <Hotels trip={trip}/>
        {/* daily plan */}
        <PlacesToVisit trip={trip}/>
    </div>
  )
}

export default Viewtrip
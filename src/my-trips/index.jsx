/* eslint-disable react-hooks/exhaustive-deps */
import { db } from '@/service/FirebaseConfig';
import { collection, getDocs, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import UserTripCardItem from './components/UserTripCardItem';

function MyTrips() {
  const navigate = useNavigate();
  const [userTrips, setUserTrips] = useState([]);
  const [loading, setLoading] = useState(true); // loading state

  useEffect(() => {
    GetUserTrips();
  }, []);

  // Get ALL user trips from firebase
  const GetUserTrips = async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
      navigate('/');
      return;
    }

    setLoading(true); // start loading
    const q = query(collection(db, 'Ai-Trips'), where('userEmail', '==', user?.email));
    const querySnapshot = await getDocs(q);

    const trips = [];
    querySnapshot.forEach((doc) => {
      trips.push({ id: doc.id, ...doc.data() });
    });

    setUserTrips(trips);
    setLoading(false); // done loading
  };

   const handleDeleteTrip = (id) => {
  setUserTrips(prev => prev.filter(trip => trip.id !== id));
};

  return (
    <div className="sm:px-10 md:px-32 lg:px-56 xl:px-72 px-5 mt-10 mb-12 text-[#651b4d]">
      <h2 className="font-bold text-3xl">
        <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
          My Trips
        </span>
        🏕️🌴
      </h2>

      {loading ? (
        // Skeleton loaders while fetching
        <div className="grid grid-cols-2 mt-10 md:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((item, index) => (
            <div key={index} className="w-full h-[220px] bg-slate-200 animate-pulse rounded-xl"></div>
          ))}
        </div>
      ) : userTrips.length === 0 ? (
        // No trips message
        <div className="mt-10 text-center col-span-full">
          <h3 className="text-xl font-semibold mb-2">
            You haven’t created any trips yet 😅
          </h3>
         
          <p className="text-[#a71578]">
            Start planning your adventure by  <NavLink to="/create-trip" className="text-[#a71578] font-medium">
            Create your first trip now!
          </NavLink>
          </p>
        </div>
      ) : (
        // Display trips
        <div className="grid grid-cols-2 mt-10 md:grid-cols-3 gap-5">
          {userTrips.map((trip) => (
            <UserTripCardItem trip={trip} onDelete={handleDeleteTrip} key={trip.id} />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyTrips;
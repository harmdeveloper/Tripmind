/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { db } from "@/service/FirebaseConfig";
import { collection, query, orderBy } from "firebase/firestore";
import {   onSnapshot } from "firebase/firestore";
import { limit } from "firebase/firestore";



const dummyTestimonials = [
  {
    id: 1,
    name: "Ayesha Khan",
    content: "The service was amazing! My trip was perfectly planned.",
    rating: 5,
    image: "https://avatars.mds.yandex.net/i?id=7e1454e28ea1b1ebc888bb6e1d6cc5bece154405-7068603-images-thumbs&n=13"
  },
  {
    id: 2,
    name: "Ali Raza",
    content: "Loved the attention to detail. Highly recommended!",
    rating: 4,
    image: "https://avatars.mds.yandex.net/i?id=2b6a677a57018177f618116dc3e4074bbf167046ca5d7da4-12416107-images-thumbs&n=13"
  }
];

const q = query(
  collection(db, "Feedback"),
  orderBy("createdAt", "desc"),
  limit(10)
);

const TestimonialSlider = () => {

  const [averageRating, setAverageRating] = useState(0);
const [totalReviews, setTotalReviews] = useState(0);

  const [testimonialsData, setTestimonialsData] = useState(dummyTestimonials);

  useEffect(() => {

  const q = query(collection(db, "Feedback"), orderBy("createdAt", "desc"));

  const unsubscribe = onSnapshot(q, (snapshot) => {

    if (snapshot.empty) {
      setTestimonialsData(dummyTestimonials);
      return;
    }

    const feedbacks = snapshot.docs.map((doc) => {
  const data = doc.data();

  return {
    id: doc.id,
    name: data.firstName + " " + data.lastName,
    content: data.message,
    rating: data.rating || 5,
    image: `https://ui-avatars.com/api/?name=${data.firstName}+${data.lastName}&background=fae5e5&color=651b4d&size=128&bold=true`
  };
});
// ⭐ calculate average rating
const total = feedbacks.reduce((acc, item) => acc + item.rating, 0);
const avg = feedbacks.length ? (total / feedbacks.length).toFixed(1) : 0;

setAverageRating(avg);
setTotalReviews(feedbacks.length);
    setTestimonialsData(feedbacks);

  });

  return () => unsubscribe();

}, []);

  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto Slide Every 5 Seconds
 useEffect(() => {
  const interval = setInterval(() => {
    setCurrentIndex((prevIndex) =>
      prevIndex === testimonialsData.length - 1 ? 0 : prevIndex + 1
    );
  }, 5000);

  return () => clearInterval(interval);
}, [testimonialsData]);

  return (
    <div className=" relative w-full  px-4 py-10 mt-15 text-center">  
      
      {/* Heading */}
      <h1 className="text-center  font-semibold text-3xl animate__animated animate__zoomIn animate__infinite animate__slower">
       <span className="bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text">Customer Feedback</span> 
      </h1>
      {/* rating avg */}
      {/* <div className="mt-3 text-center">
  <span className="text-yellow-500 text-xl">⭐</span>
  <span className="font-semibold text-[#651b4d] ml-1">
    {averageRating} / 5
  </span>
  <span className="text-[#651b4d] ml-1">
    from {totalReviews} travelers
  </span>
      </div> */}

      {/* Chef Image (Visible only on large screens) */}
      <div className="my-10 justify-end flex">
         <img
        src="/src/assets/feedback-man.png"
        alt="Customer Feedback"
        className="absolute w-[250px] xl:mr-79 h-[60vh] hidden md:block md:mr-27.5 lg:block lg:mr-51"
      />

      </div>
     
      {/* Testimonial Card */}
      <div
        className="w-[200px] h-[50vh] mx-auto mt-20 p-6 text-center rounded-lg shadow-[0_0_15px_#d391b0] bg-[#fae5e5]
        sm:w-[30%] sm:mt-5 max-sm:h-[70vh]" 
      >
        <div
          className="relative text-[#651b4d] font-semibold animate__animated animate__slideInLeft animate__infinite animate__slower"
          style={{ animationDuration: "5s", animationDelay: "5s" }}
        >
          <img
            src={testimonialsData[currentIndex].image}
            alt={testimonialsData[currentIndex].name}
            className="w-[100px] h-[100px] rounded-full object-cover mx-auto mb-5 text-[#651b4d]  bg-[#fae5e5] border-2 border-[#651b4d]]
            sm:w-20 sm:h-20 shadow-[0_0_15px_#d391b0]"
          />

          <p className="italic text-lg mb-4 sm:text-base">
            "{testimonialsData[currentIndex].content}"
          </p>

          <div className="flex justify-center mb-2">{[...Array(testimonialsData[currentIndex].rating)].map((_, i) => (
         <span key={i} className="text-yellow-500 text-lg">⭐</span>
         ))}
         </div>

          <h4 className="font-bold text-[#651b4d]  max-sm:text-base">
            {testimonialsData[currentIndex].name}
          </h4>

          <span className="bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text font-bold text-lg max-sm:text-xs"> Customer</span>
        </div>
      </div>
    </div>
  );
};

export default TestimonialSlider;

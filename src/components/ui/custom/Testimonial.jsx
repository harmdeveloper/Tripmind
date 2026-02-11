import React, { useState, useEffect } from "react";

const testimonialsData = [
  {
    id: 1,
    name: "Ayesha Khan",
    content: "The service was amazing! My trip was perfectly planned.",
    image: "https://avatars.mds.yandex.net/i?id=7e1454e28ea1b1ebc888bb6e1d6cc5bece154405-7068603-images-thumbs&n=13"
  },
  {
    id: 2,
    name: "Ali Raza",
    content: "Loved the attention to detail. Highly recommended!",
    image: "https://avatars.mds.yandex.net/i?id=2b6a677a57018177f618116dc3e4074bbf167046ca5d7da4-12416107-images-thumbs&n=13"
  },
  {
    id: 3,
    name: "Fatima Noor",
    content: "Best travel experience ever! Will book again.",
    image: "https://avatars.mds.yandex.net/i?id=5ac2c146a9e2e7e8e845583843d35d4ab9fb8de3-5476635-images-thumbs&n=13"
  },
];

const TestimonialSlider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto Slide Every 5 Seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === testimonialsData.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className=" relative w-full  px-4 py-10 mt-15 text-center">  
      
      {/* Heading */}
      <h1 className="text-center  font-semibold text-3xl animate__animated animate__zoomIn animate__infinite animate__slower">
       <span className="bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text">Customer Feedback</span> 
      </h1>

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
            className="w-[100px] h-[100px] rounded-full object-cover mx-auto mb-5
            sm:w-20 sm:h-20 shadow-[0_0_15px_#d391b0]"
          />

          <p className="italic text-lg mb-4 sm:text-base">
            "{testimonialsData[currentIndex].content}"
          </p>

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

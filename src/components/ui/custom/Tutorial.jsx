import React from "react";

const Tutorial = () => {
  return (
    <div className="max-w-5xl mt-8 mx-auto px-4 py-12  text-center">
      
      {/* Heading */}
      <h1 className="text-center font-semibold text-3xl animate__animated animate__heartBeat animate__infinite animate__slower">
        <span className="bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text">Tutorial</span> 
      </h1>

      {/* Paragraph */}
      <p className="bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text mt-4 md:text-lg mb-8">
        This tutorial will help you to understand how to use the full website step by step.
        Watch the video below carefully to learn everything easily.
      </p>

      {/* Video */}
      <div className="flex justify-center ">
        <video
         className="w-full max-w-4xl rounded-xl shadow-[0_0_15px_#d391b0]  border-2 border-[#651b4d] "
          controls
          autoPlay
            loop
        // muted
         playsInline
        >
          <source src="/src/assets/Tripmind Tutorial.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

    </div>
  );
};

export default Tutorial;
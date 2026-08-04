"use client";
import React from "react";
import Autoplay from "embla-carousel-autoplay";
import { Link } from "react-router-dom";
import { Button } from "../button";
import girl from "../../../assets/girl.PNG";
import boy from "../../../assets/boy.PNG";
import bulb from "../../../assets/bulb.png";
import comment from "../../../assets/comment.png";
import happy from "../../../assets/happy.png";
import statue from "../../../assets/statue of liberty.png";
import badshahi from "../../../assets/badshahi mosque.png";
import eiffel from "../../../assets/eiffel tower.png";
import blueMosque from "../../../assets/blue mosque.png";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

const Hero = () => {
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: true })
  );

  const slides = [1, 2];
  const carouselRef = React.useRef(null);
  const [api, setApi] = React.useState(null);
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    if (!api) return;

    const handleSelect = () => {
      setActiveIndex(api.selectedScrollSnap());
    };

    handleSelect();
    api.on("select", handleSelect);
  }, [api]);

  return (
    <div className="flex flex-col items-center mx-4 sm:mx-8 lg:mx-36 mt-16 pt-8 pb-3 bg-[#fae5e5] rounded-xl shadow-[0_0_5px_#d391b0]">

      <Carousel
        ref={carouselRef}
        setApi={setApi}
        plugins={[plugin.current]}
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
        className="w-full max-w-6xl"
      >
        <CarouselContent>
          {/* Slide 1 */}
          <CarouselItem>
            <div className="flex flex-col lg:flex-row items-center p-6 lg:p-8 gap-8">
              {/* Left Text */}
              <div className="w-full lg:w-1/2 text-center lg:text-left">
                <h1 className="font-bold text-2xl sm:text-3xl lg:text-4xl text-[#a32a7d]">
                  <span className="text-[#5a0f42] animate__animated animate__fadeInDown block">
                    Discover Your Next Adventure with AI:
                  </span>
                  Personalized Itineraries at Your Fingertips
                </h1>

                <p className="text-base sm:text-lg lg:text-xl bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text pt-4 pb-4">
                  Your personal trip planner and travel curator, creating custom itineraries tailored to your interests and budget.
                </p>
                <Link to="/create-trip">
                <Button className="cursor-pointer border-2 rounded-lg border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 p-4 sm:p-5 animate__animated animate__heartBeat animate__infinite animate__slower">
                  Get Started, it's Free
                </Button>
                </Link>
              </div>

              {/* Right Images */}
              <div className="w-1/2 pb-13">
                <img className="w-100 max-sm:w-50 object-contain absolute " src={girl} alt="smile girl" />
                <img className='ml-38 w-18 max-sm:w-9 max-sm:ml-19 animate__animated animate__heartBeat animate__infinite  ' src= {bulb} alt="bulb" />
        <img className='w-30 max-sm:w-15 animate__animated animate__fadeInUp animate__infinite  animate__slower ' src={comment}  alt="comment" />
        <img className='w-43 ml-70 max-sm:w-21 max-sm:ml-30 animate__animated animate__fadeInDown animate__infinite  animate__slower ' src={happy} alt="happy" />
             {/* 4 pics*/}
        <img className='mt-20  ml-[-30px] w-25 max-sm:w-14 max-sm:ml-[-15px] max-sm:mt-10 object-contain  animate__animated animate__heartBeat animate__infinite animate__slower block ' src={statue} alt="statue libert " />
        <img className='ml-20 w-25 max-sm:ml-10 max-sm:w-14 object-contain animate__animated animate__heartBeat animate__infinite  animate__slower block ' src={badshahi} alt="badshahi mosque " />
        <img className='ml-55 -mt-18 w-25 max-sm:ml-22 max-sm:-mt-9 max-sm:w-14 object-contain animate__animated animate__heartBeat animate__infinite  animate__slower block' src={eiffel} alt="eiffel tower " />
        <img className='ml-82 -mt-38 w-25 max-sm:ml-35 max-sm:-mt-19 max-sm:w-14 object-contain animate__animated animate__heartBeat animate__infinite  animate__slower block' src={blueMosque} alt="blue mosque " />
              </div>
            </div>
          </CarouselItem>

          {/* Slide 2 */}
          <CarouselItem>
            <div className="flex flex-col lg:flex-row items-center p-6 lg:p-8 gap-8">
              {/* Left Text */}
              <div className="w-full mt-12 lg:w-1/2 text-center lg:text-left">
                <h1 className="font-bold text-2xl sm:text-3xl lg:text-4xl text-[#a32a7d]">
                  <span className="text-[#5a0f42] animate__animated animate__fadeInDown block">
                    Discover Your Next Adventure with AI:
                  </span>
                  Personalized Itineraries at Your Fingertips
                </h1>

                <p className="text-base sm:text-lg lg:text-xl bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text pt-4 pb-4">
                  Your personal trip planner and travel curator, creating custom itineraries tailored to your interests and budget.
                </p>
                <Link to="/create-trip">
                <Button className="cursor-pointer border-2 rounded-lg border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 p-4 sm:p-5 animate__animated animate__heartBeat animate__infinite animate__slower">
                  Get Started, it's Free
                </Button>
                </Link>
              </div>
{/* Right Images */}
             <div className="w-1/2">
              <img className=" w-100 max-sm:w-50  object-contain absolute " src={boy} alt="smile boy" />
        <img className='w-30 max-sm:w-15 animate__animated animate__fadeInUp animate__infinite  animate__slower ' src={comment} alt="comment" />
        <img className='w-43 ml-70 max-sm:w-21 max-sm:ml-30 animate__animated animate__fadeInDown animate__infinite  animate__slower ' src={happy} alt="happy" />
              {/* 4 pics*/}
        <img className='mt-20 ml-[-30px] w-25 max-sm:w-15 max-sm:mt-5 max-sm:-ml-5 object-contain  animate__animated animate__heartBeat animate__infinite animate__slower block ' src={statue} alt="statue libert " />
        <img className='ml-20 w-25 max-sm:w-15 max-sm:ml-10 object-contain animate__animated animate__heartBeat animate__infinite  animate__slower block ' src={badshahi} alt="badshahi mosque " />
        <img className='ml-55 -mt-20   w-25 max-sm:w-15 max-sm:ml-25 max-sm:-mt-10 object-contain animate__animated animate__heartBeat animate__infinite  animate__slower block' src={eiffel} alt="eiffel tower" />
        <img className='ml-82 -mt-40 w-25 max-sm:w-15 max-sm:ml-35 max-sm:-mt-20 object-contain animate__animated animate__heartBeat animate__infinite  animate__slower block' src={blueMosque} alt="blue mosque" />
              </div>
            </div>
          </CarouselItem>
        </CarouselContent>
      </Carousel>

      {/* Pagination Dots */}
      <div className="flex gap-2 mt-6">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => api?.scrollTo(index)}
            className={`w-2.5 h-2.5 rounded-full transition cursor-pointer ${
              activeIndex === index ? "bg-[#450a32]" : "bg-[#741f59]"
            }`}
          />
        ))}
      </div>
      
    </div>
  );
};

export default Hero;

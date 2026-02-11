import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  return (
   <div
      className="text-[#5a0f42] bg-[#ffe4e4] shadow-[0_0_5px_#d391b0] flex flex-col items-center gap-5 px-[8vw] pt-10 mt-12"
      id="footer"
    >
      <hr className="w-full h-0.5 bg-[#720d52] border-none my-5" />

      {/* Main Content */}
      <div className="w-full grid grid-cols-[2fr_1fr_1fr] gap-20 max-[750px]:flex max-[750px]:flex-col max-[750px]:gap-9">

        {/* Left Section */}
        <div className="flex flex-col items-center gap-5 cursor-pointer">
          <Link to="/">
          <img src="/footer-logo.png" alt="logo"  />
          </Link>
        </div>

        {/* Center Section */}
        <div className="flex flex-col items-start gap-5">
          <h2 className=" font-bold text-xl  bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text">COMPANY</h2>
          <ul className="space-y-2">
            <a href="/"><li className="cursor-pointer font-semibold transition-transform duration-100 hover:scale-105 ">Home</li></a>
            <a href="/tutorial"><li className="cursor-pointer font-semibold transition-transform duration-100 hover:scale-105 ">Tutorial</li></a>
            <a href="/create-trip"><li className="cursor-pointer font-semibold transition-transform duration-100 hover:scale-105 ">Create-trip</li></a>
            <a href="/contact"><li className="cursor-pointer font-semibold transition-transform duration-100 hover:scale-105 ">Contact Us</li></a>
          </ul>
        </div>

        {/* Right Section */}
        <div className="flex flex-col items-start gap-5">
          <h2 className=" font-bold text-xl  bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text">GET IN TOUCH</h2>
          <ul className="space-y-2">
            <li className="cursor-pointer font-semibold transition-transform duration-100 hover:scale-105 ">+923135484121</li>
            <li className="cursor-pointer font-semibold transition-transform duration-100 hover:scale-105 ">harmfatima046@gmail.com</li>

            <div className="flex items-center mt-3">
              <img src="/WhatsApp.png" className="w-10  cursor-pointer" />
              <img src="/Instagram.png" className="w-10  cursor-pointer" />
               <img src="/Facebook.png" className="w-10  cursor-pointer" />
              <img src="/Twitter.png" className="w-10  cursor-pointer" />
              <img src="/LinkedIn.png" className="w-10 cursor-pointer" />
            </div>
          </ul>
        </div>

      </div>

      <hr className="w-full h-0.5 bg-[#720d52] border-none my-5" />

     <p className="text-center font-bold pb-5 bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text">Copyright 2025 @<a href="/" className="cursor-pointer font-[Georgia] text-[#5a0f42] hover:bg-linear-to-r hover:from-[#651b4d] hover:to-[#ce1891] hover:text-transparent hover:bg-clip-text">Tripmind.com</a><img src="/icon.png" alt="" className="w-8 h-7 inline align-middle mx-1" />- All Rights Reserved.</p>

  </div>
  )
}

export default Footer
import React from 'react'
import { Button } from '../button'
import appImg from "../../../assets/App.PNG";
import playStore from "../../../assets/play_store.png";
import appStore from "../../../assets/app_store.png";

const AppDownload = () => {
  return (
    <div className="flex justify-center  items-center gap-10 relative w-full mt-2.5 mb-12  max-sm:mt-100">
      
      <img
        className="shadow-[0_0_15px_#d391b0] border-2 border-[#651b4d]  rounded-lg object-fit mt-[100px] hidden lg:block lg:w-95 md:block md:w-70 "
        src={appImg} alt="app download"/>

      {/* Text & Buttons */}
      <div className="text-center  font-medium text-[max(3vw,20px)] mt-[-300px] mb-[100px] ml-[50px] md:mt-[100px] md:mb-[100px] md:ml-[30px]">
        <p className="bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text animate__animated animate__zoomInDown animate__infinite animate__slower">
          For better experience Download <br /> Tripmind
        </p>

        {/* Store Buttons */}
        <div className="flex justify-center gap-[max(2vw,10px)] mt-10">
          
          <a href="http://play.google.com/store/apps?hl=en_US&pli=1">
            <img
              className="w-[max(30vw,120px)] max-w-[180px] cursor-pointer transition hover:scale-105 
                         animate__animated animate__zoomInDown animate__infinite animate__slower"
              src={playStore} alt="playStore"/>
          </a>

          <a href="http://www.apple.com/app-store/">
            <img
              className="w-[max(30vw,120px)] max-w-[180px] cursor-pointer transition hover:scale-105
                         animate__animated animate__zoomInDown animate__infinite animate__slower"
              src={appStore} alt="appStore"/>
          </a>

        </div>
          
      </div>

    </div>
  )
}

export default AppDownload

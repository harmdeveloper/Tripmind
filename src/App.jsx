/* eslint-disable no-unused-vars */
import { useState } from 'react'
import './App.css'
import "animate.css/animate.min.css";
import Hero from './components/ui/custom/hero'
import AppDownload from './components/ui/custom/AppDownload';
import TestimonialSlider from './components/ui/custom/Testimonial';
import Tutorial from './components/ui/custom/Tutorial';

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
   {/* hero section */}
   <Hero/>
   {/* tutorial section */} 
   {/* <Tutorial/> */}
    {/* testimonial section */}
   <TestimonialSlider/>
    {/* app download section */}
   <AppDownload/>
    </>
  )
}

export default App

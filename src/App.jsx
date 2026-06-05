/* eslint-disable no-unused-vars */
import { useState } from 'react'
import './App.css'
import "animate.css/animate.min.css";
import Hero from './components/ui/custom/hero'
import AppDownload from './components/ui/custom/AppDownload';
import TestimonialSlider from './components/ui/custom/Testimonial';

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
   {/* hero section */}
   <Hero/>
   
    {/* testimonial section */}
   <TestimonialSlider/>
    {/* app download section */}
   <AppDownload/>
    </>
  )
}

export default App

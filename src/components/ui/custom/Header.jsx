import React from 'react'
import { Button } from '../button'
import { NavLink } from "react-router-dom"

const Header = () => {
  const activeClass = " bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text font-semibold  border-b-2 border-[#ce1891]"; 

  return (
    // fixed top-0 left-0 w-full z-50 for fixed header
    <div className=" p-3 shadow-[0_0_15px_#d391b0] flex justify-between items-center px-5 bg-[#fae5e5]">

      <NavLink to="/">
        <img src="/head-logo.png" alt="Tripmind Logo" />
      </NavLink>

      <ul className="flex gap-6">
        <li><NavLink to="/"className={({ isActive }) => isActive ? activeClass : "text-[#651b4d] font-semibold"}>Home</NavLink></li>
        <li><NavLink to="/create-trip"className={({ isActive }) => isActive ? activeClass : "text-[#651b4d] font-semibold"}>Create Trip</NavLink></li>
        <li><NavLink to="/contact"className={({ isActive }) => isActive ? activeClass : "text-[#651b4d] font-semibold"}>Contact</NavLink></li>
    </ul>

      <Button className="cursor-pointer border-2 rounded-lg border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 px-5 py-2">
        Sign In
      </Button>

    </div>
  )
}

export default Header

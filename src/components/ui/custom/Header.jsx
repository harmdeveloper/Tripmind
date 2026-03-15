import React, { useEffect, useState } from 'react'
import { Button } from '../button'
import { Navigate, NavLink, useNavigate } from "react-router-dom"
import {
 Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { googleLogout, useGoogleLogin } from '@react-oauth/google'
import axios from 'axios'
import { FcGoogle } from "react-icons/fc";
import { HiMenu, HiX } from "react-icons/hi";



const Header = () => {
  const activeClass = " bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text font-semibold  border-b-2 border-[#ce1891]"; 
//get user details from local storage
  const user=JSON.parse(localStorage.getItem("user"));
  useEffect(()=>{
  console.log("User from localStorage:", user)
  },[user])
  const navigate= useNavigate();
//google
  const [openDialog, setOpenDialog] = useState(false);
//google login
  const login = useGoogleLogin({
    onSuccess: (codeResp) => GetUserProfile(codeResp),
    onError: (error) => console.log("Google login error:", error),
  });
   //for user profile
  const GetUserProfile = async (tokenInfo) => {
    axios
      .get(
        `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${tokenInfo?.access_token}`,
        {
          headers: {
            Authorization: `Bearer ${tokenInfo?.access_token}`,
            Accept: "Application/json",
          },
        },
      )
      .then((res) => {
        console.log("Google user profile:", res);
        //store user data in local storage
        localStorage.setItem("user", JSON.stringify(res.data));
        localStorage.setItem("token", tokenInfo.access_token);
        setOpenDialog(false);
        window.location.reload();
      });
  };
//burger
const [menuOpen,setMenuOpen] = useState(false)

  return (
    // fixed top-0 left-0 w-full z-50 for fixed header
    <div className="p-3 shadow-[0_0_15px_#d391b0] flex justify-between items-center px-5 bg-[#fae5e5]">

      <NavLink to="/">
        <img src="/head-logo.png" alt="Tripmind Logo" />
      </NavLink>
      <div className="md:hidden">
      <HiMenu size={28} className="cursor-pointer text-[#651b4d]" onClick={()=>setMenuOpen(true)}/>
       </div>
      <ul className="hidden md:flex gap-6">
        <li><NavLink to="/"className={({ isActive }) => isActive ? activeClass : "text-[#651b4d] font-semibold"}>Home</NavLink></li>
        <li><NavLink to="/create-trip"className={({ isActive }) => isActive ? activeClass : "text-[#651b4d] font-semibold"}>Create Trip</NavLink></li>
        <li><NavLink to="/contact"className={({ isActive }) => isActive ? activeClass : "text-[#651b4d] font-semibold"}>Contact</NavLink></li>
    </ul>
    {menuOpen && (
     <div className="fixed top-0 right-0 w-[70%] h-full bg-white shadow-lg z-50 p-6 flex flex-col gap-6 transition-all">
  <HiX size={28} className="cursor-pointer text-[#651b4d]" onClick={()=>setMenuOpen(false)}/>
  <NavLink to="/" onClick={()=>setMenuOpen(false)} className="text-[#651b4d] font-semibold border-2 rounded-full p-2  border-[#651b4d]">Home</NavLink>
  <NavLink to="/create-trip" onClick={()=>setMenuOpen(false)} className="text-[#651b4d] font-semibold border-2 rounded-full p-2  border-[#651b4d]">Create Trip</NavLink>
  <NavLink to="/contact" onClick={()=>setMenuOpen(false)} className="text-[#651b4d] font-semibold border-2 rounded-full p-2  border-[#651b4d]">Contact</NavLink>
       {user && (
      <NavLink to="/my-trips" ><Button className="cursor-pointer border-2 w-full rounded-full border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 px-5 py-2">
      My Trips
    </Button></NavLink>
  )}
      </div>
       )}
      {user ? 
      <div className='flex items-center gap-4'>
        <div className="hidden md:flex items-center gap-3">
        <NavLink to="/my-trips" ><Button className="cursor-pointer border-2 rounded-full border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 px-5 py-2">
        My Trips
      </Button></NavLink>
      </div>
      <Popover >
  <PopoverTrigger>
    <img className='cursor-pointer h-[35px] w-[35px] rounded-full' src={user?.picture} alt="profile-pic" /> 
  </PopoverTrigger>
  <PopoverContent className='w-[100px] cursor-pointer  border-2  border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 px-5 py-2'>
  <h2 onClick={()=>{
    googleLogout();
    localStorage.removeItem("user");
    navigate("/");
  }}  >
    Logout
  </h2>
</PopoverContent>
</Popover>
</div>
      :<Button className="cursor-pointer border-2 rounded-lg border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 px-5 py-2"
      onClick={()=>setOpenDialog(true)
      }>
        Sign In
      </Button>}
     
     <Dialog open={openDialog} onOpenChange={setOpenDialog}>
  <DialogContent className="bg-white rounded-lg p-8 sm:w-[400px] border-2 border-[#651b4d] font-semibold hover:shadow-[0_0_15px_#d391b0]">

    <DialogHeader className="flex flex-col items-center text-center gap-3">

      <img className="w-52 h-14" src="/head-logo.png" />

      <DialogTitle className="font-bold text-lg bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
        Generate Your Trips with Tripmind
      </DialogTitle>

      <DialogDescription className="text-[#651b4d] text-sm">
        Sign in securely with Google to generate your personalized trips ✨
      </DialogDescription>

      <Button
        onClick={login}
        className="w-full mt-4 flex items-center justify-center gap-2 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]"
      >
        <FcGoogle size={20}/> Sign In with Google
      </Button>

    </DialogHeader>

    <DialogClose className="absolute top-3 right-3 cursor-pointer text-[#651b4d] hover:text-[#fa1fb1]" />

  </DialogContent>
</Dialog>

    </div>
  )
}

export default Header

import React, { useEffect, useState } from 'react'
import { Button } from '../button'
import {  NavLink, useNavigate } from "react-router-dom"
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
} from "@/components/ui/dialog";
import { googleLogout, useGoogleLogin } from '@react-oauth/google'
import axios from 'axios'
import { FcGoogle } from "react-icons/fc";
import { HiMenu, HiX } from "react-icons/hi";
import { auth, db } from "@/service/FirebaseConfig";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { toast } from "react-toastify";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Input } from "@/components/ui/input";


const Header = () => {
  const activeClass = " bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text font-semibold  border-b-2 border-[#ce1891]"; 
//get user details from local storage
const [user, setUser] = useState(null);
  useEffect(() => {
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  setUser(storedUser);
  console.log("User from localStorage:", storedUser);
}, []);
  const navigate= useNavigate();
//google
  const [openDialog, setOpenDialog] = useState(false);
//burger
const [menuOpen,setMenuOpen] = useState(false)
 const [errors, setErrors] = useState({
    name: "",
    email: "",
    password: "",
    terms: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  // auth states
  const [authMode, setAuthMode] = useState("google");
  const [authData, setAuthData] = useState({
    name: "",
    email: "",
    password: "",
  });
  //google auth
  const handleAuthChange = (e) => {
    setAuthData({ ...authData, [e.target.name]: e.target.value });
  };
  //handle login with email and password
const handleLogin = async () => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      authData.email,
      authData.password
    );

    console.log("User logged in:", userCredential.user);
     toast.success("👋 Welcome back! You’re logged in.");
    // Store user info locally
    const loggedUser = {
    email: userCredential.user.email,
    uid: userCredential.user.uid,
    picture: "/user.webp"
  };
    localStorage.setItem("user", JSON.stringify(loggedUser));
    setUser(loggedUser);
    localStorage.setItem("token", userCredential.user.accessToken);
    setOpenDialog(false); 
  } catch (error) {
    console.error(error.message);
    toast.error(getFirebaseErrorMessage(error.code));
  }
};
//handle signup with email and password and save user data in firestore
const handleSignup = async () => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      authData.email,
      authData.password
    );

    const { name, email } = authData;
    // Save extra info in Firestore
    await setDoc(doc(db, "Users", userCredential.user.uid), {
      name: name,
      email: email,
      createdAt: new Date(),
    });
    console.log("User saved in Firestore!");
    toast.success("Account created successfully 🎉");
    // Save token/user locally (optional)
    localStorage.setItem("user", JSON.stringify({
      name: name,
      email: email,
      uid: userCredential.user.uid,
    }));

    localStorage.setItem("token", userCredential.user.accessToken);
    // Close dialog & continue
    setOpenDialog(false);
  } catch (error) {
    console.error(error.message);
    toast.error(getFirebaseErrorMessage(error.code));
  }
};
  //google login
  const login = useGoogleLogin({
    onSuccess: (codeResp) => GetUserProfile(codeResp) ,
    onError: (error) => console.log("Google login error:", error),
  });
  //for user profile
  const GetUserProfile = async (tokenInfo) => {
  try {
    const res = await axios.get(
      `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${tokenInfo?.access_token}`,
      {
        headers: {
          Authorization: `Bearer ${tokenInfo?.access_token}`,
          Accept: "Application/json",
        },
      }
    );

    const user = res.data;

    // Save user in Firestore (if not exists)
    await setDoc(doc(db, "Users", user.id), {
      name: user.name,
      email: user.email,
      createdAt: new Date(),
    }, { merge: true }); // merge: true ensures we don't overwrite existing data
    // Store locally
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("token", tokenInfo.access_token);
    setUser(user);
    setOpenDialog(false);
  } catch (error) {
    console.error("Google login error:", error);
    toast.error("Google login failed");
  }
};
  // handleSubmit function
  const handleSubmit = () => {
  let valid = true;
  const newErrors = { name: "", email: "", password: "", terms: "" };

  if (authMode === "signup" && !authData.name) {
    newErrors.name = "Name is required.";
    valid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authData.email)) {
    newErrors.email = "Enter a valid email address.";
    valid = false;
  }
  if (
    !/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/.test(
      authData.password
    )
  ) {
    newErrors.password =
      "Password must be 8+ chars, include number, letter & special char.";
    valid = false;
  }
  if (authMode === "signup" && !agreeTerms) {
  newErrors.terms = "You must agree to the terms & privacy policy.";
  valid = false;
  }

  setErrors(newErrors);

  if (!valid) return;

  // Firebase Auth handling
  if (authMode === "signup") {
    handleSignup();
  } else if (authMode === "login") {
    handleLogin();
  }
};
//friendly firebase erors
const getFirebaseErrorMessage = (errorCode) => {
  switch (errorCode) {
   case "auth/email-already-in-use":
  return "📧 This email is already registered. Try logging in instead 🙂";

case "auth/invalid-email":
  return "⚠️ Hmm… that email doesn’t look right. Please enter a valid email.";

case "auth/user-not-found":
  return "🔍 We couldn’t find an account with this email.";

case "auth/wrong-password":
  return "🔑 Oops! That password isn’t correct. Please try again.";

case "auth/weak-password":
  return "🛡️ Your password should be at least 6 characters for better security.";

case "auth/too-many-requests":
  return "⏳ Too many attempts. Please wait a moment and try again.";

default:
  return "😅 Something went wrong on our side. Please try again.";
  }
};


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
    <img className='cursor-pointer h-[35px] w-[35px] rounded-full' src={user?.picture || "/user.webp"} alt="profile" /> 
  </PopoverTrigger>
  <PopoverContent className='w-[100px] cursor-pointer  border-2  border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 px-5 py-2'>
  <h2 onClick={()=>{
    googleLogout();
    toast("👋 You have been logged out.");
    localStorage.removeItem("user");
    setUser(null);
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
     
     {/* google dialog for login */}
           <Dialog open={openDialog} onOpenChange={setOpenDialog}>
             <DialogContent className="bg-white rounded-lg  p-10 w-full accent-[#651b4d] sm:w-[400px] border-2 border-[#651b4d]  font-semibold hover:shadow-[0_0_15px_#d391b0]">
               <DialogHeader>
                 <img className="w-55 h-16 " src="/head-logo.png" />
                 <DialogTitle className="font-bold text-lg bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
                   Generates Your trips with Tripmind
                 </DialogTitle>
     
                 {/* toggle buttons */}
                 <div className="flex gap-2 mb-4 justify-center">
                   <Button
                     className="w-full mt-2 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0]"
                     onClick={() => setAuthMode("google")}
                   >
                     Google
                   </Button>
                   <Button
                     className="w-full mt-2 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0]"
                     onClick={() => setAuthMode("login")}
                   >
                     Login
                   </Button>
                   <Button
                     className="w-full mt-2 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0]"
                     onClick={() => setAuthMode("signup")}
                   >
                     Sign Up
                   </Button>
                 </div>
     
                 <DialogDescription asChild>
                   <div className="text-[#651b4d] font-medium flex flex-col gap-2">
                     {authMode === "google" ? (
                       <>
                         <span className="text-center text-sm mt-2">
                           Sign In to Tripmind with Google Authentication securely to
                           generate your trips ✨
                         </span>
                         <Button
                           onClick={login}
                           className="w-full mt-2 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-4 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0] animate__animated animate__heartBeat animate__infinite animate__slower"
                         >
                           <FcGoogle /> Sign In with Google
                         </Button>
                       </>
                     ) : (
                       <>
                         {authMode === "signup" && (
                           <>
                             <Input
                               name="name"
                               placeholder="Your Name"
                               className="mt-2 text-[#651b4d]"
                               onChange={handleAuthChange}
                             />
                             {errors.name && (
                               <p className="text-red-500 text-sm">{errors.name}</p>
                             )}
                           </>
                         )}
     
                         <Input
                           name="email"
                           placeholder="Email"
                           type="email"
                           className="mt-2 text-[#651b4d]"
                           onChange={handleAuthChange}
                         />
                         {errors.email && (
                           <p className="text-red-500 text-sm">{errors.email}</p>
                         )}
     
                         <div className="relative">
                           <Input
                             name="password"
                             type={showPassword ? "text" : "password"}
                             placeholder="Password"
                             className="mt-2 pr-10 text-[#651b4d]"
                             onChange={handleAuthChange}
                           />
                           <span
                             className="absolute right-3 top-1/2 -translate-y-1/3 cursor-pointer accent-[#651b4d] text-[#651b4d]"
                             onClick={() => setShowPassword(!showPassword)}
                           >
                             {showPassword ? <FaEyeSlash /> : <FaEye />}
                           </span>
                         </div>
                         {errors.password && (
                           <p className="text-red-500 text-sm">{errors.password}</p>
                         )}
     
                         <div className="flex items-center gap-2 mt-1 text-sm text-[#651b4d]">
                           <input
                             type="checkbox"
                             checked={agreeTerms}
                             onChange={(e) => setAgreeTerms(e.target.checked)}
                             className="w-4 h-4 accent-[#651b4d]"
                           />
                           <span className="text-[#651b4d] mt-4 ">
                             By continuing, I agree to the Terms of Use & Privacy
                             Policy
                           </span>
                         </div>
                         {errors.terms && (
                           <p className="text-red-500 text-sm">{errors.terms}</p>
                         )}
     
                         <Button
                           onClick={handleSubmit}
                           className="w-full mt-4 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-4 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0] animate__animated animate__heartBeat animate__infinite animate__slower"
                         >
                           {authMode === "signup" ? "Create Account" : "Login"}
                         </Button>
                       </>
                     )}
                     <DialogClose className="absolute top-3 right-3 cursor-pointer text-[#651b4d] hover:text-[#fa1fb1]" />
                   </div>
                 </DialogDescription>
               </DialogHeader>
             </DialogContent>
           </Dialog>

    </div>
  )
}

export default Header

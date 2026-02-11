/* eslint-disable no-unused-vars */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AI_PROMPT,
  SelectBudgetOptions,
  SelectTravelesList,
} from "@/constants/option";
import React, { useEffect, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import LocationInput from "@/components/ui/locationInput";
import { toast } from "react-toastify";
import { chatSession } from "@/service/AiModal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FcGoogle } from "react-icons/fc";
import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/service/FirebaseConfig";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function CreateTrip() {
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    password: "",
    terms: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  //to save selected options
  const [formData, setFormData] = useState({});
  //for google input
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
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
  //email auth
  const handleEmailAuth = async () => {
    try {
      const url =
        authMode === "login"
          ? "http://localhost:5173/api/user/login"
          : "http://localhost:5173/api/user/register";

      const res = await axios.post(url, authData);

      if (res.data.success) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
        localStorage.setItem("token", res.data.token);
        toast("Logged in successfully ✨");
        setOpenDialog(false);
        OnGenerateTrip();
      } else {
        toast(res.data.message);
      }
    } catch (error) {
      toast("🚨 Authentication failed 😢");
    }
  };
  //input change
  const HandleInputChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  //shows effect
  useEffect(() => {
    console.log("formData:", formData);
  }, [formData]);
  //google login
  const login = useGoogleLogin({
    onSuccess: (codeResp) => GetUserProfile(codeResp),
    onError: (error) => console.log("Google login error:", error),
  });
  //nodaymax-5
  const OnGenerateTrip = async () => {
    //  Validate form
    if (
      formData?.NoOfDays > 5 ||
      !formData?.NoOfDays ||
      !formData?.location ||
      !formData?.budget ||
      !formData?.travelers
    ) {
      toast(
        "🚨 Hold on! Make sure all fields are filled and days are below 5! 🔍✨",
        {
          theme: "light",
        },
      );
      return;
    }
    //check user login
    const token = localStorage.getItem("token");
    if (!token) {
      setOpenDialog(true);
      return;
    }
    setLoading(true);
    // AI PROMPT
    const FINAL_PROMPT = AI_PROMPT.replace("{location}", formData?.location)
      .replace("{totalDays}", formData?.NoOfDays)
      .replace("{travelers}", formData?.travelers)
      .replace("{budget}", formData?.budget)
      .replace("{totalDays}", formData?.NoOfDays);
    //prompt for Ai
    console.log("FINAL_PROMPT:", FINAL_PROMPT);
    //send output of ai
    try {
      const result = await chatSession.sendMessage(FINAL_PROMPT);
      console.log(result.response.text());
      setLoading(false);
      SaveAiTrip(result.response.text());
    } catch (err) {
      console.error("Gemini error:", err);
      // Check if it's a quota error
      if (err?.message?.includes("quota")) {
        toast(
          "🚨 Oops! You've reached your limit of trip generations for today.Come back tomorrow ✨",
        );
      } else {
        toast("🚨 AI request failed, check console.");
      }
    }
  };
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
        OnGenerateTrip();
      });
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
        authData.password,
      )
    ) {
      newErrors.password =
        "Password must be 8+ chars, include number, letter & special char.";
      valid = false;
    }
    if (!agreeTerms) {
      newErrors.terms = "You must agree to the terms & privacy policy.";
      valid = false;
    }

    setErrors(newErrors);
    if (valid) handleEmailAuth();
  };
  //save aitrip to db
  const SaveAiTrip = async (TripData) => {
    setLoading(true);
    const User = JSON.parse(localStorage.getItem("user"));
    const docId = Date.now().toString();
    await setDoc(doc(db, "Ai-Trips", docId), {
      userSelection: formData,
      TripData:JSON.parse(TripData),
      userEmial: User?.email,
      id: docId,
      createdAt: new Date(),
    });
    setLoading(false);
    toast("Trip generated and saved successfully! ✨");
  };

  return (
    <div className="sm:px-10 md:px-32 lg:px-56 xl:px-72 px-5 mt-10 text-[#651b4d]">
      <h2 className="font-bold text-3xl">
        <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
          Tell us your travel preferences
        </span>{" "}
        🏕️🌴
      </h2>
      <p className="mt-4 text-xl font-semibold ">
        Just provide some basic information, and our trip planner will generate
        a customized itinerary based on your preferences.
      </p>

      <div className="mt-12 flex flex-col gap-5">
        {/* location  */}
        <div className="border-2 border-[#651b4d] rounded-lg p-2  font-semibold hover:shadow-[0_0_15px_#d391b0] ">
          <h2 className="font-medium text-xl my-3">
            What is destination of choice?
          </h2>

          <LocationInput
            onSelect={(value) => HandleInputChange("location", value)}
          />
        </div>
        {/* days  */}
        <div>
          <h2 className="font-medium text-xl my-3">
            How many days are you planning your trip?
          </h2>
          <Input
            className="border-2 border-[#651b4d] rounded-lg p-2  font-semibold hover:shadow-[0_0_15px_#d391b0] "
            placeholder="Enter number of days max-5"
            type="number"
            onChange={(e) => HandleInputChange("NoOfDays", e.target.value)}
          />
        </div>
        {/* budget  */}
        <div>
          <h2 className="font-medium text-xl my-3">What is Your Budget?</h2>
          <div className="grid grid-cols-3 gap-5 mt-5">
            {SelectBudgetOptions.map((item, index) => (
              <div
                key={index}
                onClick={() => HandleInputChange("budget", item.title)}
                className={`p-4 font-semibold border-2  
              rounded-lg cursor-pointer hover:shadow-[0_0_15px_#d391b0]
              ${formData?.budget === item.title && "shadow-[0_0_15px_#d391b0] border-3"}
              `}
              >
                <h2 className="text-4xl">{item.icon}</h2>
                <h2 className="font-bold text-lg">{item.title}</h2>
                <h2 className="text-sm">{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>
        {/* travelers  */}
        <div>
          <h2 className="font-medium text-xl my-3">
            Who do you plan on traveling with on your next adventure?
          </h2>
          <div className="grid grid-cols-3 gap-5 mt-5">
            {SelectTravelesList.map((item, index) => (
              <div
                key={index}
                onClick={() => HandleInputChange("travelers", item.people)}
                className={`p-4 font-semibold border-2  rounded-lg cursor-pointer hover:shadow-[0_0_15px_#d391b0]
                ${formData?.travelers === item.people && "shadow-[0_0_15px_#d391b0] border-3"}
                `}
              >
                <h2 className="text-4xl">{item.icon}</h2>
                <h2 className="font-bold text-lg">{item.title}</h2>
                <h2 className="text-sm">{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="my-10 justify-end flex">
        <Button
          disabled={loading}
          onClick={OnGenerateTrip}
          className="bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0]"
        >
          {loading ? (
            <AiOutlineLoading3Quarters className="w-7 h-7 animate-spin" />
          ) : (
            "Generate Trip"
          )}
        </Button>
      </div>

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
                      className="w-full mt-2 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0] animate__animated animate__heartBeat animate__infinite animate__slower"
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
                      className="w-full mt-4 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0] animate__animated animate__heartBeat animate__infinite animate__slower"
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
  );
}

export default CreateTrip;

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   AI_PROMPT,
//   SelectBudgetOptions,
//   SelectTravelesList,
// } from "@/constants/option";
// import React, { useEffect, useState } from "react";
// // import GooglePlacesAutocomplete from "react-google-places-autocomplete";
// import LocationInput from "@/components/ui/locationInput";
// import { toast } from "react-toastify";
// import { chatSession } from "@/service/AiModal";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog";
// import { FcGoogle } from "react-icons/fc";
// import { useGoogleLogin } from "@react-oauth/google";
// import axios from "axios";

// function CreateTrip() {
//   // //google place autocomplete
//   // const [place, setPlace] = useState();
//   //to save selected options
//   const [formData, setFormData] = useState({});
//   //for google input
//   const [openDialog, setOpenDialog] = useState(false);
//   //input change
//   const HandleInputChange = (name, value) => {
//     setFormData({
//       ...formData,
//       [name]: value,
//     });
//   };
//   //shows effect
//   useEffect(() => {
//     console.log("formData:", formData);
//   }, [formData]);
//   //google login
//   const login = useGoogleLogin({
//     onSuccess: (codeResp) =>GetUserProfile(codeResp),
//     onError: (error) => console.log("Google login error:", error),
//   });
//   //nodaymax-5
//   const OnGenerateTrip = async () => {
//   //  Validate form
//     if (
//       formData?.NoOfDays > 5 ||
//       !formData?.NoOfDays ||
//       !formData?.location ||
//       !formData?.budget ||
//       !formData?.travelers
//     ) {
//       toast(
//         "🚨 Hold on! Make sure all fields are filled and days are below 5! 🔍✨",
//         {
//           theme: "light",
//         },
//       );
//       return;
//     }
//       //check user login
//     const user = localStorage.getItem("user");
//     if (!user) {
//       setOpenDialog(true);
//       return;
//     }
// // AI PROMPT
//     const FINAL_PROMPT = AI_PROMPT.replace("{location}", formData?.location)
//       .replace("{totalDays}", formData?.NoOfDays)
//       .replace("{travelers}", formData?.travelers)
//       .replace("{budget}", formData?.budget)
//       .replace("{totalDays}", formData?.NoOfDays);
//     //prompt for Ai
//     console.log("FINAL_PROMPT:", FINAL_PROMPT);
//     //send output of ai
//     try {
//       const result = await chatSession.sendMessage(FINAL_PROMPT);
//       console.log(result.response.text());
//     } catch (err) {
//       console.error("Gemini error:", err);
//       toast.error("AI request failed, check console.");
//     }
//   };
//   //for user profile
//   const GetUserProfile = async(tokenInfo)=>{
//     axios.get(`https://www.googleapis.com/oauth2/v1/userinfo?access_token=${tokenInfo?.access_token}`,{
//       headers:{
//         Authorization: `Bearer ${tokenInfo?.access_token}`,
//         Accept: 'Application/json'
//       }
//     }).then((res)=>{
//       console.log("Google user profile:", res);
//       //store user data in local storage
//       localStorage.setItem("user", JSON.stringify(res.data));
//       setOpenDialog(false);
//       OnGenerateTrip();
//     })
//   }
//   return (
//     <div className="sm:px-10 md:px-32 lg:px-56 xl:px-72 px-5 mt-10 text-[#651b4d]">
//       <h2 className="font-bold text-3xl">
//         <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
//           Tell us your travel preferences
//         </span>{" "}
//         🏕️🌴
//       </h2>
//       <p className="mt-4 text-xl font-semibold ">
//         Just provide some basic information, and our trip planner will generate
//         a customized itinerary based on your preferences.
//       </p>

//       <div className="mt-12 flex flex-col gap-5">
//         {/* location  */}
//         <div className="border-2 border-[#651b4d] rounded-lg p-2  font-semibold hover:shadow-[0_0_15px_#d391b0] ">
//           <h2 className="font-medium text-xl my-3">
//             What is destination of choice?
//           </h2>

//           <LocationInput
//             onSelect={(value) => HandleInputChange("location", value)}
//           />

//           {/* <GooglePlacesAutocomplete
//             apiKey={import.meta.env.VITE_GOOGLE_PLACE_API_KEY}
//             selectProps={{
//               place,
//               onChange: (v) => {
//                 setPlace(v);
//                 HandleInputChange('location',v);
//               },
//               placeholder: "Search for a location",
//             }}
//           /> */}
//         </div>
//         {/* days  */}
//         <div>
//           <h2 className="font-medium text-xl my-3">
//             How many days are you planning your trip?
//           </h2>
//           <Input
//             className="border-2 border-[#651b4d] rounded-lg p-2  font-semibold hover:shadow-[0_0_15px_#d391b0] "
//             placeholder="Enter number of days max-5"
//             type="number"
//             onChange={(e) => HandleInputChange("NoOfDays", e.target.value)}
//           />
//         </div>
//         {/* budget  */}
//         <div>
//           <h2 className="font-medium text-xl my-3">What is Your Budget?</h2>
//           <div className="grid grid-cols-3 gap-5 mt-5">
//             {SelectBudgetOptions.map((item, index) => (
//               <div
//                 key={index}
//                 onClick={() => HandleInputChange("budget", item.title)}
//                 className={`p-4 font-semibold border-2
//               rounded-lg cursor-pointer hover:shadow-[0_0_15px_#d391b0]
//               ${formData?.budget === item.title && "shadow-[0_0_15px_#d391b0] border-3"}
//               `}
//               >
//                 <h2 className="text-4xl">{item.icon}</h2>
//                 <h2 className="font-bold text-lg">{item.title}</h2>
//                 <h2 className="text-sm">{item.desc}</h2>
//               </div>
//             ))}
//           </div>
//         </div>
//         {/* travelers  */}
//         <div>
//           <h2 className="font-medium text-xl my-3">
//             Who do you plan on traveling with on your next adventure?
//           </h2>
//           <div className="grid grid-cols-3 gap-5 mt-5">
//             {SelectTravelesList.map((item, index) => (
//               <div
//                 key={index}
//                 onClick={() => HandleInputChange("travelers", item.people)}
//                 className={`p-4 font-semibold border-2  rounded-lg cursor-pointer hover:shadow-[0_0_15px_#d391b0]
//                 ${formData?.travelers === item.people && "shadow-[0_0_15px_#d391b0] border-3"}
//                 `}
//               >
//                 <h2 className="text-4xl">{item.icon}</h2>
//                 <h2 className="font-bold text-lg">{item.title}</h2>
//                 <h2 className="text-sm">{item.desc}</h2>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>

//       <div className="my-10 justify-end flex">
//         <Button
//           onClick={OnGenerateTrip}
//           className="bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0]"
//         >
//           Generate Trip
//         </Button>
//       </div>

//       {/* google dialog for login */}
//       <Dialog open={openDialog} onOpenChange={(open) => setOpenDialog(open)}>
//         <DialogContent className="bg-white rounded-lg  p-6 w-full sm:w-[400px] border-2 border-[#651b4d]  font-semibold hover:shadow-[0_0_15px_#d391b0]">
//           <DialogHeader>
//             <img className="w-55 h-16 " src="/head-logo.png" />
//             <DialogTitle className="font-bold text-lg bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
//               Sign In with Google
//             </DialogTitle>
//             <DialogDescription className="text-[#651b4d] font-medium">
//               Sign In to Tripmind with google Authentication securely to
//               generate your trips✨
//               <Button
//                 onClick={login}
//                 className="w-full mt-5 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0]"
//               >
//                 <FcGoogle /> Sign In with Google
//               </Button>
//             </DialogDescription>
//           </DialogHeader>
//         </DialogContent>
//       </Dialog>

//     </div>
//   );
// }

// export default CreateTrip;

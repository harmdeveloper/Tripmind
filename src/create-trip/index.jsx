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
import { auth, db } from "@/service/FirebaseConfig";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";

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
  //for navigation
  const navigate = useNavigate();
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
        authData.password,
      );

      console.log("User logged in:", userCredential.user);
      toast.success("👋 Welcome back! You’re logged in.");
      // Store user info locally
      localStorage.setItem(
        "user",
        JSON.stringify({
          email: userCredential.user.email,
          uid: userCredential.user.uid,
        }),
      );
      localStorage.setItem("token", userCredential.user.accessToken);
      setOpenDialog(false);
      OnGenerateTrip();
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
        authData.password,
      );

      const { name, email } = authData;

      // Save extra info in Firestore
      await setDoc(doc(db, "Users", userCredential.user.uid), {
        name: name,
        email: email,
        role: "user",
        createdAt: new Date(),
      });

      console.log("User saved in Firestore!");
      toast.success("Account created successfully 🎉");
      // Save token/user locally (optional)
      localStorage.setItem(
        "user",
        JSON.stringify({
          name: name,
          email: email,
          uid: userCredential.user.uid,
        }),
      );

      localStorage.setItem("token", userCredential.user.accessToken);
      // Close dialog & continue
      setOpenDialog(false);
      OnGenerateTrip();
    } catch (error) {
      console.error(error.message);
      toast.error(getFirebaseErrorMessage(error.code));
    }
  };
  //google login
  const login = useGoogleLogin({
    onSuccess: (codeResp) => GetUserProfile(codeResp),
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
        },
      );

      const user = res.data;

      // Save user in Firestore (if not exists)
      await setDoc(
        doc(db, "Users", user.id),
        {
          name: user.name,
          email: user.email,
          role: "user",
          createdAt: new Date(),
        },
        { merge: true },
      ); // merge: true ensures we don't overwrite existing data
      // Store locally
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", tokenInfo.access_token);
      setOpenDialog(false);
      OnGenerateTrip();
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
      authMode === "signup" &&
      !/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/.test(
        authData.password,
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
      toast.warn(
        "🚨 Hold on! Make sure all fields are filled and days are below 5! 🔍✨",
        {
          theme: "light",
        },
      );
      return;
    }
    //check user login
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) {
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
      setLoading(false);
      console.error("Gemini error:", err);
      // Check if it's a quota error
      if (err?.message?.includes("quota")) {
        toast.error(
          "🚨 Oops! You've reached your limit of trip generations for today.Come back tomorrow ✨",
        );
      } else {
        toast.error("🚨 AI request failed, check console.");
      }
    }
  };
  //save aitrip to db
  const SaveAiTrip = async (TripData) => {
    setLoading(true);
    const User = JSON.parse(localStorage.getItem("user"));
    const docId = Date.now().toString();
    await setDoc(doc(db, "Ai-Trips", docId), {
      userSelection: formData,
      TripData: JSON.parse(TripData),
      userEmail: User?.email,
      id: docId,
      createdAt: new Date(),
    });
    setLoading(false);
    navigate(`/view-trip/` + docId);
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
        return "😅 Please try again check the mail and password carefully!.";
    }
  };
  // Forgot Password Function
  const handleForgotPassword = async () => {
    if (!authData.email.trim()) {
      toast.error("📧 Please enter your email first.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, authData.email, {
        url: window.location.origin + "/",
        handleCodeInApp: false,
      });

      toast.success(
        " Password reset email sent successfully! Check your inbox.",
      );
      setOpenDialog(false);
    } catch (error) {
      console.log(error.code);

      if (error.code === "auth/user-not-found") {
        toast.error("❌ No account found with this email.");
      } else if (error.code === "auth/invalid-email") {
        toast.error("⚠️ Invalid email format.");
      } else {
        toast.error("😅 Failed to send reset email.");
      }
    }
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
        <DialogContent className="bg-white rounded-lg p-10 w-full accent-[#651b4d] sm:w-[400px] border-2 border-[#651b4d] font-semibold hover:shadow-[0_0_15px_#d391b0] max-h-[90vh] overflow-y-auto">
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
          className="w-full mt-2 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d] hover:shadow-[0_0_15px_#d391b0]"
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
            className="absolute right-3 top-1/2 -translate-y-1/3 cursor-pointer text-[#651b4d]"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>

        {errors.password && (
          <p className="text-red-500 text-sm">{errors.password}</p>
        )}

        {authMode === "login" && (
          <p
            onClick={handleForgotPassword}
            className="text-sm text-right text-[#ce1891] cursor-pointer hover:underline mt-1"
          >
            Forgot Password?
          </p>
        )}

        {authMode === "signup" && (
          <>
            <div className="flex items-center gap-2 mt-1 text-sm text-[#651b4d]">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 accent-[#651b4d]"
              />

              <span className="text-[#651b4d] mt-4">
                By continuing, I agree to the Terms of Use & Privacy Policy
              </span>
            </div>

            {errors.terms && (
              <p className="text-red-500 text-sm">{errors.terms}</p>
            )}
          </>
        )}

        <Button
          onClick={handleSubmit}
          className="w-full mt-4 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d] hover:shadow-[0_0_15px_#d391b0]"
        >
          {authMode === "signup" ? "Create Account" : "Login"}
        </Button>
      </>
    )}

    {/* HOTEL BUTTON */}
   {authMode !== "google" && (
  <div className="text-center font-bold mt-3">
    OR
    <Button
      onClick={() => {
        setOpenDialog(false);   // close dialog
        navigate("/hotel-provider");
      }}
      className="w-full mt-1 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d] hover:shadow-[0_0_15px_#d391b0]"
    >
      🏨 Become a Hotel Partner
    </Button>
  </div>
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

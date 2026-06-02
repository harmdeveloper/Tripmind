/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { Button } from "../button";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { googleLogout, useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { FcGoogle } from "react-icons/fc";
import { HiMenu, HiX } from "react-icons/hi";
import { auth, db } from "@/service/FirebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import {
  collection,
  getDoc,
  query,
  where,
  onSnapshot,
  doc,
  setDoc,
} from "firebase/firestore";
import { toast } from "react-toastify";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Input } from "@/components/ui/input";

const Header = () => {
  const activeClass =
    " bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text font-semibold  border-b-2 border-[#ce1891]";
  //get user details from local storage
  const [user, setUser] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      const storedUser = JSON.parse(localStorage.getItem("user") || "null");
      if (!storedUser?.uid) return;

      setUser(storedUser);

      try {
        const userRef = doc(db, "Users", storedUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const role = userSnap.data().role;

          const updatedUser = {
            ...storedUser,
            role,
          };

          setUser(updatedUser);
          localStorage.setItem("user", JSON.stringify(updatedUser));

          // IMPORTANT: use updated role always
          if (role?.toLowerCase() === "admin") {
            navigate("/admin");
          }

          if (role?.toLowerCase() === "provider") {
            navigate("/hotel-dashboard");
          }
        }
      } catch (error) {
        console.log(error);
      }
    };

    fetchUser();
  }, []);

  //google
  const [openDialog, setOpenDialog] = useState(false);
  //burger
  const [menuOpen, setMenuOpen] = useState(false);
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
        authData.password,
      );

      const uid = userCredential.user.uid;

      // FIRESTORE SE USER DATA FETCH
      const userRef = doc(db, "Users", uid);
      const userSnap = await getDoc(userRef);

      let firestoreUser = {};

      if (userSnap.exists()) {
        firestoreUser = userSnap.data();
      }

      // DEBUGGING
      console.log("AUTH UID:", uid);
      console.log("Firestore User:", firestoreUser);
      console.log("ROLE:", firestoreUser?.role);

      // Store user info locally
      const loggedUser = {
        email: userCredential.user.email,
        uid: uid,
        picture: "/user.webp",
        name: firestoreUser.name || "Tripmind User",
        role: firestoreUser?.role?.toLowerCase() || "user",
      };

      localStorage.setItem("user", JSON.stringify(loggedUser));

      setUser(loggedUser);

      localStorage.setItem("token", userCredential.user.accessToken);

      // REDIRECT
      if (loggedUser.role === "admin") {
        navigate("/admin");
      } else if (loggedUser.role === "provider") {
        navigate("/hotel-dashboard");
      } else {
        navigate("/");
      }

      console.log("User logged in:", userCredential.user);

      toast.success("👋 Welcome back! You’re logged in.");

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
        authData.password,
      );

      const { name, email } = authData;
      // Save extra info in Firestore
      await setDoc(doc(db, "Users", userCredential.user.uid), {
        name,
        email,
        role: "user",
        createdAt: new Date(),
      });
      console.log("User saved in Firestore!");
      toast.success("Account created successfully 🎉");
      // Save token/user locally (optional)
      localStorage.setItem(
        "user",
        JSON.stringify({
          name,
          email,
          uid: userCredential.user.uid,
          role: "user",
          picture: "/user.webp",
        }),
      );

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
    onSuccess: (codeResp) => GetUserProfile(codeResp),
    onError: (error) => console.log("Google login error:", error),
  });
  //for user profile
  const GetUserProfile = async (tokenInfo) => {
    try {
      const res = await axios.get(
        `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${tokenInfo?.access_token}`,
      );

      const user = res.data;

      const uid = `google_${user.id}`;

      const userRef = doc(db, "Users", uid);

      const userSnap = await getDoc(userRef);

      const role = userSnap.exists() ? userSnap.data().role : "user";

      await setDoc(
        userRef,
        {
          name: user.name,
          email: user.email,
          role,
          createdAt: new Date(),
        },
        { merge: true },
      );

      const loggedUser = {
        uid: uid,
        name: user.name,
        email: user.email,
        picture: user.picture,
        role,
      };

      localStorage.setItem("user", JSON.stringify(loggedUser));
      setUser(loggedUser);

      if (role === "admin") navigate("/admin");
      else if (role === "provider") navigate("/hotel-dashboard");
      else navigate("/");

      setOpenDialog(false);
    } catch (error) {
      console.error(error);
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
        return "😅 Please try again later! Might b an issue on over side or check the mail and password carefully!";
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
        "Password reset email sent successfully! Check your inbox.",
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

  //
  const [notificationCount, setNotificationCount] = useState(0);
  const [shownNotifications, setShownNotifications] = useState([]);

  useEffect(() => {
    if (user?.role !== "admin") return;

    const q = query(
      collection(db, "adminNotifications"),
      where("isRead", "==", false),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setNotificationCount(snapshot.size);

        snapshot.docChanges().forEach((change) => {
          if (change.type === "added") {
            const data = change.doc.data();

            if (!shownNotifications.includes(change.doc.id)) {
              toast.info(`🏨 ${data.message}`);

              const updated = [...shownNotifications, change.doc.id];
              setShownNotifications(updated);
              localStorage.setItem(
                "shownNotifications",
                JSON.stringify(updated),
              );
            }
          }
        });
      },
      (error) => console.error("Notification error:", error),
    );

    return () => unsubscribe();
  }, [user, shownNotifications]);

  return (
    // fixed top-0 left-0 w-full z-50 for fixed header
    <div className="p-3 shadow-[0_0_15px_#d391b0] flex justify-between items-center px-5 bg-[#fae5e5]">
      <NavLink to="/">
        <img src="/head-logo.png" alt="Tripmind Logo" />
      </NavLink>
      <div className="md:hidden">
        <HiMenu
          size={28}
          className="cursor-pointer text-[#651b4d]"
          onClick={() => setMenuOpen(true)}
        />
      </div>
      <ul className="hidden md:flex gap-6">
        <li>
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? activeClass : "text-[#651b4d] font-semibold"
            }
          >
            Home
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/create-trip"
            className={({ isActive }) =>
              isActive ? activeClass : "text-[#651b4d] font-semibold"
            }
          >
            Create Trip
          </NavLink>
        </li>
        {user?.role === "admin" && (
          <li>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                isActive ? activeClass : "text-[#651b4d] font-semibold"
              }
            >
              Admin Panel
            </NavLink>
          </li>
        )}
        {user?.role === "provider" && (
          <li>
            <NavLink
              to="/hotel-dashboard"
              className={({ isActive }) =>
                isActive ? activeClass : "text-[#651b4d] font-semibold"
              }
            >
              Hotel Dashboard
            </NavLink>
          </li>
        )}
        {(!user?.role || user?.role?.toLowerCase() === "user") && (
          <li>
            <NavLink
              to="/hotel-provider"
              className={({ isActive }) =>
                isActive ? activeClass : "text-[#651b4d] font-semibold"
              }
            >
              Provider
            </NavLink>
          </li>
        )}
        {(!user?.role ||
          !["admin", "provider"].includes(user?.role?.toLowerCase())) && (
          <>
            <li>
              <NavLink
                to="/hotels"
                className={({ isActive }) =>
                  isActive ? activeClass : "text-[#651b4d] font-semibold"
                }
              >
                Hotels
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/transport"
                className={({ isActive }) =>
                  isActive ? activeClass : "text-[#651b4d] font-semibold"
                }
              >
                Transport
              </NavLink>
            </li>
          </>
        )}
        <li>
          <NavLink
            to="/contact"
            className={({ isActive }) =>
              isActive ? activeClass : "text-[#651b4d] font-semibold"
            }
          >
            Contact
          </NavLink>
        </li>
      </ul>
      {menuOpen && (
        <div className="fixed top-0 right-0 w-[70%] h-full bg-white shadow-lg z-50 p-6 flex flex-col gap-6 transition-all">
          <HiX
            size={28}
            className="cursor-pointer text-[#651b4d]"
            onClick={() => setMenuOpen(false)}
          />
          <NavLink
            to="/"
            onClick={() => setMenuOpen(false)}
            className="text-[#651b4d] font-semibold border-2 rounded-full p-2  border-[#651b4d]"
          >
            Home
          </NavLink>
          <NavLink
            to="/create-trip"
            onClick={() => setMenuOpen(false)}
            className="text-[#651b4d] font-semibold border-2 rounded-full p-2  border-[#651b4d]"
          >
            Create Trip
          </NavLink>
          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="text-[#651b4d] font-semibold border-2 rounded-full p-2  border-[#651b4d]"
            >
              Admin Panel
            </NavLink>
          )}
          {user?.role === "provider" && (
            <NavLink
              to="/hotel-dashboard"
              onClick={() => setMenuOpen(false)}
              className="text-[#651b4d] font-semibold border-2 rounded-full p-2  border-[#651b4d]"
            >
              Hotel Dashboard
            </NavLink>
          )}
          {(!user?.role || user?.role?.toLowerCase() === "user") && (
            <NavLink
              to="/hotel-provider"
              onClick={() => setMenuOpen(false)}
              className="text-[#651b4d] font-semibold border-2 rounded-full p-2  border-[#651b4d]"
            >
              Provider
            </NavLink>
          )}
          {(!user?.role ||
            !["admin", "provider"].includes(user?.role?.toLowerCase())) && (
            <NavLink
              to="/hotels"
              onClick={() => setMenuOpen(false)}
              className="text-[#651b4d] font-semibold border-2 rounded-full p-2  border-[#651b4d]"
            >
              Hotels
            </NavLink>
          )}
          {(!user?.role ||
            !["admin", "provider"].includes(user?.role?.toLowerCase())) && (
            <NavLink
              to="/transport"
              onClick={() => setMenuOpen(false)}
              className="text-[#651b4d] font-semibold border-2 rounded-full p-2 border-[#651b4d]"
            >
              Transport
            </NavLink>
          )}
          <NavLink
            to="/contact"
            onClick={() => setMenuOpen(false)}
            className="text-[#651b4d] font-semibold border-2 rounded-full p-2  border-[#651b4d]"
          >
            Contact
          </NavLink>
          {user && (
            <NavLink to="/my-trips">
              <Button className="cursor-pointer border-2 w-full rounded-full border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 px-5 py-2">
                My Trips
              </Button>
            </NavLink>
          )}
        </div>
      )}
      {user ? (
        <div className="flex items-center gap-4">
          {user?.role === "admin" && (
            <NavLink to="/admin/requests">
              <div className="relative text-3xl cursor-pointer">
                🔔
                {notificationCount > 0 && (
                  <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-md">
                    {notificationCount}
                  </div>
                )}
              </div>
            </NavLink>
          )}
          <div className="hidden md:flex items-center gap-3">
            <NavLink to="/my-trips">
              <Button className="cursor-pointer border-2 rounded-full border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 px-5 py-2">
                My Trips
              </Button>
            </NavLink>
          </div>
          <Popover>
            <PopoverTrigger>
              <img
                className="cursor-pointer h-[35px] w-[35px] rounded-full"
                src={user?.picture || "/user.webp"}
                alt="profile"
              />
            </PopoverTrigger>
            <PopoverContent className="w-[250px] border-2 border-[#651b4d] bg-[#fae5e5] text-[#651b4d] rounded-xl shadow-lg p-4">
              <div className="flex flex-col gap-2">
                {/* User Info */}
                <div className="border-b pb-2">
                  <h2 className="font-bold text-lg">
                    {user?.name || "Tripmind User"}
                  </h2>

                  <p className="text-sm break-all text-[#7a4b69]">
                    {user?.email}
                  </p>
                </div>

                {/* Logout */}
                <button
                  onClick={() => {
                    googleLogout();
                    toast("👋 You have been logged out.");
                    localStorage.removeItem("user");
                    localStorage.removeItem("token");
                    setUser(null);
                    navigate("/");
                  }}
                  className="mt-2 font-bold border-2 border-[#651b4d] rounded-lg py-2 hover:bg-[#651b4d] hover:text-white transition duration-300"
                >
                  Logout
                </button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      ) : (
        <Button
          className="cursor-pointer border-2 rounded-lg border-[#651b4d] text-[#651b4d] bg-[#fae5e5] hover:bg-[#651b4d] hover:text-[#fae5e5] transition duration-300 px-5 py-2"
          onClick={() => setOpenDialog(true)}
        >
          Sign In
        </Button>
      )}
      {/* google dialog for login */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="bg-white rounded-lg p-10 w-full accent-[#651b4d] sm:w-[400px] border-2 border-[#651b4d] font-semibold hover:shadow-[0_0_15px_#d391b0] ">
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
                            By continuing, I agree to the Terms of Use & Privacy
                            Policy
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
                        setOpenDialog(false); // close dialog
                        navigate("/hotel-provider");
                      }}
                      className="w-full mt-1 bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d] hover:shadow-[0_0_15px_#d391b0]"
                    >
                      🏨 Become our Hotel Partner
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
};

export default Header;

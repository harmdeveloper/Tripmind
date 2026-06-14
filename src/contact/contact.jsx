import React, { useState, useEffect  } from "react";
import { db } from "@/service/FirebaseConfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";


const Contact = () => {
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    city: "",
    country: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const validate = () => {
    let tempErrors = {};
    let isValid = true;

    if (!/^[A-Za-z]+$/.test(formData.firstName)) {
      tempErrors.firstName = "First name must contain only alphabets.";
      isValid = false;
    }

    if (!/^[A-Za-z]+$/.test(formData.lastName)) {
      tempErrors.lastName = "Last name must contain only alphabets.";
      isValid = false;
    }

    if (
      !/^[A-Za-z][A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
        formData.email
      )
    ) {
      tempErrors.email = "Enter a valid email (abc@gmail.com).";
      isValid = false;
    }

    if (!/^\d{11,}$/.test(formData.phone)) {
      tempErrors.phone = "Phone number must be at least 11 digits.";
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };
  
 const handleSubmit = async (e) => {
  e.preventDefault();

  // check if user logged in
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    toast.error("Please login first to submit feedback 🔐");
    navigate("/"); // redirect to login/home
    return;
  }

  if (!validate()) {
    setSuccess("");
    return;
  }

  try {
    await addDoc(collection(db, "Feedback"), {
  ...formData,
  rating: rating,
  userEmail: user.email,
  userName: user.name,
  createdAt: serverTimestamp(),
});

    toast.success("Thank you for your feedback 😊");

    setSuccess("Thank you! Your feedback was submitted.");

    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      city: "",
      country: "",
      phone: "",
      subject: "",
      message: "",
    });

    setErrors({});
  } catch (error) {
    console.error("Error saving feedback:", error);
    toast.error("Something went wrong. Try again later.");
  }
};

const navigate = useNavigate();

useEffect(() => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (user) {
    setFormData((prev) => ({
      ...prev,
      firstName: user?.name?.split(" ")[0] || "",
      lastName: user?.name?.split(" ")[1] || "",
      email: user?.email || "",
    }));
  }
}, []);

const [rating, setRating] = useState(5);
  
  return (
    <div className="w-full mb-4 min-h-screenbg-white flex flex-col items-center p-4">
        
        {/* header and intro */}
        <div className="w-full  text-[#651b4d] flex flex-col md:flex-row items-center md:items-start justify-center gap-10">
      <div>
      <video
        className="w-90 h-70 rounded-[20px] shadow-[0_0_15px_#d391b0]  border-4 border-[#651b4d] mt-4 object-cover"
        autoPlay
        loop
        muted
         playsInline
      >
        <source
          src="https://www.pexels.com/download/video/34338743/"
          type="video/mp4"
        />
      </video>
      </div>

      <div className="text-center mt-25 ml-10 animate__animated animate__bounceIn animate__infinite animate__slower block">
        <h1 className="text-3xl text-[#651b4d]  font-bold">
          Feel <span className="bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text">FREE</span>
        </h1>
        <h1 className="text-2xl font-semibold mt-1">To Contact Us!</h1>
        <h1 className="text-xl mt-3">
          "Your <span className="text-green-600 font-bold">Safety</span> is priceless and we treat it that 
          <span className="text-[#651b4d] font-bold"> Way</span> ."
        </h1>
      </div>
      </div>
      {/* Form Container */}
      <div className="w-full mt-10 bg-[#fae5e5] shadow-[0_0_15px_#d391b0] rounded-lg p-6 md:p-10 flex flex-col md:flex-row gap-10 text-[#651b4d]  md:px-22 ">
        {/* Left Section */}
        <div className="flex-1 h-70 w-50 max-sm:justify-center max-sm:w-60 md:mt-30">
          <h2 className="text-2xl font-semibold">
            "Your <span className="font-bold bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text ">Travel</span> experiences are priceless, we help you plan the perfect
            <span className="font-bold bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text "> Trip.</span>"
          </h2>
          <p className="text-[#651b4d] text-lg font-semibold mt-10">
           Tell us about your journeys! Share your adventures, favorite destinations, and travel tips, and let us keep helping you explore the world effortlessly.
          </p>
          <p className="mt-10 font-medium text-lg">📧  <span className="font-bold bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text ">Email:</span> harmfatima046@gmail.com</p>
          <p className="font-medium text-lg mt-1">📞<span className="font-bold bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text ">Phone: </span> +923135484121</p>
        </div>

        {/* Right Section */}
        <div className="flex-1 border-2 bg-[#fae5e5] rounded-lg shadow-[0_0_15px_#d391b0] border-[#651b4d] p-6">
          <form onSubmit={handleSubmit}>
            <p className="text-4xl  font-semibold text-center mb-6 "> <span className="font-bold bg-linear-to-r from-[#651b4d] to-[#ce1891] text-transparent bg-clip-text">Feedback</span></p>

            {success && (
              <p className="text-green-600 text-center mb-3">{success}</p>
            )}

            <div className="flex gap-2">
              <div className="w-full">
                <input
                  name="firstName"
                  type="text"
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full border p-2 rounded-md hover:shadow-[0_0_15px_#d391b0] hover:border-2 border-[#651b4d]"
                  required
                />
                {errors.firstName && (
                  <p className="text-red-500 text-xs">{errors.firstName}</p>
                )}
              </div>

              <div className="w-full">
                <input
                  name="lastName"
                  type="text"
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full border p-2 rounded-md hover:shadow-[0_0_15px_#d391b0] hover:border-2"
                  required
                />
                {errors.lastName && (
                  <p className="text-red-500 text-xs">{errors.lastName}</p>
                )}
              </div>
            </div>

            <input
              name="email"
              type="email"
              placeholder="E-mail address"
              value={formData.email}
              onChange={handleChange}
               disabled
              className="w-full border p-2 rounded-md mt-2 hover:shadow-[0_0_15px_#d391b0] hover:border-2"
              required
            />
            {errors.email && (
              <p className="text-red-500 text-xs">{errors.email}</p>
            )}

            <div className="flex gap-2 mt-2 ">
              <input
                name="country"
                type="text"
                placeholder="Country"
                value={formData.country}
                onChange={handleChange}
                className="w-1/2 border p-2 rounded-md hover:shadow-[0_0_15px_#d391b0] hover:border-2"
                required
              />

              <input
                name="city"
                type="text"
                placeholder="city"
                value={formData.city}
                onChange={handleChange}
                className="w-1/2 border p-2 rounded-md hover:shadow-[0_0_15px_#d391b0] hover:border-2"
                required
              />

            </div>
            <input
              name="phone"
              type="text"
              placeholder="Phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full border p-2 rounded-md mt-2 hover:shadow-[0_0_15px_#d391b0] hover:border-2"
              required/>
            {errors.phone && (
              <p className="text-red-500 text-xs">{errors.phone}</p>
            )}
            <label className="mt-2 block font-medium">Subject:</label>
            <select
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              required
              className="w-full border p-2 rounded-md hover:shadow-[0_0_15px_#d391b0] hover:border-2">
              <option>Review</option>
              <option> Quality</option>
              <option>Other</option>
            </select>
            <label className="mt-3 block font-medium">Rating:</label>
            <div className="flex gap-2 mt-2">
             {[1,2,3,4,5].map((star) => (
             <span key={star} onClick={() => setRating(star)}
             className={`cursor-pointer text-2xl ${ star <= rating ? "text-yellow-500" : "text-gray-300" }`}>
             ☆
            </span>))}
             </div> 
            <label className="mt-2 block font-medium ">Message:</label>
            <input
              name="message"
              type="text"
              placeholder="Message (max 100 chars)"
              value={formData.message}
              required
              onChange={handleChange}
              className="w-full border p-2 rounded-md hover:shadow-[0_0_15px_#d391b0] hover:border-2"/>
            <button
              type="submit"
              className="mt-6 w-1/2 mx-auto block bg-linear-to-r from-[#651b4d] to-[#ce1891] text-white font-medium py-2 rounded-md cursor-pointer hover:shadow-[0_0_15px_#d391b0] hover:border-2 border-[#651b4d]">
              Submit
            </button>
          </form>
        </div>
      </div>

    </div>
  );
};

export default Contact;

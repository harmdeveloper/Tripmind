import React, { useEffect, useState, useRef  } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { assets } from "../assets/assets";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { db } from "@/service/FirebaseConfig";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
  onSnapshot,
  doc, 
  updateDoc
} from "firebase/firestore";
import axios from "axios";


//
import { useNavigate } from "react-router-dom";


function HotelProvider() {
  const [hotelData, setHotelData] = useState({
    hotelName: "",
    ownerName: "",
    email: "",
    phone: "",
    password: "",
    address: "",
    city: "",
    country: "",
    mapLocation: "",
    description: "",
    pricePerNight: "",
    paymentMethod: "",
    services: [],
  });
  // const [showPassword, setShowPassword] = useState(false);
  const [images, setImages] = useState([]);
  const [cnic, setCnic] = useState(null);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
const [notifications, setNotifications] = useState([]);
const previousNotifications = useRef([]);


  const navigate = useNavigate();

  const servicesList = [
    "Free Wifi",
    "Pool",
    "Parking",
    "Breakfast",
    "AC Rooms",
    "Gym",
    "Airport Pickup",
  ];

  const handleChange = (e) => {
    setHotelData({
      ...hotelData,
      [e.target.name]: e.target.value,
    });
  };

  const handleServiceChange = (service) => {
    setHotelData((prev) => {
      const exists = prev.services.includes(service);

      return {
        ...prev,
        services: exists
          ? prev.services.filter((s) => s !== service)
          : [...prev.services, service],
      };
    });
  };

  const validate = () => {
    let tempErrors = {};
    let isValid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^03[0-9]{9}$/;

    if (!hotelData.hotelName) {
      tempErrors.hotelName = "Hotel name is required";
      isValid = false;
    }

    if (!hotelData.ownerName) {
      tempErrors.ownerName = "Owner name is required";
      isValid = false;
    }

    if (!emailRegex.test(hotelData.email)) {
      tempErrors.email = "Enter valid email";
      isValid = false;
    }

    if (!phoneRegex.test(hotelData.phone)) {
      tempErrors.phone = "Enter valid phone number";
      isValid = false;
    }

    // if (hotelData.password.length < 8) {
    //   tempErrors.password = "Password must be 8+ characters";
    //   isValid = false;
    // }

    if (!hotelData.address) {
      tempErrors.address = "Address required";
      isValid = false;
    }

    if (!hotelData.city) {
      tempErrors.city = "City required";
      isValid = false;
    }

    if (!hotelData.country) {
      tempErrors.country = "Country required";
      isValid = false;
    }

    if (!hotelData.mapLocation) {
      tempErrors.mapLocation = "Map location required";
      isValid = false;
    }

    if (!hotelData.description) {
      tempErrors.description = "Description required";
      isValid = false;
    }

    if (
      !hotelData.pricePerNight ||
      isNaN(hotelData.pricePerNight) ||(hotelData.pricePerNight) <= 0
    ) {
      tempErrors.pricePerNight = "Enter valid price";
      isValid = false;
    }

    if (!hotelData.paymentMethod) {
      tempErrors.paymentMethod = "Payment method required";
      isValid = false;
    }

    if (hotelData.services.length === 0) {
      tempErrors.services = "Select at least one service";
      isValid = false;
    }

    if (images.length === 0) {
      tempErrors.images = "Upload at least one hotel image";
      isValid = false;
    }

    if (!cnic) {
      tempErrors.cnic = "Upload CNIC image";
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    
  const currentUser = JSON.parse(localStorage.getItem("user"));
  if (!currentUser || !currentUser.uid) {
    toast.error("⚠️ Please login first to become a hotel partner");
    navigate("/", {
      state: { from: "/hotel-provider" },
    });
    return;
  }
 if (!currentUser?.uid) {
  toast.error("Please login first");
  return;
}
    if (!validate()) return;

    setLoading(true);

    try {
      // DUPLICATE EMAIL CHECK

      const q = query(
  collection(db, "hotelProviders"),
  where("uid", "==", currentUser.uid)
);

const querySnapshot = await getDocs(q);

const alreadyExists = querySnapshot.docs.some((doc) => {
  const data = doc.data();
  return data.status === "pending" || data.status === "approved";
});

if (alreadyExists) {
  toast.error("You already have a submitted request");
  setLoading(false);
  return;
}
    
      // Upload hotel images
      const imageUrls = await uploadImagesToCloudinary(images);

      // Upload CNIC
      const cnicUrl = cnic ? await uploadImageToCloudinary(cnic) : "";

      // Save in Firestore
      await addDoc(collection(db, "hotelProviders"), {
        ...hotelData,

        uid: currentUser?.uid,
        images: imageUrls,
        cnicImage: cnicUrl,
        status: "pending",
        createdAt: serverTimestamp(),
      });
     await addDoc(collection(db, "adminNotifications"), {
  type: "hotel_request",
  ownerName: hotelData.ownerName,
  hotelName: hotelData.hotelName,
  uid: currentUser.uid,
  message: `${hotelData.ownerName} submitted a request for ${hotelData.hotelName}`,
  isRead: false,
  createdAt: serverTimestamp(),
});

      toast.success("Request submitted 🏨 Wait for admin approval");

      setSuccess("Waiting for admin approval...");

      // Reset form
      setHotelData({
        hotelName: "",
        ownerName: "",
        email: "",
        password: "",
        phone: "",
        address: "",
        city: "",
        country: "",
        mapLocation: "",
        description: "",
        pricePerNight: "",
        paymentMethod: "",
        services: [],
      });

      setImages([]);
      setCnic(null);
      
    } catch (error) {
      console.log(error);
      toast.error("Upload failed");
    } finally {
      setLoading(false);
    }
  };
  
  const onImageChangeHandler = (e) => {
    const files = Array.from(e.target.files);

    // sirf image files allow
    const validImages = files.filter((file) => file.type.startsWith("image/"));

    if (validImages.length !== files.length) {
      toast.error("Only image files are allowed");
      return;
    }

    // max 5 images
    if (images.length + validImages.length > 5) {
      toast.error("Maximum 5 images allowed");
      return;
    }

    // previous + new images
    setImages((prev) => [...prev, ...validImages]);
  };

  const onCnicChangeHandler = (e) => {
    const file = e.target.files[0];
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB");
      return;
    }
    if (file && file.type.startsWith("image/")) {
      setCnic(file);
    } else {
      toast.error("Please upload image file only");
      e.target.value = "";
    }
  };

  const uploadImageToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "hotel_uploads");

    const res = await axios.post(
      "https://api.cloudinary.com/v1_1/dqe2juhwe/image/upload",
      formData,
    );

    return res.data.secure_url;
  };

  const uploadImagesToCloudinary = async (imagesArray) => {
    return await Promise.all(
      imagesArray.map((file) => uploadImageToCloudinary(file)),
    );
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };
  const replaceImage = (index, file) => {
    const updated = [...images];
    updated[index] = file;
    setImages(updated);
  };

useEffect(() => {
  const currentUser = JSON.parse(localStorage.getItem("user"));
  if (currentUser) {
    setHotelData((prev) => ({
      ...prev,
      email: currentUser.email || "",
      password: currentUser.password || "",
    }));
  }
  if (!currentUser?.uid) return;

  const q = query(
    collection(db, "userNotifications"),
    where("uid", "==", currentUser.uid)
  );

  const unsub = onSnapshot(q, (snap) => {
  const data = snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  data.sort(
    (a, b) =>
      (b.createdAt?.seconds || 0) -
      (a.createdAt?.seconds || 0)
  );

  // only show unread in UI
  const unreadOnly = data.filter((n) => !n.isRead);

  // toast logic (still works on all)
  if (previousNotifications.current.length > 0) {
    data.forEach((notification) => {
      const alreadyExists = previousNotifications.current.find(
        (item) => item.id === notification.id
      );

      if (!alreadyExists && !notification.isRead) {
        if (notification.message?.toLowerCase().includes("approved")) {
          toast.success(notification.message);
        } else if (notification.message?.toLowerCase().includes("reject")) {
          toast.error(notification.message);
        } else {
          toast.info(notification.message);
        }
      }
    });
  }

  previousNotifications.current = data;

  // 👇 ONLY UNREAD SHOW
  setNotifications(unreadOnly);
});
  return () => unsub();
}, []);

 const markAsRead = async (id) => {
  await updateDoc(doc(db, "userNotifications", id), {
    isRead: true,
  });
};


  return (
    <div className="min-h-screen flex justify-center items-center px-5 py-10 shadow-[0_0_20px_#f2b4d4] text-[#651b4d]">
      <div className="w-full max-w-2xl border-2 border-[#651b4d] p-8 rounded-2xl shadow-[0_0_20px_#f2b4d4]">
        <div className="mb-4 p-4 border rounded-xl bg-white shadow">
  <h2 className="font-bold mb-2">Notifications 🔔</h2>

 {notifications.length === 0 ? (
  <p className="text-sm text-gray-500">No notifications</p>
) : (
  notifications.map((n) => (
    <div
      key={n.id}
      className={`p-2 border-b text-sm cursor-pointer ${
        n.isRead ? "opacity-60" : "font-bold"
      }`}
      onClick={() => markAsRead(n.id)}
    >
      {n.message}
    </div>
  ))
)} 
</div>
        <h2 className="text-3xl font-bold text-center">
          <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
            {" "}
            Become a Hotel Partner{" "}
          </span>{" "}
          🏨
        </h2>

        {success && (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 p-4 rounded-lg mt-4 text-center">
            <h2 className="font-bold text-lg">Waiting For Admin Approval ⏳</h2>

            <p className="mt-2">
              Your hotel provider request has been submitted successfully.
            </p>

            <p className="text-sm mt-1">
              Please wait until admin approves your request.
            </p>
          </div>
        )}

        {/*BASIC INFO  */}
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div>
            <Input
              name="hotelName"
              placeholder="Hotel Name"
              onChange={handleChange}
            />
            {errors.hotelName && (
              <p className="text-red-500 text-xs">{errors.hotelName}</p>
            )}
          </div>

          <div>
            <Input
              name="ownerName"
              placeholder="Owner Name"
              onChange={handleChange}
            />
            {errors.ownerName && (
              <p className="text-red-500 text-xs">{errors.ownerName}</p>
            )}
          </div>

          <div>
            <Input
  name="email"
  placeholder="Email"
  value={hotelData.email}
  disabled
  className="bg-gray-100 cursor-not-allowed"
/>
            {errors.email && (
              <p className="text-red-500 text-xs">{errors.email}</p>
            )}
          </div>

          <div>
            <Input name="phone"  placeholder="Phone" onChange={handleChange} />
            {errors.phone && (
              <p className="text-red-500 text-xs">{errors.phone}</p>
            )}
          </div>

          {/* <div className="relative">
            <Input
  name="password"
  type={showPassword ? "text" : "password"}
  placeholder="Password"
  value={hotelData.password}
  disabled
  className="bg-gray-100 cursor-not-allowed pr-10"
/>
            {errors.password && (
              <p className="text-red-500 text-xs">{errors.password}</p>
            )}
            <span
              className="absolute right-3 top-1/2 -translate-y-1/3 cursor-pointer text-[#651b4d]"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div> */}
        </div>

        {/*  DETAILS*/}
        <div className="mt-6 grid grid-cols-2 gap-4">
          <Input name="address" placeholder="Address" onChange={handleChange} />
          <Input name="city"  placeholder="City" onChange={handleChange} />
          <Input name="country"  placeholder="Country" onChange={handleChange} />
          <Input
            name="mapLocation"
            placeholder="Map Location"
            onChange={handleChange}
          />
        </div>

        <textarea
          name="description"
          placeholder="Description"
          onChange={handleChange}
          className="w-full mt-4 border p-3 rounded-lg border-[#651b4d]"
        />
        {errors.description && (
          <p className="text-red-500 text-xs">{errors.description}</p>
        )}

        {/*SERVICES*/}
        <h3 className="mt-6 font-bold">Services</h3>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {servicesList.map((service) => (
            <label key={service} className="flex items-center gap-2">
              <input
                type="checkbox"
                className="accent-[#651b4d] w-4 h-4 cursor-pointer"
                onChange={() => handleServiceChange(service)}
              />
              {service}
            </label>
          ))}
        </div>
        {errors.services && (
          <p className="text-red-500 text-xs">{errors.services}</p>
        )}

        {/*PRICE*/}
        <div className="mt-4">
          <Input
            name="pricePerNight"
            placeholder="Price per night: $"
            onChange={handleChange}
          />
          {errors.pricePerNight && (
            <p className="text-red-500 text-xs">{errors.pricePerNight}</p>
          )}
        </div>

        {/*UPLOADS*/}

        <div className="mt-6 flex flex-col gap-4">
          {/* HOTEL IMAGES */}
          <div>
            <p className="font-semibold">Hotel Images (Max 5)</p>

            <div className="flex gap-3 flex-wrap mt-3">
              {/* uploaded images */}
              {images.map((img, index) => (
                <div key={index} className="relative group">
                  <img
                    src={URL.createObjectURL(img)}
                    alt="hotel"
                    className="w-[120px] h-[100px] object-cover rounded-md border border-[#651b4d]"
                  />

                  <button
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full cursor-pointer px-2 text-xs opacity-0 group-hover:opacity-100"
                  >
                    ✕
                  </button>
                  <label className="absolute bottom-1 left-1 bg-[#651b4d] text-white text-xs px-2 py-1 rounded cursor-pointer opacity-0 group-hover:opacity-100">
                    Replace
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) replaceImage(index, file);
                      }}
                    />
                  </label>
                </div>
              ))}

              {/* upload button */}
              {images.length < 5 && (
                <label htmlFor="image" className="cursor-pointer">
                  <img
                    src={assets.upload_area}
                    alt="upload"
                    className="w-[120px] h-[100px] object-cover border-2 border-dashed border-[#651b4d] rounded-md p-2 hover:scale-105 duration-200"
                  />
                </label>
              )}
            </div>

            <input
              id="image"
              type="file"
              hidden
              multiple
              onChange={onImageChangeHandler}
            />

            {errors.images && (
              <p className="text-red-500 text-xs mt-1">{errors.images}</p>
            )}
          </div>

          {/* CNIC IMAGE */}
          <div>
            <p className="font-semibold">CNIC / Business Proof</p>

            <label htmlFor="cnic" className="cursor-pointer">
              <img
                src={cnic ? URL.createObjectURL(cnic) : assets.upload_area}
                alt="cnic"
                className="w-[120px] h-[100px] object-cover border-2 border-dashed border-[#651b4d] rounded-md p-2 hover:scale-105 duration-200 "
              />
            </label>
            <input
              id="cnic"
              type="file"
              hidden
              onChange={onCnicChangeHandler}
            />

            {errors.cnic && (
              <p className="text-red-500 text-xs">{errors.cnic}</p>
            )}
          </div>
        </div>

        {/*PAYMENT*/}
        <div className="mt-6 flex-col">
          <p className="font-semibold">Payment Method</p>

          <select
            name="paymentMethod"
            onChange={handleChange}
            className="w-full border p-2 rounded-md cursor-pointer"
          >
            <option value="">Select Payment Method</option>
            <option value="Bank Account">Bank Account</option>
            <option value="JazzCash/Easypaisa">JazzCash/Easypaisa</option>
            <option value="PayPal">PayPal</option>
            <option value="Payoneer">Payoneer</option>
          </select>

          {errors.paymentMethod && (
            <p className="text-red-500 text-xs">{errors.paymentMethod}</p>
          )}
        </div>

        {/*SUBMIT*/}
        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full mt-6 bg-linear-to-r from-[#651b4d] to-[#ce1891] cursor-pointer"
        >
          {loading ? "Submitting..." : "Submit Hotel Request"}
        </Button>
      </div>
    </div>
  );
}

export default HotelProvider;

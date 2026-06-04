/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "@/service/FirebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { auth } from "@/service/FirebaseConfig";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";

export default function HotelDetails() {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviews, setReviews] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");

  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const navigate = useNavigate();

  const fetchHotel = async () => {
    const snap = await getDoc(doc(db, "hotelProviders", id));

    if (!snap.exists()) {
      toast.error("Hotel not found");
      return;
    }

    const hotelData = {
      id: snap.id,
      ...snap.data(),
    };

    setHotel(hotelData);

    // First image default selected
    if (hotelData.images?.length > 0) {
      setSelectedImage(hotelData.images[0]);
    }
  };

  useEffect(() => {
    if (!hotel?.id) return;

    const q = query(
      collection(db, "hotelReviews"),
      where("hotelId", "==", hotel.id),
    );

    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setReviews(data);
    });

    return () => unsub();
  }, [hotel?.id]);

  const submitReview = async () => {
    const user = auth.currentUser;

    if (!rating || !comment) {
      return toast.error("Please add rating & comment");
    }

    await addDoc(collection(db, "hotelReviews"), {
      hotelId: hotel.id,
      rating,
      comment,
      uid: user.uid,
      userName: user.displayName || "Anonymous",
      createdAt: new Date(),
    });

    toast.success("Review submitted");

    setRating(0);
    setComment("");
  };

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  useEffect(() => {
    fetchHotel();
  }, []);

  const mapSrc =
  hotel.mapLocation?.includes("embed")
    ? hotel.mapLocation
    : `https://www.google.com/maps?q=${hotel.city}&output=embed`;

  if (!hotel) {
    return (
      <div className="h-screen flex items-center justify-center text-[#651b4d]">
        Loading hotel details...
      </div>
    );
  }

  return (
    <div className="bg-white mt-4 mb-4 min-h-screen p-6 md:p-10 text-[#651b4d]">
      {/* <h1 className="text-center text-4xl font-bold mb-6"><span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">Hotel Details</span></h1> */}
      {/* HERO SECTION */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* LEFT IMAGES */}
        <div className="md:col-span-2">
          {/* MAIN IMAGE */}
          <div className="rounded-2xl overflow-hidden border-2 border-[#651b4d] cursor-pointer shadow-[0_0_20px_#f2b4d4]">
            <img
              src={selectedImage}
              className="w-full h-[350px] transition-all duration-300  object-cover rounded-2xl contrast-105 saturate-110"
            />
          </div>

          {/* GALLERY */}
          <div className="grid grid-cols-4 gap-2 mt-3">
            {hotel.images?.map((img, i) => (
              <img
                key={i}
                src={img}
                onClick={() => setSelectedImage(img)}
                className={`h-24 w-full object-cover border-2 cursor-pointer rounded-lg transition hover:scale-105 hover:shadow-[0_0_20px_#f2b4d4]
      ${selectedImage === img ? "border-[#fa1fb1]" : "border-[#651b4d]"}
    `}
              />
            ))}
          </div>

          {/* MAP */}
          <div className="mt-5 rounded-xl overflow-hidden border-2 border-[#651b4d] cursor-pointer hover:shadow-[0_0_20px_#f2b4d4]">
            <iframe width="100%" height="200" loading="lazy" src={mapSrc} />
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="sticky top-6 h-fit border-2 rounded-2xl border-[#651b4d] cursor-pointer p-5 hover:shadow-[0_0_20px_#f2b4d4]">
          <h1 className="text-2xl font-bold">
            <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
              {hotel.hotelName}{" "}
            </span>
          </h1>

          <p className="text-sm text-[#651b4d] mt-1">
            📍 {hotel.city}, {hotel.country}
          </p>

          <div className="mt-3 text-sm text-[#651b4d]">{hotel.description}</div>

          <h3 className="mt-3 font-semibold">
            <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
              Contact us:
            </span>
          </h3>
          <div className="text-sm text-[#651b4d]">{hotel.phone}</div>

          {/* SERVICES */}
          <div className="mt-4">
            <h3 className="font-semibold">
              <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
                Facilities
              </span>
            </h3>
            <div className="flex flex-wrap gap-2 mt-2">
              {hotel.services?.map((s, i) => (
                <span
                  key={i}
                  className="text-xs px-2 py-1 bg-pink-100 text-pink-600 rounded-full"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* PRICE */}
          <div className="mt-5">
            <p className="text-2xl font-bold text-[#ce1891]">
              ${hotel.pricePerNight}
              <span className="text-sm text-[#f829b3]"> / night</span>
            </p>
          </div>

          {/* BUTTON */}
          <Button
            className="w-full mt-5 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-2xl text-white cursor-pointer shadow-[0_0_20px_#f2b4d4] hover:border-2 border-[#651b4d]"
            onClick={() => navigate(`/booking/${hotel.id}`)}
          >
            Book Now
          </Button>
        </div>
      </div>

      {/* ROOMS SECTION */}
      <div className="mt-10">
        <h2 className="text-2xl font-bold mb-4">
          <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
            Available Rooms
          </span>
        </h2>

        <div className="grid md:grid-cols-3 gap-4">
          {hotel.rooms?.map((room) => (
            <div
              key={room.id}
              className="border-2 border-[#651b4d] rounded-xl p-4 text-[#651b4d] shadow cursor-pointer hover:shadow-[0_0_20px_#f2b4d4] transition"
            >
              {/* ROOM NAME */}
              <h3 className="font-bold text-lg">
                <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
                  {room.name}
                </span>
              </h3>

              {/* ROOM TYPE / CAPACITY */}
              <p className="text-sm mt-1 text-[#ce1891]">
                Capacity: <b>{room.capacity}</b>
              </p>

              {/* PRICE */}
              <p className="text-sm text-[#ce1891] mt-2">
                Price: <b>${room.price}</b>
              </p>

              {/* STATUS */}
              <span
                className={`text-xs px-2 py-1 rounded-full mt-2 inline-block ${
                  room.available
                    ? "bg-green-100 text-green-600"
                    : "bg-red-100 text-red-500"
                }`}
              >
                {room.available ? "Available" : "Not Available"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* REVIEWS SECTION */}
      <div className="mt-10 border-t pt-6">
        <h2 className="text-2xl font-bold mb-3">
          ⭐ Reviews ({reviews.length})
        </h2>

        {/* AVG RATING */}
        <p className="mb-4 text-[#ce1891] font-semibold">
          Average Rating: {avgRating.toFixed(1)} / 5
        </p>

        {/* INPUT BOX */}
        {auth.currentUser ? (
          <div className="border-2 border-[#651b4d] p-4 rounded-xl mb-6">
            <div className="flex gap-2 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  onClick={() => setRating(star)}
                  className={`cursor-pointer text-2xl ${
                    star <= rating ? "text-yellow-400" : "text-gray-300"
                  }`}
                >
                  ★
                </span>
              ))}
            </div>

            <textarea
              className="w-full border border-[#651b4d] p-2 rounded"
              placeholder="Write your review..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <Button
              onClick={submitReview}
              className="mt-3  text-white bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-xl cursor-pointer shadow-[0_0_20px_#f2b4d4] hover:border-2 border-[#651b4d]"
            >
              Submit Review
            </Button>
          </div>
        ) : (
          <div className="p-4 border rounded-xl text-center text-[#651b4d]">
            <p>Please login to write a review</p>

            <Button
              onClick={() => navigate("/login")}
              className="mt-2 bg-linear-to-r from-[#651b4d] to-[#fa1fb1]"
            >
              Login
            </Button>
          </div>
        )}

        {/* REVIEWS LIST */}
        <div className="grid gap-3">
          {reviews.map((r) => (
            <div key={r.id} className="border p-3 rounded-lg">
              <p className="font-bold text-sm">👤 {r.userName || "User"}</p>

              <div className="text-yellow-400">
                {"★".repeat(r.rating)}
                {"☆".repeat(5 - r.rating)}
              </div>

              <p className="text-sm mt-1">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

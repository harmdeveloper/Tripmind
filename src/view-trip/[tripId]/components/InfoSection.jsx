/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import { IoIosSend } from "react-icons/io";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import * as htmlToImage from "html-to-image";

function InfoSection({ trip }) {
  const [photo, setPhoto] = useState("/placeholder.PNG");

  useEffect(() => {
    trip && GetPlacePhoto();
  }, [trip]);

  const GetPlacePhoto = async () => {
    const location = trip?.userSelection?.location;
    if (!location) return;
    const parts = location.split(",");
    let place = parts[0].trim();
    if (/[\u0600-\u06FF]/.test(place) && parts[1]) {
      place = parts[1].trim();
    }
    try {
      const res = await fetch(
        `https://api.unsplash.com/photos/random?query=${encodeURIComponent(
          place
        )}&client_id=${import.meta.env.VITE_UNSPLASH_KEY}`
      );
      if (!res.ok) {
        console.warn("Unsplash limit reached, using LoremFlickr");
        setPhoto(
          `https://loremflickr.com/800/600/${encodeURIComponent(place)}`
        );
        return;
      }
      const data = await res.json();
      setPhoto(data?.urls?.regular || `https://loremflickr.com/800/600/${encodeURIComponent(place)}`);
    } catch (error) {
      console.error("Error fetching image:", error);
      setPhoto(`https://loremflickr.com/800/600/${encodeURIComponent(place)}`);
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Check out my TripMind travel plan ✈️",
          text: `Look at my trip to ${trip?.userSelection?.location}!`,
          url: shareUrl,
        });
      } catch (error) {
        console.log("Sharing cancelled");
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast.success("Trip link copied! Share it with friends ✨");
    }
  };

 const generateFancyPDF = async () => {
  if (!trip) return;

  toast.info("PDF is generating... please wait ⏳", { autoClose: 3000 });

  const container = document.getElementById("trip-container");
  if (!container) {
    toast.error("Could not find the container to generate PDF!");
    return;
  }

  try {
    // 1️⃣ Convert the HTML node to a PNG image (handles gradients + emojis)
    const dataUrl = await htmlToImage.toPng(container, {
      quality: 1,
      cacheBust: true,
      pixelRatio: 4, // high-res for sharp text & gradients
    });

    // 2️⃣ Create jsPDF instance
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    // Get image dimensions
    const imgProps = pdf.getImageProperties(dataUrl);
    const imgWidth = pdfWidth - 20; // 10mm margins
    const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

    let heightLeft = imgHeight;
    let position = 10;

    // 3️⃣ Add pages
    pdf.addImage(dataUrl, "PNG", 10, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight - 20;

    while (heightLeft > 0) {
      pdf.addPage();
      position = 10 - (imgHeight - heightLeft);
      pdf.addImage(dataUrl, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight - 20;
    }

    // 4️⃣ Save PDF
    pdf.save(`${trip?.userSelection?.location || "Trip"}_Trip.pdf`);

    toast.success("PDF downloaded successfully! ✅", { autoClose: 2500 });
  } catch (error) {
    console.error("PDF generation failed:", error);
    toast.error("Failed to generate PDF ❌");
  }
};

  return (
    <div>
      <img
        id="trip-photo"
        className="w-full h-[380px] object-cover rounded-xl bg-[#fae5e5] border-2 border-[#b10e7d]"
        src={photo}
        alt={trip?.userSelection?.location}
        onError={(e) => {
          if (!e.target.dataset.fallback1) {
            e.target.dataset.fallback1 = "true";
            e.target.src = `https://loremflickr.com/800/600/${encodeURIComponent(trip?.userSelection?.location)}`;
          } else {
            e.target.src = "/placeholder.PNG";
          }
        }}
      />
      <div className="flex justify-between items-center">
        <div className="my-5 flex flex-col gap-2">
          <h2 className="font-bold text-3xl">
            <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
              {trip?.userSelection?.location}
            </span>
          </h2>
          <div className="flex gap-5">
            <h2 className="p-1 px-3 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-full text-[#ffff] font-semibold text-xs md:text-sm cursor-pointer">
              📅 {trip?.userSelection?.NoOfDays} Day
            </h2>
            <h2 className="p-1 px-3 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-full text-[#ffff] font-semibold text-xs md:text-sm cursor-pointer">
              💸 {trip?.userSelection?.budget} Budget
            </h2>
            <h2 className="p-1 px-3 bg-linear-to-r from-[#651b4d] to-[#fa1fb1] rounded-full text-[#ffff] font-semibold text-xs md:text-sm cursor-pointer">
              🥂 No of Travelers: {trip?.userSelection?.travelers}
            </h2>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleShare}
            className="bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d]  hover:shadow-[0_0_15px_#d391b0]"
          >
            <IoIosSend />
          </Button>
          <Button
            onClick={generateFancyPDF}
            className="bg-linear-to-r from-[#651b4d] to-[#ce1891] rounded-lg cursor-pointer hover:border-2 border-[#651b4d] hover:shadow-[0_0_15px_#d391b0] ml-2"
          >
            Download PDF
          </Button>
        </div>
      </div>
    </div>
  );
}

export default InfoSection;
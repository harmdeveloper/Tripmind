/* eslint-disable react-hooks/exhaustive-deps */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AI_PROMPT,
  SelectBudgetOptions,
  SelectTravelesList,
} from "@/constants/option";
import React, { useEffect, useState } from "react";
import LocationInput from "@/components/ui/LocationInput";
import { toast } from "react-toastify";
import { chatSession } from "@/service/AiModal";
import { db } from "@/service/FirebaseConfig";
import { doc, setDoc } from "firebase/firestore";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useNavigate } from "react-router-dom";

function CreateTrip() {
  //to save selected options
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  //for navigation
  const navigate = useNavigate();
  //input change
  const HandleInputChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  //shows effect
  useEffect(() => {
     //check user login
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) {
        toast.error("🔒 Please login first to access Create Trip");
    navigate("/", { replace: true });
      return;
    }
    console.log("formData:", formData);
  }, []);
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
        toast.error("🚨 Server down , please try again later.");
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

    </div>
  );
}

export default CreateTrip;

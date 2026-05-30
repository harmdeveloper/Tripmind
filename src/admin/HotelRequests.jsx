/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import { db } from "@/service/FirebaseConfig";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp,
  query,
  where,
} from "firebase/firestore";
import { toast } from "react-toastify";

function HotelRequest() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewImage, setPreviewImage] = useState(null);
  const [filter, setFilter] = useState("pending");

  // FETCH REQUESTS
  const fetchRequests = async () => {
    setLoading(true);

    try {
      const snap = await getDocs(collection(db, "hotelProviders"));

      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      data.sort(
  (a, b) =>
    (b.createdAt?.seconds || 0) -
    (a.createdAt?.seconds || 0)
);

      setRequests(data);
    } catch (error) {
      toast.error("Failed to fetch requests");
    } finally {
      setLoading(false);
    }
  };
  // APPROVE
  const approveProvider = async (request) => {
  try {
    await updateDoc(doc(db, "hotelProviders", request.id), {
      status: "approved",
    });

    if (request.uid) {
      await updateDoc(doc(db, "Users", request.uid), {
        role: "provider",
      });
    }

    await addDoc(collection(db, "userNotifications"), {
       uid: request.uid,
      type: "hotel_request",
       message: `🎉 Congratulations! Your hotel request for ${request.hotelName} has been approved.`,
      isRead: false,
      createdAt: serverTimestamp(),
    });

    toast.success("Request Approved");
    fetchRequests();
  } catch (error) {
    toast.error("Error approving request");
  }
};
  // REJECT
  const rejectProvider = async (request) => {
  try {
    await updateDoc(doc(db, "hotelProviders", request.id), {
      status: "rejected",
    });
    await addDoc(collection(db, "userNotifications"), {
       uid: request.uid,
      type: "hotel_request",
       message: `❌ Sorry! Your hotel request for ${request.hotelName} has been rejected.`,
      isRead: false,
      createdAt: serverTimestamp(),
    });

    toast.error("Request Rejected");
    fetchRequests();
  } catch (error) {
    toast.error("Error rejecting request");
  }
};

 const markAdminNotificationsRead = async () => {
  const q = query(
    collection(db, "adminNotifications"),
    where("isRead", "==", false)
  );

  const snap = await getDocs(q);

  snap.forEach(async (item) => {
    await updateDoc(
      doc(db, "adminNotifications", item.id),
      {
        isRead: true,
      }
    );
  });
};

  useEffect(() => {
    fetchRequests();
    markAdminNotificationsRead();
  }, []);

  if (loading) {
    return (
      <h2 className="text-xl text-[#651b4d] font-bold p-6">
        Loading...
      </h2>
    );
  }

  const filteredRequests = requests.filter((req) => req.status === filter);

  return (
    <div className="p-6 min-h-screen text-[#651b4d] bg-white">

      {/* TITLE */}
      <h1 className="text-2xl font-bold mb-4">
        <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
          Hotel Requests Management
        </span>
      </h1>

      {/* FILTER BUTTONS */}
      <div className="flex gap-3 mb-6 flex-wrap">

        <button
          onClick={() => setFilter("pending")}
          className={`px-4 py-2 rounded-full cursor-pointer ${
            filter === "pending"
              ? "bg-yellow-500 text-white"
              : "border border-yellow-500 text-yellow-600"
          }`}
        >
          Pending
        </button>

        <button
          onClick={() => setFilter("approved")}
          className={`px-4 py-2 rounded-full cursor-pointer ${
            filter === "approved"
              ? "bg-green-500 text-white"
              : "border border-green-500 text-green-600"
          }`}
        >
          Accepted
        </button>

        <button
          onClick={() => setFilter("rejected")}
          className={`px-4 py-2 rounded-full cursor-pointer ${
            filter === "rejected"
              ? "bg-red-500 text-white"
              : "border border-red-500 text-red-600"
          }`}
        >
          Rejected
        </button>

      </div>

      {/* EMPTY */}
      {filteredRequests.length === 0 && (
        <p className="text-center text-gray-500">
          No {filter} requests found
        </p>
      )}

      {/* LIST */}
      <div className="grid gap-6">
        {filteredRequests.map((req) => (
          <div
            key={req.id}
            className="bg-white border border-[#651b4d] rounded-2xl p-5 shadow-lg"
          >

            <div className="flex flex-col lg:flex-row justify-between gap-6">

              {/* LEFT */}
              <div className="lg:w-1/2">

                <h2 className="text-xl font-bold mb-3">
                  <span className="bg-linear-to-r from-[#651b4d] to-[#fa1fb1] bg-clip-text text-transparent">
                    {req.hotelName}
                  </span>
                </h2>

                <p>
                    <span className="font-bold">Owner:</span> {req.ownerName}
                  </p>

                  <p>
                    <span className="font-bold">Email:</span> {req.email}
                  </p>

                  <p>
                    <span className="font-bold">City:</span> {req.city}
                  </p>

                  <p>
                    <span className="font-bold">Country:</span> {req.country}
                  </p>

                  <p>
                    <span className="font-bold">Address:</span> {req.address}
                  </p>

                  <p>
                    <span className="font-bold">Payment Method:</span> {req.paymentMethod}
                  </p>

                  <p>
                    <span className="font-bold">Phone:</span> {req.phone}
                  </p>

                  <p>
                    <span className="font-bold">Price per night:</span> {req.pricePerNight}
                  </p>

                  <p>
                    <span className="font-bold">Services:</span> {req.services.join(", ")}
                  </p>


                <p className="mt-2">
                  <b>Status:</b>{" "}
                  <span
                    className={`px-3 py-1 rounded-full text-white text-sm ${
                      req.status === "approved"
                        ? "bg-green-500"
                        : req.status === "rejected"
                        ? "bg-red-500"
                        : "bg-yellow-500"
                    }`}
                  >
                    {req.status}
                  </span>
                </p>

              </div>

              {/* IMAGES */}
              <div className="lg:w-1/2">

                <h3 className="font-bold mb-2">Hotel Images</h3>

                <div className="flex flex-wrap gap-2">

                  {req.images?.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      onClick={() => setPreviewImage(img)}
                      className="w-24 h-24 object-cover rounded-lg cursor-pointer border hover:scale-105 transition"
                    />
                  ))}

                </div>
                 {/* CNIC FIX ADDED */}
                {req.cnicImage && (
                  <div className="mt-3">
                    <p className="font-bold mb-1">Bussiness Proof:</p>
                    <img
                      src={req.cnicImage}
                      onClick={() => setPreviewImage(req.cnicImage)}
                      className="w-40 h-24 object-cover border rounded-lg cursor-pointer hover:scale-105 transition"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* BUTTONS */}
            {req.status === "pending" && (
              <div className="flex gap-3 mt-6 justify-center">

                <button
                  onClick={() => approveProvider(req)}
                  className="bg-green-500 text-white px-5 py-2 rounded-xl cursor-pointer"
                >
                  Accept
                </button>

                <button
                  onClick={() => rejectProvider(req)}
                  className="bg-red-500 text-white px-5 py-2 rounded-xl cursor-pointer"
                >
                  Reject
                </button>

              </div>
            )}

          </div>
        ))}
      </div>

      {/* PREVIEW */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            className="max-w-[90%] max-h-[90vh] rounded-xl border-4 border-white"
          />
        </div>
      )}

    </div>
  );
}

export default HotelRequest;
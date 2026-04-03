import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import MainLayout from "../layouts/MainLayout";

export default function Payment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchBooking = async () => {
      const bookingRef = doc(db, "bookings", bookingId);
      const bookingSnap = await getDoc(bookingRef);

      if (bookingSnap.exists()) {
        setBooking({ id: bookingSnap.id, ...bookingSnap.data() });
      }

      setLoading(false);
    };

    fetchBooking();
  }, [bookingId]);

  const handlePayment = async () => {
    await updateDoc(doc(db, "bookings", bookingId), {
      status: "paid",
    });

    setSuccess(true);

    // Auto redirect after 3 seconds
    setTimeout(() => {
      navigate("/dashboard");
    }, 3000);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="p-10 text-center">Loading payment...</div>
      </MainLayout>
    );
  }

  if (!booking) {
    return (
      <MainLayout>
        <div className="p-10 text-center">Booking not found</div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-6 py-16">

        {!success ? (
          <>
            <h2 className="text-4xl font-bold mb-10">
              Complete Your Payment
            </h2>

            <div className="bg-white p-8 rounded-3xl shadow-xl">

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3">
                  Booking Summary
                </h3>

                <p><strong>Seats:</strong> {booking.seats.join(", ")}</p>

                <div className="mt-4">
                  <strong>Menu:</strong>
                  {booking.menu.map((item, index) => (
                    <div key={index} className="flex justify-between mt-1">
                      <span>{item.name}</span>
                      <span>₹{item.price}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 text-2xl font-bold text-orange-600">
                  Total Amount: ₹{booking.menuTotal}
                </div>
              </div>

              <button
                onClick={handlePayment}
                className="mt-8 w-full py-4 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition text-lg font-semibold shadow-lg"
              >
                Pay Now
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center animate-fadeIn">

            <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mb-6 animate-scaleUp">
              <svg
                className="w-12 h-12 text-green-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <h2 className="text-3xl font-bold text-green-600 mb-2">
              Payment Successful!
            </h2>

            <p className="text-gray-600">
              Your booking has been confirmed.
            </p>

            <p className="mt-2 text-sm text-gray-500">
              Redirecting to dashboard...
            </p>
          </div>
        )}

      </div>
    </MainLayout>
  );
}
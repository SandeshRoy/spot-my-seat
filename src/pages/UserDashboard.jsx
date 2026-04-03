import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import MainLayout from "../layouts/MainLayout";

export default function UserDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "bookings"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));

      setBookings(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  if (loading) {
    return (
      <MainLayout>
        <div className="p-10 text-center">
          Loading bookings...
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="px-6 py-10">
        <h2 className="text-3xl font-bold mb-8">
          My Bookings
        </h2>

        {bookings.length === 0 && (
          <p className="text-gray-500">
            You have no bookings yet.
          </p>
        )}

        <div className="space-y-6">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white p-6 rounded-xl shadow-md"
            >
              <p className="font-semibold">
                Restaurant ID: {booking.restaurantId}
              </p>

              <p className="mt-2">
                Seats: {booking.seats.join(", ")}
              </p>

              <p className="mt-2 text-gray-500 text-sm">
                Booked At:{" "}
                {booking.createdAt?.toDate
                  ? booking.createdAt.toDate().toLocaleString()
                  : "Pending"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
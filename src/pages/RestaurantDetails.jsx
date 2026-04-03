import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import MainLayout from "../layouts/MainLayout";

export default function RestaurantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);

  useEffect(() => {
    const fetchRestaurant = async () => {
      const docRef = doc(db, "restaurants", id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setRestaurant({ id: docSnap.id, ...docSnap.data() });
      }
    };

    fetchRestaurant();
  }, [id]);

  const handleCheckAvailability = () => {
    if (!date || !time) {
      alert("Please select date and time");
      return;
    }

    navigate(`/restaurants/${id}/seats`, {
      state: {
        bookingDate: date,
        bookingTime: time,
        guests,
      },
    });
  };

  if (!restaurant) {
    return (
      <MainLayout>
        <div className="p-10 text-center">Loading...</div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-6 py-12">

        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-80 object-cover rounded-3xl shadow-xl"
        />

        <h2 className="text-4xl font-bold mt-8">
          {restaurant.name}
        </h2>

        <p className="mt-4 text-gray-600">
          {restaurant.description}
        </p>

        {/* 🔥 Booking Card */}
        <div className="mt-10 bg-white p-8 rounded-3xl shadow-xl">

          <h3 className="text-2xl font-semibold mb-6">
            Book a Table
          </h3>

          <div className="grid md:grid-cols-3 gap-6">

            {/* Date */}
            <div>
              <label className="block mb-2 font-medium">
                Select Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Time */}
            <div>
              <label className="block mb-2 font-medium">
                Select Time
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Guests */}
            <div>
              <label className="block mb-2 font-medium">
                Guests
              </label>
              <select
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-orange-500"
              >
                {[1,2,3,4,5,6,7,8].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? "Person" : "People"}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <button
            onClick={handleCheckAvailability}
            className="mt-8 w-full py-4 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition text-lg font-semibold shadow-lg"
          >
            Check Availability
          </button>

        </div>

      </div>
    </MainLayout>
  );
}
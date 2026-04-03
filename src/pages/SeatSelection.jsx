import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import {
  collection,
  onSnapshot,
  doc,
  runTransaction,
  addDoc,
  serverTimestamp,
  getDocs,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import MainLayout from "../layouts/MainLayout";

export default function SeatSelection() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // 🔥 Booking Info
  const bookingDate = location.state?.bookingDate;
  const bookingTime = location.state?.bookingTime;
  const guests = Number(location.state?.guests || 2);

  // 🔥 States
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedMenu, setSelectedMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔥 Real-time seat listener
  useEffect(() => {
    const seatsRef = collection(db, "restaurants", id, "seats");

    const unsubscribe = onSnapshot(seatsRef, (snapshot) => {
      const data = snapshot.docs.map((doc, index) => ({
        id: doc.id,
        ...doc.data(),
        size: index % 3 === 0 ? 2 : index % 3 === 1 ? 4 : 6,
      }));

      setSeats(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id]);

  // 🔥 Fetch menu
  useEffect(() => {
    const fetchMenu = async () => {
      const menuRef = collection(db, "restaurants", id, "menu");
      const snapshot = await getDocs(menuRef);

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setMenuItems(data);
    };

    fetchMenu();
  }, [id]);

  // 🔥 Toggle seat
  const toggleSeat = (seat) => {
    if (seat.isBooked || seat.size < guests) return;

    setSelectedSeats((prev) =>
      prev.includes(seat.id)
        ? prev.filter((s) => s !== seat.id)
        : [...prev, seat.id]
    );
  };

  // 🔥 Toggle menu item
  const toggleMenuItem = (item) => {
    setSelectedMenu((prev) =>
      prev.find((i) => i.id === item.id)
        ? prev.filter((i) => i.id !== item.id)
        : [...prev, item]
    );
  };

  const menuTotal = selectedMenu.reduce(
    (sum, item) => sum + item.price,
    0
  );

  // 🔥 Confirm booking
  const confirmBooking = async () => {
    if (!user) {
      alert("Please login first");
      return;
    }

    if (!bookingDate || !bookingTime) {
      alert("Booking date/time missing");
      return;
    }

    if (selectedSeats.length === 0) {
      alert("Select at least one table");
      return;
    }

    try {
      await runTransaction(db, async (transaction) => {
        const seatRefs = selectedSeats.map((seatId) =>
          doc(db, "restaurants", id, "seats", seatId)
        );

        const seatDocs = await Promise.all(
          seatRefs.map((ref) => transaction.get(ref))
        );

        seatDocs.forEach((seatDoc) => {
          if (!seatDoc.exists()) {
            throw new Error("Seat does not exist");
          }

          if (seatDoc.data().isBooked) {
            throw new Error("Seat already booked");
          }
        });

        seatRefs.forEach((ref) =>
          transaction.update(ref, { isBooked: true })
        );
      });

      const bookingRef = await addDoc(collection(db, "bookings"), {
        userId: user.uid,
        userEmail: user.email,
        restaurantId: id,
        seats: selectedSeats,
        guests,
        bookingDate,
        bookingTime,
        menu: selectedMenu,
        menuTotal,
        createdAt: serverTimestamp(),
        status: "pending",
      });

      navigate(`/payment/${bookingRef.id}`);
    } catch (error) {
      alert(error.message || "Booking failed");
    }
  };

  const getColor = (seat) => {
    if (seat.isBooked) return "bg-red-500";
    if (selectedSeats.includes(seat.id))
      return "bg-yellow-400 text-black";
    if (seat.size < guests)
      return "bg-gray-300 text-gray-500 cursor-not-allowed";
    return "bg-green-500";
  };

  const getTableSize = (size) => {
    if (size === 2) return "w-16 h-16";
    if (size === 4) return "w-24 h-24";
    return "w-32 h-20";
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="p-16 text-center text-xl">
          Loading restaurant layout...
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="px-6 py-12 max-w-7xl mx-auto">

        <h2 className="text-4xl font-bold mb-6">
          Select Your Table
        </h2>

        {/* Booking Info */}
        <div className="mb-10 bg-white p-6 rounded-3xl shadow-lg grid md:grid-cols-3 gap-6 text-gray-700">
          <div>
            <p className="text-sm text-gray-500">Date</p>
            <p className="font-semibold">{bookingDate}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Time</p>
            <p className="font-semibold">{bookingTime}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Guests</p>
            <p className="font-semibold">{guests} People</p>
          </div>
        </div>

        {/* 🔥 MENU SECTION */}
        <div className="mb-10 bg-white p-6 rounded-3xl shadow-xl">
          <h3 className="text-2xl font-semibold mb-6">
            Select Menu
          </h3>

          <div className="grid md:grid-cols-2 gap-4">
            {menuItems.map((item) => {
              const selected = selectedMenu.find(
                (i) => i.id === item.id
              );

              return (
                <div
                  key={item.id}
                  onClick={() => toggleMenuItem(item)}
                  className={`p-4 rounded-xl border cursor-pointer transition ${
                    selected
                      ? "border-orange-500 bg-orange-50"
                      : "hover:border-gray-400"
                  }`}
                >
                  <div className="flex justify-between">
                    <span>{item.name}</span>
                    <span>₹{item.price}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floor Layout */}
        <div className="bg-gradient-to-br from-gray-100 to-gray-200 p-20 rounded-3xl shadow-inner">
          <div className="grid grid-cols-3 gap-y-20 gap-x-24 justify-items-center">
            {seats.map((seat) => (
              <div
                key={seat.id}
                className="relative"
                onClick={() =>
                  seat.size >= guests && toggleSeat(seat)
                }
              >
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-4 h-4 bg-gray-400 rounded-full"></div>
                <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-4 h-4 bg-gray-400 rounded-full"></div>
                <div className="absolute -left-5 top-1/2 -translate-y-1/2 w-4 h-4 bg-gray-400 rounded-full"></div>
                <div className="absolute -right-5 top-1/2 -translate-y-1/2 w-4 h-4 bg-gray-400 rounded-full"></div>

                <div
                  className={`${getTableSize(
                    seat.size
                  )} ${getColor(seat)} rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-2xl transition transform hover:scale-110 ${
                    seat.isBooked &&
                    "opacity-70 cursor-not-allowed hover:scale-100"
                  }`}
                >
                  {seat.seatNumber || seat.number}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Menu Summary */}
        <div className="mt-12 bg-white p-8 rounded-3xl shadow-xl">
          <h3 className="text-xl font-semibold mb-4">
            Selected Menu
          </h3>

          {selectedMenu.length === 0 && (
            <p className="text-gray-500">No menu selected</p>
          )}

          {selectedMenu.map((item) => (
            <div key={item.id} className="flex justify-between mb-2">
              <span>{item.name}</span>
              <span>₹{item.price}</span>
            </div>
          ))}

          <div className="mt-6 font-bold text-lg">
            Menu Total: ₹{menuTotal}
          </div>
        </div>

        <button
          onClick={confirmBooking}
          className="mt-12 w-full py-4 bg-orange-500 text-white rounded-2xl hover:bg-orange-600 transition shadow-xl text-lg font-semibold"
        >
          Proceed to Payment
        </button>

      </div>
    </MainLayout>
  );
}
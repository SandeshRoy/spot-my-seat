import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
  orderBy
} from "firebase/firestore";
import { db } from "../firebase";
import MainLayout from "../layouts/MainLayout";

export default function AdminDashboard() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  const [seats, setSeats] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [newSeatNumber, setNewSeatNumber] = useState("");
  const [newMenuName, setNewMenuName] = useState("");
  const [newMenuPrice, setNewMenuPrice] = useState("");

  const [totalBookings, setTotalBookings] = useState(0);
  const [totalSeatsBooked, setTotalSeatsBooked] = useState(0);
  const [uniqueUsers, setUniqueUsers] = useState(0);

  // =====================
  // Fetch Restaurants
  // =====================
  useEffect(() => {
    const fetchRestaurants = async () => {
      const snapshot = await getDocs(collection(db, "restaurants"));
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRestaurants(data);
    };

    fetchRestaurants();
  }, []);

  // =====================
  // Real-time Seats
  // =====================
  useEffect(() => {
    if (!selectedRestaurant) return;

    const seatsRef = collection(
      db,
      "restaurants",
      selectedRestaurant,
      "seats"
    );

    const unsubscribe = onSnapshot(seatsRef, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setSeats(data);
    });

    return () => unsubscribe();
  }, [selectedRestaurant]);

  // =====================
  // Real-time Menu
  // =====================
  useEffect(() => {
    if (!selectedRestaurant) return;

    const menuRef = collection(
      db,
      "restaurants",
      selectedRestaurant,
      "menu"
    );

    const unsubscribe = onSnapshot(menuRef, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMenuItems(data);
    });

    return () => unsubscribe();
  }, [selectedRestaurant]);

  // =====================
  // Real-time Bookings + Analytics
  // =====================
  useEffect(() => {
    if (!selectedRestaurant) return;

    const q = query(
      collection(db, "bookings"),
      where("restaurantId", "==", selectedRestaurant),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setBookings(data);

      setTotalBookings(data.length);

      const seatsCount = data.reduce(
        (sum, booking) => sum + booking.seats.length,
        0
      );
      setTotalSeatsBooked(seatsCount);

      const usersSet = new Set(data.map((b) => b.userId));
      setUniqueUsers(usersSet.size);
    });

    return () => unsubscribe();
  }, [selectedRestaurant]);

  // =====================
  // Seat Management
  // =====================
  const addSeat = async () => {
    if (!newSeatNumber || !selectedRestaurant) return;

    await addDoc(
      collection(db, "restaurants", selectedRestaurant, "seats"),
      {
        seatNumber: newSeatNumber,
        booked: false,
      }
    );

    setNewSeatNumber("");
  };

  const deleteSeat = async (seatId) => {
    await deleteDoc(
      doc(db, "restaurants", selectedRestaurant, "seats", seatId)
    );
  };

  // =====================
  // Menu Management
  // =====================
  const addMenuItem = async () => {
    if (!newMenuName || !newMenuPrice || !selectedRestaurant)
      return;

    await addDoc(
      collection(
        db,
        "restaurants",
        selectedRestaurant,
        "menu"
      ),
      {
        name: newMenuName,
        price: Number(newMenuPrice),
      }
    );

    setNewMenuName("");
    setNewMenuPrice("");
  };

  const deleteMenuItem = async (menuId) => {
    await deleteDoc(
      doc(
        db,
        "restaurants",
        selectedRestaurant,
        "menu",
        menuId
      )
    );
  };

  return (
    <MainLayout>
      <div className="px-6 py-10">
        <h2 className="text-3xl font-bold mb-8">
          Admin Dashboard
        </h2>

        {/* Restaurant Selection */}
        <div className="mb-10">
          <h3 className="text-xl font-semibold mb-4">
            Select Restaurant
          </h3>

          <div className="flex flex-wrap gap-4">
            {restaurants.map((restaurant) => (
              <button
                key={restaurant.id}
                onClick={() =>
                  setSelectedRestaurant(restaurant.id)
                }
                className={`px-4 py-2 rounded-lg ${
                  selectedRestaurant === restaurant.id
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200"
                }`}
              >
                {restaurant.name}
              </button>
            ))}
          </div>
        </div>

        {selectedRestaurant && (
          <>
            {/* Seat Management */}
            <div>
              <h3 className="text-xl font-semibold mb-4">
                Manage Seats
              </h3>

              <input
                type="text"
                placeholder="Seat Number (e.g., A1)"
                value={newSeatNumber}
                onChange={(e) =>
                  setNewSeatNumber(e.target.value)
                }
                className="p-3 border rounded-lg mr-4"
              />

              <button
                onClick={addSeat}
                className="px-5 py-3 bg-green-600 text-white rounded-lg"
              >
                Add Seat
              </button>

              <div className="grid grid-cols-4 gap-4 mt-6">
                {seats.map((seat) => (
                  <div
                    key={seat.id}
                    className="bg-white p-4 rounded-lg shadow flex justify-between items-center"
                  >
                    <span>
                      {seat.seatNumber}
                      {seat.booked && (
                        <span className="text-red-500 text-sm ml-2">
                          (Booked)
                        </span>
                      )}
                    </span>

                    <button
                      onClick={() =>
                        deleteSeat(seat.id)
                      }
                      className="text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Menu Management */}
            <div className="mt-16">
              <h3 className="text-xl font-semibold mb-4">
                Manage Menu
              </h3>

              <input
                type="text"
                placeholder="Item Name"
                value={newMenuName}
                onChange={(e) =>
                  setNewMenuName(e.target.value)
                }
                className="p-3 border rounded-lg mr-4"
              />

              <input
                type="number"
                placeholder="Price"
                value={newMenuPrice}
                onChange={(e) =>
                  setNewMenuPrice(e.target.value)
                }
                className="p-3 border rounded-lg mr-4"
              />

              <button
                onClick={addMenuItem}
                className="px-5 py-3 bg-purple-600 text-white rounded-lg"
              >
                Add Menu Item
              </button>

              <div className="grid grid-cols-2 gap-4 mt-6">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-4 rounded-lg shadow flex justify-between items-center"
                  >
                    <span>
                      {item.name} - ₹{item.price}
                    </span>

                    <button
                      onClick={() =>
                        deleteMenuItem(item.id)
                      }
                      className="text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Analytics */}
            <div className="mt-16">
              <h3 className="text-xl font-semibold mb-6">
                Analytics
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-white p-6 rounded-xl shadow text-center">
                  <p className="text-gray-500 text-sm">
                    Total Bookings
                  </p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">
                    {totalBookings}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow text-center">
                  <p className="text-gray-500 text-sm">
                    Total Seats Booked
                  </p>
                  <p className="text-3xl font-bold text-green-600 mt-2">
                    {totalSeatsBooked}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow text-center">
                  <p className="text-gray-500 text-sm">
                    Unique Users
                  </p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">
                    {uniqueUsers}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}
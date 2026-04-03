import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    const restaurantsRef = collection(db, "restaurants");

    const unsubscribe = onSnapshot(restaurantsRef, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setRestaurants(data);
    });

    return () => unsubscribe();
  }, []);

  // 🔥 Extract unique categories dynamically
  const categories = [
    "All",
    ...new Set(restaurants.map((r) => r.category)),
  ];

  // 🔥 Filter restaurants
  const filteredRestaurants =
    selectedCategory === "All"
      ? restaurants
      : restaurants.filter(
          (r) => r.category === selectedCategory
        );

  return (
    <MainLayout>
     <div className="px-8 lg:px-16 xl:px-24 py-16 w-full">
        <h1 className="text-4xl font-bold text-center mb-10">
          Discover Restaurants
        </h1>

        {/* ================= CATEGORY FILTER ================= */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() =>
                setSelectedCategory(category)
              }
              className={`px-5 py-2 rounded-full font-medium transition ${
                selectedCategory === category
                  ? "bg-orange-500 text-white shadow-lg"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* ================= RESTAURANT GRID ================= */}
        {filteredRestaurants.length === 0 && (
          <p className="text-center text-gray-500">
            No restaurants found.
          </p>
        )}

        <div className="grid gap-10 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
          {filteredRestaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              onClick={() =>
                navigate(`/restaurants/${restaurant.id}`)
              }
              className="group cursor-pointer"
            >
              <div className="relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300">

                {/* Image */}
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  className="w-full h-64 xl:h-72 object-cover group-hover:scale-110 transition duration-500"
                />

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>

                {/* Category Badge */}
                <span className="absolute top-4 right-4 bg-white/90 text-orange-600 text-xs font-semibold px-3 py-1 rounded-full shadow">
                  {restaurant.category}
                </span>

                {/* Content */}
                <div className="absolute bottom-0 p-5 text-white">
                  <h2 className="text-lg font-semibold">
                    {restaurant.name}
                  </h2>

                  <p className="text-sm text-gray-200 mt-1 line-clamp-2">
                    {restaurant.description}
                  </p>
                </div>
              </div>

              <button className="mt-4 w-full py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition">
                View Details
              </button>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
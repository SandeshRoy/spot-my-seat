import { useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";

export default function Home() {
  const navigate = useNavigate();

  const categories = [
    "Arabic",
    "Italian",
    "Indian",
    "Chinese",
    "Japanese",
    "Mexican",
  ];

  return (
    <MainLayout>
      {/* ================= HERO SECTION ================= */}
      <section className="relative h-[85vh] flex items-center justify-center text-center text-white">
        <img
          src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600"
          alt="Restaurant"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60"></div>

        <div className="relative z-10 px-6">
          <h1 className="text-5xl font-bold mb-6">
            Book Your Perfect Dining Experience
          </h1>
          <p className="text-lg mb-8 max-w-2xl mx-auto">
            Discover top restaurants, reserve seats instantly,
            and enjoy premium cuisine from around the world.
          </p>

          <button
            onClick={() => navigate("/restaurants")}
            className="px-8 py-3 bg-orange-500 hover:bg-orange-600 rounded-lg text-lg font-semibold transition"
          >
            Explore Restaurants
          </button>
        </div>
      </section>

      {/* ================= CATEGORY SECTION ================= */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-10">
          Explore By Cuisine
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((category) => (
            <div
              key={category}
              onClick={() => navigate("/restaurants")}
              className="bg-white rounded-xl shadow hover:shadow-xl transition p-6 text-center cursor-pointer"
            >
              <h3 className="font-semibold text-lg">
                {category}
              </h3>
            </div>
          ))}
        </div>
      </section>

      {/* ================= WHY CHOOSE US ================= */}
      <section className="bg-gray-100 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Choose Spot My Seat?
          </h2>

          <div className="grid md:grid-cols-3 gap-10 text-center">
            <div>
              <h3 className="font-semibold text-xl mb-3">
                Real-Time Seat Booking
              </h3>
              <p className="text-gray-600">
                Instantly see available seats and book without delays.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-xl mb-3">
                Premium Restaurants
              </h3>
              <p className="text-gray-600">
                Explore top-rated restaurants from multiple cuisines.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-xl mb-3">
                Fast & Secure
              </h3>
              <p className="text-gray-600">
                Safe authentication and seamless booking process.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CALL TO ACTION ================= */}
      <section className="py-16 text-center bg-orange-500 text-white">
        <h2 className="text-3xl font-bold mb-6">
          Ready To Reserve Your Seat?
        </h2>

        <button
          onClick={() => navigate("/restaurants")}
          className="px-8 py-3 bg-white text-orange-600 font-semibold rounded-lg hover:bg-gray-100 transition"
        >
          Book Now
        </button>
      </section>
    </MainLayout>
  );
}
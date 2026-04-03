import { db } from "./firebase";
import { collection, addDoc } from "firebase/firestore";

const categoryImages = {
  Arabic: "https://images.unsplash.com/photo-1604908176997-431dd6a9e0c0?w=800",
  Italian: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=800",
  Indian: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800",
  Chinese: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800",
  Japanese: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800",
  Mexican: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800",
  Thai: "https://images.unsplash.com/photo-1562565652-a0d8b4d28f6f?w=800",
  American: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800",
  French: "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800",
  Mediterranean: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800"
};

const menuImages = {
  Arabic: "https://images.unsplash.com/photo-1604908177522-472c3b82a4d1?w=600",
  Italian: "https://images.unsplash.com/photo-1601924928584-3f5a0e6f7f3c?w=600",
  Indian: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600",
  Chinese: "https://images.unsplash.com/photo-1601315488950-3b5047998b38?w=600",
  Japanese: "https://images.unsplash.com/photo-1553621042-f6e147245754?w=600",
  Mexican: "https://images.unsplash.com/photo-1617196034738-26c5c1e75b27?w=600",
  Thai: "https://images.unsplash.com/photo-1559847844-5315695dadae?w=600",
  American: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600",
  French: "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=600",
  Mediterranean: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600"
};

const categories = Object.keys(categoryImages);

const baseMenu = [
  "Special Dish",
  "Chef Combo",
  "Signature Platter",
  "Grilled Delight",
  "Spicy Mix",
  "Classic Bowl",
  "Premium Feast",
  "Street Style",
  "Dessert Special",
  "Fresh Juice"
];

export const seedRestaurants = async () => {
  try {
    for (let i = 1; i <= 25; i++) {
      const category = categories[i % categories.length];

      const restaurantRef = await addDoc(
        collection(db, "restaurants"),
        {
          name: `${category} Kitchen ${i}`,
          category: category,
          description: `Authentic ${category} cuisine with premium ambience and modern dining experience.`,
          image: categoryImages[category],
        }
      );

      for (let j = 0; j < baseMenu.length; j++) {
        await addDoc(
          collection(
            db,
            "restaurants",
            restaurantRef.id,
            "menu"
          ),
          {
            name: `${category} ${baseMenu[j]}`,
            price: 200 + j * 25 + i * 3,
            image: menuImages[category],
          }
        );
      }
    }

    alert("25 Restaurants Seeded Successfully!");
  } catch (error) {
    console.error("Seeding error:", error);
  }
};
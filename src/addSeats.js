import { db } from "./firebase";
import {
  collection,
  getDocs,
  addDoc
} from "firebase/firestore";

export const addSeatsToAllRestaurants = async () => {
  try {
    const restaurantsRef = collection(db, "restaurants");
    const restaurantSnapshot = await getDocs(restaurantsRef);

    for (const restaurantDoc of restaurantSnapshot.docs) {
      const restaurantId = restaurantDoc.id;

      const seatsRef = collection(
        db,
        "restaurants",
        restaurantId,
        "seats"
      );

      // Create 15 tables per restaurant
      for (let i = 1; i <= 15; i++) {
        await addDoc(seatsRef, {
          seatNumber: i,
          booked: false,
        });
      }
    }

    alert("Seats added to all restaurants!");
  } catch (error) {
    console.error(error);
  }
};
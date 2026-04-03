import { db } from "./firebase";
import {
  collection,
  getDocs,
  deleteDoc,
  doc
} from "firebase/firestore";

export const deleteAllRestaurants = async () => {
  try {
    const restaurantsRef = collection(db, "restaurants");
    const restaurantSnapshot = await getDocs(restaurantsRef);

    for (const restaurantDoc of restaurantSnapshot.docs) {
      const restaurantId = restaurantDoc.id;

      // 🔥 Delete Menu Subcollection
      const menuRef = collection(
        db,
        "restaurants",
        restaurantId,
        "menu"
      );

      const menuSnapshot = await getDocs(menuRef);

      for (const menuDoc of menuSnapshot.docs) {
        await deleteDoc(menuDoc.ref);
      }

      // 🔥 Delete Seats Subcollection
      const seatsRef = collection(
        db,
        "restaurants",
        restaurantId,
        "seats"
      );

      const seatsSnapshot = await getDocs(seatsRef);

      for (const seatDoc of seatsSnapshot.docs) {
        await deleteDoc(seatDoc.ref);
      }

      // 🔥 Delete Restaurant Document
      await deleteDoc(doc(db, "restaurants", restaurantId));
    }

    alert("All Restaurants Deleted Successfully!");
  } catch (error) {
    console.error("Error deleting restaurants:", error);
  }
};
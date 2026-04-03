import { db } from "./firebase";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  writeBatch
} from "firebase/firestore";

export const fixSeats = async () => {
  try {
    console.log("Fix seats started...");

    const restaurantsRef = collection(db, "restaurants");
    const restaurantSnapshot = await getDocs(restaurantsRef);

    for (const restaurantDoc of restaurantSnapshot.docs) {
      const restaurantId = restaurantDoc.id;

      console.log("Processing:", restaurantId);

      const seatsRef = collection(
        db,
        "restaurants",
        restaurantId,
        "seats"
      );

      const seatsSnapshot = await getDocs(seatsRef);

      // 🔥 Delete all existing seats
      const deleteBatch = writeBatch(db);

      seatsSnapshot.forEach((seatDoc) => {
        deleteBatch.delete(
          doc(
            db,
            "restaurants",
            restaurantId,
            "seats",
            seatDoc.id
          )
        );
      });

      await deleteBatch.commit();

      // 🔥 Recreate exactly 15 seats
      const createBatch = writeBatch(db);

      for (let i = 1; i <= 15; i++) {
        const newSeatRef = doc(
          collection(
            db,
            "restaurants",
            restaurantId,
            "seats"
          )
        );

        createBatch.set(newSeatRef, {
          seatNumber: i,
          booked: false,
        });
      }

      await createBatch.commit();
    }

    alert("Seats fully reset successfully!");
    console.log("Fix seats completed.");
  } catch (error) {
    console.error("Fix seats error:", error);
    alert("Error occurred. Check console.");
  }
};
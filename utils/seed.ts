import { doctorCategories } from "@/constants/data";
import { ID } from "react-native-appwrite";
import { avatar, config, databases } from "./appwrite";

const userImages = [
  "https://randomuser.me/api/portraits/men/1.jpg",
  "https://randomuser.me/api/portraits/women/2.jpg",
  "https://randomuser.me/api/portraits/men/3.jpg",
  "https://randomuser.me/api/portraits/women/4.jpg",
  "https://randomuser.me/api/portraits/men/5.jpg"
];

const reviewImages = [
  "https://randomuser.me/api/portraits/men/6.jpg",
  "https://randomuser.me/api/portraits/women/7.jpg",
  "https://randomuser.me/api/portraits/men/8.jpg",
  "https://randomuser.me/api/portraits/women/9.jpg",
  "https://randomuser.me/api/portraits/men/10.jpg"
];

const doctorImages: string[] = [
  "https://randomuser.me/api/portraits/men/11.jpg",
  "https://randomuser.me/api/portraits/women/12.jpg",
  "https://randomuser.me/api/portraits/men/13.jpg",
  "https://randomuser.me/api/portraits/women/14.jpg",
  "https://randomuser.me/api/portraits/men/15.jpg",
  "https://randomuser.me/api/portraits/men/16.jpg",
  "https://randomuser.me/api/portraits/women/17.jpg",
  "https://randomuser.me/api/portraits/men/18.jpg",
  "https://randomuser.me/api/portraits/women/19.jpg",
  "https://randomuser.me/api/portraits/men/20.jpg",
];

const COLLECTIONS = {
  USER: config.usercollectionId,
  REVIEWS: config.reviewsCollectionId,
  DOCTOR: config.doctorcollectionId,
  APPOINTMENT: config.appointmentcollectionId
}


function getRandomSubset<T>(
  array: T[],
  minItems: number,
  maxItems: number
): T[] {
  if (minItems > maxItems) {
    throw new Error("minItems cannot be greater than maxItems");
  }
  if (minItems < 0 || maxItems > array.length) {
    throw new Error(
      "minItems or maxItems are out of valid range for the array"
    );
  }

  const subsetSize =
    Math.floor(Math.random() * (maxItems - minItems + 1)) + minItems;

  const arrayCopy = [...array];

  for (let i = arrayCopy.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [arrayCopy[i], arrayCopy[randomIndex]] = [
      arrayCopy[randomIndex],
      arrayCopy[i],
    ];
  }

  return arrayCopy.slice(0, subsetSize);
}

async function seed() {
  try {
    for (const key in COLLECTIONS) {
      const collectionId = COLLECTIONS[key as keyof typeof COLLECTIONS];
      if (collectionId) { 
        const documents = await databases.listDocuments(
          config.databaseId!,
          collectionId
        );
        for (const doc of documents.documents) {
          await databases.deleteDocument(
            config.databaseId!,
            collectionId,
            doc.$id
          );
        }
        console.log(`Cleared data from collection: ${collectionId}`);
      }
    }

    console.log("Cleared all existing data.");

   
    const users: any[] = [];
    if (COLLECTIONS.USER) {
      for (let i = 1; i <= 5; i++) {
        const createdUser = await databases.createDocument(
          config.databaseId!,
          COLLECTIONS.USER,
          ID.unique(),
          {
            name: `User ${i}`,
            email: `user${i}@example.com`,
            password: `StrongPassword123!`, 
            avatar: userImages[Math.floor(Math.random() * userImages.length)],
          }
        );
        users.push(createdUser);
      }
      console.log(`Seeded ${users.length} users.`);
    } else {
      console.warn("User collection ID is undefined. Skipping user seeding.");
    }


    const reviews = [];
    if (COLLECTIONS.REVIEWS) {
      for (let i = 1; i <= 20; i++) {
        const review = await databases.createDocument(
          config.databaseId!,
          COLLECTIONS.REVIEWS,
          ID.unique(),
          {
            name: `Reviewer ${i}`,
            avatar: reviewImages[Math.floor(Math.random() * reviewImages.length)],
            review: `This is a review by Reviewer ${i}. This doctor is great!`,
            ratings: Math.floor(Math.random() * 5) + 1,
          }
        );
        reviews.push(review);
      }
      console.log(`Seeded ${reviews.length} reviews.`);
    } else {
      console.warn("Reviews collection ID is undefined. Skipping review seeding.");
    }

    
    if (COLLECTIONS.DOCTOR && COLLECTIONS.APPOINTMENT) {
      for (let i = 1; i <= 10; i++) {
        const assignedUser = users[Math.floor(Math.random() * users.length)];
        const assignedReviews = getRandomSubset(reviews, 0, Math.min(5, reviews.length));

        
        const appointments = [];
        for (let j = 0; j < 5; j++) {
          const appointment = await databases.createDocument(
            config.databaseId!,
            COLLECTIONS.APPOINTMENT,
            ID.unique(),
            {
              userId: assignedUser.$id,
              patient: `Patient ${j + 1} for Dr. ${i}`,
              primaryPhysician: `Doctor ${i}`,
              reason: `Consultation for issue ${j + 1}`,
              schedule: new Date(Date.now() + (j * 24 * 60 * 60 * 1000)).toISOString(),
              status: j % 2 === 0 ? "scheduled" : "completed", 
              note: `Note for appointment ${j + 1} with Dr. ${i}`
            }
          );
          appointments.push(appointment);
        }
        console.log(`Seeded ${appointments.length} appointments for Doctor ${i}.`);

        const assignedAppointments = getRandomSubset(appointments, 0, Math.min(3, appointments.length));

        const doctorCategory = doctorCategories[Math.floor(Math.random() * doctorCategories.length)];
        const image = doctorImages[Math.floor(Math.random() * doctorImages.length)];

        const doctor = await databases.createDocument(
          config.databaseId!,
          COLLECTIONS.DOCTOR,
          ID.unique(),
          {
            name: `Dr. ${assignedUser.name.split(' ')[1]} ${String.fromCharCode(65 + i)}`,
            category: doctorCategory.category,
            description: `Dr. ${assignedUser.name.split(' ')[1]} specializes in ${doctorCategory.category}.`,
            address: `Clinic ${i}, 123 Health Ave, City ${i % 3 === 0 ? 'Accra' : i % 3 === 1 ? 'Kumasi' : 'Takoradi'}`,
            location: `Lat: ${2 + Math.random()}, Lng: ${0 + Math.random()}`,
            ratings: parseFloat((Math.random() * (5 - 3) + 3).toFixed(1)), 
            avatar: image,
            user: assignedUser.$id, 
            reviews: assignedReviews.map((review) => review.$id), 
            appointment: assignedAppointments.map((appointment) => appointment.$id),
            email: `doctor${i}@example.com`,
          }
        );
        console.log(`Seeded doctor: ${doctor.name} (${doctor.category})`);
      }
      console.log("Doctor and Appointment seeding completed.");
    } else {
      console.warn("Doctor or Appointment collection ID is undefined. Skipping doctor and appointment seeding.");
    }

    console.log("Data seeding completed successfully!");
  } catch (error: any) {
    console.error("Error seeding data:", error.message || error);
    if (error.code && error.response) {
        console.error("Appwrite Error Code:", error.code);
        console.error("Appwrite Error Response:", JSON.stringify(error.response, null, 2));
    }
  }
}

export default seed;

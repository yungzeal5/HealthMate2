

import images from "./images";

type SearchParamProps = {
  params: { [key: string]: string };
  searchParams: { [key: string]: string | string[] | undefined };
};
interface User extends CreateUserParams {
  $id: string;
}

interface CreateUserParams {
  name: string;
  email: string;
  password: string;
}

type Gender = "Male" | "Female" | "Other";


interface RegisterUserParams extends CreateUserParams {
  userId: string;
  birthDate: Date;
  gender: Gender;
  address: string;
  occupation: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  primaryPhysician: string;
  insuranceProvider: string;
  insurancePolicyNumber: string;
  allergies: string | undefined;
  currentMedication: string | undefined;
  familyMedicalHistory: string | undefined;
  pastMedicalHistory: string | undefined;
  identificationType: string | undefined;
  identificationNumber: string | undefined;
  identificationDocument: FormData | undefined;
  privacyConsent: boolean;
}
interface Doctor {
  id: string;
  name: string;
  category: string;
  location: string;
  ratings: number;
  avatar: any;
}

interface DoctorCategory {
  title: string;
  category: string;
  icon?: any;
}






export const doctors: Doctor[] = [
  {
    id: "doc1",
    name: "Dr. Anya Sharma",
    category: "cardiology",
    location: "Grand City Hospital",
    ratings: 4.9,
    avatar: "https://randomuser.me/api/portraits/women/10.jpg"
  },
  {
    id: "doc2",
    name: "Dr. Ben Carter",
    category: "pediatrics",
    location: "Children's Health Clinic",
    ratings: 4.5,
    avatar: "https://randomuser.me/api/portraits/men/11.jpg"
  },
  {
    id: "doc3",
    name: "Dr. Chloe Davis",
    category: "dermatology",
    location: "Skin & Beauty Center",
    
    ratings: 4.7,
    avatar: "https://randomuser.me/api/portraits/women/12.jpg"
  },
  {
    id: "doc4",
    name: "Dr. David Evans",
    category: "generalMeds",
    location: "Family Care Clinic",
    ratings: 4.2,
    avatar: "https://randomuser.me/api/portraits/men/13.jpg"
  },
  {
    id: "doc5",
    name: "Dr. Emily Foster",
    category: "orthopedics",
    location: "Joint & Bone Hospital",
    ratings: 4.6,
    avatar:"https://randomuser.me/api/portraits/women/14.jpg"
  },
  {
  id: "doc001",
  name: "Dr. Ebo Frimpong",
  category: "cardiology",
  ratings: 4.9,
  location: "Ho",
  avatar: "https://randomuser.me/api/portraits/men/0.jpg"
},
{
  id: "doc002",
  name: "Dr. Yaw Koomson",
  category: "cardiology",
  ratings: 4.1,
  location: "Takoradi",
  avatar: "https://randomuser.me/api/portraits/women/1.jpg"
},
{
  id: "doc003",
  name: "Dr. Selorm Ankomah",
  category: "dermatology",
  ratings: 4.0,
  location: "Koforidua",
  avatar: "https://randomuser.me/api/portraits/men/2.jpg"
},
{
  id: "doc004",
  name: "Dr. Abena Appiah",
  category: "pediatrics",
  ratings: 4.1,
  location: "Koforidua",
  avatar: "https://randomuser.me/api/portraits/women/3.jpg"
},
{
  id: "doc005",
  name: "Dr. Yaw Ofori",
  category: "generalMeds",
  ratings: 4.1,
  location: "Takoradi",
  avatar: "https://randomuser.me/api/portraits/men/4.jpg"
},
{
  id: "doc006",
  name: "Dr. Nana Acheampong",
  category: "dermatology",
  ratings: 4.7,
  location: "Accra",
  avatar: "https://randomuser.me/api/portraits/women/5.jpg"
},
{
  id: "doc007",
  name: "Dr. Kwabena Bonsu",
  category: "pediatrics",
  ratings: 3.9,
  location: "Kumasi",
  avatar: "https://randomuser.me/api/portraits/men/6.jpg"
},
{
  id: "doc008",
  name: "Dr. Akosua Darko",
  category: "orthopedics",
  ratings: 4.5,
  location: "Cape Coast",
  avatar: "https://randomuser.me/api/portraits/women/7.jpg"
},
{
  id: "doc009",
  name: "Dr. Afua Armah",
  category: "oncology",
  ratings: 4.2,
  location: "Sunyani",
  avatar: "https://randomuser.me/api/portraits/women/8.jpg"
},
{
  id: "doc010",
  name: "Dr. Kojo Sarpong",
  category: "generalMeds",
  ratings: 4.0,
  location: "Tamale",
  avatar: "https://randomuser.me/api/portraits/men/9.jpg"
}
];

export const topDoctors: Doctor[] = [
  {
    id: "featdoc1",
    name: "Dr. Grace Lee",
    category: "neurology",
    location: "Brain & Spine Institute",
    ratings: 4.9,
    avatar: "https://randomuser.me/api/portraits/women/7.jpg"
  },
  {
    id: "featdoc2",
    name: "Dr. Henry Miller",
    category: "oncology",
    location: "Cancer Care Center",
    
    ratings: 4.8,
    avatar: images.doctor7,
  },
  {
    id: "doc007",
    name: "Dr. Kwabena Bonsu",
    category: "pediatrics",
    ratings: 3.9,
    location: "Kumasi",
    avatar: "https://randomuser.me/api/portraits/men/6.jpg"
  },
  {
    id: "doc008",
    name: "Dr. Akosua Darko",
    category: "orthopedics",
    ratings: 4.5,
    location: "Cape Coast",
    avatar: "https://randomuser.me/api/portraits/women/7.jpg"
  },
  {
    id: "doc009",
    name: "Dr. Afua Armah",
    category: "oncology",
    ratings: 4.2,
    location: "Sunyani",
    avatar: "https://randomuser.me/api/portraits/women/8.jpg"
  }
];

export const doctorCategories: DoctorCategory[] = [
  { title: "All Doctors", category: "All" },
  { title: "Cardiology", category: "cardiology", icon: "heart-outline" },
  { title: "Pediatrics", category: "pediatrics", icon: "body-outline" },
  { title: "Dermatology", category: "dermatology", icon: "bandage-outline" },
  { title: "General Medicine", category: "generalMeds", icon: "medical-outline" },
  { title: "Orthopedics", category: "orthopedics", icon: "fitness-outline" },
  { title: "Neurology", category: "neurology", icon: "pulse-outline" },
  { title: "Oncology", category: "oncology", icon: "cellular-outline" },
  { title: "Dentistry", category: "dentistry", icon: "medical-outline" },
  { title: "Ophthalmology", category: "ophthalmology", icon: "eye-outline" },
];


export const Settings = [
  
  {
    title: "Edit Profile",
    icon: "person-outline",
    route: ''
    
  },
  {
    title: "Notifications Settings",
    icon: "notifications-outline",
    route: ''
  },
  {
    title: "Privacy & Security",
    icon: "shield-checkmark-outline",
    route: ''
  },
  {
    title: "App Language",
    icon: "language-outline",
    route: ''
  },
  {
    title: "Help & Support",
    icon: "information-circle-outline",
    route: ''
  },
  {
    title: "Refer a Friend",
    icon: "people-outline",
    route: ''
  },
];
export const doctorProfile = [


]

declare type CreateAppointmentParams = {
  userId: string;
  patient: string;
  primaryPhysician: string;
  reason: string;
  schedule: Date;
  status: Status;
  note: string | undefined;
};

declare type UpdateAppointmentParams = {
  appointmentId: string;
  userId: string;
  timeZone: string;
  appointment: Appointment;
  type: string;
};

import { db, doctorsTable } from "@workspace/db";

async function seedDoctors() {
  await db.insert(doctorsTable).values([
    {
      name: "Dr. Sarah Johnson",
      specialty: "General Physician",
      hospital: "Apollo Hospital",
      rating: 4.8,
      reviewCount: 325,
      experience: 12,
      bio: "Experienced physician specializing in preventive and family healthcare.",
      availability: ["09:00 AM", "10:00 AM", "11:00 AM", "03:00 PM"],
      consultationFee: 500,
      imageUrl: null,
    },
    {
      name: "Dr. Rajesh Kumar",
      specialty: "Cardiologist",
      hospital: "Fortis Hospital",
      rating: 4.9,
      reviewCount: 410,
      experience: 15,
      bio: "Expert in heart disease diagnosis and treatment.",
      availability: ["10:00 AM", "11:30 AM", "02:00 PM"],
      consultationFee: 900,
      imageUrl: null,
    },
    {
      name: "Dr. Priya Sharma",
      specialty: "Dermatologist",
      hospital: "Care Hospital",
      rating: 4.7,
      reviewCount: 280,
      experience: 10,
      bio: "Specialist in skin, hair, and nail disorders.",
      availability: ["09:30 AM", "12:00 PM", "04:00 PM"],
      consultationFee: 700,
      imageUrl: null,
    },
    {
      name: "Dr. Amit Verma",
      specialty: "Neurologist",
      hospital: "AIG Hospital",
      rating: 4.9,
      reviewCount: 390,
      experience: 18,
      bio: "Neurologist treating brain and nervous system disorders.",
      availability: ["11:00 AM", "01:00 PM", "05:00 PM"],
      consultationFee: 1200,
      imageUrl: null,
    },
    {
      name: "Dr. Neha Patel",
      specialty: "Pediatrician",
      hospital: "Rainbow Children's Hospital",
      rating: 4.8,
      reviewCount: 340,
      experience: 9,
      bio: "Dedicated child healthcare specialist.",
      availability: ["09:00 AM", "10:30 AM", "02:30 PM"],
      consultationFee: 600,
      imageUrl: null,
    },
    {
      name: "Dr. Arjun Reddy",
      specialty: "Orthopedic Surgeon",
      hospital: "Yashoda Hospital",
      rating: 4.8,
      reviewCount: 310,
      experience: 14,
      bio: "Expert in bone and joint disorders.",
      availability: ["10:00 AM", "01:00 PM", "04:00 PM"],
      consultationFee: 850,
      imageUrl: null,
    }
  ]);

  console.log("Doctors inserted successfully.");
  process.exit(0);
}

seedDoctors().catch(console.error);
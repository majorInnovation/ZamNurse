export interface Material {
  id: string
  title: string
  type: "book" | "past_paper" | "notes"
  description: string
  program: string
  year: number
  semester: number
  institution?: string
  verified: boolean
  sellerId: string
  sellerName: string
  previewUrl?: string
  fileUrl: string
  createdAt: string
  downloads: number
  category: "core" | "exam" | "supplementary"
}

export interface SellerSubmission {
  id: string
  title: string
  type: "book" | "past_paper" | "notes"
  description: string
  program: string
  year: number
  semester: number
  sellerId: string
  sellerName: string
  fileUrl: string
  status: "pending" | "approved" | "rejected"
  submittedAt: string
  reviewedAt?: string
  buyoutPrice?: number
  rejectionReason?: string
}

export const INSTITUTIONS = [
  "Lusaka School of Nursing",
  "Ndola School of Nursing",
  "Kitwe School of Nursing",
  "University Teaching Hospital School of Nursing",
  "Livingstone School of Nursing",
  "Chipata School of Nursing",
]

export const PROGRAMS = [
  "Registered Nursing",
  "Enrolled Nursing",
  "Midwifery",
  "Mental Health Nursing",
  "Pediatric Nursing",
  "Community Health Nursing",
]

export const MOCK_MATERIALS: Material[] = [
  {
    id: "1",
    title: "Fundamentals of Nursing Practice",
    type: "book",
    description:
      "Comprehensive guide covering basic nursing principles, patient care techniques, and clinical procedures for first and second-year students.",
    program: "Registered Nursing",
    year: 1,
    semester: 1,
    verified: true,
    sellerId: "2",
    sellerName: "Dr. Chanda Mulenga",
    fileUrl: "/materials/fundamentals.pdf",
    createdAt: "2024-08-15",
    downloads: 1250,
    category: "core",
  },
  {
    id: "2",
    title: "Anatomy & Physiology Past Papers 2020-2024",
    type: "past_paper",
    description: "Collection of past examination papers for Anatomy & Physiology with model answers.",
    program: "Registered Nursing",
    year: 1,
    semester: 2,
    institution: "Lusaka School of Nursing",
    verified: true,
    sellerId: "2",
    sellerName: "John Mwanza",
    fileUrl: "/materials/anatomy-papers.pdf",
    createdAt: "2024-10-01",
    downloads: 890,
    category: "exam",
  },
  {
    id: "3",
    title: "Medical Surgical Nursing Notes",
    type: "notes",
    description:
      "Detailed lecture notes covering medical-surgical nursing concepts, disease processes, and patient management.",
    program: "Registered Nursing",
    year: 2,
    semester: 1,
    verified: true,
    sellerId: "2",
    sellerName: "Nurse Grace Phiri",
    fileUrl: "/materials/medsurg-notes.pdf",
    createdAt: "2024-09-20",
    downloads: 670,
    category: "core",
  },
  {
    id: "4",
    title: "Pharmacology Essentials",
    type: "book",
    description:
      "Essential pharmacology guide for nursing students covering drug classifications, dosage calculations, and administration routes.",
    program: "Registered Nursing",
    year: 2,
    semester: 1,
    verified: true,
    sellerId: "2",
    sellerName: "Prof. Tembo",
    fileUrl: "/materials/pharmacology.pdf",
    createdAt: "2024-07-10",
    downloads: 1100,
    category: "core",
  },
  {
    id: "5",
    title: "Midwifery Practice Guide",
    type: "book",
    description: "Comprehensive midwifery textbook covering antenatal, intrapartum, and postnatal care.",
    program: "Midwifery",
    year: 2,
    semester: 2,
    verified: true,
    sellerId: "2",
    sellerName: "Sister Mutale",
    fileUrl: "/materials/midwifery.pdf",
    createdAt: "2024-06-15",
    downloads: 450,
    category: "core",
  },
  {
    id: "6",
    title: "Pediatric Nursing Past Papers",
    type: "past_paper",
    description: "Past examination papers for Pediatric Nursing courses with marking schemes.",
    program: "Pediatric Nursing",
    year: 3,
    semester: 1,
    verified: true,
    sellerId: "2",
    sellerName: "Nurse Chisenga",
    fileUrl: "/materials/pediatric-papers.pdf",
    createdAt: "2024-11-01",
    downloads: 320,
    category: "exam",
  },
  {
    id: "7",
    title: "Community Health Nursing Manual",
    type: "book",
    description:
      "Field manual for community health nursing covering health promotion, disease prevention, and community assessment.",
    program: "Community Health Nursing",
    year: 3,
    semester: 2,
    verified: true,
    sellerId: "2",
    sellerName: "Dr. Zimba",
    fileUrl: "/materials/community-health.pdf",
    createdAt: "2024-05-20",
    downloads: 280,
    category: "core",
  },
  {
    id: "8",
    title: "Mental Health Assessment Notes",
    type: "notes",
    description:
      "Clinical notes on mental health assessment techniques, psychiatric disorders, and therapeutic communication.",
    program: "Mental Health Nursing",
    year: 2,
    semester: 2,
    verified: true,
    sellerId: "2",
    sellerName: "Nurse Kabwe",
    fileUrl: "/materials/mental-health.pdf",
    createdAt: "2024-08-30",
    downloads: 195,
    category: "supplementary",
  },
]

export const MOCK_SUBMISSIONS: SellerSubmission[] = [
  {
    id: "1",
    title: "Advanced Nursing Procedures Guide",
    type: "book",
    description: "Detailed guide on advanced nursing procedures including IV therapy, wound care, and catheterization.",
    program: "Registered Nursing",
    year: 3,
    semester: 1,
    sellerId: "2",
    sellerName: "John Mwanza",
    fileUrl: "/submissions/advanced-procedures.pdf",
    status: "pending",
    submittedAt: "2024-12-10",
  },
  {
    id: "2",
    title: "Obstetrics Revision Notes",
    type: "notes",
    description: "Comprehensive revision notes for obstetrics examinations.",
    program: "Midwifery",
    year: 2,
    semester: 1,
    sellerId: "4",
    sellerName: "Sarah Nyirenda",
    fileUrl: "/submissions/obstetrics-notes.pdf",
    status: "pending",
    submittedAt: "2024-12-12",
  },
  {
    id: "3",
    title: "Nursing Ethics Case Studies",
    type: "notes",
    description: "Collection of case studies on nursing ethics and professional conduct.",
    program: "Registered Nursing",
    year: 1,
    semester: 2,
    sellerId: "5",
    sellerName: "Peter Lungu",
    fileUrl: "/submissions/ethics-cases.pdf",
    status: "approved",
    submittedAt: "2024-12-01",
    reviewedAt: "2024-12-05",
    buyoutPrice: 500,
  },
  {
    id: "4",
    title: "Pediatric Drug Dosages Chart",
    type: "notes",
    description: "Quick reference chart for pediatric drug dosages.",
    program: "Pediatric Nursing",
    year: 2,
    semester: 1,
    sellerId: "6",
    sellerName: "Grace Mumba",
    fileUrl: "/submissions/ped-dosages.pdf",
    status: "rejected",
    submittedAt: "2024-11-28",
    reviewedAt: "2024-12-02",
    rejectionReason: "Contains outdated drug information. Please update with current BNF guidelines.",
  },
]

export const SUBSCRIPTION_PLANS = [
  {
    id: "monthly",
    name: "Monthly",
    price: 50,
    currency: "ZMW",
    duration: "1 month",
    features: ["Unlimited access to all materials", "Offline downloads", "New content updates"],
  },
  {
    id: "quarterly",
    name: "Quarterly",
    price: 120,
    currency: "ZMW",
    duration: "3 months",
    features: ["Unlimited access to all materials", "Offline downloads", "New content updates", "Save 20%"],
    popular: true,
  },
  {
    id: "yearly",
    name: "Yearly",
    price: 400,
    currency: "ZMW",
    duration: "12 months",
    features: [
      "Unlimited access to all materials",
      "Offline downloads",
      "New content updates",
      "Save 33%",
      "Priority support",
    ],
  },
]

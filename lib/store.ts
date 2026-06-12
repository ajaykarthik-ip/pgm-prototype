export type RoomType = "single" | "double" | "triple" | "sharing";
export type RentStatus = "paid" | "partial" | "pending" | "overdue";
export type RoomStatus = "full" | "partial" | "vacant";

export interface Building {
  id: string;
  name: string;
  address: string;
  city: string;
  photo: string;
}

export interface Room {
  id: string;
  buildingId: string;
  number: string;
  floor: number;
  type: RoomType;
  capacity: number; // 1–5 sharing
  rentPerBed: number;
  amenities: string[];
  photo: string;      // cover photo
  photos: string[];   // interior gallery
  description?: string;
}

export interface EmergencyContact {
  name: string;
  relation: string;
  phone: string;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  photo?: string;
  roomId: string;
  buildingId: string;
  bed: number;
  joinDate: string;
  monthlyRent: number;
  advance: number;
  pendingRent: number;
  dueDate: string;
  lastPaidDate: string;
  aadhaar?: string;
  address?: string;
  occupation?: string;
  emergency?: EmergencyContact;
}

export interface Payment {
  id: string;
  tenantId: string;
  month: string;
  amount: number;
  paidDate: string;
}

// ─── Deterministic helper (stable demo data, no randomness at render) ──

function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// ─── Room photos (Unsplash – real interior photos) ────────────────────

export const ROOM_PHOTOS: Record<RoomType, string[]> = {
  single: [
    "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800&q=80&auto=format&fit=crop",
  ],
  double: [
    "https://images.unsplash.com/photo-1522771739844-6a9f6a5e4226?w=800&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=800&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1505693314120-0d443867891c?w=800&q=80&auto=format&fit=crop",
  ],
  triple: [
    "https://images.unsplash.com/photo-1555041469-149a2ee0c1a2?w=800&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1583845112203-29329902332e?w=800&q=80&auto=format&fit=crop",
  ],
  sharing: [
    "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1556020685-ae41abfc9365?w=800&q=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80&auto=format&fit=crop",
  ],
};

// Backwards-compatible single-photo map
export const ROOM_PHOTO: Record<RoomType, string> = {
  single: ROOM_PHOTOS.single[0],
  double: ROOM_PHOTOS.double[0],
  triple: ROOM_PHOTOS.triple[0],
  sharing: ROOM_PHOTOS.sharing[0],
};

export const DEFAULT_BUILDING_PHOTOS = [
  "https://images.unsplash.com/photo-1545324703-d87d432c1d9c?w=1200&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1200&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1560449752-3fd29b96c69d?w=1200&q=80&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1565402170291-8491f14678db?w=1200&q=80&auto=format&fit=crop",
];

const ROOM_DESCRIPTION: Record<RoomType, string> = {
  single: "Private room with a single bed, study table and wardrobe. Ideal for working professionals who value privacy.",
  double: "Spacious twin-sharing room with individual beds, study tables and wardrobes for each occupant.",
  triple: "Well-ventilated three-sharing room with individual beds and storage. Popular with students and young professionals.",
  sharing: "Budget-friendly shared room with bunk-style beds, individual lockers and shared study space.",
};

// ─── Seed data ────────────────────────────────────────────────────────

const SEED_BUILDINGS: Building[] = [
  { id: "b1", name: "Sunrise PG",      address: "42, 5th Cross, Koramangala 4th Block", city: "Bangalore", photo: DEFAULT_BUILDING_PHOTOS[0] },
  { id: "b2", name: "Silver Oak PG",   address: "18, 27th Main, HSR Layout Sector 2",   city: "Bangalore", photo: DEFAULT_BUILDING_PHOTOS[1] },
  { id: "b3", name: "Green Valley PG", address: "7, CMH Road, Indiranagar 1st Stage",   city: "Bangalore", photo: DEFAULT_BUILDING_PHOTOS[2] },
];

type RoomSeed = Omit<Room, "photos" | "description"> & { photos?: string[]; description?: string };

// Room numbers follow floor (1xx = floor 1, 2xx = floor 2, 3xx = floor 3)
const RAW_ROOMS: RoomSeed[] = [
  // ── Sunrise PG (b1) ─────────────────────────────────────────────────
  { id:"r101", buildingId:"b1", number:"101", floor:1, type:"single",  capacity:1, rentPerBed:9000,  amenities:["AC","Attached bath","Balcony","Wi-Fi"], photo:ROOM_PHOTO.single  },
  { id:"r102", buildingId:"b1", number:"102", floor:1, type:"double",  capacity:2, rentPerBed:7000,  amenities:["AC","Attached bath","Wi-Fi"],           photo:ROOM_PHOTO.double  },
  { id:"r103", buildingId:"b1", number:"103", floor:1, type:"double",  capacity:2, rentPerBed:6500,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.double  },
  { id:"r104", buildingId:"b1", number:"104", floor:1, type:"triple",  capacity:3, rentPerBed:5500,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.triple  },
  { id:"r105", buildingId:"b1", number:"201", floor:2, type:"triple",  capacity:3, rentPerBed:6000,  amenities:["AC","Wi-Fi"],                           photo:ROOM_PHOTO.triple  },
  { id:"r106", buildingId:"b1", number:"202", floor:2, type:"sharing", capacity:4, rentPerBed:4500,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.sharing },
  { id:"r107", buildingId:"b1", number:"203", floor:2, type:"sharing", capacity:4, rentPerBed:4500,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.sharing },
  { id:"r108", buildingId:"b1", number:"204", floor:2, type:"double",  capacity:2, rentPerBed:7000,  amenities:["AC","Wi-Fi"],                           photo:ROOM_PHOTO.double  },
  // ── Silver Oak PG (b2) ──────────────────────────────────────────────
  { id:"r201", buildingId:"b2", number:"101", floor:1, type:"single",  capacity:1, rentPerBed:9500,  amenities:["AC","Attached bath","Wi-Fi"],           photo:ROOM_PHOTO.single  },
  { id:"r202", buildingId:"b2", number:"102", floor:1, type:"double",  capacity:2, rentPerBed:7500,  amenities:["AC","Attached bath","Wi-Fi"],           photo:ROOM_PHOTO.double  },
  { id:"r203", buildingId:"b2", number:"103", floor:1, type:"double",  capacity:2, rentPerBed:7000,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.double  },
  { id:"r204", buildingId:"b2", number:"104", floor:1, type:"triple",  capacity:3, rentPerBed:6000,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.triple  },
  { id:"r205", buildingId:"b2", number:"201", floor:2, type:"triple",  capacity:3, rentPerBed:6500,  amenities:["AC","Wi-Fi"],                           photo:ROOM_PHOTO.triple  },
  { id:"r206", buildingId:"b2", number:"202", floor:2, type:"sharing", capacity:4, rentPerBed:4800,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.sharing },
  { id:"r207", buildingId:"b2", number:"203", floor:2, type:"sharing", capacity:4, rentPerBed:4800,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.sharing },
  { id:"r208", buildingId:"b2", number:"204", floor:2, type:"single",  capacity:1, rentPerBed:9500,  amenities:["AC","Attached bath","Balcony","Wi-Fi"], photo:ROOM_PHOTO.single  },
  // ── Green Valley PG (b3) ────────────────────────────────────────────
  { id:"r301", buildingId:"b3", number:"101", floor:1, type:"single",  capacity:1, rentPerBed:10000, amenities:["AC","Attached bath","Balcony","Wi-Fi"], photo:ROOM_PHOTO.single  },
  { id:"r302", buildingId:"b3", number:"102", floor:1, type:"double",  capacity:2, rentPerBed:8000,  amenities:["AC","Attached bath","Wi-Fi"],           photo:ROOM_PHOTO.double  },
  { id:"r303", buildingId:"b3", number:"103", floor:1, type:"double",  capacity:2, rentPerBed:7500,  amenities:["Non-AC","Balcony","Wi-Fi"],             photo:ROOM_PHOTO.double  },
  { id:"r304", buildingId:"b3", number:"104", floor:1, type:"triple",  capacity:3, rentPerBed:6500,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.triple  },
  { id:"r305", buildingId:"b3", number:"201", floor:2, type:"sharing", capacity:4, rentPerBed:5000,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.sharing },
  { id:"r306", buildingId:"b3", number:"202", floor:2, type:"sharing", capacity:4, rentPerBed:5200,  amenities:["AC","Wi-Fi"],                           photo:ROOM_PHOTO.sharing },
  { id:"r307", buildingId:"b3", number:"203", floor:2, type:"double",  capacity:2, rentPerBed:8000,  amenities:["AC","Attached bath","Wi-Fi"],           photo:ROOM_PHOTO.double  },
  { id:"r308", buildingId:"b3", number:"301", floor:3, type:"sharing", capacity:5, rentPerBed:4500,  amenities:["Non-AC","Wi-Fi","Lockers"],             photo:ROOM_PHOTO.sharing },
  { id:"r309", buildingId:"b3", number:"302", floor:3, type:"triple",  capacity:3, rentPerBed:6000,  amenities:["Non-AC","Wi-Fi"],                       photo:ROOM_PHOTO.triple  },
];

const SEED_ROOMS: Room[] = RAW_ROOMS.map((r) => ({
  ...r,
  photos: r.photos ?? ROOM_PHOTOS[r.type],
  description: r.description ?? ROOM_DESCRIPTION[r.type],
}));

type TenantSeed = Omit<Tenant, "aadhaar" | "address" | "occupation" | "emergency">;

const RAW_TENANTS: TenantSeed[] = [
  // ── Sunrise PG (b1) ──────────────────────────────────────────────────
  { id:"t1",  name:"Arjun Mehta",      phone:"9876543210", buildingId:"b1", roomId:"r101", bed:1, joinDate:"2025-03-01", monthlyRent:9000,  advance:18000, pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-05-30" },
  { id:"t2",  name:"Rahul Verma",      phone:"9123456780", buildingId:"b1", roomId:"r102", bed:1, joinDate:"2025-09-01", monthlyRent:7000,  advance:7000,  pendingRent:7000, dueDate:"2026-05-15", lastPaidDate:"2026-04-15" },
  { id:"t3",  name:"Karthik Iyer",     phone:"9988776655", buildingId:"b1", roomId:"r102", bed:2, joinDate:"2025-06-01", monthlyRent:7000,  advance:14000, pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-06-01" },
  { id:"t4",  name:"Sandeep Rao",      phone:"9001122334", buildingId:"b1", roomId:"r103", bed:1, joinDate:"2026-01-10", monthlyRent:6500,  advance:6500,  pendingRent:3250, dueDate:"2026-06-10", lastPaidDate:"2026-05-10" },
  { id:"t5",  name:"Imran Khan",       phone:"9445566778", buildingId:"b1", roomId:"r103", bed:2, joinDate:"2026-03-01", monthlyRent:6500,  advance:6500,  pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-06-02" },
  { id:"t6",  name:"Vikram Nair",      phone:"9334455667", buildingId:"b1", roomId:"r104", bed:1, joinDate:"2024-12-01", monthlyRent:5500,  advance:11000, pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-05-30" },
  { id:"t7",  name:"Deepak Joshi",     phone:"9112233445", buildingId:"b1", roomId:"r104", bed:2, joinDate:"2025-10-01", monthlyRent:5500,  advance:5500,  pendingRent:5500, dueDate:"2026-05-01", lastPaidDate:"2026-04-01" },
  { id:"t8",  name:"Naveen Kumar",     phone:"9778899001", buildingId:"b1", roomId:"r104", bed:3, joinDate:"2026-02-01", monthlyRent:5500,  advance:5500,  pendingRent:0,    dueDate:"2026-06-03", lastPaidDate:"2026-06-03" },
  { id:"t9",  name:"Pranav Shetty",    phone:"9665544332", buildingId:"b1", roomId:"r105", bed:1, joinDate:"2025-08-20", monthlyRent:6000,  advance:6000,  pendingRent:3000, dueDate:"2026-06-08", lastPaidDate:"2026-05-08" },
  { id:"t10", name:"Suresh Babu",      phone:"9556677889", buildingId:"b1", roomId:"r105", bed:2, joinDate:"2025-07-05", monthlyRent:6000,  advance:6000,  pendingRent:0,    dueDate:"2026-06-05", lastPaidDate:"2026-05-05" },
  { id:"t11", name:"Aditya Ghosh",     phone:"9224466880", buildingId:"b1", roomId:"r106", bed:1, joinDate:"2026-04-01", monthlyRent:4500,  advance:4500,  pendingRent:4500, dueDate:"2026-04-30", lastPaidDate:"" },
  { id:"t12", name:"Mohit Aggarwal",   phone:"9889977665", buildingId:"b1", roomId:"r106", bed:2, joinDate:"2025-05-15", monthlyRent:4500,  advance:9000,  pendingRent:0,    dueDate:"2026-06-15", lastPaidDate:"2026-05-15" },
  { id:"t13", name:"Faizan Ali",       phone:"9447788990", buildingId:"b1", roomId:"r106", bed:3, joinDate:"2026-02-20", monthlyRent:4500,  advance:4500,  pendingRent:0,    dueDate:"2026-06-04", lastPaidDate:"2026-06-04" },
  { id:"t14", name:"Gaurav Malhotra",  phone:"9332211009", buildingId:"b1", roomId:"r106", bed:4, joinDate:"2026-05-01", monthlyRent:4500,  advance:0,     pendingRent:4500, dueDate:"2026-05-25", lastPaidDate:"" },
  { id:"t15", name:"Rohan Sharma",     phone:"9871234560", buildingId:"b1", roomId:"r107", bed:1, joinDate:"2025-11-01", monthlyRent:4500,  advance:4500,  pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-06-01" },
  { id:"t16", name:"Amit Desai",       phone:"9762345671", buildingId:"b1", roomId:"r107", bed:2, joinDate:"2026-01-15", monthlyRent:4500,  advance:4500,  pendingRent:4500, dueDate:"2026-05-20", lastPaidDate:"2026-04-20" },
  { id:"t17", name:"Ravi Kumar",       phone:"9653456782", buildingId:"b1", roomId:"r107", bed:3, joinDate:"2025-09-10", monthlyRent:4500,  advance:4500,  pendingRent:0,    dueDate:"2026-06-10", lastPaidDate:"2026-05-10" },
  // ── Silver Oak PG (b2) ───────────────────────────────────────────────
  { id:"t18", name:"Sanjay Gupta",     phone:"9544567893", buildingId:"b2", roomId:"r201", bed:1, joinDate:"2025-04-01", monthlyRent:9500,  advance:19000, pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-05-28" },
  { id:"t19", name:"Vijay Patil",      phone:"9435678904", buildingId:"b2", roomId:"r202", bed:1, joinDate:"2025-06-15", monthlyRent:7500,  advance:7500,  pendingRent:7500, dueDate:"2026-05-10", lastPaidDate:"2026-04-10" },
  { id:"t20", name:"Anand Rao",        phone:"9326789015", buildingId:"b2", roomId:"r202", bed:2, joinDate:"2025-12-01", monthlyRent:7500,  advance:15000, pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-06-01" },
  { id:"t21", name:"Rajesh Nair",      phone:"9217890126", buildingId:"b2", roomId:"r203", bed:1, joinDate:"2026-02-01", monthlyRent:7000,  advance:7000,  pendingRent:3500, dueDate:"2026-06-12", lastPaidDate:"2026-05-12" },
  { id:"t22", name:"Sunil Joshi",      phone:"9108901237", buildingId:"b2", roomId:"r203", bed:2, joinDate:"2025-08-01", monthlyRent:7000,  advance:7000,  pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-05-31" },
  { id:"t23", name:"Pradeep Kumar",    phone:"9999012348", buildingId:"b2", roomId:"r204", bed:1, joinDate:"2025-10-15", monthlyRent:6000,  advance:6000,  pendingRent:6000, dueDate:"2026-04-28", lastPaidDate:"2026-03-28" },
  { id:"t24", name:"Venkat Reddy",     phone:"9890123459", buildingId:"b2", roomId:"r204", bed:2, joinDate:"2026-01-01", monthlyRent:6000,  advance:6000,  pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-06-01" },
  { id:"t25", name:"Harish Babu",      phone:"9781234560", buildingId:"b2", roomId:"r204", bed:3, joinDate:"2025-07-20", monthlyRent:6000,  advance:12000, pendingRent:0,    dueDate:"2026-06-20", lastPaidDate:"2026-05-20" },
  { id:"t26", name:"Srinivas Murthy",  phone:"9672345671", buildingId:"b2", roomId:"r205", bed:1, joinDate:"2024-11-01", monthlyRent:6500,  advance:13000, pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-05-29" },
  { id:"t27", name:"Manoj Singh",      phone:"9563456782", buildingId:"b2", roomId:"r205", bed:2, joinDate:"2025-05-01", monthlyRent:6500,  advance:6500,  pendingRent:6500, dueDate:"2026-05-08", lastPaidDate:"2026-04-08" },
  { id:"t28", name:"Dinesh Verma",     phone:"9454567893", buildingId:"b2", roomId:"r205", bed:3, joinDate:"2026-03-15", monthlyRent:6500,  advance:6500,  pendingRent:0,    dueDate:"2026-06-15", lastPaidDate:"2026-05-15" },
  { id:"t29", name:"Prakash Iyer",     phone:"9345678904", buildingId:"b2", roomId:"r206", bed:1, joinDate:"2025-09-01", monthlyRent:4800,  advance:4800,  pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-06-02" },
  { id:"t30", name:"Gopal Rao",        phone:"9236789015", buildingId:"b2", roomId:"r206", bed:2, joinDate:"2026-02-10", monthlyRent:4800,  advance:4800,  pendingRent:4800, dueDate:"2026-05-18", lastPaidDate:"2026-04-18" },
  { id:"t31", name:"Ram Shetty",       phone:"9127890126", buildingId:"b2", roomId:"r206", bed:3, joinDate:"2025-06-01", monthlyRent:4800,  advance:9600,  pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-05-28" },
  { id:"t32", name:"Krishna Das",      phone:"9018901237", buildingId:"b2", roomId:"r206", bed:4, joinDate:"2025-11-20", monthlyRent:4800,  advance:4800,  pendingRent:0,    dueDate:"2026-06-20", lastPaidDate:"2026-05-20" },
  { id:"t33", name:"Ashok Mehta",      phone:"9909012348", buildingId:"b2", roomId:"r207", bed:1, joinDate:"2026-04-15", monthlyRent:4800,  advance:0,     pendingRent:9600, dueDate:"2026-05-10", lastPaidDate:"" },
  { id:"t34", name:"Naresh Kumar",     phone:"9800123459", buildingId:"b2", roomId:"r207", bed:2, joinDate:"2025-10-01", monthlyRent:4800,  advance:4800,  pendingRent:2400, dueDate:"2026-06-07", lastPaidDate:"2026-05-07" },
  { id:"t35", name:"Bala Rajan",       phone:"9691234560", buildingId:"b2", roomId:"r207", bed:3, joinDate:"2026-01-20", monthlyRent:4800,  advance:4800,  pendingRent:0,    dueDate:"2026-06-20", lastPaidDate:"2026-05-20" },
  { id:"t36", name:"Chetan Sharma",    phone:"9582345671", buildingId:"b2", roomId:"r208", bed:1, joinDate:"2025-02-01", monthlyRent:9500,  advance:19000, pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-05-31" },
  // ── Green Valley PG (b3) ─────────────────────────────────────────────
  { id:"t37", name:"Devraj Pillai",    phone:"9473456782", buildingId:"b3", roomId:"r301", bed:1, joinDate:"2025-01-01", monthlyRent:10000, advance:20000, pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-05-27" },
  { id:"t38", name:"Elan Murugan",     phone:"9364567893", buildingId:"b3", roomId:"r302", bed:1, joinDate:"2025-07-01", monthlyRent:8000,  advance:8000,  pendingRent:8000, dueDate:"2026-05-12", lastPaidDate:"2026-04-12" },
  { id:"t39", name:"Firoz Ahmed",      phone:"9255678904", buildingId:"b3", roomId:"r302", bed:2, joinDate:"2026-01-05", monthlyRent:8000,  advance:16000, pendingRent:0,    dueDate:"2026-06-05", lastPaidDate:"2026-05-05" },
  { id:"t40", name:"Ganesh Naidu",     phone:"9146789015", buildingId:"b3", roomId:"r303", bed:1, joinDate:"2025-11-10", monthlyRent:7500,  advance:7500,  pendingRent:3750, dueDate:"2026-06-10", lastPaidDate:"2026-05-10" },
  { id:"t41", name:"Hemant Joshi",     phone:"9037890126", buildingId:"b3", roomId:"r304", bed:1, joinDate:"2026-02-15", monthlyRent:6500,  advance:6500,  pendingRent:6500, dueDate:"2026-05-05", lastPaidDate:"2026-04-05" },
  { id:"t42", name:"Ishaan Agarwal",   phone:"9928901237", buildingId:"b3", roomId:"r304", bed:2, joinDate:"2025-08-01", monthlyRent:6500,  advance:13000, pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-06-02" },
  { id:"t43", name:"Jayesh Patel",     phone:"9819012348", buildingId:"b3", roomId:"r304", bed:3, joinDate:"2025-12-20", monthlyRent:6500,  advance:6500,  pendingRent:0,    dueDate:"2026-06-20", lastPaidDate:"2026-05-20" },
  { id:"t44", name:"Kiran Rao",        phone:"9710123459", buildingId:"b3", roomId:"r305", bed:1, joinDate:"2025-05-01", monthlyRent:5000,  advance:5000,  pendingRent:5000, dueDate:"2026-04-25", lastPaidDate:"2026-03-25" },
  { id:"t45", name:"Lalit Sharma",     phone:"9601234560", buildingId:"b3", roomId:"r305", bed:2, joinDate:"2025-09-15", monthlyRent:5000,  advance:10000, pendingRent:0,    dueDate:"2026-06-15", lastPaidDate:"2026-05-15" },
  { id:"t46", name:"Mukesh Tiwari",    phone:"9492345671", buildingId:"b3", roomId:"r305", bed:3, joinDate:"2026-03-01", monthlyRent:5000,  advance:5000,  pendingRent:0,    dueDate:"2026-06-01", lastPaidDate:"2026-06-03" },
  { id:"t47", name:"Nikhil Gupta",     phone:"9383456782", buildingId:"b3", roomId:"r305", bed:4, joinDate:"2026-04-10", monthlyRent:5000,  advance:0,     pendingRent:5000, dueDate:"2026-05-22", lastPaidDate:"" },
  { id:"t48", name:"Om Prakash",       phone:"9274567893", buildingId:"b3", roomId:"r306", bed:1, joinDate:"2025-06-20", monthlyRent:5200,  advance:5200,  pendingRent:0,    dueDate:"2026-06-20", lastPaidDate:"2026-05-20" },
  { id:"t49", name:"Pankaj Verma",     phone:"9165678904", buildingId:"b3", roomId:"r306", bed:2, joinDate:"2026-01-01", monthlyRent:5200,  advance:5200,  pendingRent:5200, dueDate:"2026-05-28", lastPaidDate:"2026-04-28" },
  { id:"t50", name:"Qasim Khan",       phone:"9056789015", buildingId:"b3", roomId:"r306", bed:3, joinDate:"2025-10-05", monthlyRent:5200,  advance:10400, pendingRent:0,    dueDate:"2026-06-05", lastPaidDate:"2026-06-04" },
  { id:"t53", name:"Santosh Yadav",    phone:"9845012367", buildingId:"b3", roomId:"r308", bed:1, joinDate:"2026-03-10", monthlyRent:4500,  advance:4500,  pendingRent:0,    dueDate:"2026-06-10", lastPaidDate:"2026-06-09" },
  { id:"t54", name:"Manish Pandey",    phone:"9731245890", buildingId:"b3", roomId:"r308", bed:2, joinDate:"2026-05-18", monthlyRent:4500,  advance:4500,  pendingRent:4500, dueDate:"2026-06-18", lastPaidDate:"2026-05-18" },
  // ── Recent check-ins (June 2026) ─────────────────────────────────────
  { id:"t51", name:"Tarun Bhat",       phone:"9900876543", buildingId:"b1", roomId:"r105", bed:3, joinDate:"2026-06-05", monthlyRent:6000,  advance:12000, pendingRent:0,    dueDate:"2026-07-05", lastPaidDate:"2026-06-05" },
  { id:"t52", name:"Uday Hegde",       phone:"9812304567", buildingId:"b2", roomId:"r207", bed:4, joinDate:"2026-06-10", monthlyRent:4800,  advance:4800,  pendingRent:4800, dueDate:"2026-06-17", lastPaidDate:"" },
];

// ── Deterministic KYC enrichment (keeps the seed list readable) ────────

const ADDRESS_POOL = [
  "Hosur, Tamil Nadu", "Mysore, Karnataka", "Hubli, Karnataka", "Vijayawada, Andhra Pradesh",
  "Coimbatore, Tamil Nadu", "Kochi, Kerala", "Mangalore, Karnataka", "Hyderabad, Telangana",
  "Patna, Bihar", "Lucknow, Uttar Pradesh", "Nagpur, Maharashtra", "Salem, Tamil Nadu",
];

const OCCUPATION_POOL = [
  "Software Engineer", "Sales Executive", "MBA Student", "Bank Associate", "Data Analyst",
  "Graphic Designer", "Civil Engineer", "Pharmacist", "Accountant", "Customer Support Executive",
  "Engineering Student", "Marketing Executive",
];

const RELATION_POOL: Array<{ relation: string; first: string[] }> = [
  { relation: "Father",  first: ["Ramesh", "Suresh", "Mahesh", "Prakash", "Dinesh", "Rajendra"] },
  { relation: "Brother", first: ["Ajay", "Vinay", "Kiran", "Sumit", "Anil", "Vivek"] },
  { relation: "Mother",  first: ["Lakshmi", "Sunita", "Radha", "Geeta", "Anita", "Kavita"] },
];

function enrichTenant(t: TenantSeed): Tenant {
  const h = hash(t.id + t.name);
  const surname = t.name.trim().split(/\s+/).slice(-1)[0];
  const rel = RELATION_POOL[h % RELATION_POOL.length];
  const aadhaar =
    String(2000 + (h % 8000)) + " " +
    String(1000 + ((h >> 3) % 9000)) + " " +
    String(1000 + ((h >> 7) % 9000));
  return {
    ...t,
    aadhaar,
    address: ADDRESS_POOL[h % ADDRESS_POOL.length],
    occupation: OCCUPATION_POOL[(h >> 2) % OCCUPATION_POOL.length],
    emergency: {
      name: rel.first[(h >> 4) % rel.first.length] + " " + surname,
      relation: rel.relation,
      phone: "9" + String(100000000 + (h % 899999999)).slice(0, 9),
    },
  };
}

const SEED_TENANTS: Tenant[] = RAW_TENANTS.map(enrichTenant);

// ── Payments: current-month seed + deterministic history (Dec–May) ─────

const CURRENT_PAYMENTS: Payment[] = [
  { id:"p1",  tenantId:"t1",  month:"2026-05", amount:9000,  paidDate:"2026-05-30" },
  { id:"p2",  tenantId:"t3",  month:"2026-06", amount:7000,  paidDate:"2026-06-01" },
  { id:"p3",  tenantId:"t5",  month:"2026-06", amount:6500,  paidDate:"2026-06-02" },
  { id:"p4",  tenantId:"t6",  month:"2026-05", amount:5500,  paidDate:"2026-05-30" },
  { id:"p5",  tenantId:"t8",  month:"2026-06", amount:5500,  paidDate:"2026-06-03" },
  { id:"p6",  tenantId:"t10", month:"2026-05", amount:6000,  paidDate:"2026-05-05" },
  { id:"p7",  tenantId:"t12", month:"2026-05", amount:4500,  paidDate:"2026-05-15" },
  { id:"p8",  tenantId:"t13", month:"2026-06", amount:4500,  paidDate:"2026-06-04" },
  { id:"p9",  tenantId:"t15", month:"2026-06", amount:4500,  paidDate:"2026-06-01" },
  { id:"p10", tenantId:"t17", month:"2026-05", amount:4500,  paidDate:"2026-05-10" },
  { id:"p11", tenantId:"t18", month:"2026-05", amount:9500,  paidDate:"2026-05-28" },
  { id:"p12", tenantId:"t20", month:"2026-06", amount:7500,  paidDate:"2026-06-01" },
  { id:"p13", tenantId:"t22", month:"2026-05", amount:7000,  paidDate:"2026-05-31" },
  { id:"p14", tenantId:"t24", month:"2026-06", amount:6000,  paidDate:"2026-06-01" },
  { id:"p15", tenantId:"t25", month:"2026-05", amount:6000,  paidDate:"2026-05-20" },
  { id:"p16", tenantId:"t26", month:"2026-05", amount:6500,  paidDate:"2026-05-29" },
  { id:"p17", tenantId:"t28", month:"2026-05", amount:6500,  paidDate:"2026-05-15" },
  { id:"p18", tenantId:"t29", month:"2026-06", amount:4800,  paidDate:"2026-06-02" },
  { id:"p19", tenantId:"t31", month:"2026-05", amount:4800,  paidDate:"2026-05-28" },
  { id:"p20", tenantId:"t32", month:"2026-05", amount:4800,  paidDate:"2026-05-20" },
  { id:"p21", tenantId:"t35", month:"2026-05", amount:4800,  paidDate:"2026-05-20" },
  { id:"p22", tenantId:"t36", month:"2026-05", amount:9500,  paidDate:"2026-05-31" },
  { id:"p23", tenantId:"t37", month:"2026-05", amount:10000, paidDate:"2026-05-27" },
  { id:"p24", tenantId:"t39", month:"2026-05", amount:8000,  paidDate:"2026-05-05" },
  { id:"p25", tenantId:"t42", month:"2026-06", amount:6500,  paidDate:"2026-06-02" },
  { id:"p26", tenantId:"t43", month:"2026-05", amount:6500,  paidDate:"2026-05-20" },
  { id:"p27", tenantId:"t45", month:"2026-05", amount:5000,  paidDate:"2026-05-15" },
  { id:"p28", tenantId:"t46", month:"2026-06", amount:5000,  paidDate:"2026-06-03" },
  { id:"p29", tenantId:"t48", month:"2026-05", amount:5200,  paidDate:"2026-05-20" },
  { id:"p30", tenantId:"t50", month:"2026-06", amount:5200,  paidDate:"2026-06-04" },
  { id:"p31", tenantId:"t4",  month:"2026-05", amount:3250,  paidDate:"2026-05-10" },
  { id:"p32", tenantId:"t9",  month:"2026-05", amount:3000,  paidDate:"2026-05-08" },
  { id:"p33", tenantId:"t34", month:"2026-05", amount:2400,  paidDate:"2026-05-07" },
  { id:"p34", tenantId:"t21", month:"2026-05", amount:3500,  paidDate:"2026-05-12" },
  { id:"p35", tenantId:"t40", month:"2026-05", amount:3750,  paidDate:"2026-05-10" },
  { id:"p36", tenantId:"t51", month:"2026-06", amount:6000,  paidDate:"2026-06-05" },
  { id:"p37", tenantId:"t53", month:"2026-06", amount:4500,  paidDate:"2026-06-09" },
  { id:"p38", tenantId:"t54", month:"2026-05", amount:4500,  paidDate:"2026-05-18" },
];

// Generate consistent payment history so charts/trends have real depth.
// A month is only backfilled when it doesn't contradict the tenant's
// current pending/last-paid state.
const HISTORY_MONTHS = ["2025-12", "2026-01", "2026-02", "2026-03", "2026-04", "2026-05"];

function buildSeedPayments(): Payment[] {
  const all = [...CURRENT_PAYMENTS];
  const paidMonths = new Set(CURRENT_PAYMENTS.map((p) => p.tenantId + "|" + p.month));
  let n = 0;
  for (const t of SEED_TENANTS) {
    const lastPaidMonth = t.lastPaidDate ? t.lastPaidDate.slice(0, 7) : "";
    for (const m of HISTORY_MONTHS) {
      if (t.joinDate.slice(0, 7) > m) continue;                    // not moved in yet
      if (paidMonths.has(t.id + "|" + m)) continue;                // already seeded
      if (t.pendingRent > 0 && (!lastPaidMonth || m > lastPaidMonth)) continue; // unpaid period
      const h = hash(t.id + m);
      if (t.pendingRent === 0 && h % 100 < 4) continue;            // occasional skipped month
      const paidDate = m === lastPaidMonth
        ? t.lastPaidDate
        : m + "-" + String(2 + (h % 9)).padStart(2, "0");
      all.push({ id: "ph" + ++n, tenantId: t.id, month: m, amount: t.monthlyRent, paidDate });
    }
  }
  return all;
}

const SEED_PAYMENTS: Payment[] = buildSeedPayments();

// ─── Mutable in-memory state ──────────────────────────────────────────

let buildings = [...SEED_BUILDINGS];
let rooms     = [...SEED_ROOMS];
let tenants   = [...SEED_TENANTS];
let payments  = [...SEED_PAYMENTS];

let _idCounter = Date.now();
const uid = () => String(++_idCounter);

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const wait  = <T>(v: T)  => new Promise<T>((res) => setTimeout(() => res(clone(v)), 60));

// ─── Store ────────────────────────────────────────────────────────────

export const store = {
  // Reads
  getBuildings:  () => wait(buildings),
  getRooms:      () => wait(rooms),
  getTenants:    () => wait(tenants),
  getPayments:   () => wait(payments),
  getBuilding:   (id: string) => wait(buildings.find((b) => b.id === id) ?? null),
  getRoom:       (id: string) => wait(rooms.find((r) => r.id === id) ?? null),
  getTenant:     (id: string) => wait(tenants.find((t) => t.id === id) ?? null),

  // ── Building CRUD ──────────────────────────────────────────────────
  addBuilding: (data: Omit<Building, "id">) => {
    const b: Building = { ...data, id: "b" + uid() };
    buildings = [...buildings, b];
    return wait(b);
  },
  updateBuilding: (id: string, data: Partial<Omit<Building, "id">>) => {
    buildings = buildings.map((b) => b.id === id ? { ...b, ...data } : b);
    return wait(buildings.find((b) => b.id === id) ?? null);
  },
  deleteBuilding: (id: string) => {
    buildings = buildings.filter((b) => b.id !== id);
    return wait(null);
  },

  // ── Room CRUD ──────────────────────────────────────────────────────
  addRoom: (data: Omit<Room, "id" | "photos"> & { photos?: string[] }) => {
    const r: Room = { ...data, photos: data.photos ?? ROOM_PHOTOS[data.type], id: "r" + uid() };
    rooms = [...rooms, r];
    return wait(r);
  },
  updateRoom: (id: string, data: Partial<Omit<Room, "id">>) => {
    rooms = rooms.map((r) => r.id === id ? { ...r, ...data } : r);
    return wait(rooms.find((r) => r.id === id) ?? null);
  },
  deleteRoom: (id: string) => {
    rooms = rooms.filter((r) => r.id !== id);
    return wait(null);
  },

  // ── Tenant CRUD ────────────────────────────────────────────────────
  addTenant: (data: Omit<Tenant, "id">) => {
    const t: Tenant = { ...data, id: "t" + uid() };
    tenants = [...tenants, t];
    return wait(t);
  },
  updateTenant: (id: string, data: Partial<Omit<Tenant, "id">>) => {
    tenants = tenants.map((t) => t.id === id ? { ...t, ...data } : t);
    return wait(tenants.find((t) => t.id === id) ?? null);
  },
  deleteTenant: (id: string) => {
    tenants  = tenants.filter((t) => t.id !== id);
    payments = payments.filter((p) => p.tenantId !== id);
    return wait(null);
  },

  // ── Payments ───────────────────────────────────────────────────────
  collectRent: (tenantId: string, amount: number) => {
    const today = new Date().toISOString().split("T")[0];
    const month = today.slice(0, 7);
    payments = [...payments, { id: "p" + uid(), tenantId, month, amount, paidDate: today }];
    tenants  = tenants.map((t) =>
      t.id === tenantId
        ? { ...t, pendingRent: Math.max(0, t.pendingRent - amount), lastPaidDate: today }
        : t
    );
    return wait(tenants.find((t) => t.id === tenantId) ?? null);
  },
  deletePayment: (id: string) => {
    payments = payments.filter((p) => p.id !== id);
    return wait(null);
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────

export const DAY_MS = 1000 * 60 * 60 * 24;

export function daysUntil(date: string): number {
  return Math.ceil((new Date(date).getTime() - Date.now()) / DAY_MS);
}

export function rentStatus(t: Tenant): RentStatus {
  if (t.pendingRent <= 0) return "paid";
  if (t.pendingRent < t.monthlyRent) return "partial";
  if (daysUntil(t.dueDate) < 0) return "overdue";
  return "pending";
}

/** Display label for a rent status ("pending" reads as "Due soon"). */
export const RENT_STATUS_LABEL: Record<RentStatus, string> = {
  paid: "Paid",
  partial: "Partial",
  pending: "Due soon",
  overdue: "Overdue",
};

export function occupiedBeds(roomId: string, list: Tenant[]): number {
  return list.filter((t) => t.roomId === roomId).length;
}

export function roomStatus(r: Room, list: Tenant[]): RoomStatus {
  const occ = occupiedBeds(r.id, list);
  if (occ === 0) return "vacant";
  if (occ >= r.capacity) return "full";
  return "partial";
}

export const ROOM_STATUS_LABEL: Record<RoomStatus, string> = {
  full: "Fully occupied",
  partial: "Partially occupied",
  vacant: "Vacant",
};

export const inr = (n: number) =>
  "₹" + n.toLocaleString("en-IN");

export function inrCompact(n: number): string {
  if (n >= 10_000_000) return "₹" + (n / 10_000_000).toFixed(1).replace(/\.0$/, "") + "Cr";
  if (n >= 100_000)    return "₹" + (n / 100_000).toFixed(1).replace(/\.0$/, "") + "L";
  if (n >= 1_000)      return "₹" + (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return inr(n);
}

/** "2 Sharing", "1 Sharing (Private)" */
export function sharingLabel(r: Room): string {
  return r.capacity === 1 ? "1 Sharing · Private" : `${r.capacity} Sharing`;
}

export const roomLabel = (r: Room) =>
  sharingLabel(r) + " · " + r.capacity + (r.capacity === 1 ? " bed" : " beds");

export function maskAadhaar(a?: string): string {
  if (!a) return "—";
  const parts = a.split(" ");
  return "•••• •••• " + (parts[2] ?? "");
}

export function formatDate(d: string): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function normalizePhone(phone: string): string {
  const d = phone.replace(/\D/g, "");
  return d.length === 10 ? "91" + d : d;
}

export function rentReminderWaUrl(t: Tenant, roomNo: string, buildingName: string): string {
  const msg =
    `Hi ${t.name}! 👋 This is a gentle reminder that your rent of *${inr(t.pendingRent)}* for ` +
    `*Room ${roomNo}* at *${buildingName}* is due by *${new Date(t.dueDate).toLocaleDateString("en-IN")}*. ` +
    `Kindly pay at the earliest. Thank you! 🙏`;
  return `https://wa.me/${normalizePhone(t.phone)}?text=${encodeURIComponent(msg)}`;
}

// ─── Aggregate stats ──────────────────────────────────────────────────

export interface BuildingStats {
  buildingId: string;
  totalFloors: number;
  totalRooms: number;
  occupiedRooms: number;
  vacantRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  vacantBeds: number;
  occupancyPct: number;
  totalTenants: number;
  expectedThisMonth: number;
  collectedThisMonth: number;
  collectionRate: number;
  pendingRent: number;
  advanceHeld: number;
  newCheckins30d: number;
}

function computeStats(
  bId: string | null, allRooms: Room[], allTenants: Tenant[], allPayments: Payment[]
): Omit<BuildingStats, "buildingId"> {
  const rs = bId ? allRooms.filter((r) => r.buildingId === bId) : allRooms;
  const ts = bId ? allTenants.filter((t) => t.buildingId === bId) : allTenants;
  const totalBeds = rs.reduce((s, r) => s + r.capacity, 0);
  const thisMonth = new Date().toISOString().slice(0, 7);
  const tIds = new Set(ts.map((t) => t.id));
  const collected = allPayments
    .filter((p) => p.month === thisMonth && tIds.has(p.tenantId))
    .reduce((s, p) => s + p.amount, 0);
  const expected = ts.reduce((s, t) => s + t.monthlyRent, 0);
  const occupiedRooms = rs.filter((r) => occupiedBeds(r.id, ts) > 0).length;
  const cutoff = Date.now() - 30 * DAY_MS;
  return {
    totalFloors: new Set(rs.map((r) => r.buildingId + "|" + r.floor)).size,
    totalRooms: rs.length,
    occupiedRooms,
    vacantRooms: rs.length - occupiedRooms,
    totalBeds,
    occupiedBeds: ts.length,
    vacantBeds: Math.max(0, totalBeds - ts.length),
    occupancyPct: totalBeds ? Math.round((ts.length / totalBeds) * 100) : 0,
    totalTenants: ts.length,
    expectedThisMonth: expected,
    collectedThisMonth: collected,
    collectionRate: expected ? Math.round((collected / expected) * 100) : 0,
    pendingRent: ts.reduce((s, t) => s + t.pendingRent, 0),
    advanceHeld: ts.reduce((s, t) => s + t.advance, 0),
    newCheckins30d: ts.filter((t) => new Date(t.joinDate).getTime() >= cutoff).length,
  };
}

export function buildingStats(
  bId: string, rooms: Room[], tenants: Tenant[], payments: Payment[]
): BuildingStats {
  return { buildingId: bId, ...computeStats(bId, rooms, tenants, payments) };
}

export interface OverallStats extends Omit<BuildingStats, "buildingId"> {
  totalBuildings: number;
}

export function overallStats(
  buildings: Building[], rooms: Room[], tenants: Tenant[], payments: Payment[]
): OverallStats {
  return { totalBuildings: buildings.length, ...computeStats(null, rooms, tenants, payments) };
}

// ─── Floor stats ──────────────────────────────────────────────────────

export interface FloorStats {
  buildingId: string;
  floor: number;
  totalRooms: number;
  occupiedRooms: number;
  vacantRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  vacantBeds: number;
  occupancyPct: number;
  monthlyRevenue: number; // expected rent from current tenants on this floor
}

export function floorStats(rooms: Room[], tenants: Tenant[]): FloorStats[] {
  const map = new Map<string, FloorStats>();
  for (const r of rooms) {
    const key = r.buildingId + "|" + r.floor;
    if (!map.has(key)) {
      map.set(key, {
        buildingId: r.buildingId, floor: r.floor,
        totalRooms: 0, occupiedRooms: 0, vacantRooms: 0,
        totalBeds: 0, occupiedBeds: 0, vacantBeds: 0, occupancyPct: 0, monthlyRevenue: 0,
      });
    }
    const f = map.get(key)!;
    const roomTenants = tenants.filter((t) => t.roomId === r.id);
    f.totalRooms += 1;
    f.totalBeds += r.capacity;
    f.occupiedBeds += roomTenants.length;
    f.monthlyRevenue += roomTenants.reduce((s, t) => s + t.monthlyRent, 0);
    if (roomTenants.length > 0) f.occupiedRooms += 1;
  }
  for (const f of map.values()) {
    f.vacantRooms = f.totalRooms - f.occupiedRooms;
    f.vacantBeds = Math.max(0, f.totalBeds - f.occupiedBeds);
    f.occupancyPct = f.totalBeds ? Math.round((f.occupiedBeds / f.totalBeds) * 100) : 0;
  }
  return [...map.values()].sort((a, b) =>
    a.buildingId === b.buildingId ? a.floor - b.floor : a.buildingId.localeCompare(b.buildingId));
}

// ─── Trends (for charts) ──────────────────────────────────────────────

export interface MonthPoint { month: string; label: string; value: number; }

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function monthLabel(month: string): string {
  return MONTH_LABELS[parseInt(month.slice(5, 7), 10) - 1] ?? month;
}

function lastMonths(n: number): string[] {
  const out: string[] = [];
  const d = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

/** Rent collected per month for the trailing `n` months (filtered to the given tenants). */
export function collectionTrend(payments: Payment[], tenants: Tenant[], n = 6): MonthPoint[] {
  const tIds = new Set(tenants.map((t) => t.id));
  return lastMonths(n).map((m) => ({
    month: m,
    label: monthLabel(m),
    value: payments.filter((p) => p.month === m && tIds.has(p.tenantId)).reduce((s, p) => s + p.amount, 0),
  }));
}

/** Approximate occupancy % per month based on tenant join dates (beds held constant). */
export function occupancyTrend(rooms: Room[], tenants: Tenant[], n = 6): MonthPoint[] {
  const totalBeds = rooms.reduce((s, r) => s + r.capacity, 0);
  return lastMonths(n).map((m) => {
    const monthEnd = m + "-31";
    const count = tenants.filter((t) => t.joinDate <= monthEnd).length;
    return { month: m, label: monthLabel(m), value: totalBeds ? Math.round((count / totalBeds) * 100) : 0 };
  });
}

// ─── Recent activity (derived, no extra seed needed) ──────────────────

export interface Activity {
  id: string;
  type: "payment" | "checkin";
  date: string;       // YYYY-MM-DD
  title: string;
  subtitle: string;
  amount?: number;
  tenantId: string;
}

export function recentActivities(
  tenants: Tenant[], payments: Payment[], rooms: Room[], buildings: Building[], limit = 8
): Activity[] {
  const roomOf = new Map(rooms.map((r) => [r.id, r]));
  const bldOf  = new Map(buildings.map((b) => [b.id, b]));
  const tOf    = new Map(tenants.map((t) => [t.id, t]));

  const acts: Activity[] = [];
  for (const p of payments) {
    const t = tOf.get(p.tenantId);
    if (!t) continue;
    const r = roomOf.get(t.roomId);
    acts.push({
      id: "a" + p.id, type: "payment", date: p.paidDate, amount: p.amount, tenantId: t.id,
      title: `${t.name} paid ${inr(p.amount)}`,
      subtitle: `Room ${r?.number ?? "—"} · ${bldOf.get(t.buildingId)?.name ?? ""}`,
    });
  }
  const cutoff = new Date(Date.now() - 60 * DAY_MS).toISOString().slice(0, 10);
  for (const t of tenants) {
    if (t.joinDate < cutoff) continue;
    const r = roomOf.get(t.roomId);
    acts.push({
      id: "ac" + t.id, type: "checkin", date: t.joinDate, tenantId: t.id,
      title: `${t.name} checked in`,
      subtitle: `Room ${r?.number ?? "—"} · Bed ${t.bed} · ${bldOf.get(t.buildingId)?.name ?? ""}`,
    });
  }
  return acts.sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}

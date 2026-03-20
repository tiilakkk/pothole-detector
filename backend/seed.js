require('dotenv').config();
const mongoose = require('mongoose');
const Pothole = require('./models/Pothole');

// Approx center: Mumbai, India
const BASE_LAT = 19.076;
const BASE_LNG = 72.877;

const severities = ['Low', 'Medium', 'High'];
const statuses = ['pending', 'in-progress', 'resolved'];
const addresses = [
    'MG Road, Mumbai', 'Linking Road, Bandra', 'SV Road, Andheri',
    'LBS Marg, Kurla', 'Eastern Express Highway', 'Sion-Trombay Road',
    'Worli Sea Face', 'Pedder Road', 'Carter Road, Bandra', 'Hill Road',
    'Juhu Beach Road', 'Mahim Causeway', 'Dharavi Cross Road',
    'Mankhurd Link Road', 'Chembur Naka', 'Tilak Nagar Road',
    'Powai Lake Drive', 'Hiranandani Gardens', 'Thane-Belapur Road',
    'Palm Beach Road',
];

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('🌱 Connected. Seeding data...');

    await Pothole.deleteMany({});

    const potholes = Array.from({ length: 40 }, (_, i) => ({
        lat: BASE_LAT + (Math.random() - 0.5) * 0.15,
        lng: BASE_LNG + (Math.random() - 0.5) * 0.15,
        severity: severities[Math.floor(Math.random() * severities.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        description: `Pothole reported at ${addresses[i % addresses.length]}. Immediate attention needed.`,
        address: addresses[i % addresses.length],
        confidence: parseFloat((0.55 + Math.random() * 0.4).toFixed(3)),
        contourCount: Math.floor(Math.random() * 15) + 1,
        reportedBy: `User${Math.floor(Math.random() * 100)}`,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    }));

    await Pothole.insertMany(potholes);
    console.log(`✅ Seeded ${potholes.length} potholes`);
    await mongoose.disconnect();
    process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDc7yAQqZQ-aVdR6ZjFwqzCqy8Y-gJZpxg",
  authDomain: "chirimoyo-33.firebaseapp.com",
  projectId: "chirimoyo-33",
  storageBucket: "chirimoyo-33.firebasestorage.app",
  messagingSenderId: "789885663387",
  appId: "1:789885663387:web:8e3b8afd8ae1bc8e5c5e5a"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function populatePricing() {
  console.log('Starting to populate pricing rules...');

  const priceRules = [
    {
      name: 'Lågsäsong',
      startDate: '2025-01-01',
      endDate: '2025-05-31',
      dailyRate: 1200,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    },
    {
      name: 'Högsäsong',
      startDate: '2025-06-01',
      endDate: '2025-08-31',
      dailyRate: 2000,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    },
    {
      name: 'Lågsäsong',
      startDate: '2025-09-01',
      endDate: '2025-12-31',
      dailyRate: 1200,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    }
  ];

  try {
    for (const rule of priceRules) {
      const docRef = doc(collection(db, 'priceRules'));
      await setDoc(docRef, rule);
      console.log(`✅ Added price rule: ${rule.name} (${rule.startDate} to ${rule.endDate})`);
    }
    
    console.log('\n✅ All pricing rules added successfully!');
    console.log('You can now view them in the Priser tab of the admin panel.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding pricing rules:', error);
    process.exit(1);
  }
}

populatePricing();

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

// Firebase config - same as in your app
const firebaseConfig = {
  apiKey: "AIzaSyB8GcFGo8dD7vePVdxGpgzEt2r1h05RiuA",
  authDomain: "chirimoyo-33.firebaseapp.com",
  projectId: "chirimoyo-33",
  storageBucket: "chirimoyo-33.firebasestorage.app",
  messagingSenderId: "313564832476",
  appId: "1:313564832476:web:df8c4fce5e1d3dc78f8e8b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Original 12 features from home.ts
const features = [
  {
    icon: '🏠',
    title: 'Rymlig villa',
    description: 'En charmig villa med gott om plats för hela familjen eller vänner.',
    order: 0
  },
  {
    icon: '🛌',
    title: '5 sovrum',
    description: 'Bekväma sovrum för upp till 12 gäster.',
    order: 1
  },
  {
    icon: '🍳',
    title: 'Fullt utrustat kök',
    description: 'Stort kök med modern utrustning för självhushåll.',
    order: 2
  },
  {
    icon: '🔥',
    title: 'Braskamin',
    description: 'Mysig eldstad för kalla vinterkvällar.',
    order: 3
  },
  {
    icon: '🌳',
    title: 'Stor tomt',
    description: 'Privat, inhägnad tomt med gräsmatta och uteplats.',
    order: 4
  },
  {
    icon: '🐾',
    title: 'Husdjur välkomna',
    description: 'Ta med hunden – välinhägnad trädgård finns.',
    order: 5
  },
  {
    icon: '🎿',
    title: 'Nära skidåkning',
    description: 'Kort avstånd till Romme Alpin och Lugnet.',
    order: 6
  },
  {
    icon: '🏞️',
    title: 'Nära Siljan',
    description: 'Perfekt utgångspunkt för att utforska Siljansbygden.',
    order: 7
  },
  {
    icon: '🚗',
    title: 'Parkering',
    description: 'Gratis parkering på tomten för flera bilar.',
    order: 8
  },
  {
    icon: '📡',
    title: 'Wi-Fi',
    description: 'Snabbt bredband ingår.',
    order: 9
  },
  {
    icon: '🧺',
    title: 'Tvättmaskin',
    description: 'Egen tvättmaskin och torktumlare.',
    order: 10
  },
  {
    icon: '🎯',
    title: 'Perfekt för grupper',
    description: 'Idealisk för familjer, vänner eller event i natursköna Falun.',
    order: 11
  }
];

async function populateFeatures() {
  console.log('Starting to populate features...');
  
  try {
    const featuresCollection = collection(db, 'features');
    
    for (const feature of features) {
      const docRef = await addDoc(featuresCollection, feature);
      console.log(`✓ Added feature: ${feature.title} (ID: ${docRef.id})`);
    }
    
    console.log('\n✅ All features added successfully!');
    console.log('You can now manage them from the admin panel.');
  } catch (error) {
    console.error('❌ Error adding features:', error);
  }
  
  process.exit(0);
}

populateFeatures();

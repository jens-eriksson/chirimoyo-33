import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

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

// Initial description
const description = {
  title: 'Välkommen till Calle Chirimoyo 33 i Fuengirola',
  subtitle: 'Ditt perfekta semesterhem på spanska solkusten',
  description: 'Upplev autentiskt spanskt boende i vår vackra semesterbostad. Perfekt för familjer och grupper som söker en minnesvärd vistelse i en lugn, solig miljö.'
};

async function populateDescription() {
  console.log('Starting to populate description...');
  
  try {
    const descRef = doc(db, 'description', 'main');
    await setDoc(descRef, description);
    
    console.log('✅ Description added successfully!');
    console.log('You can now edit it from the admin panel.');
  } catch (error) {
    console.error('❌ Error adding description:', error);
  }
  
  process.exit(0);
}

populateDescription();

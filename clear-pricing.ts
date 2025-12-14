import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc } from 'firebase/firestore';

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

async function clearPricing() {
  console.log('Clearing all pricing rules...');

  try {
    const querySnapshot = await getDocs(collection(db, 'priceRules'));
    
    for (const docSnapshot of querySnapshot.docs) {
      await deleteDoc(docSnapshot.ref);
      console.log(`✅ Deleted price rule: ${docSnapshot.id}`);
    }
    
    console.log('\n✅ All pricing rules cleared!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing pricing rules:', error);
    process.exit(1);
  }
}

clearPricing();

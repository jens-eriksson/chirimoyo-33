import { Injectable, inject } from '@angular/core';
import { Auth, GoogleAuthProvider, signInWithPopup, signOut, user } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, deleteDoc } from '@angular/fire/firestore';
import { Observable, from, map, switchMap, of } from 'rxjs';
import { User } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private auth: Auth = inject(Auth);
  private firestore: Firestore = inject(Firestore);
  
  user$ = user(this.auth);
  
  currentUser$: Observable<User | null> = this.user$.pipe(
    switchMap(user => {
      if (!user) return of(null);
      const userDoc = doc(this.firestore, `users/${user.uid}`);
      return from(getDoc(userDoc)).pipe(
        map(docSnap => {
          if (docSnap.exists()) {
            return docSnap.data() as User;
          }
          return null;
        })
      );
    })
  );

  async signInWithGoogle(): Promise<User> {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(this.auth, provider);
    const googleUser = result.user;
    
    // First, check if user exists with their Google UID
    const userDocByUid = doc(this.firestore, `users/${googleUser.uid}`);
    const userSnapByUid = await getDoc(userDocByUid);
    
    if (userSnapByUid.exists()) {
      return userSnapByUid.data() as User;
    }
    
    // If not found by UID, check if user was pre-registered by email
    const usersRef = collection(this.firestore, 'users');
    const q = query(usersRef, where('email', '==', googleUser.email));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      // User was pre-registered, migrate to Google UID
      const oldDoc = querySnapshot.docs[0];
      const oldData = oldDoc.data() as User;
      
      // Create new document with Google UID
      const userData: User = {
        ...oldData,
        uid: googleUser.uid,
        displayName: googleUser.displayName || oldData.displayName,
        photoURL: googleUser.photoURL || oldData.photoURL
      };
      
      await setDoc(userDocByUid, userData);
      
      // Delete old document with temporary UID
      await deleteDoc(oldDoc.ref);
      
      return userData;
    }
    
    // User not registered by admin - sign them out and throw error
    await signOut(this.auth);
    throw new Error('NOT_REGISTERED');
  }

  async signOut(): Promise<void> {
    await signOut(this.auth);
  }

  async getUserRole(uid: string): Promise<'admin' | 'customer'> {
    const userDoc = doc(this.firestore, `users/${uid}`);
    const userSnap = await getDoc(userDoc);
    if (userSnap.exists()) {
      return (userSnap.data() as User).role;
    }
    return 'customer';
  }

  async updateUserTheme(uid: string, theme: 'light' | 'dark'): Promise<void> {
    const userDoc = doc(this.firestore, `users/${uid}`);
    await updateDoc(userDoc, { theme });
  }
}

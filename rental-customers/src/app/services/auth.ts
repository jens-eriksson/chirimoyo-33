import { Injectable, inject } from '@angular/core';
import { Auth, GoogleAuthProvider, signInWithRedirect, signInWithPopup, getRedirectResult, signOut, user, authState, setPersistence, browserLocalPersistence } from '@angular/fire/auth';
import { Firestore, doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, deleteDoc, orderBy, docData } from '@angular/fire/firestore';
import { Observable, from, map, switchMap, of, firstValueFrom, timer, race } from 'rxjs';
import { filter, take, timeout, catchError } from 'rxjs/operators';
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
      const userDocRef = doc(this.firestore, `users/${user.uid}`);
      return from(getDoc(userDocRef)).pipe(
        map(snapshot => {
          if (snapshot.exists()) {
            return snapshot.data() as User;
          }
          return null;
        }),
        catchError(error => {
          console.error('Error fetching user data:', error);
          return of(null);
        })
      );
    })
  );

  private async processLoginUser(googleUser: any): Promise<User> {
    // First, check if user exists with their Google UID
    const userDocByUid = doc(this.firestore, `users/${googleUser.uid}`);
    const userSnapByUid = await getDoc(userDocByUid);
    
    if (userSnapByUid.exists()) {
      console.log('User found by UID');
      return userSnapByUid.data() as User;
    }
    
    // If not found by UID, check if user was pre-registered by email
    const usersRef = collection(this.firestore, 'users');
    const q = query(usersRef, where('email', '==', googleUser.email));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      console.log('User found by email, migrating to UID');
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
    console.log('User not registered');
    await signOut(this.auth);
    throw new Error('NOT_REGISTERED');
  }

  async signInWithGoogle(): Promise<User | void> {
    const provider = new GoogleAuthProvider();
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    try {
      if (isMobile) {
        console.log('Mobile device detected, using redirect login');
        await signInWithRedirect(this.auth, provider);
        return;
      } else {
        console.log('Desktop device detected, using popup login');
        const result = await signInWithPopup(this.auth, provider);
        return await this.processLoginUser(result.user);
      }
    } catch (error) {
      console.error('Error signing in with Google:', error);
      throw error;
    }
  }

  async handleRedirectResult(): Promise<User | null> {
    console.log('handleRedirectResult called');
    try {
      const result = await getRedirectResult(this.auth);
      if (!result) return null;
      
      return await this.processLoginUser(result.user);
    } catch (error: any) {
      if (error.message === 'NOT_REGISTERED') {
        throw error;
      }
      console.error('Error in handleRedirectResult:', error);
      return null;
    }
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

  async getAllUsers(): Promise<User[]> {
    const usersCollection = collection(this.firestore, 'users');
    const q = query(usersCollection, where('role', '==', 'customer'), orderBy('displayName'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => doc.data() as User);
  }
}

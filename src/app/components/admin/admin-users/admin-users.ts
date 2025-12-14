import { Component, OnInit, inject, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Firestore, collection, getDocs, doc, setDoc, updateDoc } from '@angular/fire/firestore';
import { User } from '../../../models/models';
import { Users } from '../../users/users';
import { AuthService } from '../../../services/auth';

@Component({
  selector: 'app-admin-users',
  imports: [CommonModule, FormsModule, Users],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.scss'
})
export class AdminUsers implements OnInit {
  firestore = inject(Firestore);
  authService = inject(AuthService);
  
  users: User[] = [];
  usersLoading = false;
  userLoading = false;
  userError = '';
  userSuccess = '';
  showUserForm = false;
  currentUserId = '';
  
  newUser = {
    email: '',
    displayName: '',
    role: 'customer' as 'admin' | 'customer'
  };

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.currentUserId = user.uid;
      }
    });
    this.loadUsers();
  }

  async loadUsers() {
    this.usersLoading = true;
    try {
      const usersCollection = collection(this.firestore, 'users');
      const usersSnapshot = await getDocs(usersCollection);
      this.users = usersSnapshot.docs.map(doc => doc.data() as User);
    } catch (err) {
      console.error('Error loading users:', err);
    } finally {
      this.usersLoading = false;
    }
  }

  toggleUserForm() {
    this.showUserForm = !this.showUserForm;
    if (!this.showUserForm) {
      this.resetUserForm();
    }
  }

  resetUserForm() {
    this.newUser = {
      email: '',
      displayName: '',
      role: 'customer'
    };
    this.userError = '';
    this.userSuccess = '';
  }

  async createUser() {
    if (!this.newUser.email) {
      this.userError = 'E-postadress krävs';
      return;
    }

    this.userLoading = true;
    this.userError = '';
    this.userSuccess = '';

    try {
      const uid = 'user_' + Date.now();
      const userDoc = doc(this.firestore, `users/${uid}`);
      
      const userData: User = {
        uid: uid,
        email: this.newUser.email,
        displayName: this.newUser.displayName || null,
        photoURL: null,
        role: this.newUser.role
      };

      await setDoc(userDoc, userData);
      
      this.userSuccess = 'Användare skapad! (Observera: Användarens lösenord måste sättas separat i Firebase Console)';
      this.resetUserForm();
      this.showUserForm = false;
      await this.loadUsers();
    } catch (err: any) {
      console.error('Error creating user:', err);
      this.userError = 'Misslyckades att skapa användare: ' + (err.message || 'Okänt fel');
    } finally {
      this.userLoading = false;
    }
  }

  async toggleUserRole(user: User) {
    if (user.uid === this.currentUserId) {
      alert('Du kan inte ändra din egen roll');
      return;
    }

    const newRole = user.role === 'admin' ? 'customer' : 'admin';
    
    try {
      const userDoc = doc(this.firestore, `users/${user.uid}`);
      await updateDoc(userDoc, { role: newRole });
      await this.loadUsers();
    } catch (err) {
      console.error('Error updating user role:', err);
      alert('Misslyckades att uppdatera användarroll');
    }
  }
}

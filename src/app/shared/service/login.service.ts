import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  authData: any;

  constructor() {

  }

  isLoggedIn() {
    return !!localStorage.getItem('authModel');
  }

  getToken(){
    return JSON.parse(localStorage.getItem('authModel'))?.token;
  }

  removeToken() {
    localStorage.clear();
    sessionStorage.clear();
  }
}
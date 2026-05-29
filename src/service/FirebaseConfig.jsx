// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";


// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC4IhxP7NPqeILB4YB9SBUEU71IHC022hk",
  authDomain: "project-46399758-1d51-458d-b69.firebaseapp.com",
  projectId: "project-46399758-1d51-458d-b69",
  storageBucket: "project-46399758-1d51-458d-b69.firebasestorage.app",
  messagingSenderId: "595626059770",
  appId: "1:595626059770:web:e0f3690415bdaf7d766643",
  measurementId: "G-KYYGWS4J6R"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
//to use it throughout the application
export const db=getFirestore(app);
// const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
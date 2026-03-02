// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAoJNY6cErmBmZPV8uoF4YAi8Id-fSQRcY",
  authDomain: "groceryhub-9a128.firebaseapp.com",
  projectId: "groceryhub-9a128",
  storageBucket: "groceryhub-9a128.firebasestorage.app",
  messagingSenderId: "1075170661905",
  appId: "1:1075170661905:web:c9fb97644772b5b75b83b0",
  measurementId: "G-P6Z6988VK2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };

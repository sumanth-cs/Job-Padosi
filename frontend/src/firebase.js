import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPhoneNumber, 
  RecaptchaVerifier,
  onAuthStateChanged
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Global variable to store recaptcha verifier
let recaptchaVerifier = null;

export const initializeRecaptcha = (containerId) => {
  return new Promise((resolve, reject) => {
    try {
      // Clear existing verifier if it exists
      if (recaptchaVerifier) {
        try {
          recaptchaVerifier.clear();
        } catch (error) {
          console.warn("Error clearing recaptcha:", error);
        }
      }

      // ✅ Correct param order: (auth, containerId, options)
      recaptchaVerifier = new RecaptchaVerifier(
        auth,
        containerId,
        {
          size: "invisible",
          callback: (response) => {
            console.log("reCAPTCHA solved:", response);
            resolve(recaptchaVerifier);
          },
          "expired-callback": () => {
            console.log("reCAPTCHA expired");
            reject(new Error("reCAPTCHA expired"));
          },
          "error-callback": (error) => {
            console.error("reCAPTCHA error:", error);
            reject(error);
          },
        }
      );

      recaptchaVerifier.render().then((widgetId) => {
        console.log("reCAPTCHA widget rendered:", widgetId);
      }).catch((error) => {
        console.error("reCAPTCHA render error:", error);
        reject(error);
      });

    } catch (error) {
      console.error("reCAPTCHA initialization error:", error);
      reject(error);
    }
  });
};


export const sendPhoneOtp = async (phoneNumber, verifier) => {
  try {
    if (!verifier) {
      throw new Error('reCAPTCHA verifier is not initialized');
    }

    if (!/^\+\d{10,15}$/.test(phoneNumber)) {
      throw new Error('Invalid phone number format. Use E.164 format (e.g., +12345678901).');
    }

    console.log('Attempting to send OTP to:', phoneNumber);
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, verifier);
    console.log('OTP sent successfully');
    return confirmationResult;
  } catch (error) {
    console.error('Error sending phone OTP:', error);
    
    // Handle specific Firebase errors
    if (error.code === 'auth/invalid-phone-number') {
      throw new Error('Invalid phone number format');
    } else if (error.code === 'auth/too-many-requests') {
      throw new Error('Too many requests. Please try again later.');
    } else if (error.message.includes('reCAPTCHA')) {
      throw new Error('reCAPTCHA verification failed. Please try again.');
    }
    
    throw new Error('Failed to send OTP. Please try again.');
  }
};

export { auth, onAuthStateChanged };
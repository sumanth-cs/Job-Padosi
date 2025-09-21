// import { initializeApp } from 'firebase/app';
// import { getAuth, signInWithPhoneNumber, RecaptchaVerifier } from 'firebase/auth';

// const firebaseConfig = {
//   apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
//   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
//   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
//   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
//   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
//   appId: import.meta.env.VITE_FIREBASE_APP_ID,
// };

// // Initialize Firebase
// const app = initializeApp(firebaseConfig);
// export const auth = getAuth(app);

// export const initializeRecaptcha = async (containerId) => {
//   if (window.recaptchaVerifier) {
//     window.recaptchaVerifier.clear();
//   }
//   window.recaptchaVerifier = new RecaptchaVerifier(
//     containerId,
//     {
//       size: 'normal',
//       callback: () => {},
//       'expired-callback': () => {
//         console.warn('reCAPTCHA expired');
//       },
//     },
//     auth,
//   );
//   await window.recaptchaVerifier.render();
//   return window.recaptchaVerifier;
// };

// export const sendPhoneOtp = async (phoneNumber, recaptchaVerifier) => {
//   try {
//     const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
//     return confirmationResult;
//   } catch (error) {
//     console.error('Error sending phone OTP:', error);
//     throw new Error(error.message || 'Failed to send phone OTP');
//   }
// };
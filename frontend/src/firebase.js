// // // const firebaseConfig = {
// // //   apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
// // //   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
// // //   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
// // //   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
// // //   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
// // //   appId: import.meta.env.VITE_FIREBASE_APP_ID,
// // //   measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
// // // };

// // import { initializeApp } from "firebase/app";
// // import {
// //   getAuth,
// //   RecaptchaVerifier,
// //   signInWithPhoneNumber
// // } from "firebase/auth";

// // // ✅ Your Firebase config
// // const firebaseConfig = {
// //   apiKey: "AIzaSyBlicpTWHQw0TasaITVHMesGDUW0jyGZfw",
// //   authDomain: "jobpadosi-235a0.firebaseapp.com",
// //   projectId: "jobpadosi-235a0",
// //   storageBucket: "jobpadosi-235a0.firebasestorage.app",
// //   messagingSenderId: "896284279491",
// //   appId: "1:896284279491:web:1727bf043b168a64551876",
// //   measurementId: "G-LTBYVKSYHY"
// // };

// // // ✅ Initialize Firebase
// // // const app = initializeApp(firebaseConfig);
// // // export const auth = getAuth(app);

// // // // ✅ Initialize reCAPTCHA
// // // export const initializeRecaptcha = (containerId) => {
// // //   return new Promise((resolve, reject) => {
// // //     try {
// // //       // Clear old verifier if it exists
// // //       if (window.recaptchaVerifier) {
// // //         try {
// // //           window.recaptchaVerifier.clear();
// // //         } catch (err) {
// // //           console.warn("Recaptcha clear error:", err);
// // //         }
// // //       }

// // //       // Create new verifier and attach to window
// // //       window.recaptchaVerifier = new RecaptchaVerifier(
// // //         auth,
// // //         containerId,
// // //         {
// // //           size: "invisible", // or "normal" for visible widget
// // //           callback: (response) => {
// // //             //console.log("reCAPTCHA solved:", response);
// // //             resolve(window.recaptchaVerifier);
// // //           },
// // //           "expired-callback": () => {
// // //             //console.log("reCAPTCHA expired");
// // //             reject(new Error("reCAPTCHA expired"));
// // //           },
// // //         }
// // //       );

// // //       window.recaptchaVerifier.render().then((widgetId) => {
// // //         //console.log("reCAPTCHA widget rendered:", widgetId);
// // //         resolve(window.recaptchaVerifier);
// // //       });

// // //     } catch (error) {
// // //       console.error("reCAPTCHA initialization error:", error);
// // //       reject(error);
// // //     }
// // //   });
// // // };

// // // // ✅ Send OTP


// // // 🔹 Initialize Firebase
// // const app = initializeApp(firebaseConfig);
// // export const auth = getAuth(app);

// // // ✅ Initialize reCAPTCHA (only once)
// // export const initializeRecaptcha = (containerId) => {
// //   if (!window.recaptchaVerifier) {
// //     window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
// //       size: "invisible", // or "normal" if you want to show widget
// //       callback: (response) => {
// //         //console.log("reCAPTCHA solved:", response);
// //       },
// //       "expired-callback": () => {
// //         console.warn("reCAPTCHA expired. Please verify again.");
// //       },
// //     });

// //     window.recaptchaVerifier.render().then((widgetId) => {
// //       //console.log("reCAPTCHA widget rendered:", widgetId);
// //     });
// //   }
// //   return window.recaptchaVerifier;
// // };

// // // ✅ Send OTP
// // export const sendOtp = async (phoneNumber, appVerifier) => {
// //   try {
// //     const confirmationResult = await signInWithPhoneNumber(
// //       auth,
// //       phoneNumber,
// //       appVerifier
// //     );
// //     //console.log("OTP sent successfully:", confirmationResult);
// //     return confirmationResult; // save this for OTP verification step
// //   } catch (error) {
// //     console.error("Error sending OTP:", error);
// //     throw error;
// //   }
// // };

// // // ✅ Verify OTP
// // export const verifyOtp = async (confirmationResult, otp) => {
// //   try {
// //     const result = await confirmationResult.confirm(otp);
// //     //console.log("User signed in successfully:", result.user);
// //     return result.user;
// //   } catch (error) {
// //     console.error("Error verifying OTP:", error);
// //     throw error;
// //   }
// // };

// // export const sendPhoneOtp = async (phoneNumber) => {
// //   if (!window.recaptchaVerifier) {
// //     throw new Error("Recaptcha not initialized");
// //   }
// //   try {
// //     const confirmationResult = await signInWithPhoneNumber(
// //       auth,
// //       phoneNumber,
// //       window.recaptchaVerifier
// //     );
// //     //console.log("OTP sent successfully to:", phoneNumber);
// //     return confirmationResult;
// //   } catch (error) {
// //     console.error("Error sending OTP:", error);
// //     throw error;
// //   }
// // };

// import { initializeApp } from "firebase/app";
// import {
//   getAuth,
//   RecaptchaVerifier,
//   signInWithPhoneNumber,
// } from "firebase/auth";

// const firebaseConfig = {
//   apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
//   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
//   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
//   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
//   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
//   appId: import.meta.env.VITE_FIREBASE_APP_ID,
//   measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
// };

// const app = initializeApp(firebaseConfig);
// export const auth = getAuth(app);

// export const initializeRecaptcha = (containerId) => {
//   // Clear existing verifier if any
//   if (window.recaptchaVerifier) {
//     try {
//       window.recaptchaVerifier.clear();
//     } catch (error) {
//       console.warn("Error clearing recaptcha:", error);
//     }
//   }

//   // Create new verifier
//   window.recaptchaVerifier = new RecaptchaVerifier(
//     auth,
//     containerId,
//     {
//       size: "invisible",
//       callback: (response) => {
//         //console.log("reCAPTCHA solved:", response);
//       },
//       "expired-callback": () => {
//         //console.log("reCAPTCHA expired");
//       },
//     },
    
//   );

//   return window.recaptchaVerifier;
// };

// export const sendPhoneOtp = async (phoneNumber) => {
//   try {
//     if (!window.recaptchaVerifier) {
//       throw new Error("reCAPTCHA not initialized");
//     }

//     // Format phone number if needed
//     const formattedPhone = phoneNumber.startsWith("+") 
//       ? phoneNumber 
//       : `+${phoneNumber}`;

//     const confirmationResult = await signInWithPhoneNumber(
//       auth,
//       formattedPhone,
//       window.recaptchaVerifier
//     );
    
//     return confirmationResult;
//   } catch (error) {
//     console.error("Error sending OTP:", error);
//     throw error;
//   }
// };

// export const verifyPhoneOtp = async (confirmationResult, otp) => {
//   try {
//     const result = await confirmationResult.confirm(otp);
//     return result.user;
//   } catch (error) {
//     console.error("Error verifying OTP:", error);
//     throw error;
//   }
// };

import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPhoneNumber, RecaptchaVerifier } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const initializeRecaptcha = async (containerId) => {
  if (window.recaptchaVerifier) {
    window.recaptchaVerifier.clear();
  }
  window.recaptchaVerifier = new RecaptchaVerifier(
    containerId,
    {
      size: 'normal',
      callback: () => {},
      'expired-callback': () => {
        console.warn('reCAPTCHA expired');
      },
    },
    auth,
  );
  await window.recaptchaVerifier.render();
  return window.recaptchaVerifier;
};

export const sendPhoneOtp = async (phoneNumber, recaptchaVerifier) => {
  try {
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
    return confirmationResult;
  } catch (error) {
    console.error('Error sending phone OTP:', error);
    throw new Error(error.message || 'Failed to send phone OTP');
  }
};
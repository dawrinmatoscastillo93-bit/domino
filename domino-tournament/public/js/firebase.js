// public/js/firebase.js - VERSIÓN LIMPIA SIN STORAGE
(function() {
  // 🔥 PEGA TU CONFIGURACIÓN REAL AQUÍ
  window.firebaseConfig = {
   // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  apiKey: "AIzaSyCqi31cbqPolhYdrchM-zB-JLVfSg8xSZk",
  authDomain: "torneo-domino-ceab4.firebaseapp.com",
  projectId: "torneo-domino-ceab4",
  messagingSenderId: "1064758499420",
  appId: "1:1064758499420:web:0a65aefbb39440b0bfae99",
  measurementId: "G-182H0ZC67D"
};

  loadFirebase();

  function loadFirebase() {
    // Firebase App
    const appScript = document.createElement('script');
    appScript.src = 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js';
    appScript.async = true;
    document.head.appendChild(appScript);

    appScript.onload = function() {
      // Firebase Auth
      const authScript = document.createElement('script');
      authScript.src = 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth-compat.js';
      authScript.async = true;
      document.head.appendChild(authScript);

      authScript.onload = function() {
        // Firebase Firestore
        const dbScript = document.createElement('script');
        dbScript.src = 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js';
        dbScript.async = true;
        document.head.appendChild(dbScript);

        dbScript.onload = initFirebase;
      };
    };
  }

  function initFirebase() {
    try {
      firebase.initializeApp(window.firebaseConfig);
      window.db = firebase.firestore();
      window.auth = firebase.auth();
      
      // Listeners
      window.auth.onAuthStateChanged(function(user) {
        window.currentUser = user;
      });
      
      console.log('✅ Firebase listo!');
      window.firebaseReady = true;
    } catch (error) {
      console.error('Firebase error:', error);
    }
  }
})();
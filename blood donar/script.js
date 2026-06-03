<script type="module">
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-analytics.js";
  // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyBu9M7Q4pzmV87aQwn6h-1IgX-gJwFnZVQ",
    authDomain: "blood-donar-6836a.firebaseapp.com",
    projectId: "blood-donar-6836a",
    storageBucket: "blood-donar-6836a.firebasestorage.app",
    messagingSenderId: "446339864168",
    appId: "1:446339864168:web:21eeb1cdc284ebd276cddd",
    measurementId: "G-5JRMYKKMEL"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
</script>
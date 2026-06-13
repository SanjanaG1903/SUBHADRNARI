// Import Firebase

import { initializeApp }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


// Firebase Config

const firebaseConfig = {

    apiKey:
    "AIzaSyDYOiAqamr9ZLGf9P6iiZFHd8Hkg4bUhb0",

    authDomain:
    "subhadrnari.firebaseapp.com",

    projectId:
    "subhadrnari",

    storageBucket:
    "subhadrnari.firebasestorage.app",

    messagingSenderId:
    "816737811555",

    appId:
    "1:816737811555:web:9434c71830f0910bc58c56",

    measurementId:
    "G-TVSY39KTQC"
};


// Initialize Firebase

const app =
initializeApp(firebaseConfig);

const auth =
getAuth(app);


// SIGNUP FUNCTION

window.signupUser =
function () {

    const email =
    document.getElementById(
        "signupEmail"
    ).value;

    const password =
    document.getElementById(
        "signupPassword"
    ).value;

    createUserWithEmailAndPassword(
        auth,
        email,
        password
    )

    .then(() => {

        alert(
            "Account Created Successfully!"
        );

        document.getElementById(
            "signupForm"
        ).style.display = "none";

        document.getElementById(
            "loginForm"
        ).style.display = "block";
    })

    .catch((error) => {

        alert(error.message);
    });
};



// LOGIN FUNCTION

window.loginUser =
function () {

    const email =
    document.getElementById(
        "loginEmail"
    ).value;

    const password =
    document.getElementById(
        "loginPassword"
    ).value;

    signInWithEmailAndPassword(
        auth,
        email,
        password
    )

    .then(() => {

        alert(
            "Login Successful!"
        );

        window.location.href =
        "dashboard.html";
    })

    .catch((error) => {

        alert(error.message);
    });
};
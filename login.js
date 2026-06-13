// Show Signup Form
function showSignup() {

    document.getElementById(
        "loginForm"
    ).style.display = "none";

    document.getElementById(
        "signupForm"
    ).style.display = "block";
}


// Show Login Form
function showLogin() {

    document.getElementById(
        "signupForm"
    ).style.display = "none";

    document.getElementById(
        "loginForm"
    ).style.display = "block";
}
// const API = "http://localhost:3000/users";
const user=new User(base_url+"users");
async function loginUser(e) {

    e.preventDefault();

    let isValid = true;

    // EMAIL
    let email = $("#email").val().trim();

    if (email === "") {
        $("#email").addClass("is-invalid").removeClass("is-valid");
        isValid = false;

    } 
    else {
        $("#email").removeClass("is-invalid").addClass("is-valid");
    }

    // PASSWORD
    let password = $("#password").val().trim();

    if (password === "") {
        $("#password").addClass("is-invalid").removeClass("is-valid");
        isValid = false;
    } 
    else {
        $("#password").removeClass("is-invalid").addClass("is-valid");
    }

    // STOP IF INVALID
    if (!isValid) {
        return;
    }

    try {

        // FETCH USERS
        let response = await user.getUser();

        // FIND USER
        let validUser = response.find(user =>
            user.email === email
        );
        let valid=false;
        if(validUser && await comparePassword(password,validUser.password )){
            valid=true;
        }
        // SUCCESS
        if (valid) {

            localStorage.setItem("loggedInUser",JSON.stringify(validUser)
            );
            await sweetAlert("success","Login Successful", "Welcome back!");

            window.location.href = "main.html";

        } else {
            await sweetAlert("error","Login Failed", "Invalid Email or Password");
        }

    } catch (error) {
        await sweetAlert("error","Server Error", "Unable to connect to server");
    }
}

$("#loginForm").on("submit", loginUser);
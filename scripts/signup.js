// const API = "http://localhost:3000/users";
const u=new User(base_url+"users");
//ONLY 14 YEARS OR OLDER

let today = new Date();

let maxDate = new Date(today.getFullYear() - 14, today.getMonth(), today.getDate());

$("#dob").attr("max", maxDate.toISOString().split("T")[0]);


// FULLNAME VALIDATION
$("#fullname").on("input", function () {

    let fullnamePattern = /^[A-Za-z ]+$/;

    if (!fullnamePattern.test($(this).val().trim())) {

        $(this).addClass("is-invalid").removeClass("is-valid");

    } else {

        $(this).removeClass("is-invalid").addClass("is-valid");
    }
});


// EMAIL VALIDATION
$("#email").on("input", function () {

    let emailPattern = /^[a-z0-9]+@[a-z0-9]+\.[a-z]{2,}$/;

    if (!emailPattern.test($(this).val().trim())) {

        $(this).addClass("is-invalid").removeClass("is-valid");

    } else {

        $(this).removeClass("is-invalid").addClass("is-valid");
    }
});


// MOBILE VALIDATION
$("#mnumber").on("input", function () {

    let mobilePattern = /^[0-9]{10}$/;

    if (!mobilePattern.test($(this).val().trim())) {

        $(this).addClass("is-invalid").removeClass("is-valid");

    } else {

        $(this).removeClass("is-invalid").addClass("is-valid");
    }
});


// DOB VALIDATION
$("#dob").on("input", function () {
    if ($(this).val() === "") {

        $(this).addClass("is-invalid").removeClass("is-valid");

    } else {

        $(this).removeClass("is-invalid").addClass("is-valid");
    }
});


// GENDER VALIDATION
$("input[name='gender']").on("change", function () {

    $("#genderError").addClass("d-none");
});


// COUNTRY VALIDATION
$("#country").on("change", function () {

    if ($(this).val() === "") {

        $(this).addClass("is-invalid").removeClass("is-valid");

    } else {

        $(this).removeClass("is-invalid").addClass("is-valid");
    }
});


// ADDRESS VALIDATION
$("#address").on("input", function () {

    if ($(this).val().trim().length < 10) {

        $(this).addClass("is-invalid").removeClass("is-valid");

    } else {

        $(this).removeClass("is-invalid").addClass("is-valid");
    }
});


// PASSWORD VALIDATION
$("#password").on("input", function () {

    let passwordPattern =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordPattern.test($(this).val())) {

        $(this).addClass("is-invalid").removeClass("is-valid");

    } else {

        $(this).removeClass("is-invalid").addClass("is-valid");
    }
});


// CONFIRM PASSWORD VALIDATION
$("#confirmPassword").on("input", function () {

    if ( $("#password").val() !== $(this).val() || $(this).val() === "")
    {
        $(this).addClass("is-invalid").removeClass("is-valid");
    } 
    else {
        $(this).removeClass("is-invalid").addClass("is-valid");
    }
});


// SKILLS VALIDATION
$("input[name='skills']").on("change", function () {

    if ($("input[name='skills']:checked").length > 0) {

        $("#skillsError").addClass("d-none");
    }
});


// SUBMIT
$("#signupForm").on("submit", async function (e) {

    e.preventDefault();

    let isValid = true;

    let fullname = $("#fullname");
    let email = $("#email");
    let mobile = $("#mnumber");
    let dob = $("#dob");
    let gender = $("input[name='gender']:checked");
    let country = $("#country");
    let address = $("#address");
    let password = $("#password");
    let confirmPassword = $("#confirmPassword");
    let skills = $("input[name='skills']:checked");

    // FULLNAME
    let fullnamePattern = /^[A-Za-z ]+$/;

    if (!fullnamePattern.test(fullname.val().trim())) {
        fullname.addClass("is-invalid");
        isValid = false;
    }

    // EMAIL
    let emailPattern = /^[a-z0-9]+@[a-z0-9]+\.[a-z]{2,}$/;

    if (!emailPattern.test(email.val().trim())) {

        email.addClass("is-invalid");
        isValid = false;
    }

    // MOBILE
    let mobilePattern = /^[0-9]{10}$/;

    if (!mobilePattern.test(mobile.val().trim())) {

        mobile.addClass("is-invalid");
        isValid = false;
    }

    // DOB
    if (dob.val() === "") {

        dob.addClass("is-invalid");
        isValid = false;
    }

    // GENDER
    if (gender.length === 0) {

        $("#genderError").removeClass("d-none");
        isValid = false;
    }

    // COUNTRY
    if (country.val() === "") {

        country.addClass("is-invalid");
        isValid = false;
    }

    // ADDRESS
    if (address.val().trim().length < 10) {

        address.addClass("is-invalid");
        isValid = false;
    }

    // PASSWORD
    let passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    if (!passwordPattern.test(password.val())) {

        password.addClass("is-invalid");
        isValid = false;
    }

    // CONFIRM PASSWORD
    if (password.val() !== confirmPassword.val() || confirmPassword.val() === "")
     {

        confirmPassword.addClass("is-invalid");
        isValid = false;
    }

    // SKILLS
    if (skills.length === 0) {

        $("#skillsError").removeClass("d-none");
        isValid = false;
    }

    // STOP
    if (!isValid) {
        return;
    }
    // const hashedPassword= hashPassword(password.val());
    // USER OBJECT
    let userData = {

        fullname:  fullname.val().trim().split(" ").map(word =>
                    word.charAt(0).toUpperCase() +
                    word.slice(1).toLowerCase()
                )
                .join(" "),
        email: email.val(),
        mobile: mobile.val(),
        dob: dob.val(),
        gender: gender.val(),
        country: country.val(),
        address: address.val(),
        password: await hashPassword(password.val()),
        skills: skills.map(function () {
            return $(this).val();
        }).get()
    };

    try {
        await u.createUser(userData);
        await Swal.fire({
            icon: "success",
            title: "Registration Successful",
            text: "Redirecting to Login Page...",
            timer: 2000,
            showConfirmButton: false
        });

        $("#signupForm")[0].reset();
        localStorage.removeItem("signupDraft");
        setTimeout(() => {
            window.location.href = "login.html";
        }, 1000);
    } 
    catch (error) {
        await toast(true,"error","JSON Server Not Running","top-end",false,2000,true);
    }
});


//store in local storage
$("#signupForm input,#signupForm textarea,#signupForm select").on("input change",()=>{
    let formData = {
        fullname: $("#fullname").val(),
        email: $("#email").val(),
        mobile: $("#mnumber").val(),
        dob: $("#dob").val(),
        gender: $("input[name='gender']:checked").val(),
        country: $("#country").val(),
        address: $("#address").val(),
        password: $("#password").val(),
        confirmPassword: $("#confirmPassword").val(),

        skills: $("input[name='skills']:checked").map(function () {
                return $(this).val();
            }).get()
    };

    localStorage.setItem("signupDraft",JSON.stringify(formData));
});


// get data from local storage
function loadForm(){

    const userData = JSON.parse(localStorage.getItem("signupDraft"));

    if(!userData) return;

    $("#fullname").val(userData.fullname || '');
    $("#email").val(userData.email || '');
    $("#mnumber").val(userData.mobile || '');
    $("#dob").val(userData.dob || '');
    $("#country").val(userData.country || '');
    $("#address").val(userData.address || '');
    $("input[name='gender']").each(function () {
        if ($(this).val() === userData.gender) {
            $(this).prop("checked", true);
        }
    });
    $("input[name='skills']").each(function () {
        if (userData.skills.includes($(this).val())) {
            $(this).prop("checked", true);
        }
    });

}

loadForm();
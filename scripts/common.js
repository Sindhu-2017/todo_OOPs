const base_url="http://localhost:3000/";
async function sweetAlert(icon,title ,text){
    return await Swal.fire({
        icon:icon,
        title:title,
        text:text
    });
}
async function sweetAlert2(icon,title,text,showCancelButton,cancelButtonColor,confirmButtonColor,confirmButtonText){
    return await Swal.fire({
        icon:icon,
        title:title,
        text:text,
        showCancelButton:showCancelButton,
        cancelButtonColor:cancelButtonColor,
        confirmButtonColor:confirmButtonColor,
        confirmButtonText:confirmButtonText
    });
}
async function toast(toast,icon,title,position,showConfirmButton,timer,timerProgressBar){
    return await Swal.fire({
        toast:toast,
        icon:icon,
        title:title,
        position:position,
        showConfirmButton:showConfirmButton,
        timer:timer,
        timerProgressBar:timerProgressBar
    });
}

function themeChange(themeBtn){
    document.body.classList.toggle("dark-theme");

    if(document.body.classList.contains("dark-theme")){
        localStorage.setItem("theme","dark");
        themeBtn.innerHTML='<i class="bi bi-sun-fill"></i>';
    }
    else{
        localStorage.setItem("theme","light");
        themeBtn.innerHTML='<i class="bi bi-moon-stars-fill"></i>';
    }
}

function loadTheme(themeBtn){
    if(localStorage.getItem("theme")==="dark"){
        document.body.classList.add("dark-theme");
        themeBtn.innerHTML='<i class="bi bi-sun-fill"></i>';
    }
}
async function hashPassword(password) {
    return await bcrypt.hash(password,10);
}
async function comparePassword(password,hash) {
    return await bcrypt.compare(password,hash);
}

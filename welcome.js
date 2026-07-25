$(document).ready(function () {

    $('#signup').click(function (e) {
        e.preventDefault();
        window.location.href = "./signup.html";
    });

    $('#login').click(function (e) {
        e.preventDefault();
        window.location.href = "./login.html";
    });

    $('#guest').click(function (e) {
        e.preventDefault();
        window.location.href = "./listings.html";
    });

});
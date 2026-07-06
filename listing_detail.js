$(document).ready(function () {

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    fetch(`https://sayt-be.onrender.com/api/listing_detail/${id}/`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
        .then(response => response.json())
        .then(data => {
            console.log(data);
        });
}); 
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

            $('#listing_detail_container').html('');
            const detailContainer = $('#listing_detail_container');

            const listingDetail = $(`
    <div class="listing-detail">

        <div class="images">

            ${data.images && data.images.length > 1 ? '<span class="prev">&#10094;</span>' : ''}

            ${data.images && data.images.length > 0
                    ? `<img class="main-image" src="${data.images[0].image}" alt="${data.make} ${data.model}">`
                    : '<p>No images available</p>'
                }

            ${data.images && data.images.length > 1 ? '<span class="next">&#10095;</span>' : ''}

        </div>

        <h2>${data.make} ${data.model}</h2>
        <p>Price: ${data.price} AZN</p>
        <p>Year: ${data.year}</p>
        <p>Engine: ${data.engine} L</p>
        <p>Mileage: ${data.mileage} km</p>
        <p>Time: ${data.time}</p>
        <p>Location: ${data.location}</p>
        <p>Color: ${data.color}</p>
        <p>Transmission: ${data.transmission}</p>
        <p>Body Type: ${data.body_type}</p>
        <p>Fuel Type: ${data.fuel}</p>
        <p>Description: ${data.description}</p>

    </div>
`);

            detailContainer.append(listingDetail);

            let currentIndex = 0;

            detailContainer.on('click', '.next', function () {
                currentIndex++;

                if (currentIndex >= data.images.length) {
                    currentIndex = 0;
                }

                $('.main-image').attr('src', data.images[currentIndex].image);
            });

            detailContainer.on('click', '.prev', function () {
                currentIndex--;

                if (currentIndex < 0) {
                    currentIndex = data.images.length - 1;
                }

                $('.main-image').attr('src', data.images[currentIndex].image);
            });

        });
}); 
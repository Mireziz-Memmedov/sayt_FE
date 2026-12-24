$(document).ready(function () {
    const menuButton = $('.minimenu .btn');
    const menu = $('.minimenu .dropdown');
    const listingsContainer = document.getElementById('listings-container');

    function setMenuOpen(isOpen) {
        menu.stop(true, true)[isOpen ? 'slideDown' : 'slideUp'](150);
        menuButton.attr('aria-expanded', String(isOpen));
        menuButton.attr('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    }

    menuButton.on('click', function () {
        setMenuOpen($(this).attr('aria-expanded') !== 'true');
    });

    $(document).on('click', function (event) {
        if (!$(event.target).closest('.minimenu').length) {
            setMenuOpen(false);
        }
    });

    $(document).on('keydown', function (event) {
        if (event.key === 'Escape' && menuButton.attr('aria-expanded') === 'true') {
            setMenuOpen(false);
            menuButton.trigger('focus');
        }
    });

    menu.find('a').on('click', function () {
        setMenuOpen(false);
    });

    function createTextElement(tagName, className, value) {
        const element = document.createElement(tagName);
        if (className) element.className = className;
        element.textContent = value == null || value === '' ? '—' : String(value);
        return element;
    }

    function createListingCard(listing) {
        const card = document.createElement('a');
        card.className = 'listing-box';
        card.href = `listing_detail.html?id=${encodeURIComponent(listing.id)}`;
        card.setAttribute('aria-label', `View ${listing.make || 'car'} ${listing.model || ''} listing`);

        const imageBox = document.createElement('div');
        imageBox.className = 'imgbox';
        const firstImage = Array.isArray(listing.images) ? listing.images[0] : null;
        if (firstImage && firstImage.image) {
            const image = document.createElement('img');
            image.src = firstImage.image;
            image.alt = `${listing.make || 'Car'} ${listing.model || ''}`.trim();
            image.loading = 'lazy';
            image.decoding = 'async';
            image.width = 800;
            image.height = 600;
            imageBox.append(image);
        } else {
            imageBox.append(createTextElement('span', 'image-placeholder', 'Photo unavailable'));
        }

        const body = document.createElement('div');
        body.className = 'textbox';
        const heading = document.createElement('div');
        heading.className = 'listing-card-heading';
        heading.append(createTextElement('h2', 'listing-card-title', `${listing.make || ''} ${listing.model || ''}`.trim() || 'Car listing'));
        heading.append(createTextElement('span', 'listing-price', `${listing.price ?? '—'} AZN`));

        const specs = document.createElement('div');
        specs.className = 'listing-specs';
        [listing.year, listing.engine ? `${listing.engine} L` : null, listing.mileage != null ? `${listing.mileage} km` : null]
            .filter(value => value != null && value !== '')
            .forEach(value => specs.append(createTextElement('span', '', value)));

        body.append(heading, specs);
        body.append(createTextElement('p', 'listing-location', listing.location || 'Location unavailable'));
        body.append(createTextElement('p', 'listing-time', listing.time || ''));
        card.append(imageBox, body);
        return card;
    }

    async function loadListings() {
        listingsContainer.setAttribute('aria-busy', 'true');
        listingsContainer.replaceChildren(createTextElement('p', 'listing-state', 'Loading listings…'));

        try {
            const response = await fetch('https://sayt-be.onrender.com/api/listing/', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });
            if (!response.ok) throw new Error(`Listings request failed (${response.status})`);

            const data = await response.json();
            if (!Array.isArray(data)) throw new Error('Unexpected listings response');

            if (data.length === 0) {
                listingsContainer.replaceChildren(createTextElement('p', 'listing-state', 'No cars have been listed yet. Please check again soon.'));
                return;
            }

            const fragment = document.createDocumentFragment();
            data.forEach(listing => fragment.append(createListingCard(listing)));
            listingsContainer.replaceChildren(fragment);
        } catch (error) {
            console.error('Unable to load listings:', error);
            listingsContainer.replaceChildren(createTextElement('p', 'listing-state', 'Listings could not be loaded. Please refresh the page and try again.'));
        } finally {
            listingsContainer.setAttribute('aria-busy', 'false');
        }
    }

    loadListings();
});


$(document).ready(function () {
    const menuButton = $('.minimenu .btn');
    const menu = $('.minimenu .dropdown');
    const listingsContainer = document.getElementById('listings-container');
    const filterForm = document.getElementById('listing-filters');
    const pagination = document.getElementById('listing-pagination');
    const previousButton = pagination.querySelector('[data-page="previous"]');
    const nextButton = pagination.querySelector('[data-page="next"]');
    const pageLabel = pagination.querySelector('span');
    const apiUrl = 'https://sayt-be.onrender.com/api/listing/';
    let currentPage = 1;
    let pageCount = 1;
    let requestController;

    function setMenuOpen(isOpen) {
        menu.stop(true, true)[isOpen ? 'slideDown' : 'slideUp'](150);
        menuButton.attr('aria-expanded', String(isOpen));
        menuButton.attr('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    }

    menuButton.on('click', function () {
        setMenuOpen($(this).attr('aria-expanded') !== 'true');
    });

    $(document).on('click', function (event) {
        if (!$(event.target).closest('.minimenu').length) setMenuOpen(false);
    });

    $(document).on('keydown', function (event) {
        if (event.key === 'Escape' && menuButton.attr('aria-expanded') === 'true') {
            setMenuOpen(false);
            menuButton.trigger('focus');
        }
    });

    menu.find('a').on('click', function () { setMenuOpen(false); });

    function textElement(tagName, className, value) {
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
            imageBox.append(textElement('span', 'image-placeholder', 'Photo unavailable'));
        }

        const body = document.createElement('div');
        body.className = 'textbox';
        const heading = document.createElement('div');
        heading.className = 'listing-card-heading';
        heading.append(textElement('h2', 'listing-card-title', `${listing.make || ''} ${listing.model || ''}`.trim() || 'Car listing'));
        heading.append(textElement('span', 'listing-price', `${listing.price ?? '—'} AZN`));
        const specs = document.createElement('div');
        specs.className = 'listing-specs';
        [listing.year, listing.engine ? `${listing.engine} L` : null, listing.mileage != null ? `${listing.mileage} km` : null]
            .filter(value => value != null && value !== '')
            .forEach(value => specs.append(textElement('span', '', value)));
        body.append(heading, specs);
        body.append(textElement('p', 'listing-location', listing.location || 'Location unavailable'));
        body.append(textElement('p', 'listing-time', listing.time || ''));
        card.append(imageBox, body);
        return card;
    }

    function updatePagination(data) {
        pageCount = Math.max(1, Math.ceil(data.count / data.page_size));
        pagination.hidden = pageCount <= 1;
        previousButton.disabled = !data.previous;
        nextButton.disabled = !data.next;
        pageLabel.textContent = `Page ${currentPage} of ${pageCount}`;
    }

    async function loadListings(page = 1) {
        if (requestController) requestController.abort();
        requestController = new AbortController();
        const formData = new FormData(filterForm);
        const params = new URLSearchParams();
        for (const [key, value] of formData.entries()) {
            if (String(value).trim()) params.set(key, String(value).trim());
        }
        params.set('page', String(page));
        currentPage = page;
        listingsContainer.setAttribute('aria-busy', 'true');
        pagination.hidden = true;
        listingsContainer.replaceChildren(textElement('p', 'listing-state', 'Loading listings…'));

        try {
            const response = await fetch(`${apiUrl}?${params.toString()}`, { method: 'GET', signal: requestController.signal });
            if (!response.ok) throw new Error(`Listings request failed (${response.status})`);
            const data = await response.json();
            if (!data || !Array.isArray(data.results) || typeof data.count !== 'number') {
                throw new Error('Unexpected paginated listings response');
            }
            if (data.results.length === 0) {
                listingsContainer.replaceChildren(textElement('p', 'listing-state', 'No cars match your search. Try adjusting the filters.'));
            } else {
                const fragment = document.createDocumentFragment();
                data.results.forEach(listing => fragment.append(createListingCard(listing)));
                listingsContainer.replaceChildren(fragment);
                updatePagination(data);
            }
        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('Unable to load listings:', error);
                listingsContainer.replaceChildren(textElement('p', 'listing-state', 'Listings could not be loaded. Please refresh the page and try again.'));
            }
        } finally {
            listingsContainer.setAttribute('aria-busy', 'false');
        }
    }

    filterForm.addEventListener('submit', event => {
        event.preventDefault();
        loadListings(1);
    });
    filterForm.addEventListener('reset', () => window.setTimeout(() => loadListings(1), 0));
    previousButton.addEventListener('click', () => loadListings(Math.max(1, currentPage - 1)));
    nextButton.addEventListener('click', () => loadListings(currentPage + 1));
    loadListings();
});


$(document).ready(function () {
    const container = document.getElementById('listing_detail_container');
    const menuButton = $('.minimenu .btn');
    const menu = $('.minimenu .dropdown');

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

    menu.find('a').on('click', function () {
        setMenuOpen(false);
    });

    function textElement(tagName, className, value) {
        const element = document.createElement(tagName);
        if (className) element.className = className;
        element.textContent = value == null || value === '' ? '—' : String(value);
        return element;
    }

    function setState(message) {
        const state = textElement('p', 'detail-state', message);
        state.setAttribute('role', 'status');
        container.replaceChildren(state);
        container.setAttribute('aria-busy', 'false');
    }

    function addSpec(specs, label, value) {
        const item = document.createElement('div');
        item.className = 'listing-spec';
        item.append(textElement('dt', '', label), textElement('dd', '', value));
        specs.append(item);
    }

    function renderListing(data) {
        const article = document.createElement('article');
        article.className = 'listing-detail';
        const layout = document.createElement('div');
        layout.className = 'listing-layout';

        const images = Array.isArray(data.images) ? data.images.filter(item => item && item.image) : [];
        const gallery = document.createElement('div');
        gallery.className = 'images';
        gallery.setAttribute('aria-label', 'Listing photos');

        let currentIndex = 0;
        let mainImage = null;
        let counter = null;
        if (images.length) {
            mainImage = document.createElement('img');
            mainImage.className = 'main-image';
            mainImage.src = images[0].image;
            mainImage.alt = `${data.make || 'Car'} ${data.model || ''} photo 1 of ${images.length}`.trim();
            mainImage.loading = 'eager';
            mainImage.decoding = 'async';
            mainImage.fetchPriority = 'high';
            gallery.append(mainImage);
        } else {
            gallery.append(textElement('div', 'image-placeholder', 'No photos available for this listing'));
        }

        if (images.length > 1) {
            const previous = document.createElement('button');
            previous.type = 'button';
            previous.className = 'gallery-control prev';
            previous.setAttribute('aria-label', 'Previous photo');
            previous.textContent = '‹';
            const next = document.createElement('button');
            next.type = 'button';
            next.className = 'gallery-control next';
            next.setAttribute('aria-label', 'Next photo');
            next.textContent = '›';
            counter = textElement('span', 'image-counter', `1 / ${images.length}`);
            counter.setAttribute('aria-live', 'polite');
            gallery.append(previous, next, counter);

            function showImage(index) {
                currentIndex = (index + images.length) % images.length;
                mainImage.src = images[currentIndex].image;
                mainImage.alt = `${data.make || 'Car'} ${data.model || ''} photo ${currentIndex + 1} of ${images.length}`.trim();
                counter.textContent = `${currentIndex + 1} / ${images.length}`;
            }

            previous.addEventListener('click', () => showImage(currentIndex - 1));
            next.addEventListener('click', () => showImage(currentIndex + 1));
        }

        const content = document.createElement('div');
        content.className = 'listing-content';
        content.append(textElement('span', 'listing-price', `${data.price ?? '—'} AZN`));
        const title = textElement('h1', 'listing-title', `${data.make || ''} ${data.model || ''}`.trim() || 'Car listing');
        content.append(title);
        content.append(textElement('p', 'listing-location', `${data.location || 'Location unavailable'}${data.time ? ` · ${data.time}` : ''}`));

        const specs = document.createElement('dl');
        specs.className = 'listing-specs';
        addSpec(specs, 'Year', data.year);
        addSpec(specs, 'Mileage', data.mileage != null ? `${data.mileage} km` : null);
        addSpec(specs, 'Engine', data.engine ? `${data.engine} L` : null);
        addSpec(specs, 'Transmission', data.transmission);
        addSpec(specs, 'Fuel', data.fuel);
        addSpec(specs, 'Body type', data.body_type);
        addSpec(specs, 'Color', data.color);
        content.append(specs);

        const description = document.createElement('section');
        description.className = 'listing-description';
        description.append(textElement('h2', '', 'About this car'));
        description.append(textElement('p', '', data.description || 'No description provided.'));
        content.append(description);
        layout.append(gallery, content);
        article.append(layout);
        container.replaceChildren(article);
        container.setAttribute('aria-busy', 'false');
    }

    async function loadListing() {
        const id = new URLSearchParams(window.location.search).get('id');
        if (!id || !/^\d+$/.test(id)) {
            setState('This listing could not be found. Return to the listings page and choose a car.');
            return;
        }

        container.setAttribute('aria-busy', 'true');
        setState('Loading listing details…');
        container.setAttribute('aria-busy', 'true');

        try {
            const response = await fetch(`https://sayt-be.onrender.com/api/listing_detail/${encodeURIComponent(id)}/`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });
            if (!response.ok) throw new Error(`Listing request failed (${response.status})`);
            const data = await response.json();
            renderListing(data);
        } catch (error) {
            console.error('Unable to load listing details:', error);
            setState('Listing details could not be loaded. Please return to listings and try again.');
        }
    }

    loadListing();
});


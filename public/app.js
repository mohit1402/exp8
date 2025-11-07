document.addEventListener('DOMContentLoaded', () => {
    
    const addPhotoForm = document.getElementById('add-photo-form');
    const portfolioGrid = document.getElementById('portfolio-grid');
        // NEW
    const apiUrl = '/api/photos';

    /**
     * Fetches all photos from the API and displays them
     */
    const fetchPhotos = async () => {
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) throw new Error('Network response was not ok');
            const photos = await response.json();
            
            displayPhotos(photos);

        } catch (error) {
            console.error('Error fetching photos:', error);
            portfolioGrid.innerHTML = '<p>Failed to load photos.</p>';
        }
    };

    /**
     * Renders the photos into the portfolio grid
     * @param {Array} photos - An array of photo objects
     */
    const displayPhotos = (photos) => {
        portfolioGrid.innerHTML = ''; // Clear existing photos
        
        if (photos.length === 0) {
            portfolioGrid.innerHTML = '<p>No photos in the portfolio yet.</p>';
            return;
        }

        photos.forEach(photo => {
            const photoCard = document.createElement('div');
            photoCard.className = 'photo-card';
            photoCard.dataset.id = photo._id;

            photoCard.innerHTML = `
                <img src="${photo.imageUrl}" alt="${photo.title}">
                <div class="photo-card-info">
                    <h3>${photo.title}</h3>
                    <p>${photo.description || 'No description'}</p>
                    <span class="price">$${photo.price.toFixed(2)}</span>
                </div>
                <button class="delete-btn" data-id="${photo._id}">&times;</button>
            `;
            
            portfolioGrid.appendChild(photoCard);
        });
    };

    /**
     * Handles the form submission for adding a new photo
     */
    addPhotoForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Prevent default form submission

        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const imageUrl = document.getElementById('imageUrl').value;
        const price = parseFloat(document.getElementById('price').value);

        const newPhoto = { title, description, imageUrl, price };

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newPhoto),
            });

            if (!response.ok) {
                throw new Error('Failed to add photo');
            }

            // Clear the form and refresh the photo list
            addPhotoForm.reset();
            fetchPhotos();

        } catch (error) {
            console.error('Error adding photo:', error);
            alert('Failed to add photo. Please check the console.');
        }
    });

    /**
     * Handles clicks on the delete buttons using event delegation
     */
    portfolioGrid.addEventListener('click', async (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const photoId = e.target.dataset.id;
            
            if (!confirm('Are you sure you want to delete this photo?')) {
                return;
            }

            try {
                const response = await fetch(`${apiUrl}/${photoId}`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete photo');
                }
                
                // Refresh the photo list
                fetchPhotos();

            } catch (error) {
                console.error('Error deleting photo:', error);
                alert('Failed to delete photo.');
            }
        }
    });

    // Initial load of photos when the page starts
    fetchPhotos();
});
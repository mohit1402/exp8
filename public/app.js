document.addEventListener('DOMContentLoaded', () => {
    
    const addPhotoForm = document.getElementById('add-photo-form');
    const portfolioGrid = document.getElementById('portfolio-grid');
    const logoutBtn = document.getElementById('logout-btn');
    const welcomeUser = document.getElementById('welcome-user');

    // Get token and username from localStorage
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    
    // API URL (now relative)
    const apiUrl = '/api/photos';

    // Check if token exists (auth.js should have already redirected, but this is a safety net)
    if (!token) {
        window.location.href = '/login.html';
        return; // Stop script execution
    }

    // Display welcome message
    if (username) {
        welcomeUser.textContent = `Welcome, ${username}!`;
    }

    // --- Prepare Auth Headers ---
    const authHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };

    /**
     * Fetches all photos from the API and displays them
     */
    const fetchPhotos = async () => {
        try {
            const response = await fetch(apiUrl, {
                headers: { 'Authorization': `Bearer ${token}` } // Send token
            });
            
            if (response.status === 401) { // Token is invalid or expired
                 alert('Session expired. Please log in again.');
                 handleLogout();
                 return;
            }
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
     */
    const displayPhotos = (photos) => {
        // (This function is UNCHANGED from Exercise 8)
        portfolioGrid.innerHTML = ''; 
        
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
        e.preventDefault(); 

        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const imageUrl = document.getElementById('imageUrl').value;
        const price = parseFloat(document.getElementById('price').value);

        const newPhoto = { title, description, imageUrl, price };

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: authHeaders, // Send auth headers
                body: JSON.stringify(newPhoto),
            });

            if (!response.ok) {
                throw new Error('Failed to add photo');
            }

            addPhotoForm.reset();
            fetchPhotos();

        } catch (error) {
            console.error('Error adding photo:', error);
            alert('Failed to add photo. Please check the console.');
        }
    });

    /**
     * Handles clicks on the delete buttons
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
                    headers: { 'Authorization': `Bearer ${token}` } // Send token
                });

                if (!response.ok) {
                    throw new Error('Failed to delete photo');
                }
                
                fetchPhotos();

            } catch (error) {
                console.error('Error deleting photo:', error);
                alert('Failed to delete photo.');
            }
        }
    });

    /**
     * Handles user logout
     */
    const handleLogout = () => {
        // Clear user data from storage
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        // Redirect to login page
        window.location.href = '/login.html';
    };

    // Add event listener for the logout button
    logoutBtn.addEventListener('click', handleLogout);

    // Initial load of photos
    fetchPhotos();
});
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const errorMessage = document.getElementById('error-message');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorMessage.textContent = ''; // Clear previous errors

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const response = await fetch('/api/users/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username, // API accepts username or email here
                    password
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                errorMessage.textContent = data.message || 'Login failed';
            } else {
                // Login successful
                // Store token and user info in localStorage
                localStorage.setItem('token', data.token);
                localStorage.setItem('username', data.username);
                
                // Redirect to the main photo app (index.html)
                window.location.href = '/index.html';
            }

        } catch (error) {
            console.error('Login error:', error);
            errorMessage.textContent = 'An unexpected error occurred.';
        }
    });
});
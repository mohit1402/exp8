document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('register-form');
    const errorMessage = document.getElementById('error-message');

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorMessage.textContent = ''; // Clear previous errors

        const fullName = document.getElementById('fullName').value;
        const email = document.getElementById('email').value;
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Front-end validation
        if (password !== confirmPassword) {
            errorMessage.textContent = 'Passwords do not match';
            return;
        }

        if (password.length < 6) {
             errorMessage.textContent = 'Password must be at least 6 characters long';
             return;
        }

        try {
            const response = await fetch('/api/users/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fullName,
                    email,
                    username,
                    password
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                // Display error message from server
                errorMessage.textContent = data.message || 'Registration failed';
            } else {
                // Success
                alert('Registration successful! Please log in.');
                window.location.href = '/login.html'; // Redirect to login page
            }

        } catch (error) {
            console.error('Registration error:', error);
            errorMessage.textContent = 'An unexpected error occurred.';
        }
    });
});
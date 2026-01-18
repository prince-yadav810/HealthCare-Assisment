
// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('Healthcare Support App initialized');

        // Get form elements
    const form = document.getElementById('healthcareForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    const responseSection = document.getElementById('responseSection');
    const aiResponse = document.getElementById('aiResponse');
    const newRequestBtn = document.getElementById('newRequestBtn');

            // Form submission handler
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Basic valdation
        if (!validateForm()) {
            return;
        }

        // Collect form data
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            message: document.getElementById('message').value.trim()
        };

        console.log('Submitting form data:', formData);

        // Show loading state
        setLoadingState(true);

        try {
            // Send data to backnd
            const response = await fetch('/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();
            console.log('Server response:', result);

            if (result.success) {
                // Show success response
                showResponse(result.aiSummary, 'success');
            } else {
                // Show errorr
                showResponse(result.error || 'Something went wrong. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Request failed:', error);
            showResponse('Failed to connect to server. Please check your connection and try again.', 'error');
        } finally {
            setLoadingState(false);
        }
    });

    // Handle "New Request" button click
    newRequestBtn.addEventListener('click', function() {
        resetForm();
    });

    /**
     * Validate form inputs
     * @returns {boolean} - True if valid
     */
    function validateForm() {
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();

        // Check required fields
        if (!name) {
            alert('Please enter your name');
            return false;
        }

        if (!email) {
            alert('Please enter your email address');
            return false;
        }

        // Simple email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address');
            return false;
        }

        if (!message) {
            alert('Please describe your health issue or request');
            return false;
        }

        return true;
    }

    /**
     * Toggle loading state on submit button
     * @param {boolean} isLoading 
     */
    function setLoadingState(isLoading) {
        submitBtn.disabled = isLoading;
        btnText.style.display = isLoading ? 'none' : 'inline';
        btnLoader.style.display = isLoading ? 'inline' : 'none';
    }

    /**
     * Display response from server
     * @param {string} message - Response message
     * @param {string} type - 'success' or 'error'
     */
    function showResponse(message, type) {
        // Hide form
        form.style.display = 'none';

                            // Show response section
        responseSection.style.display = 'block';

                            // Set response content and style
        aiResponse.textContent = message;
        aiResponse.className = 'ai-response';
        
        if (type === 'success') {
            aiResponse.classList.add('success-message');
        } else {
            aiResponse.classList.add('error-message');
        }

        // Scroll to response
        responseSection.scrollIntoView({ behavior: 'smooth' });
    }

    /**
     * Reset form for new submission
     */
    function resetForm() {
        // Clear form fields
        form.reset();

        // Hide response section
        responseSection.style.display = 'none';

        // Show form again
        form.style.display = 'block';

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        console.log('Form reset for new request');
    }
});

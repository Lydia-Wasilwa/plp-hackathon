// Authentication handling
class AuthManager {
    constructor() {
        this.baseURL = 'http://localhost:5000/api'; // Flask backend URL
        this.setupAuthForms();
    }

    setupAuthForms() {
        // Login form
        const loginForm = document.getElementById('loginFormElement');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Signup form
        const signupForm = document.getElementById('signupFormElement');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }

        // Form switching
        document.getElementById('showSignup')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.switchForm('signup');
        });

        document.getElementById('showLogin')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.switchForm('login');
        });

        // Payment form
        const paymentForm = document.getElementById('paymentForm');
        if (paymentForm) {
            paymentForm.addEventListener('submit', (e) => this.handlePayment(e));
        }
    }

    switchForm(type) {
        const loginForm = document.getElementById('loginForm');
        const signupForm = document.getElementById('signupForm');

        if (type === 'signup') {
            loginForm.classList.remove('active');
            signupForm.classList.add('active');
        } else {
            signupForm.classList.remove('active');
            loginForm.classList.add('active');
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');

        if (!this.validateEmail(email)) {
            window.quizApp.showNotification('Please enter a valid email address', 'error');
            return;
        }

        if (password.length < 6) {
            window.quizApp.showNotification('Password must be at least 6 characters', 'error');
            return;
        }

        try {
            const response = await this.makeRequest('/auth/login', {
                email,
                password
            });

            if (response.success) {
                localStorage.setItem('authToken', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                
                window.quizApp.isAuthenticated = true;
                window.quizApp.currentUser = response.user;
                
                document.getElementById('authModal').classList.remove('active');
                window.quizApp.showDashboard();
                window.quizApp.showNotification('Welcome back!', 'success');
            } else {
                window.quizApp.showNotification(response.message || 'Login failed', 'error');
            }
        } catch (error) {
            window.quizApp.showNotification('Network error. Please try again.', 'error');
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const name = formData.get('name');
        const email = formData.get('email');
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');

        // Validation
        if (!name || name.length < 2) {
            window.quizApp.showNotification('Please enter your full name', 'error');
            return;
        }

        if (!this.validateEmail(email)) {
            window.quizApp.showNotification('Please enter a valid email address', 'error');
            return;
        }

        if (password.length < 6) {
            window.quizApp.showNotification('Password must be at least 6 characters', 'error');
            return;
        }

        if (password !== confirmPassword) {
            window.quizApp.showNotification('Passwords do not match', 'error');
            return;
        }

        try {
            const response = await this.makeRequest('/auth/register', {
                name,
                email,
                password
            });

            if (response.success) {
                localStorage.setItem('authToken', response.token);
                localStorage.setItem('user', JSON.stringify(response.user));
                
                window.quizApp.isAuthenticated = true;
                window.quizApp.currentUser = response.user;
                
                document.getElementById('authModal').classList.remove('active');
                window.quizApp.showDashboard();
                window.quizApp.showNotification('Account created successfully!', 'success');
            } else {
                window.quizApp.showNotification(response.message || 'Registration failed', 'error');
            }
        } catch (error) {
            window.quizApp.showNotification('Network error. Please try again.', 'error');
        }
    }

    async handlePayment(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const cardNumber = formData.get('cardNumber');
        const expiryDate = formData.get('expiryDate');
        const cvv = formData.get('cvv');

        // Basic validation
        if (!cardNumber || !expiryDate || !cvv) {
            window.quizApp.showNotification('Please fill in all payment details', 'error');
            return;
        }

        try {
            // In a real implementation, this would integrate with Instasend or Stripe
            const response = await this.makeRequest('/payments/subscribe', {
                plan: 'pro',
                paymentMethod: {
                    cardNumber,
                    expiryDate,
                    cvv
                }
            });

            if (response.success) {
                document.getElementById('paymentModal').classList.remove('active');
                window.quizApp.showNotification('Subscription activated successfully!', 'success');
                this.updateUserSubscription('pro');
            } else {
                window.quizApp.showNotification(response.message || 'Payment failed', 'error');
            }
        } catch (error) {
            window.quizApp.showNotification('Payment processing error. Please try again.', 'error');
        }
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    async makeRequest(endpoint, data = null) {
        // For development, simulate API responses
        if (endpoint === '/auth/login') {
            return this.simulateLogin(data);
        } else if (endpoint === '/auth/register') {
            return this.simulateRegistration(data);
        } else if (endpoint === '/payments/subscribe') {
            return this.simulatePayment(data);
        }

        // In production, this would make actual HTTP requests to your Flask backend
        /*
        const options = {
            method: data ? 'POST' : 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(`${this.baseURL}${endpoint}`, options);
        return await response.json();
        */
    }

    // Simulation methods for demo purposes
    simulateLogin(data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                if (data.email === 'demo@example.com' && data.password === 'password') {
                    resolve({
                        success: true,
                        token: 'demo_token_' + Date.now(),
                        user: {
                            id: 1,
                            name: 'Demo User',
                            email: data.email,
                            subscription: 'free'
                        }
                    });
                } else {
                    resolve({
                        success: false,
                        message: 'Invalid credentials'
                    });
                }
            }, 1000);
        });
    }

    simulateRegistration(data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    token: 'demo_token_' + Date.now(),
                    user: {
                        id: Date.now(),
                        name: data.name,
                        email: data.email,
                        subscription: 'free'
                    }
                });
            }, 1000);
        });
    }

    simulatePayment(data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    subscription: 'pro',
                    message: 'Payment processed successfully'
                });
            }, 2000);
        });
    }

    updateUserSubscription(plan) {
        if (window.quizApp.currentUser) {
            window.quizApp.currentUser.subscription = plan;
            localStorage.setItem('user', JSON.stringify(window.quizApp.currentUser));
        }
    }
}

// Initialize auth manager
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});
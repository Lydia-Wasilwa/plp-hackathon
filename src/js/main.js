// Main application logic
class QuizApp {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.currentSection = 'overview';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
        this.setupMobileMenu();
    }

    setupEventListeners() {
        // Navigation buttons
        document.getElementById('loginBtn')?.addEventListener('click', () => this.showAuthModal('login'));
        document.getElementById('signupBtn')?.addEventListener('click', () => this.showAuthModal('signup'));
        document.getElementById('getStartedBtn')?.addEventListener('click', () => this.showAuthModal('signup'));
        
        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.remove('active');
            });
        });

        // Close modal when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });

        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(link.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // Generate quiz button
        document.getElementById('generateQuizBtn')?.addEventListener('click', () => {
            this.generateQuiz();
        });

        // Dashboard navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                this.switchDashboardSection(section);
            });
        });

        // Logout button
        document.getElementById('logoutBtn')?.addEventListener('click', () => {
            this.logout();
        });

        // Pricing upgrade buttons
        document.querySelectorAll('.pricing-card .btn-primary').forEach(btn => {
            btn.addEventListener('click', () => {
                this.showPaymentModal();
            });
        });
    }

    setupMobileMenu() {
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const navMenu = document.getElementById('navMenu');
        
        if (mobileMenuBtn && navMenu) {
            mobileMenuBtn.addEventListener('click', () => {
                navMenu.classList.toggle('active');
                mobileMenuBtn.classList.toggle('active');
            });
        }
    }

    showAuthModal(type = 'login') {
        const modal = document.getElementById('authModal');
        const loginForm = document.getElementById('loginForm');
        const signupForm = document.getElementById('signupForm');

        if (type === 'login') {
            loginForm.classList.add('active');
            signupForm.classList.remove('active');
        } else {
            signupForm.classList.add('active');
            loginForm.classList.remove('active');
        }

        modal.classList.add('active');
    }

    showPaymentModal() {
        if (!this.isAuthenticated) {
            this.showAuthModal('signup');
            return;
        }
        
        const modal = document.getElementById('paymentModal');
        modal.classList.add('active');
    }

    checkAuthStatus() {
        // Check if user is logged in (check localStorage or make API call)
        const token = localStorage.getItem('authToken');
        if (token) {
            this.isAuthenticated = true;
            this.showDashboard();
        }
    }

    showDashboard() {
        document.getElementById('landing').style.display = 'none';
        document.getElementById('features').style.display = 'none';
        document.getElementById('pricing').style.display = 'none';
        document.getElementById('navbar').style.display = 'none';
        document.getElementById('dashboard').classList.remove('hidden');
    }

    switchDashboardSection(section) {
        // Hide all sections
        document.querySelectorAll('.dashboard-section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        
        // Show selected section
        document.getElementById(`${section}Section`).classList.add('active');
        document.querySelector(`[data-section="${section}"]`).classList.add('active');
        
        this.currentSection = section;
    }

    async generateQuiz() {
        const title = document.getElementById('quizTitle').value;
        const subject = document.getElementById('quizSubject').value;
        const questionCount = document.getElementById('questionCount').value;
        const difficulty = document.getElementById('difficulty').value;
        const description = document.getElementById('quizDescription').value;

        if (!title || !subject || !description) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        // Show loading overlay
        document.getElementById('loadingOverlay').classList.remove('hidden');

        try {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // In a real implementation, this would call your Flask backend
            const quizData = await this.callAIAPI({
                title,
                subject,
                questionCount,
                difficulty,
                description
            });

            this.showNotification('Quiz generated successfully!', 'success');
            this.switchDashboardSection('quizzes');
            
        } catch (error) {
            this.showNotification('Failed to generate quiz. Please try again.', 'error');
        } finally {
            document.getElementById('loadingOverlay').classList.add('hidden');
        }
    }

    async callAIAPI(quizParams) {
        // This would integrate with your Flask backend
        // For demo purposes, we'll simulate the response
        const response = {
            id: Date.now(),
            title: quizParams.title,
            subject: quizParams.subject,
            questions: [],
            createdAt: new Date().toISOString()
        };

        // Generate sample questions based on parameters
        for (let i = 0; i < parseInt(quizParams.questionCount); i++) {
            response.questions.push({
                id: i + 1,
                type: 'multiple_choice',
                question: `Sample ${quizParams.subject} question ${i + 1}`,
                options: ['Option A', 'Option B', 'Option C', 'Option D'],
                correctAnswer: 0,
                difficulty: quizParams.difficulty
            });
        }

        return response;
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        `;

        // Add to document
        document.body.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);

        // Manual close
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }

    logout() {
        localStorage.removeItem('authToken');
        this.isAuthenticated = false;
        this.currentUser = null;
        
        // Reset to landing page
        document.getElementById('dashboard').classList.add('hidden');
        document.getElementById('landing').style.display = 'block';
        document.getElementById('features').style.display = 'block';
        document.getElementById('pricing').style.display = 'block';
        document.getElementById('navbar').style.display = 'block';
        
        this.showNotification('Logged out successfully', 'success');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.quizApp = new QuizApp();
});

// Add notification styles
const notificationStyles = `
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 4000;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-width: 300px;
    animation: slideInRight 0.3s ease;
}

.notification-success {
    background: #10B981;
}

.notification-error {
    background: #EF4444;
}

.notification-info {
    background: #3B82F6;
}

.notification-close {
    background: none;
    border: none;
    color: white;
    font-size: 18px;
    cursor: pointer;
    padding: 0;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
}

@keyframes slideInRight {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}
`;

// Add styles to document
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);
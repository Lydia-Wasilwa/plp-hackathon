// Dashboard functionality
class DashboardManager {
    constructor() {
        this.quizzes = [];
        this.analytics = {};
        
        this.init();
    }

    init() {
        this.loadUserData();
        this.setupQuizManagement();
        this.setupAnalytics();
    }

    async loadUserData() {
        try {
            // In production, fetch from Flask backend
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            
            if (user.id) {
                await this.loadQuizzes();
                await this.loadAnalytics();
                this.renderDashboard();
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }

    async loadQuizzes() {
        // Simulate loading quizzes from backend
        this.quizzes = [
            {
                id: 1,
                title: 'Biology Final Exam',
                subject: 'Biology',
                questionCount: 25,
                createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                attempts: 47,
                averageScore: 85
            },
            {
                id: 2,
                title: 'Mathematics Quiz',
                subject: 'Mathematics',
                questionCount: 15,
                createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
                attempts: 23,
                averageScore: 78
            },
            {
                id: 3,
                title: 'History Assessment',
                subject: 'History',
                questionCount: 20,
                createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                attempts: 31,
                averageScore: 92
            }
        ];
    }

    async loadAnalytics() {
        // Simulate analytics data
        this.analytics = {
            totalQuizzes: this.quizzes.length,
            totalQuestions: this.quizzes.reduce((sum, quiz) => sum + quiz.questionCount, 0),
            totalAttempts: this.quizzes.reduce((sum, quiz) => sum + quiz.attempts, 0),
            averageScore: Math.round(this.quizzes.reduce((sum, quiz) => sum + quiz.averageScore, 0) / this.quizzes.length)
        };
    }

    renderDashboard() {
        this.renderQuizzesList();
        this.updateStats();
    }

    renderQuizzesList() {
        const quizzesSection = document.getElementById('quizzesSection');
        if (!quizzesSection) return;

        let quizzesHTML = `
            <div class="section-header">
                <h1>My Quizzes</h1>
                <button class="btn btn-primary" onclick="window.quizApp.switchDashboardSection('generate')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <line x1="12" y1="5" x2="12" y2="19"/>
                        <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Create New Quiz
                </button>
            </div>
            <div class="quizzes-grid">
        `;

        this.quizzes.forEach(quiz => {
            quizzesHTML += `
                <div class="quiz-card">
                    <div class="quiz-header">
                        <h3>${quiz.title}</h3>
                        <div class="quiz-actions">
                            <button class="btn btn-ghost" onclick="dashboardManager.editQuiz(${quiz.id})">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                    <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                </svg>
                            </button>
                            <button class="btn btn-ghost" onclick="dashboardManager.shareQuiz(${quiz.id})">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
                                    <polyline points="16,6 12,2 8,6"/>
                                    <line x1="12" y1="2" x2="12" y2="15"/>
                                </svg>
                            </button>
                            <button class="btn btn-ghost" onclick="dashboardManager.deleteQuiz(${quiz.id})">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <polyline points="3,6 5,6 21,6"/>
                                    <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2v2"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div class="quiz-meta">
                        <span class="quiz-subject">${quiz.subject}</span>
                        <span class="quiz-questions">${quiz.questionCount} questions</span>
                    </div>
                    <div class="quiz-stats">
                        <div class="quiz-stat">
                            <span class="stat-label">Attempts</span>
                            <span class="stat-value">${quiz.attempts}</span>
                        </div>
                        <div class="quiz-stat">
                            <span class="stat-label">Avg Score</span>
                            <span class="stat-value">${quiz.averageScore}%</span>
                        </div>
                        <div class="quiz-stat">
                            <span class="stat-label">Created</span>
                            <span class="stat-value">${this.formatDate(quiz.createdAt)}</span>
                        </div>
                    </div>
                    <div class="quiz-footer">
                        <button class="btn btn-primary btn-full" onclick="dashboardManager.previewQuiz(${quiz.id})">
                            Preview Quiz
                        </button>
                    </div>
                </div>
            `;
        });

        quizzesHTML += '</div>';
        quizzesSection.innerHTML = quizzesHTML;
    }

    updateStats() {
        // Update stats in overview section
        const statValues = document.querySelectorAll('.stat-value');
        if (statValues.length >= 4) {
            statValues[0].textContent = this.analytics.totalQuizzes;
            statValues[1].textContent = this.analytics.totalQuestions.toLocaleString();
            statValues[2].textContent = this.analytics.totalAttempts.toLocaleString();
            statValues[3].textContent = this.analytics.averageScore + '%';
        }
    }

    editQuiz(quizId) {
        const quiz = this.quizzes.find(q => q.id === quizId);
        if (quiz) {
            // Switch to generate section and populate form
            window.quizApp.switchDashboardSection('generate');
            
            document.getElementById('quizTitle').value = quiz.title;
            document.getElementById('quizSubject').value = quiz.subject.toLowerCase();
            document.getElementById('questionCount').value = quiz.questionCount;
            
            window.quizApp.showNotification('Quiz loaded for editing', 'info');
        }
    }

    shareQuiz(quizId) {
        const quiz = this.quizzes.find(q => q.id === quizId);
        if (quiz) {
            const shareUrl = `${window.location.origin}/quiz/${quiz.id}`;
            
            if (navigator.share) {
                navigator.share({
                    title: quiz.title,
                    text: `Check out this quiz: ${quiz.title}`,
                    url: shareUrl
                });
            } else {
                // Fallback to clipboard
                navigator.clipboard.writeText(shareUrl).then(() => {
                    window.quizApp.showNotification('Quiz link copied to clipboard!', 'success');
                });
            }
        }
    }

    async deleteQuiz(quizId) {
        if (confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
            try {
                // In production, make API call to Flask backend
                const response = await this.makeRequest(`/quizzes/${quizId}`, null, 'DELETE');
                
                if (response.success) {
                    this.quizzes = this.quizzes.filter(q => q.id !== quizId);
                    this.renderQuizzesList();
                    this.updateStats();
                    window.quizApp.showNotification('Quiz deleted successfully', 'success');
                } else {
                    window.quizApp.showNotification('Failed to delete quiz', 'error');
                }
            } catch (error) {
                window.quizApp.showNotification('Error deleting quiz', 'error');
            }
        }
    }

    previewQuiz(quizId) {
        const quiz = this.quizzes.find(q => q.id === quizId);
        if (quiz) {
            // Open quiz in new tab/window
            window.open(`/quiz/${quiz.id}`, '_blank');
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return date.toLocaleDateString();
        }
    }

    async makeRequest(endpoint, data = null, method = 'POST') {
        // Simulate API responses for demo
        await new Promise(resolve => setTimeout(resolve, 500));
        
        return {
            success: true,
            data: data
        };
    }

    setupQuizManagement() {
        // Add quiz card styles
        const quizStyles = `
        .quizzes-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
            gap: 24px;
        }

        .quiz-card {
            background: white;
            border-radius: 12px;
            border: 1px solid #E5E7EB;
            padding: 24px;
            transition: all 0.2s ease;
        }

        .quiz-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
            border-color: #8B5CF6;
        }

        .quiz-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            margin-bottom: 16px;
        }

        .quiz-header h3 {
            font-size: 1.25rem;
            font-weight: 600;
            color: #1F2937;
            flex: 1;
            margin-right: 16px;
        }

        .quiz-actions {
            display: flex;
            gap: 4px;
        }

        .quiz-actions .btn {
            padding: 8px;
            min-width: auto;
        }

        .quiz-actions .btn svg {
            width: 16px;
            height: 16px;
        }

        .quiz-meta {
            display: flex;
            gap: 16px;
            margin-bottom: 20px;
        }

        .quiz-subject {
            background: #EEF2FF;
            color: #6366F1;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 500;
        }

        .quiz-questions {
            color: #6B7280;
            font-size: 14px;
        }

        .quiz-stats {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 16px;
            margin-bottom: 24px;
            padding: 16px;
            background: #F9FAFB;
            border-radius: 8px;
        }

        .quiz-stat {
            text-align: center;
        }

        .quiz-stat .stat-label {
            display: block;
            font-size: 12px;
            color: #6B7280;
            margin-bottom: 4px;
        }

        .quiz-stat .stat-value {
            font-weight: 600;
            color: #1F2937;
        }

        .quiz-footer {
            margin-top: 20px;
        }
        `;

        const styleSheet = document.createElement('style');
        styleSheet.textContent = quizStyles;
        document.head.appendChild(styleSheet);
    }

    setupAnalytics() {
        // Analytics visualization setup would go here
        // In a real implementation, you might use Chart.js or D3.js
    }
}

// Initialize dashboard manager
document.addEventListener('DOMContentLoaded', () => {
    window.dashboardManager = new DashboardManager();
});
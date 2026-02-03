/**
 * Navigation Component
 * AI Learning Platform
 */

import themeManager from '../utils/theme.js';

// Initialize navigation
export function initNavigation() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        // Close mobile menu when clicking a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }

    // Initialize theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        // Set initial icon
        updateThemeIcon(themeManager.getTheme());

        themeToggle.addEventListener('click', () => {
            const newTheme = themeManager.toggleTheme();
            updateThemeIcon(newTheme);

            // Show toast notification
            const message = newTheme === 'dark' ? '🌙 Dark mode enabled' : '☀️ Light mode enabled';
            showToast(message, 'info');
        });

        // Listen for theme changes from other sources
        window.addEventListener('themechange', (e) => {
            updateThemeIcon(e.detail.theme);
        });
    }
}

function updateThemeIcon(theme) {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;

    const icon = themeToggle.querySelector('i');
    if (icon) {
        // Remove existing icon
        icon.setAttribute('data-lucide', theme === 'dark' ? 'moon' : 'sun');

        // Re-initialize Lucide icons
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }
}

// Toast notification system
export function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = {
        success: 'check-circle',
        error: 'alert-circle',
        warning: 'alert-triangle',
        info: 'info'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type} animate-slide-in-right`;
    toast.innerHTML = `
        <i data-lucide="${icons[type]}" class="toast-icon"></i>
        <div class="toast-content">
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i data-lucide="x"></i>
        </button>
    `;

    container.appendChild(toast);

    // Re-initialize Lucide icons
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

// Show/hide loading overlay
export function setLoading(isLoading) {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        if (isLoading) {
            overlay.classList.remove('hidden');
        } else {
            overlay.classList.add('hidden');
        }
    }
}

export default {
    initNavigation,
    showToast,
    setLoading
};

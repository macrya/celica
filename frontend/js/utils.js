// Utility Functions for SpeakUp

// ============= TOAST NOTIFICATIONS =============
const toast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'info', duration = 3000) {
    this.init();

    const toastEl = document.createElement('div');
    toastEl.className = `toast toast-${type}`;
    toastEl.innerHTML = `
      <i class="icon-${type}"></i>
      <span>${message}</span>
    `;

    this.container.appendChild(toastEl);

    setTimeout(() => {
      toastEl.style.animation = 'slideIn 0.3s ease reverse';
      setTimeout(() => toastEl.remove(), 300);
    }, duration);
  },

  success(message, duration) {
    this.show(message, 'success', duration);
  },

  error(message, duration) {
    this.show(message, 'error', duration);
  },

  info(message, duration) {
    this.show(message, 'info', duration);
  },
};

// ============= MODAL =============
const modal = {
  create(title, content, actions = []) {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h3>${title}</h3>
          <button class="btn-icon close-modal">&times;</button>
        </div>
        <div class="modal-body">${content}</div>
        <div class="modal-footer">
          ${actions.map(action => `
            <button class="btn btn-${action.type || 'primary'}" data-action="${action.action}">
              ${action.label}
            </button>
          `).join('')}
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    // Close on backdrop click
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        this.close(backdrop);
      }
    });

    // Close on close button click
    backdrop.querySelector('.close-modal').addEventListener('click', () => {
      this.close(backdrop);
    });

    // Handle action buttons
    actions.forEach(action => {
      const btn = backdrop.querySelector(`[data-action="${action.action}"]`);
      if (btn) {
        btn.addEventListener('click', () => {
          if (action.callback) action.callback();
          this.close(backdrop);
        });
      }
    });

    // Show modal
    setTimeout(() => backdrop.classList.add('active'), 10);

    return backdrop;
  },

  close(backdrop) {
    backdrop.classList.remove('active');
    setTimeout(() => backdrop.remove(), 300);
  },

  confirm(title, message, onConfirm) {
    return this.create(title, `<p>${message}</p>`, [
      { label: 'Cancel', type: 'secondary', action: 'cancel' },
      { label: 'Confirm', type: 'primary', action: 'confirm', callback: onConfirm }
    ]);
  },
};

// ============= LOADING =============
const loading = {
  overlay: null,

  show() {
    if (!this.overlay) {
      this.overlay = document.createElement('div');
      this.overlay.className = 'loading-overlay';
      this.overlay.innerHTML = '<div class="spinner"></div>';
      document.body.appendChild(this.overlay);
    }
    this.overlay.style.display = 'flex';
  },

  hide() {
    if (this.overlay) {
      this.overlay.style.display = 'none';
    }
  },
};

// ============= DATE FORMATTING =============
const formatDate = (date) => {
  const now = new Date();
  const postDate = new Date(date);
  const diffMs = now - postDate;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return postDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: postDate.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
};

// ============= NUMBER FORMATTING =============
const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

// ============= FORM VALIDATION =============
const validateForm = (formElement) => {
  const inputs = formElement.querySelectorAll('input, textarea, select');
  let isValid = true;

  inputs.forEach(input => {
    const error = input.parentElement.querySelector('.error-message');
    if (error) error.remove();

    if (input.hasAttribute('required') && !input.value.trim()) {
      showFieldError(input, 'This field is required');
      isValid = false;
    }

    if (input.type === 'email' && input.value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(input.value)) {
        showFieldError(input, 'Please enter a valid email');
        isValid = false;
      }
    }

    if (input.dataset.minLength && input.value.length < parseInt(input.dataset.minLength)) {
      showFieldError(input, `Minimum ${input.dataset.minLength} characters required`);
      isValid = false;
    }
  });

  return isValid;
};

const showFieldError = (input, message) => {
  const error = document.createElement('span');
  error.className = 'error-message';
  error.style.color = 'var(--secondary-pink)';
  error.style.fontSize = '0.875rem';
  error.style.marginTop = '0.25rem';
  error.style.display = 'block';
  error.textContent = message;
  input.parentElement.appendChild(error);
  input.style.borderColor = 'var(--secondary-pink)';
};

// ============= PROTECT ROUTE (Auth Required) =============
const protectRoute = () => {
  if (!isAuthenticated()) {
    window.location.href = '/pages/login.html';
    return false;
  }
  return true;
};

// ============= DEBOUNCE =============
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// ============= TRUNCATE TEXT =============
const truncate = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + '...';
};

// ============= CHARACTER COUNTER =============
const initCharCounter = (input, maxLength) => {
  const counter = document.createElement('span');
  counter.className = 'char-counter';
  counter.style.fontSize = '0.875rem';
  counter.style.color = 'var(--gray-400)';
  counter.style.display = 'block';
  counter.style.marginTop = '0.25rem';
  counter.style.textAlign = 'right';

  const updateCounter = () => {
    const remaining = maxLength - input.value.length;
    counter.textContent = `${input.value.length} / ${maxLength}`;
    counter.style.color = remaining < 20 ? 'var(--secondary-pink)' : 'var(--gray-400)';
  };

  input.parentElement.appendChild(counter);
  input.addEventListener('input', updateCounter);
  updateCounter();
};

// ============= SKELETON LOADER =============
const createSkeleton = (type = 'card', count = 1) => {
  const skeletons = [];

  for (let i = 0; i < count; i++) {
    const skeleton = document.createElement('div');
    skeleton.className = 'glass-card';

    if (type === 'card') {
      skeleton.innerHTML = `
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text" style="width: 70%;"></div>
      `;
    } else if (type === 'post') {
      skeleton.innerHTML = `
        <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
          <div class="skeleton skeleton-avatar"></div>
          <div style="flex: 1;">
            <div class="skeleton skeleton-text" style="width: 30%;"></div>
            <div class="skeleton skeleton-text" style="width: 20%; height: 0.75rem;"></div>
          </div>
        </div>
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text"></div>
      `;
    }

    skeletons.push(skeleton);
  }

  return skeletons;
};

// ============= SCROLL TO TOP =============
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// ============= IMAGE PREVIEW =============
const previewImage = (input, previewElement) => {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = (e) => {
      previewElement.src = e.target.result;
      previewElement.style.display = 'block';
    };
    reader.readAsDataURL(input.files[0]);
  }
};

// ============= LOCAL STORAGE HELPERS =============
const storage = {
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return false;
    }
  },

  get(key) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error removing from localStorage:', error);
      return false;
    }
  },

  clear() {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  },
};

// ============= COPY TO CLIPBOARD =============
const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
    return true;
  } catch (error) {
    toast.error('Failed to copy');
    return false;
  }
};

// ============= SHARE =============
const share = async (title, text, url) => {
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return true;
    } catch (error) {
      console.error('Error sharing:', error);
      return false;
    }
  } else {
    // Fallback: copy URL to clipboard
    copyToClipboard(url);
    return false;
  }
};

// API Base URL
const API_BASE = '/api';

// Utility Functions
function showLoading(show = true) {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = show ? 'block' : 'none';
    }
}

function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
    }
}

function hideError(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.style.display = 'none';
    }
}

function showSuccess(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
    }
}

// Validation Functions
function validateUsername(username) {
    if (username.length < 6 || username.length > 16) {
        return 'Username must be 6-16 characters long';
    }
    if (!/^[A-Za-z0-9_]+$/.test(username)) {
        return 'Username can only contain letters, numbers, and underscores';
    }
    return null;
}

function validateEmail(email) {
    const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
    if (!emailRegex.test(email)) {
        return 'Please enter a valid email address';
    }
    return null;
}

function validatePassword(password) {
    if (password.length < 8) {
        return 'Password must be at least 8 characters long';
    }
    if (!/(?=.*[a-z])/.test(password)) {
        return 'Password must contain at least one lowercase letter';
    }
    if (!/(?=.*[A-Z])/.test(password)) {
        return 'Password must contain at least one uppercase letter';
    }
    if (!/(?=.*\d)/.test(password)) {
        return 'Password must contain at least one number';
    }
    if (!/(?=.*[@$!%*?&])/.test(password)) {
        return 'Password must contain at least one special character (@$!%*?&)';
    }
    return null;
}

// Registration Handler
async function handleRegister(event) {
    event.preventDefault();

    // Clear previous errors
    hideError('usernameError');
    hideError('emailError');
    hideError('passwordError');
    hideError('confirmPasswordError');

    const formData = new FormData(event.target);
    const username = formData.get('username');
    const email = formData.get('email');
    const password = formData.get('password');
    const passwordConfirm = formData.get('password_confirm');

    // Client-side validation
    let hasErrors = false;

    const usernameError = validateUsername(username);
    if (usernameError) {
        showError('usernameError', usernameError);
        hasErrors = true;
    }

    const emailError = validateEmail(email);
    if (emailError) {
        showError('emailError', emailError);
        hasErrors = true;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
        showError('passwordError', passwordError);
        hasErrors = true;
    }

    if (password !== passwordConfirm) {
        showError('confirmPasswordError', 'Passwords do not match');
        hasErrors = true;
    }

    if (hasErrors) return;

    // Show loading
    showLoading(true);
    document.getElementById('registerBtn').disabled = true;

    try {
        const response = await fetch(`${API_BASE}/auth/register/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username,
                email,
                password,
                password_confirm: passwordConfirm
            })
        });

        const data = await response.json();

        if (response.ok) {
            showSuccess('successMessage', 'Registration successful! Redirecting to login...');
            setTimeout(() => {
                window.location.href = '/login/';
            }, 2000);
        } else {
            // Handle server validation errors
            if (data.username) {
                showError('usernameError', data.username[0]);
            }
            if (data.email) {
                showError('emailError', data.email[0]);
            }
            if (data.password) {
                showError('passwordError', data.password[0]);
            }
            if (data.non_field_errors) {
                showError('confirmPasswordError', data.non_field_errors[0]);
            }
        }
    } catch (error) {
        showError('confirmPasswordError', 'Network error. Please try again.');
    } finally {
        showLoading(false);
        document.getElementById('registerBtn').disabled = false;
    }
}

// Login Handler
async function handleLogin(event) {
    event.preventDefault();

    hideError('usernameError');
    hideError('passwordError');
    hideError('loginError');

    const formData = new FormData(event.target);
    const username = formData.get('username');
    const password = formData.get('password');

    if (!username) {
        showError('usernameError', 'Username is required');
        return;
    }

    if (!password) {
        showError('passwordError', 'Password is required');
        return;
    }

    showLoading(true);
    document.getElementById('loginBtn').disabled = true;

    try {
        const response = await fetch(`${API_BASE}/auth/login/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            // Store tokens
            localStorage.setItem('access_token', data.access);
            localStorage.setItem('refresh_token', data.refresh);
            localStorage.setItem('user_info', JSON.stringify(data.user));

            // Redirect to blog
            window.location.href = '/blog/';
        } else {
            showError('loginError', data.error || 'Invalid credentials');
        }
    } catch (error) {
        showError('loginError', 'Network error. Please try again.');
    } finally {
        showLoading(false);
        document.getElementById('loginBtn').disabled = false;
    }
}

// Load User Info
function loadUserInfo() {
    const userInfo = localStorage.getItem('user_info');
    if (userInfo) {
        const user = JSON.parse(userInfo);
        const welcomeElement = document.getElementById('welcomeUser');
        if (welcomeElement) {
            welcomeElement.textContent = `Hello, ${user.username}!`;
        }
    }
}

// Load Blog Posts
async function loadBlogPosts() {
    const container = document.getElementById('postsContainer');
    if (!container) return;

    showLoading(true);

    try {
        const response = await fetch(`${API_BASE}/posts/`);
        const posts = await response.json();

        if (posts.length === 0) {
            container.innerHTML = '<p>No posts yet. Create your first post!</p>';
        } else {
            container.innerHTML = posts.map(post => `
                <div class="blog-post">
                    <h3>${post.title}</h3>
                    <div class="meta">
                        By ${post.author.username} on ${new Date(post.created_at).toLocaleDateString()}
                    </div>
                    <p>${post.content}</p>
                </div>
            `).join('');
        }
    } catch (error) {
        container.innerHTML = '<p>Error loading posts. Please try again.</p>';
    } finally {
        showLoading(false);
    }
}

// Create Post Handler
async function handleCreatePost(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const title = formData.get('title');
    const content = formData.get('content');

    if (!title || !content) {
        alert('Please fill in all fields');
        return;
    }

    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = '/login/';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/posts/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title, content })
        });

        if (response.ok) {
            // Clear form
            event.target.reset();
            // Reload posts
            loadBlogPosts();
            alert('Post created successfully!');
        } else {
            const data = await response.json();
            alert('Error creating post: ' + (data.detail || 'Unknown error'));
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

// Logout Handler
function handleLogout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_info');
    window.location.href = '/';
}

// Add the new CRUD functions
function escapeQuotes(str) {
    return str.replace(/'/g, '&#39;').replace(/"/g, '&quot;');
}

function readPost(postId) {
    window.location.href = `/post/?id=${postId}`;
}

async function updatePost(postId, currentTitle, currentContent) {
    const title = currentTitle.replace(/&#39;/g, "'").replace(/&quot;/g, '"');
    const content = currentContent.replace(/&#39;/g, "'").replace(/&quot;/g, '"');

    const newTitle = prompt('Update title:', title);
    if (newTitle === null || newTitle.trim() === '') return;

    const newContent = prompt('Update content:', content);
    if (newContent === null || newContent.trim() === '') return;

    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = '/login/';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/posts/${postId}/`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                title: newTitle.trim(),
                content: newContent.trim()
            })
        });

        if (response.ok) {
            if (typeof loadBlogPosts === 'function') {
                loadBlogPosts();
            } else if (typeof loadAllPosts === 'function') {
                loadAllPosts();
            }
            alert('Post updated successfully!');
        } else {
            const data = await response.json();
            alert('Error updating post: ' + (data.detail || 'Unknown error'));
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
        return;
    }

    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = '/login/';
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/posts/${postId}/`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            if (typeof loadBlogPosts === 'function') {
                loadBlogPosts();
            } else if (typeof loadAllPosts === 'function') {
                loadAllPosts();
            }
            alert('Post deleted successfully!');
        } else {
            const data = await response.json();
            alert('Error deleting post: ' + (data.detail || 'Unknown error'));
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

// Remove or comment out these functions:
// function viewPost(postId) {
//     window.location.href = `/post/?id=${postId}`;
// }

// function goToRecentPosts() {
//     window.location.href = '/recent-posts/';
// }

// Navigate to Recent Posts Page
function goToRecentPosts() {
    window.location.href = '/recent-posts/';
}





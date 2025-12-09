// Data management
let emails = [];
let history = [];

// Parse and add emails from input
function parseEmails() {
    const input = document.getElementById('emailInput').value.trim();
    
    if (!input) {
        showToast('Vui lòng nhập danh sách email', 'error');
        return;
    }

    const emailList = input.split('\n')
        .map(email => email.trim())
        .filter(email => email.length > 0 && isValidEmail(email));

    if (emailList.length === 0) {
        showToast('Không tìm thấy email hợp lệ', 'error');
        return;
    }

    // Add new emails
    const addedCount = emailList.length;
    emailList.forEach(email => {
        if (!emails.includes(email)) {
            emails.push(email);
            addHistory('Thêm mới', email);
        }
    });

    showToast(`Đã thêm ${addedCount} email`, 'success');
    clearInput();
    renderEmails();
}

// Validate email format
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Render email list
function renderEmails() {
    const emailList = document.getElementById('emailList');
    const emailCount = document.getElementById('emailCount');

    if (emails.length === 0) {
        emailList.innerHTML = '<p class="empty-message">Chưa có email nào, hãy thêm mới</p>';
        emailCount.textContent = '0';
        return;
    }

    emailCount.textContent = emails.length;
    
    emailList.innerHTML = emails.map((email, index) => {
        const [username, domain] = email.split('@');
        return `
            <div class="email-item" data-index="${index}">
                <div class="email-item-header">
                    <span style="color: #999; font-size: 0.9em;">Email ${index + 1}</span>
                </div>
                <div class="email-item-main">
                    <span class="email-username">${username}</span><span class="email-domain">@${domain}</span>
                </div>
                <div class="email-actions">
                    <button class="btn btn-copy" onclick="copyUsername('${username}', '${email}')">
                        📋 Copy Username
                    </button>
                    <button class="btn btn-copy-full" onclick="copyFull('${email}')">
                        📋 Copy Full
                    </button>
                    <button class="btn btn-delete" onclick="deleteEmail(${index})">
                        🗑️ Xóa
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Copy username to clipboard
function copyUsername(username, email) {
    copyToClipboard(username);
    showToast(`Đã copy username: ${username}`, 'success');
    addHistory('Copy username', email, username);
}

// Copy full email to clipboard
function copyFull(email) {
    copyToClipboard(email);
    showToast(`Đã copy: ${email}`, 'success');
    addHistory('Copy full email', email);
}

// Delete email
function deleteEmail(index) {
    const email = emails[index];
    emails.splice(index, 1);
    addHistory('Xóa email', email);
    showToast(`Đã xóa: ${email}`, 'success');
    renderEmails();
}

// Copy to clipboard helper
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        // Success - toast already shown in the calling function
    }).catch(err => {
        console.error('Lỗi copy:', err);
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
    });
}

// Add to history
function addHistory(action, email, details = '') {
    const timestamp = new Date().toLocaleString('vi-VN');
    history.unshift({
        action,
        email,
        details,
        timestamp,
        id: Date.now()
    });

    // Keep only last 50 items
    if (history.length > 50) {
        history = history.slice(0, 50);
    }

    renderHistory();
}

// Render history
function renderHistory() {
    const historyList = document.getElementById('historyList');

    if (history.length === 0) {
        historyList.innerHTML = '<p class="empty-message">Chưa có thao tác nào</p>';
        return;
    }

    historyList.innerHTML = history.map(item => {
        let actionText = item.action;
        if (item.action === 'Copy username') {
            actionText = `${item.action} (${item.details})`;
        }

        return `
            <div class="history-item">
                <div class="history-content">
                    <div class="history-time">⏰ ${item.timestamp}</div>
                    <div class="history-action">${actionText}</div>
                    <div class="history-email">${item.email}</div>
                </div>
                <button class="btn btn-restore" onclick="restoreEmail('${item.email}')" title="Phục hồi email này">
                    ↩️ Phục hồi
                </button>
            </div>
        `;
    }).join('');
}

// Restore email from history
function restoreEmail(email) {
    if (!emails.includes(email)) {
        emails.push(email);
        showToast(`Đã phục hồi: ${email}`, 'success');
        addHistory('Phục hồi email', email);
        renderEmails();
    } else {
        showToast('Email này đã tồn tại trong danh sách', 'error');
    }
}

// Clear input
function clearInput() {
    document.getElementById('emailInput').value = '';
}

// Clear history
function clearHistory() {
    if (confirm('Bạn có chắc muốn xóa toàn bộ lịch sử thao tác?')) {
        history = [];
        renderHistory();
        showToast('Đã xóa lịch sử', 'success');
    }
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease-out reverse';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 2000);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderEmails();
    renderHistory();
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl+Enter to parse emails in textarea
    if (e.ctrlKey && e.key === 'Enter') {
        const emailInput = document.getElementById('emailInput');
        if (document.activeElement === emailInput) {
            parseEmails();
        }
    }
});

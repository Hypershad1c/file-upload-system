// Admin page JavaScript
class AdminManager {
    constructor() {
        this.files = [];
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.uploadProgress = document.getElementById('uploadProgress');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.filesList = document.getElementById('filesList');
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadFiles();
    }
    
    setupEventListeners() {
        // File input change
        this.fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });
        
        // Drag and drop
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('dragover');
        });
        
        this.uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('dragover');
        });
        
        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('dragover');
            this.handleFiles(e.dataTransfer.files);
        });
        
        // Click to upload
        this.uploadArea.addEventListener('click', () => {
            this.fileInput.click();
        });
    }
    
    async handleFiles(files) {
        if (files.length === 0) return;
        
        this.showProgress();
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const progress = ((i + 1) / files.length) * 100;
            
            try {
                await this.uploadFile(file);
                this.updateProgress(progress, `Uploaded ${file.name}`);
            } catch (error) {
                console.error('Upload error:', error);
                this.showMessage(`Failed to upload ${file.name}`, 'error');
            }
        }
        
        setTimeout(() => {
            this.hideProgress();
            this.loadFiles();
            this.fileInput.value = '';
        }, 1000);
    }
    
    async uploadFile(file) {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error('Upload failed');
        }
        
        return response.json();
    }
    
    showProgress() {
        this.uploadProgress.style.display = 'block';
        this.updateProgress(0, 'Preparing upload...');
    }
    
    updateProgress(percent, text) {
        this.progressFill.style.width = `${percent}%`;
        this.progressText.textContent = text;
    }
    
    hideProgress() {
        this.uploadProgress.style.display = 'none';
    }
    
    async loadFiles() {
        try {
            const response = await fetch('/api/files');
            this.files = await response.json();
            this.renderFiles();
        } catch (error) {
            console.error('Error loading files:', error);
            this.showMessage('Failed to load files', 'error');
        }
    }
    
    renderFiles() {
        if (this.files.length === 0) {
            this.filesList.innerHTML = '<div class="empty">No files uploaded yet</div>';
            return;
        }
        
        this.filesList.innerHTML = this.files.map(file => `
            <div class="file-item">
                <div class="file-info">
                    <div class="file-name">${this.escapeHtml(file.originalName)}</div>
                    <div class="file-meta">
                        <span>Size: <span class="file-size">${this.formatFileSize(file.size)}</span></span>
                        <span>Uploaded: ${new Date(file.uploadDate).toLocaleDateString()}</span>
                    </div>
                </div>
                <div class="file-actions">
                    <button class="btn btn-primary" onclick="adminManager.downloadFile(${file.id})">
                        Download
                    </button>
                    <button class="btn btn-danger" onclick="adminManager.deleteFile(${file.id})">
                        Delete
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    async downloadFile(id) {
        try {
            const response = await fetch(`/api/download/${id}`);
            if (!response.ok) throw new Error('Download failed');
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = this.files.find(f => f.id === id).originalName;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Download error:', error);
            this.showMessage('Failed to download file', 'error');
        }
    }
    
    async deleteFile(id) {
        if (!confirm('Are you sure you want to delete this file?')) {
            return;
        }
        
        try {
            const response = await fetch(`/api/files/${id}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) throw new Error('Delete failed');
            
            this.showMessage('File deleted successfully', 'success');
            this.loadFiles();
        } catch (error) {
            console.error('Delete error:', error);
            this.showMessage('Failed to delete file', 'error');
        }
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    showMessage(text, type) {
        const message = document.createElement('div');
        message.className = `message ${type}`;
        message.textContent = text;
        
        const container = document.querySelector('.container');
        container.insertBefore(message, container.firstChild);
        
        setTimeout(() => {
            message.remove();
        }, 5000);
    }
}

// Initialize admin manager when page loads
let adminManager;
document.addEventListener('DOMContentLoaded', () => {
    adminManager = new AdminManager();
});


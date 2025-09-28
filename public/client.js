// Client page JavaScript
class ClientManager {
    constructor() {
        this.files = [];
        this.filteredFiles = [];
        this.searchInput = document.getElementById('searchInput');
        this.filesGrid = document.getElementById('filesGrid');
        this.fileCount = document.getElementById('fileCount');
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.loadFiles();
    }
    
    setupEventListeners() {
        // Search functionality
        this.searchInput.addEventListener('input', (e) => {
            this.filterFiles(e.target.value);
        });
    }
    
    async loadFiles() {
        try {
            const response = await fetch('/api/files');
            this.files = await response.json();
            this.filteredFiles = [...this.files];
            this.renderFiles();
            this.updateFileCount();
        } catch (error) {
            console.error('Error loading files:', error);
            this.showMessage('Failed to load files', 'error');
        }
    }
    
    filterFiles(searchTerm) {
        const term = searchTerm.toLowerCase().trim();
        
        if (term === '') {
            this.filteredFiles = [...this.files];
        } else {
            this.filteredFiles = this.files.filter(file => 
                file.originalName.toLowerCase().includes(term)
            );
        }
        
        this.renderFiles();
        this.updateFileCount();
    }
    
    renderFiles() {
        if (this.filteredFiles.length === 0) {
            const searchTerm = this.searchInput.value.trim();
            const message = searchTerm ? 
                `No files found matching "${searchTerm}"` : 
                'No files available for download';
            
            this.filesGrid.innerHTML = `<div class="empty">${message}</div>`;
            return;
        }
        
        this.filesGrid.innerHTML = this.filteredFiles.map(file => `
            <div class="file-item">
                <div class="file-info">
                    <div class="file-name">${this.escapeHtml(file.originalName)}</div>
                    <div class="file-meta">
                        <span>Size: <span class="file-size">${this.formatFileSize(file.size)}</span></span>
                        <span>Uploaded: ${new Date(file.uploadDate).toLocaleDateString()}</span>
                    </div>
                </div>
                <div class="file-actions">
                    <button class="btn btn-primary" onclick="clientManager.downloadFile(${file.id})">
                        Download
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    async downloadFile(id) {
        try {
            // Show loading state
            const button = event.target;
            const originalText = button.textContent;
            button.textContent = 'Downloading...';
            button.disabled = true;
            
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
            
            this.showMessage('Download started successfully', 'success');
            
            // Reset button
            button.textContent = originalText;
            button.disabled = false;
        } catch (error) {
            console.error('Download error:', error);
            this.showMessage('Failed to download file', 'error');
            
            // Reset button
            const button = event.target;
            button.textContent = 'Download';
            button.disabled = false;
        }
    }
    
    updateFileCount() {
        const count = this.filteredFiles.length;
        const total = this.files.length;
        
        if (this.searchInput.value.trim()) {
            this.fileCount.textContent = `${count} of ${total} files`;
        } else {
            this.fileCount.textContent = `${count} file${count !== 1 ? 's' : ''}`;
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

// Initialize client manager when page loads
let clientManager;
document.addEventListener('DOMContentLoaded', () => {
    clientManager = new ClientManager();
});


const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        // Keep original filename with timestamp to avoid conflicts
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB limit
    }
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/client', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'client.html'));
});

// Upload file endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const fileInfo = {
            id: Date.now(),
            originalName: req.file.originalname,
            filename: req.file.filename,
            size: req.file.size,
            uploadDate: new Date().toISOString(),
            path: req.file.path
        };

        // Save file info to a simple JSON file (in a real app, use a database)
        const filesDataPath = path.join(__dirname, 'files-data.json');
        let files = [];
        
        if (fs.existsSync(filesDataPath)) {
            const data = fs.readFileSync(filesDataPath, 'utf8');
            files = JSON.parse(data);
        }
        
        files.push(fileInfo);
        fs.writeFileSync(filesDataPath, JSON.stringify(files, null, 2));

        res.json({ 
            message: 'File uploaded successfully',
            file: fileInfo
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Upload failed' });
    }
});

// Get all files endpoint
app.get('/api/files', (req, res) => {
    try {
        const filesDataPath = path.join(__dirname, 'files-data.json');
        
        if (!fs.existsSync(filesDataPath)) {
            return res.json([]);
        }
        
        const data = fs.readFileSync(filesDataPath, 'utf8');
        const files = JSON.parse(data);
        
        // Return files without the full path for security
        const publicFiles = files.map(file => ({
            id: file.id,
            originalName: file.originalName,
            size: file.size,
            uploadDate: file.uploadDate
        }));
        
        res.json(publicFiles);
    } catch (error) {
        console.error('Get files error:', error);
        res.status(500).json({ error: 'Failed to get files' });
    }
});

// Download file endpoint
app.get('/api/download/:id', (req, res) => {
    try {
        const filesDataPath = path.join(__dirname, 'files-data.json');
        
        if (!fs.existsSync(filesDataPath)) {
            return res.status(404).json({ error: 'File not found' });
        }
        
        const data = fs.readFileSync(filesDataPath, 'utf8');
        const files = JSON.parse(data);
        const file = files.find(f => f.id == req.params.id);
        
        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }
        
        const filePath = path.join(__dirname, 'uploads', file.filename);
        
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: 'File not found on disk' });
        }
        
        res.download(filePath, file.originalName);
    } catch (error) {
        console.error('Download error:', error);
        res.status(500).json({ error: 'Download failed' });
    }
});

// Delete file endpoint
app.delete('/api/files/:id', (req, res) => {
    try {
        const filesDataPath = path.join(__dirname, 'files-data.json');
        
        if (!fs.existsSync(filesDataPath)) {
            return res.status(404).json({ error: 'File not found' });
        }
        
        const data = fs.readFileSync(filesDataPath, 'utf8');
        const files = JSON.parse(data);
        const fileIndex = files.findIndex(f => f.id == req.params.id);
        
        if (fileIndex === -1) {
            return res.status(404).json({ error: 'File not found' });
        }
        
        const file = files[fileIndex];
        const filePath = path.join(__dirname, 'uploads', file.filename);
        
        // Delete file from disk
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
        // Remove from files array
        files.splice(fileIndex, 1);
        fs.writeFileSync(filesDataPath, JSON.stringify(files, null, 2));
        
        res.json({ message: 'File deleted successfully' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Delete failed' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Admin page: http://localhost:${PORT}/admin`);
    console.log(`Client page: http://localhost:${PORT}/client`);
    console.log(`\nTo access from other machines, use your computer's IP address:`);
    console.log(`Example: http://YOUR_IP_ADDRESS:${PORT}`);
});


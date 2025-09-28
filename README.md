# File Upload/Download System

A simple web application that allows admins to upload files and clients to download them.

## Features

### Admin Panel
- Upload multiple files with drag & drop support
- View all uploaded files with details
- Delete files
- Download files for testing
- File size limit: 50MB per file

### Client Page
- Browse available files
- Search files by name
- Download files
- View file information (size, upload date)

## Installation

1. Install Node.js dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open your browser and navigate to:
- Home: http://localhost:3000
- Admin Panel: http://localhost:3000/admin
- Client Downloads: http://localhost:3000/client

## Usage

### As Admin
1. Go to the Admin Panel
2. Drag and drop files or click to select files
3. Files will be uploaded and stored on the server
4. You can view, download, or delete uploaded files

### As Client
1. Go to the Client Downloads page
2. Browse available files
3. Use the search box to find specific files
4. Click download to get any file

## File Storage

- Files are stored in the `uploads/` directory
- File metadata is stored in `files-data.json`
- The system handles file conflicts by adding timestamps to filenames

## API Endpoints

- `POST /api/upload` - Upload a file
- `GET /api/files` - Get list of all files
- `GET /api/download/:id` - Download a file by ID
- `DELETE /api/files/:id` - Delete a file by ID

## Development

To run in development mode with auto-restart:
```bash
npm run dev
```

## Security Notes

- File uploads are limited to 50MB
- Original filenames are preserved for downloads
- File paths are not exposed to clients
- Basic file type validation is in place

## Browser Compatibility

- Modern browsers with ES6+ support
- Drag & drop functionality requires modern browsers
- Responsive design works on mobile devices


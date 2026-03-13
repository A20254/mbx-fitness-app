import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import pool from '../db/config.js';

const router = express.Router();

// Ensure upload directory exists
const uploadDir = path.join(process.cwd(), 'uploads', 'videos');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Create unique filename mapping original extension
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, 'video-' + uniqueSuffix + ext);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB limit
    fileFilter: (req, file, cb) => {
        // Get file extension
        const ext = path.extname(file.originalname).toLowerCase();
        const allowedExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'];
        
        // Check mime type OR file extension (for better Windows compatibility)
        const isVideoMime = file.mimetype.startsWith('video/');
        const isVideoExt = allowedExtensions.includes(ext);
        
        if (isVideoMime || isVideoExt) {
            cb(null, true);
        } else {
            console.log('File rejected - mimetype:', file.mimetype, 'extension:', ext);
            cb(new Error('Only video files (MP4, WebM, OGG) are allowed!'), false);
        }
    }
});

// GET all site media
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM site_media');
        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Error fetching site media:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// POST to upload a new video and assign to a section
router.post('/upload', upload.single('video'), async (req, res) => {
    try {
        const { section_key, title } = req.body;

        if (!section_key) {
            return res.status(400).json({ success: false, message: 'section_key is required' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No video file provided' });
        }

        // Construct public URL for the video
        // Using relative path for the frontend
        const video_url = `/uploads/videos/${req.file.filename}`;

        // Upsert the database record
        const q = `
            INSERT INTO site_media (section_key, title, video_url)
            VALUES ($1, $2, $3)
            ON CONFLICT (section_key) 
            DO UPDATE SET title = EXCLUDED.title, video_url = EXCLUDED.video_url, updated_at = CURRENT_TIMESTAMP
            RETURNING *;
        `;

        const result = await pool.query(q, [section_key, title || 'Video', video_url]);

        res.json({
            success: true,
            message: 'Video uploaded and assigned successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ success: false, message: error.message || 'Server error during upload' });
    }
});

export default router;

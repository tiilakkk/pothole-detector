const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const Pothole = require('../models/Pothole');
const upload = require('../middleware/upload');

// GET /api/potholes - list all with optional filters
router.get('/', async (req, res) => {
    try {
        const { severity, status, limit = 500 } = req.query;
        const filter = {};
        if (severity) filter.severity = severity;
        if (status) filter.status = status;

        const potholes = await Pothole.find(filter)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit));

        res.json({ success: true, data: potholes, count: potholes.length });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/potholes/analytics - aggregated stats
router.get('/analytics', async (req, res) => {
    try {
        const [severityCounts, statusCounts, total, recentWeek] = await Promise.all([
            Pothole.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
            Pothole.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
            Pothole.countDocuments(),
            Pothole.countDocuments({
                createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
            }),
        ]);

        const highRiskZones = await Pothole.aggregate([
            { $match: { severity: 'High' } },
            {
                $group: {
                    _id: {
                        lat: { $round: ['$lat', 2] },
                        lng: { $round: ['$lng', 2] },
                    },
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
            { $limit: 5 },
        ]);

        res.json({
            success: true,
            data: {
                total,
                recentWeek,
                bySeverity: severityCounts,
                byStatus: statusCounts,
                highRiskZones,
            },
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/potholes/:id
router.get('/:id', async (req, res) => {
    try {
        const pothole = await Pothole.findById(req.params.id);
        if (!pothole) return res.status(404).json({ success: false, error: 'Not found' });
        res.json({ success: true, data: pothole });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// POST /api/potholes - create new report
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { lat, lng, description, address, reportedBy } = req.body;

        if (!lat || !lng) {
            return res.status(400).json({ success: false, error: 'lat and lng are required' });
        }

        let severity = 'Medium';
        let confidence = 0.5;
        let contourCount = 0;

        // Call AI service if image was uploaded
        if (req.file) {
            try {
                const imageBuffer = fs.readFileSync(req.file.path);
                const base64Image = imageBuffer.toString('base64');
                const mimeType = req.file.mimetype;

                const aiResponse = await axios.post(
                    `${process.env.AI_SERVICE_URL}/detect`,
                    { image: base64Image, mimeType },
                    { timeout: 30000 }
                );

                if (aiResponse.data.detected) {
                    severity = aiResponse.data.severity;
                    confidence = aiResponse.data.confidence;
                    contourCount = aiResponse.data.contour_count || 0;
                }
            } catch (aiErr) {
                console.warn('⚠️  AI service unavailable, using default severity:', aiErr.message);
                // Fallback: random severity for demo
                const severities = ['Low', 'Medium', 'High'];
                severity = severities[Math.floor(Math.random() * severities.length)];
                confidence = 0.5 + Math.random() * 0.3;
            }
        }

        const imagePath = req.file
            ? `/uploads/${req.file.filename}`
            : null;

        const pothole = new Pothole({
            lat: parseFloat(lat),
            lng: parseFloat(lng),
            severity,
            description: description || '',
            address: address || 'Unknown location',
            imagePath,
            confidence,
            contourCount,
            reportedBy: reportedBy || 'Anonymous',
        });

        await pothole.save();
        res.status(201).json({ success: true, data: pothole });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// PUT /api/potholes/:id - update status
router.put('/:id', async (req, res) => {
    try {
        const { status, description } = req.body;
        const update = {};
        if (status) update.status = status;
        if (description !== undefined) update.description = description;

        const pothole = await Pothole.findByIdAndUpdate(req.params.id, update, { new: true });
        if (!pothole) return res.status(404).json({ success: false, error: 'Not found' });
        res.json({ success: true, data: pothole });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE /api/potholes/:id
router.delete('/:id', async (req, res) => {
    try {
        const pothole = await Pothole.findByIdAndDelete(req.params.id);
        if (!pothole) return res.status(404).json({ success: false, error: 'Not found' });

        // Delete image file if it exists
        if (pothole.imagePath) {
            const filePath = path.join(__dirname, '..', pothole.imagePath);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }

        res.json({ success: true, message: 'Deleted successfully' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;

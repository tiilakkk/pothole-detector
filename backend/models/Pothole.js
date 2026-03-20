const mongoose = require('mongoose');

const potholeSchema = new mongoose.Schema(
    {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
        severity: {
            type: String,
            enum: ['Low', 'Medium', 'High'],
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'in-progress', 'resolved'],
            default: 'pending',
        },
        imagePath: { type: String, default: null },
        description: { type: String, default: '' },
        address: { type: String, default: 'Unknown location' },
        confidence: { type: Number, default: 0.5 },
        contourCount: { type: Number, default: 0 },
        reportedBy: { type: String, default: 'Anonymous' },
    },
    { timestamps: true }
);

// Index for geo queries
potholeSchema.index({ lat: 1, lng: 1 });

module.exports = mongoose.model('Pothole', potholeSchema);

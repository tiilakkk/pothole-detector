import { useCallback, useRef, useState, useEffect } from 'react';
import { Upload, Camera, X, CheckCircle } from 'lucide-react';

export default function ImageUploader({ onImageChange }) {
    const [preview, setPreview] = useState(null);
    const [dragging, setDragging] = useState(false);
    const [mode, setMode] = useState('upload'); // 'upload' | 'camera'
    const [cameraError, setCameraError] = useState('');
    
    const inputRef = useRef();
    const videoRef = useRef();
    const canvasRef = useRef();
    const streamRef = useRef(null);

    // Cleanup camera stream on unmount
    useEffect(() => {
        return () => stopCamera();
    }, []);

    const processFile = useCallback((file) => {
        if (!file || !file.type.startsWith('image/')) return;
        const url = URL.createObjectURL(file);
        setPreview(url);
        onImageChange?.(file);
        setMode('upload');
    }, [onImageChange]);

    const handleFile = (e) => processFile(e.target.files[0]);
    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        processFile(e.dataTransfer.files[0]);
    };

    const clearImage = () => {
        setPreview(null);
        onImageChange?.(null);
        if (inputRef.current) inputRef.current.value = '';
    };

    const startCamera = async (e) => {
        e.preventDefault();
        setCameraError('');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            streamRef.current = stream;
            setMode('camera');
            // Allow React to render video element first
            setTimeout(() => {
                if (videoRef.current) videoRef.current.srcObject = stream;
            }, 0);
        } catch (err) {
            console.error('Camera error:', err);
            setCameraError('Camera access denied or unavailable.');
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setMode('upload');
    };

    const capturePhoto = (e) => {
        e.preventDefault();
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d').drawImage(video, 0, 0);
            
            canvas.toBlob((blob) => {
                const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
                processFile(file);
                stopCamera();
            }, 'image/jpeg', 0.9);
        }
    };

    return (
        <div className="uploader">
            {preview ? (
                <div className="uploader-preview">
                    <img src={preview} alt="Preview" />
                    <div className="preview-overlay">
                        <div className="preview-success">
                            <CheckCircle size={20} color="#22c55e" />
                            <span>Image ready</span>
                        </div>
                        <button type="button" className="preview-remove" onClick={clearImage} title="Remove">
                            <X size={16} />
                        </button>
                    </div>
                </div>
            ) : mode === 'camera' ? (
                <div className="camera-view" style={{ position: 'relative', width: '100%', borderRadius: 'var(--radius)', overflow: 'hidden', background: '#000', minHeight: '300px', display: 'flex', flexDirection: 'column' }}>
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        style={{ width: '100%', height: '100%', flex: 1, objectFit: 'cover' }}
                    />
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                    <div style={{ position: 'absolute', bottom: '1.5rem', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                        <button type="button" className="btn btn-secondary" onClick={stopCamera}>
                            Cancel
                        </button>
                        <button type="button" className="btn btn-primary" onClick={capturePhoto}>
                            <Camera size={18} /> Capture
                        </button>
                    </div>
                </div>
            ) : (
                <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
                    {cameraError && <p style={{color: 'var(--severity-high)', fontSize: '0.875rem', margin: 0}}>{cameraError}</p>}
                    <label
                        className={`uploader-zone ${dragging ? 'dragging' : ''}`}
                        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={handleDrop}
                        htmlFor="image-upload"
                    >
                        <div className="uploader-icon">
                            <Upload size={28} />
                        </div>
                        <span className="uploader-title">Drop image here or upload</span>
                        <span className="uploader-sub">Supports JPEG, PNG, WebP · Max 10MB</span>
                        <div className="uploader-actions" style={{display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap', justifyContent: 'center'}}>
                            <span className="btn btn-secondary btn-sm">
                                <Upload size={14} /> Browse
                            </span>
                            <button type="button" className="btn btn-primary btn-sm" onClick={startCamera}>
                                <Camera size={14} /> Take Photo
                            </button>
                        </div>
                    </label>
                </div>
            )}
            <input
                ref={inputRef}
                id="image-upload"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFile}
                style={{ display: 'none' }}
            />
        </div>
    );
}

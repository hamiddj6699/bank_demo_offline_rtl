import React, { useState, useRef, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
  useTheme,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Close,
  QrCode,
  CameraAlt,
  Refresh,
  FlashOn,
  FlashOff,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

interface CardScannerProps {
  open: boolean;
  onClose: () => void;
  onScan: (cardNumber: string) => void;
}

export const CardScanner: React.FC<CardScannerProps> = ({
  open,
  onClose,
  onScan,
}) => {
  const theme = useTheme();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [open]);

  const startCamera = async () => {
    try {
      setError(null);
      setIsScanning(true);

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play();
      }

      // Start scanning after camera is ready
      setTimeout(() => {
        startScanning();
      }, 1000);
    } catch (err) {
      setError('دسترسی به دوربین امکان‌پذیر نیست');
      setIsScanning(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsScanning(false);
  };

  const startScanning = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const scanFrame = () => {
      if (!isScanning || !videoRef.current || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');

      if (!context) return;

      // Set canvas dimensions
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Get image data for processing
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);

      // Simple OCR-like processing for card numbers
      // This is a simplified version - in production, use a proper OCR library
      const cardNumber = processImageForCardNumber(imageData);
      
      if (cardNumber && isValidCardNumber(cardNumber)) {
        setScanResult(cardNumber);
        setIsScanning(false);
        return;
      }

      // Continue scanning
      requestAnimationFrame(scanFrame);
    };

    scanFrame();
  };

  const processImageForCardNumber = (imageData: ImageData): string | null => {
    // This is a placeholder for actual OCR processing
    // In a real implementation, you would use libraries like Tesseract.js
    // or cloud-based OCR services
    
    // For demo purposes, we'll simulate finding a card number
    // In reality, this would involve complex image processing
    
    return null; // Placeholder
  };

  const isValidCardNumber = (number: string): boolean => {
    // Luhn algorithm for card number validation
    if (!/^\d{16}$/.test(number)) return false;
    
    let sum = 0;
    let isEven = false;
    
    for (let i = number.length - 1; i >= 0; i--) {
      let digit = parseInt(number[i]);
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  };

  const handleManualInput = () => {
    // Allow manual input as fallback
    const manualNumber = prompt('لطفاً شماره کارت را وارد کنید:');
    if (manualNumber && isValidCardNumber(manualNumber)) {
      onScan(manualNumber);
      onClose();
    } else if (manualNumber) {
      alert('شماره کارت نامعتبر است');
    }
  };

  const handleFlashToggle = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack && videoTrack.getCapabilities) {
        const capabilities = videoTrack.getCapabilities();
        if (capabilities.torch) {
          setFlashEnabled(!flashEnabled);
          videoTrack.applyConstraints({
            advanced: [{ torch: !flashEnabled }]
          });
        }
      }
    }
  };

  const handleRetry = () => {
    setScanResult(null);
    setError(null);
    startCamera();
  };

  const handleConfirm = () => {
    if (scanResult) {
      onScan(scanResult);
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight={600}>
            اسکن کارت بانکی
          </Typography>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ textAlign: 'center' }}>
          {error ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
              <Button
                variant="outlined"
                onClick={handleRetry}
                startIcon={<Refresh />}
                sx={{ mr: 1 }}
              >
                تلاش مجدد
              </Button>
              <Button
                variant="outlined"
                onClick={handleManualInput}
                startIcon={<QrCode />}
              >
                ورود دستی
              </Button>
            </motion.div>
          ) : scanResult ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Alert severity="success" sx={{ mb: 2 }}>
                شماره کارت شناسایی شد!
              </Alert>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                {scanResult}
              </Typography>
              <Button
                variant="contained"
                onClick={handleConfirm}
                startIcon={<QrCode />}
              >
                تایید و استفاده
              </Button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                کارت را در مقابل دوربین قرار دهید تا شماره آن شناسایی شود
              </Typography>

              {/* Camera View */}
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: 400,
                  mx: 'auto',
                  mb: 3,
                }}
              >
                <video
                  ref={videoRef}
                  style={{
                    width: '100%',
                    height: 'auto',
                    borderRadius: 8,
                    border: `2px solid ${theme.palette.primary.main}`,
                  }}
                  autoPlay
                  muted
                  playsInline
                />
                
                {/* Scanning Overlay */}
                {isScanning && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      border: `2px solid ${theme.palette.primary.main}`,
                      borderRadius: 8,
                      animation: 'pulse 2s infinite',
                    }}
                  />
                )}

                {/* Camera Controls */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    display: 'flex',
                    gap: 1,
                  }}
                >
                  <Tooltip title="فلش">
                    <IconButton
                      size="small"
                      onClick={handleFlashToggle}
                      sx={{
                        bgcolor: 'rgba(0,0,0,0.5)',
                        color: 'white',
                        '&:hover': {
                          bgcolor: 'rgba(0,0,0,0.7)',
                        },
                      }}
                    >
                      {flashEnabled ? <FlashOff /> : <FlashOn />}
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              {/* Hidden Canvas for Processing */}
              <canvas
                ref={canvasRef}
                style={{ display: 'none' }}
              />

              {/* Instructions */}
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  نکات مهم:
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  • کارت را در نور مناسب قرار دهید
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  • شماره کارت باید واضح و خوانا باشد
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  • کارت را ثابت نگه دارید
                </Typography>

                <Button
                  variant="outlined"
                  onClick={handleManualInput}
                  startIcon={<QrCode />}
                >
                  ورود دستی شماره کارت
                </Button>
              </Box>
            </motion.div>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={onClose} variant="outlined">
          بستن
        </Button>
      </DialogActions>

      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </Dialog>
  );
};
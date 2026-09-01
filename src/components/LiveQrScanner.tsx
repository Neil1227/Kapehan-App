import { useEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { Camera, Image as ImageIcon, RotateCcw, AlertCircle, Sparkles } from "lucide-react";

interface LiveQrScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (errorMessage: string) => void;
}

export function LiveQrScanner({ onScanSuccess, onScanError }: LiveQrScannerProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);
  const [isScanningFile, setIsScanningFile] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const readerElementId = "live-camera-qr-reader";
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize and list video input cameras
  useEffect(() => {
    let isMounted = true;

    async function initCameras() {
      try {
        const devices = await Html5Qrcode.getCameras();
        if (!isMounted) return;

        if (devices && devices.length > 0) {
          setCameras(devices);
          // Prefer back/environment camera on mobile phones
          const backCam = devices.find((d) =>
            d.label.toLowerCase().includes("back") ||
            d.label.toLowerCase().includes("rear") ||
            d.label.toLowerCase().includes("environment"),
          );
          setSelectedCameraId(backCam ? backCam.id : devices[0].id);
        } else {
          setCameraError("No cameras detected on this device.");
        }
      } catch (err: any) {
        if (!isMounted) return;
        console.warn("Error getting camera devices:", err);
        setCameraError(
          "Camera access requires permission or a secure HTTPS/localhost connection. You can also upload a QR photo below.",
        );
      }
    }

    initCameras();

    return () => {
      isMounted = false;
      stopCamera();
    };
  }, []);

  // Start / restart live camera stream when camera ID is ready
  const startCamera = async (cameraId?: string) => {
    const camId = cameraId || selectedCameraId;
    setCameraError(null);

    try {
      if (scannerRef.current) {
        await stopCamera();
      }

      const html5QrCode = new Html5Qrcode(readerElementId, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      });
      scannerRef.current = html5QrCode;

      const config = {
        fps: 15,
        qrbox: { width: 220, height: 220 },
        aspectRatio: 1.0,
      };

      const cameraParam = camId ? { deviceId: { exact: camId } } : { facingMode: "environment" };

      await html5QrCode.start(
        cameraParam,
        config,
        (decodedText) => {
          // Success callback
          try {
            if (typeof navigator !== "undefined" && navigator.vibrate) {
              navigator.vibrate(100);
            }
          } catch {
            // vibration not supported
          }
          onScanSuccess(decodedText);
        },
        (error) => {
          // Non-critical frame error, ignore
        },
      );

      setCameraActive(true);
    } catch (err: any) {
      console.warn("Failed to start camera scanner:", err);
      setCameraActive(false);
      setCameraError(
        err.message ||
          "Unable to start live camera. Please ensure camera permissions are allowed in your browser settings.",
      );
      if (onScanError) {
        onScanError(err.message || "Failed to start camera");
      }
    }
  };

  const stopCamera = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (e) {
        console.warn("Error stopping camera:", e);
      }
    }
    scannerRef.current = null;
    setCameraActive(false);
  };

  // Auto-start camera when selectedCameraId is set
  useEffect(() => {
    if (selectedCameraId) {
      startCamera(selectedCameraId);
    }
    return () => {
      stopCamera();
    };
  }, [selectedCameraId]);

  // Handle scanning a photo file from gallery
  const handleFileScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanningFile(true);
    setCameraError(null);

    try {
      const fileScanner = new Html5Qrcode("hidden-file-qr-reader", {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      });

      const result = await fileScanner.scanFile(file, true);
      fileScanner.clear();

      try {
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(100);
        }
      } catch {
        // ignore
      }

      onScanSuccess(result);
    } catch (err: any) {
      setCameraError("Could not find a valid QR code in this image. Please try another photo.");
    } finally {
      setIsScanningFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const switchCamera = () => {
    if (cameras.length <= 1) return;
    const currentIndex = cameras.findIndex((c) => c.id === selectedCameraId);
    const nextIndex = (currentIndex + 1) % cameras.length;
    setSelectedCameraId(cameras[nextIndex].id);
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Hidden container for file decoding */}
      <div id="hidden-file-qr-reader" className="hidden" />

      {/* Video Viewport Container */}
      <div className="relative w-full max-w-[280px] aspect-square rounded-3xl overflow-hidden bg-black shadow-lift border-2 border-primary/40">
        {/* Live video canvas injected by Html5Qrcode */}
        <div id={readerElementId} className="w-full h-full object-cover" />

        {/* Viewfinder Target Overlay */}
        {cameraActive && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
            <div className="relative w-full h-full border border-white/20 rounded-2xl">
              {/* Corner marks */}
              <span className="absolute -top-1 -left-1 h-6 w-6 border-t-3 border-l-3 border-primary rounded-tl-lg" />
              <span className="absolute -top-1 -right-1 h-6 w-6 border-t-3 border-r-3 border-primary rounded-tr-lg" />
              <span className="absolute -bottom-1 -left-1 h-6 w-6 border-b-3 border-l-3 border-primary rounded-bl-lg" />
              <span className="absolute -bottom-1 -right-1 h-6 w-6 border-b-3 border-r-3 border-primary rounded-br-lg" />

              {/* Animated scanning laser line */}
              <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent animate-pulse shadow-[0_0_8px_var(--primary)] top-1/2 -translate-y-1/2" />
            </div>
          </div>
        )}

        {/* Loading / Inactive Camera Overlay */}
        {!cameraActive && !cameraError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white p-4 text-center">
            <Camera className="h-8 w-8 text-primary animate-pulse mb-2" />
            <p className="text-xs font-semibold">Starting camera...</p>
            <p className="text-[10px] text-white/70 mt-1">Please allow camera permissions if prompted</p>
          </div>
        )}

        {/* Camera Error Message */}
        {cameraError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 text-white p-4 text-center">
            <AlertCircle className="h-7 w-7 text-amber-400 mb-2" />
            <p className="text-xs font-semibold text-amber-300">Camera Unavailable</p>
            <p className="text-[10px] text-white/80 mt-1 leading-snug">{cameraError}</p>
            <button
              type="button"
              onClick={() => startCamera()}
              className="mt-3 inline-flex items-center gap-1 text-[10px] bg-primary/80 px-3 py-1 rounded-full text-white"
            >
              <RotateCcw className="h-3 w-3" /> Retry Camera
            </button>
          </div>
        )}
      </div>

      {/* Controls: Switch Camera & Upload Photo */}
      <div className="mt-3 flex items-center justify-center gap-2 w-full max-w-[280px]">
        {cameras.length > 1 && (
          <button
            type="button"
            onClick={switchCamera}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-secondary/80 py-2 text-[11px] font-semibold active:scale-95 transition"
            title="Switch between front and back camera"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Flip Camera
          </button>
        )}

        {/* Scan from Photo Gallery Button */}
        <label className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-secondary/80 py-2 text-[11px] font-semibold active:scale-95 transition cursor-pointer">
          <ImageIcon className="h-3.5 w-3.5 text-primary" />
          <span>{isScanningFile ? "Scanning..." : "Upload QR Photo"}</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileScan}
            className="sr-only"
          />
        </label>
      </div>

      <div className="mt-2 text-center">
        <p className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
          <Sparkles className="h-3 w-3 text-accent" /> Point camera at counter QR stand sign
        </p>
      </div>
    </div>
  );
}

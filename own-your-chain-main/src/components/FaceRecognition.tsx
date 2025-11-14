/**
 * FaceRecognition Component
 * Handles face recognition using face-api.js for authentication
 */

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Camera, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import * as faceapi from "face-api.js";

interface FaceRecognitionProps {
  onSuccess: () => void;
  onError?: (error: string) => void;
  mode?: "register" | "authenticate";
}

const FaceRecognition = ({
  onSuccess,
  onError,
  mode = "authenticate",
}: FaceRecognitionProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [registeredDescriptor, setRegisteredDescriptor] = useState<
    Float32Array | null
  >(null);

  // Load face-api.js models
  useEffect(() => {
    loadModels();
    
    // Load registered face descriptor from localStorage
    const stored = localStorage.getItem("face_descriptor");
    if (stored && mode === "authenticate") {
      try {
        const descriptor = new Float32Array(JSON.parse(stored));
        setRegisteredDescriptor(descriptor);
      } catch (error) {
        console.error("Error loading stored face descriptor:", error);
      }
    }
  }, [mode]);

  const loadModels = async () => {
    try {
      setIsLoading(true);
      
      // Load models from the root models folder
      // All model files should be directly in /models/ directory
      const MODEL_URL = "/models";
      
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        
        console.log("Face recognition models loaded successfully!");
      } catch (error) {
        console.error("Error loading models:", error);
        toast.error("Face recognition models not loaded. Please ensure all model files are in public/models/");
        setIsLoading(false);
        return;
      }

      setIsModelsLoaded(true);
      setIsLoading(false);
    } catch (error) {
      console.error("Error loading face-api.js models:", error);
      toast.error("Failed to load face recognition models");
      setIsLoading(false);
      onError?.("Failed to load face recognition models");
    }
  };

  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      toast.error("Failed to access camera. Please grant camera permissions.");
      onError?.("Camera access denied");
    }
  };

  const stopVideo = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const captureAndDetect = async () => {
    if (!videoRef.current || !canvasRef.current || !isModelsLoaded) {
      return;
    }

    setIsCapturing(true);
    try {
      // Detect face
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        toast.error("No face detected. Please position your face in the frame.");
        setIsCapturing(false);
        return;
      }

      const descriptor = detection.descriptor;

      if (mode === "register") {
        // Store descriptor for future authentication
        localStorage.setItem("face_descriptor", JSON.stringify(Array.from(descriptor)));
        setRegisteredDescriptor(descriptor);
        toast.success("Face registered successfully!");
        stopVideo();
        onSuccess();
      } else {
        // Authenticate against stored descriptor
        if (!registeredDescriptor) {
          toast.error("No registered face found. Please register first.");
          setIsCapturing(false);
          return;
        }

        // Calculate distance between descriptors
        const distance = faceapi.euclideanDistance(descriptor, registeredDescriptor);
        const threshold = 0.6; // Adjust threshold as needed

        if (distance < threshold) {
          toast.success("Face recognized! Authentication successful.");
          stopVideo();
          onSuccess();
        } else {
          toast.error("Face not recognized. Please try again.");
        }
      }
    } catch (error) {
      console.error("Error in face detection:", error);
      toast.error("Error detecting face. Please try again.");
      onError?.("Face detection failed");
    } finally {
      setIsCapturing(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopVideo();
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading face recognition models...</p>
      </div>
    );
  }

  if (!isModelsLoaded) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <XCircle className="h-8 w-8 text-destructive mb-4" />
        <p className="text-muted-foreground text-center">
          Face recognition models not available. Please ensure models are in public/models folder.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="rounded-lg border-2 border-primary/30 w-full max-w-md"
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="flex gap-2">
        {!videoRef.current?.srcObject ? (
          <Button
            onClick={startVideo}
            className="bg-gradient-primary hover:shadow-glow-cyan"
          >
            <Camera className="h-4 w-4 mr-2" />
            Start Camera
          </Button>
        ) : (
          <>
            <Button
              onClick={captureAndDetect}
              disabled={isCapturing}
              className="bg-gradient-primary hover:shadow-glow-cyan"
            >
              {isCapturing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {mode === "register" ? "Register Face" : "Authenticate"}
                </>
              )}
            </Button>
            <Button
              onClick={stopVideo}
              variant="outline"
              className="border-primary/50"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Stop Camera
            </Button>
          </>
        )}
      </div>

      <p className="text-sm text-muted-foreground text-center max-w-md">
        {mode === "register"
          ? "Position your face in the frame and click 'Register Face' to save your face for authentication."
          : "Position your face in the frame and click 'Authenticate' to verify your identity."}
      </p>
    </div>
  );
};

export default FaceRecognition;


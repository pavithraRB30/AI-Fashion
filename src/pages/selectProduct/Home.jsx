import React, { useRef, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import * as poseDetection from "@tensorflow-models/pose-detection";
import "@mediapipe/pose";

const BodyMeasurementForm = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [imageCaptured, setImageCaptured] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);  // ✅ Track camera state
  const [dimensions, setDimensions] = useState({
    chest: "",
    waist: "",
    lowerwaist: "",
    hip: "",
    inseam: "",
    gender: "",
  });

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraOn(true);  // ✅ Enable "Capture Image" button
      }
    } catch (error) {
      console.error("Error starting camera:", error);
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;
    if (stream) {
      const tracks = stream.getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraOn(false);  // ✅ Disable "Capture Image" button
    }
  };

  const captureImage = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    if (canvas && video) {
      const context = canvas.getContext("2d");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      setImageCaptured(true);
      stopCamera();
      detectPose(canvas);
    }
  };

  const detectPose = async (canvas) => {
    setLoading(true);

    try {
      await tf.setBackend("webgl");

      const detectorConfig = {
        modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
      };

      const detector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        detectorConfig
      );

      const img = tf.browser.fromPixels(canvas);
      const poses = await detector.estimatePoses(img);

      if (poses.length > 0) {
        const keypoints = poses[0].keypoints;

        const newDimensions = {
          chest: calculateDistance(keypoints[5], keypoints[6]), // Shoulder to shoulder
          waist: calculateDistance(keypoints[11], keypoints[12]), // Hip to hip
          lowerwaist: calculateDistance(keypoints[23], keypoints[24]), // Lower hips
          hip: calculateDistance(keypoints[23], keypoints[24]), // Hips
          inseam: calculateDistance(keypoints[24], keypoints[26]), // Inseam (hip to knee)
        };

        setDimensions((prev) => ({ ...prev, ...newDimensions }));
      }

      setLoading(false);
    } catch (error) {
      console.error("Error detecting pose:", error);
      setLoading(false);
    }
  };

  const calculateDistance = (p1, p2) => {
    if (!p1 || !p2) return "0";
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    return Math.sqrt(dx * dx + dy * dy).toFixed(2);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDimensions((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form Submitted:", dimensions);
  };

  return (
    <div className="p-8 max-w-3xl mx-auto bg-white shadow-lg rounded-lg">
      <h3 className="text-2xl font-bold text-center mb-6">Body Measurement Form</h3>

      {/* Camera Controls */}
      <div className="flex justify-center gap-4 mb-4">
        <button
          onClick={startCamera}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
        >
          Start Camera
        </button>

        <button
          onClick={captureImage}
          disabled={!isCameraOn}  // ✅ Enable only when camera is active
          className={`px-4 py-2 rounded-lg transition ${
            isCameraOn
              ? "bg-blue-500 text-white hover:bg-blue-600"
              : "bg-gray-400 text-gray-800 cursor-not-allowed"
          }`}
        >
          Capture Image
        </button>

        <button
          onClick={stopCamera}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          Stop Camera
        </button>
      </div>

      {/* Camera View */}
      <div className="mb-4 relative">
        <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%" }} />
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {imageCaptured && <p className="text-green-500">Image Captured!</p>}
      {loading && <p className="text-blue-500">Detecting...</p>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Chest (cm)</label>
            <input
              type="number"
              name="chest"
              value={dimensions.chest}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Waist (cm)</label>
            <input
              type="number"
              name="waist"
              value={dimensions.waist}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Lower Waist (cm)</label>
            <input
              type="number"
              name="lowerwaist"
              value={dimensions.lowerwaist}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Hip (cm)</label>
            <input
              type="number"
              name="hip"
              value={dimensions.hip}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Inseam (cm)</label>
            <input
              type="number"
              name="inseam"
              value={dimensions.inseam}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end mt-4">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};

export default BodyMeasurementForm;

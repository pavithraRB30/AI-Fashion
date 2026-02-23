import React, { useRef, useState, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import * as poseDetection from "@tensorflow-models/pose-detection";
import "@mediapipe/pose";

const BodyMeasurementFormV = () => {
  const videoRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [cameraStarted, setCameraStarted] = useState(false);
  const [dimensions, setDimensions] = useState({
    chest: "",
    waist: "",
    lowerwaist: "",
    hip: "",
    inseam: "",
    gender: "",
  });

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const loadCamera = async () => {
    try {
      await tf.setBackend("webgl");
      const detectorConfig = {
        modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
      };

      const detector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        detectorConfig
      );

      startCamera(detector);
    } catch (error) {
      console.error("Error loading camera:", error);
    }
  };

  const startCamera = async (detector) => {
    const video = videoRef.current;

    try {
      if (navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });

        video.srcObject = stream;

        video.onloadedmetadata = () => {
          video.play();
          setCameraStarted(true);
          detectPose(detector, video);
        };
      }
    } catch (error) {
      console.error("Error starting camera:", error);
    }
  };

  const stopCamera = () => {
    const video = videoRef.current;
    if (video?.srcObject) {
      const stream = video.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach((track) => track.stop());
      video.srcObject = null;
    }
  };

  const detectPose = async (detector, video) => {
    setLoading(true);
    try {
      const pose = await detector.estimatePoses(video);

      if (pose.length > 0) {
        const keypoints = pose[0].keypoints;

        const newDimensions = {
          chest: calculateDistance(keypoints[5], keypoints[6]), // Shoulders
          waist: calculateDistance(keypoints[11], keypoints[12]), // Hips
          lowerwaist: calculateDistance(keypoints[23], keypoints[24]), // Lower hips
          hip: calculateDistance(keypoints[23], keypoints[24]), // Hips
          inseam: calculateDistance(keypoints[24], keypoints[26]), // Inseam (hip to knee)
        };

        setDimensions((prev) => ({ ...prev, ...newDimensions }));
        setLoading(false);
      }

      if (cameraStarted) {
        requestAnimationFrame(() => detectPose(detector, video));
      }
    } catch (error) {
      console.error("Error detecting pose:", error);
    }
  };

  const calculateDistance = (p1, p2) => {
    if (!p1 || !p2) return 0;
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
    stopCamera(); // Stop camera on form submit
  };

  return (
    <div className="p-8 max-w-3xl mx-auto bg-white shadow-lg rounded-lg">
      <h3 className="text-2xl font-bold text-center mb-6">Enter Your Body Dimensions</h3>

      {/* Camera Control */}
      <div className="flex justify-center gap-4 mb-4">
        <button
          onClick={loadCamera}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
        >
          Start Camera
        </button>
        <button
          onClick={stopCamera}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          Stop Camera
        </button>
      </div>

      {/* Camera Feed */}
      <div className="mb-4">
        <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%" }} />
        {loading && <p className="text-blue-500">Detecting...</p>}
      </div>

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

        {/* Gender Selection */}
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700">Gender:</label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="gender"
                value="male"
                checked={dimensions.gender === "male"}
                onChange={handleChange}
                className="mr-2"
              />
              Male
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="gender"
                value="female"
                checked={dimensions.gender === "female"}
                onChange={handleChange}
                className="mr-2"
              />
              Female
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="gender"
                value="kids"
                checked={dimensions.gender === "kids"}
                onChange={handleChange}
                className="mr-2"
              />
              Kids
            </label>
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

export default BodyMeasurementFormV;

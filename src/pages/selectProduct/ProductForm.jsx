import React, { useState, useRef, useEffect } from "react";
// import { Bars3Icon, ArrowUpRightIcon } from '@heroicons/react/24/solid';
import axios from "axios";
import ProductCatalog from "./ProductCatalog";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  PaperAirplaneIcon,
  SparklesIcon,
} from "@heroicons/react/24/solid";
import * as tf from "@tensorflow/tfjs";
import * as poseDetection from "@tensorflow-models/pose-detection";
import "@mediapipe/pose";


import { HandThumbUpIcon, HandThumbDownIcon } from "@heroicons/react/24/solid";
// import ChatBot from "../../components/ChatBot/ChatBot";

function SelectProduct() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [userDetails, setUserDetails] = useState([]);
  const [tryOnClicked, setTryOnClicked] = useState(false);
  const [enhancedImage, setEnhancedImage] = useState("");
  const [prompt, setPrompt] = useState("");
  const [enhancementLoading, setEnhancementLoading] = useState(false);


  const baseURL = import.meta.env.VITE_API_URL;
  const TRYON_API = import.meta.env.VITE_TRYON_API_BASE_URL;

  useEffect(() => {
    const fetchUserDetails = async () => {
      const user = JSON.parse(localStorage.getItem("userData"));
      const userId = user?.userId;
      const response = await axios.get(`${baseURL}/api/collect-user-details/${userId}`);
      if (response.data.status === "Success") {
        setUserDetails(response.data.userDetails[0]);
        localStorage.setItem("userImage", JSON.stringify(response.data.userDetails[0].image));
      } else {
        console.log("API error.");
      }
    }

    fetchUserDetails()
  }, [])

  console.log("userDetails: ", userDetails);

  // useEffect(() => {
  //   const storedLoginTime = localStorage.getItem("loginTime");
  //   if (storedLoginTime) {
  //     const now = new Date().getTime();
  //     if (now - parseInt(storedLoginTime, 10) < 3600000) {
  //       setIsLoggedIn(true);
  //       axios
  //         .get(`${baseURL}/api/try-on-count`)
  //         .then((response) => {
  //           setremainingCredits(response.data.remainingCredits);
  //         })
  //         .catch((error) => {
  //           console.error("Error fetching API:", error);
  //         });
  //     } else {
  //       localStorage.removeItem("loginTime");
  //       localStorage.removeItem("userData");
  //       localStorage.removeItem("isLoggedIn");
  //     }
  //   }
  // }, []);
  const handleLogin = (e) => {
    e.preventDefault();
    if (username === "admin" && password === "password123") {
      localStorage.setItem("loginTime", new Date().getTime().toString());
      setIsLoggedIn(true);
    } else {
      alert("Invalid credentials");
    }
  };
  const handleDownload = async () => {
    const response = await fetch(resultImage);
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "ai-fashion.jpg";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const fullFields = [
    { name: "chest_in", label: "Chest" },
    { name: "waist_in", label: "Waist" },
    { name: "lower_waist_in", label: "Lower Waist" },
    { name: "hips_in", label: "Hip" },
    { name: "inseam_in", label: "Inseam" },
  ];

  const combineFields = [
    { name: "chest_in", label: "Chest" },
    { name: "waist_in", label: "Waist" },
    { name: "lower_waist_in", label: "Lower Waist" },
    { name: "hips_in", label: "Hip" },
    { name: "inseam_in", label: "Inseam" },
  ];
  const topFields = [
    { name: "chest", label: "Chest" },
    { name: "waist", label: "Waist" },
  ];

  const bottomFields = [
    { name: "lowerwaist", label: "Lower Waist" },
    { name: "hip", label: "Hip" },
    { name: "inseam", label: "Inseam" },
  ];

  const [dimensions, setDimensions] = useState({
    chest_in: "",
    waist_in: "",
    hips_in: "",
    inseam_in: "",
    lower_waist_in: "",
    gender: "",
    topPhoto: null,
    bottomPhoto: null,
    fullPhoto: null,
    comboPhoto: null,
  });

  // console.log("dimensions", dimensions, dimensions.topPhoto, dimensions.bottomPhoto);

  const [personPhoto, setPersonPhoto] = useState(null);
  const [clothPhoto, setClothPhoto] = useState(null);
  const [apiResponse, setApiResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const videoRef = useRef(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isCameraOpened, setIsCameraOpened] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalOpenLow, setModalOpenLow] = useState(false);
  const [shownResponse, setShownResponse] = useState(false);
  const [validationOne, setValidationOne] = useState(false);
  const [getResponse, setGetResponse] = useState([]);
  const [getResponseError, setGetResponseError] = useState("");
  const [selectProductCatalogue, setSelectProductCatalogue] = useState("");
  const canvasRef = useRef(null);
  const [section, setSection] = useState("top");
  const [gender, setGender] = useState("male");
  const [dressSize, setDressSize] = useState("");
  const [resultImage, setResultImage] = useState(null);
  const [remainingCredits, setremainingCredits] = useState(0);
  const [resultError, setResultError] = useState(false);
  const [progress, setProgress] = useState(0);

  const [wasCaptured, setWasCaptured] = useState(false);

  const [lengthType, setLengthType] = useState("");

  console.log("lengthType...", lengthType);

  console.log("progress", progress, section);

  //Vote
  const [likeStatus, setLikeStatus] = useState(null);

  console.log("likeStatus", likeStatus);

  // AI Measure
  const videoElement = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  useEffect(() => {
    return () => {
      deactivateCamera();
    };
  }, []);

  const handleGenderChange = (value) => {
    setGender(value);
    console.log("gender: ", value)
    setDimensions((prev) => ({ ...prev, gender: value }));
  };
  const initializeCamera = async () => {
    try {
      await tf.setBackend("webgl");
      await tf.ready();
      const modelConfig = {
        modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
      };

      const poseDetector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        modelConfig
      );
      setIsCameraOpened(true);

      await activateCamera(poseDetector);
    } catch (error) {
      console.error("Camera initialization failed:", error);
    }
  };

  const activateCamera = async (poseDetector) => {
    const video = videoElement.current;

    try {
      if (navigator.mediaDevices.getUserMedia) {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });

        video.srcObject = mediaStream;

        return new Promise((resolve) => {
          video.onloadedmetadata = async () => {
            await video.play();

            setIsCameraActive(true);

            // Use setTimeout to delay pose analysis to allow frame buffer to fill
            setTimeout(() => {
              analyzePose(poseDetector, video);
            }, 500);

            resolve(); // Resolve to signal camera is ready
          };
        });
      }
    } catch (error) {
      console.error("Error activating camera:", error);
    }
  };

  const deactivateCamera = () => {
    const video = videoElement.current;
    if (video?.srcObject) {
      const mediaStream = video.srcObject;
      const mediaTracks = mediaStream.getTracks();
      mediaTracks.forEach((track) => track.stop());
      video.srcObject = null;
    }
  };
  const determineSize = (measurements, auto = true) => {
    console.log("determineSize : ", measurements);

    const sizeChart = {
      XS: { chest: [77, 84], waist: [55, 69] },
      S: { chest: [85, 95], waist: [70, 80] },
      M: { chest: [96, 105], waist: [81, 90] },
      L: { chest: [106, 115], waist: [91, 100] },
      XL: { chest: [116, 125], waist: [101, 108] },
      "2XL": { chest: [126, 136], waist: [109, 118] },
      "3XL": { chest: [137, 146], waist: [119, 130] },
      "4XL": { chest: [147, 156], waist: [131, 142] },
      "5XL": { chest: [157, 166], waist: [143, 156] },
    };

    const chestValue = Number(measurements.chest);
    if (isNaN(chestValue)) return "Invalid";
    for (const [size, ranges] of Object.entries(sizeChart)) {
      const [minChest, maxChest] = ranges.chest;
      if (chestValue >= minChest && chestValue <= maxChest) {
        return size;
      }
    }

    return auto ? "L" : "Unknown";
  };
  const analyzePose = async (poseDetector, video) => {
    setIsProcessing(true);
    try {
      const poseData = await poseDetector.estimatePoses(video);
      setTimeout(() => {
        requestAnimationFrame(() => analyzePose(poseDetector, video));
      }, 500);

      if (poseData.length > 0) {
        const keypoints = poseData[0].keypoints;

        const extractedMeasurementsss = {
          chest_in: computeDistance(keypoints[5], keypoints[6]) / 2.54,
          waist_in: computeDistance(keypoints[11], keypoints[12]) / 2.54,
          lowerwaist: computeDistance(keypoints[23], keypoints[24]) / 2.54,
          hip: computeDistance(keypoints[23], keypoints[24]) / 2.54,
          inseam: computeDistance(keypoints[24], keypoints[26]) / 2.54,
        };
        const extractedMeasurements = {
          chest_in: +(computeDistance(keypoints[5], keypoints[6]) / 2.54).toFixed(
            2
          ),
          waist_in: +(
            computeDistance(keypoints[11], keypoints[12]) / 2.54
          ).toFixed(2),
          lower_waist_in: +(
            computeDistance(keypoints[23], keypoints[24]) / 2.54
          ).toFixed(2),
          hip_in: +(computeDistance(keypoints[23], keypoints[24]) / 2.54).toFixed(
            2
          ),
          inseam_in: +(
            computeDistance(keypoints[24], keypoints[26]) / 2.54
          ).toFixed(2),
        };
        console.log("extractedMeasurements: ", extractedMeasurements);
        const size = determineSize(extractedMeasurements);
        setDressSize(size);
        setDimensions((prev) => ({ ...prev, ...extractedMeasurements, size }));
        setIsProcessing(false);
      }

      if (isCameraActive) {
        requestAnimationFrame(() => analyzePose(poseDetector, video));
      }
    } catch (error) {
      console.error("Pose analysis error:", error);
    }
  };

  const computeDistance = (point1, point2) => {
    if (!point1 || !point2) return 0;
    const deltaX = point1.x - point2.x;
    const deltaY = point1.y - point2.y;
    return Math.sqrt(deltaX * deltaX + deltaY * deltaY).toFixed(2);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setDimensions((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmission = (e) => {
    e.preventDefault();
    console.log("Submitted Measurements:", dimensions);
    deactivateCamera();
  };

  // AI Measure
  useEffect(() => {
    return () => {
      stopCamera();
      if (dimensions.image) {
        URL.revokeObjectURL(URL.createObjectURL(dimensions.image));
      }
    };
  }, []);

  console.log("dimensions.userPhoto: ", dimensions.image);

  const handleChangeOld = (e) => {
    const { name, value, files } = e.target;
    const file = e.target.files[0];
    if (file) {
      const validTypes = ["image/jpeg", "image/jpg", "image/png"];
      if (!validTypes.includes(file.type)) {
        alert("Only JPG or PNG files are supported.");
        return;
      }
    }

    if (files && files[0]) {
      setDimensions({ ...dimensions, [name]: files[0] });
    } else {
      setDimensions({ ...dimensions, [name]: value });
    }
    if (name == "chest" || name == "waist") {
      const size = determineSize(
        {
          chest: name == "chest_in" ? value : dimensions.chest_in,
          waist: name == "waist_in" ? value : dimensions.waist_in,
        },
        false
      );
      console.log(size, "sizesizesize");
      if (size != "Unknown") {
        setDressSize(size);
        setDimensions((prevDimensions) => ({
          ...prevDimensions,
          size: size,
        }));
      } else {
        setDressSize("");
        setDimensions((prevDimensions) => ({
          ...prevDimensions,
          size: "",
        }));
      }
    } else {
      setDressSize("");
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    console.log("value: ", value, name)
    const file = files?.[0];

    const isImageUploadField = name === "image" || name === "clothPhoto";
    console.log("isImageUploadField: ", isImageUploadField);

    if (file) {
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/avif"];
      if (!validTypes.includes(file.type)) {
        alert("Only JPG, PNG, WebP, or AVIF files are supported.");
        return;
      }

      // Set the new image file
      setDimensions((prev) => ({ ...prev, image: file }));
      setWasCaptured(false);

      // ✅ Reset everything on new image
      if (isImageUploadField) {
        setLikeStatus(null);
        setIsVoting(false);
        setComment("");
        setStatusMessage(""); // Clear UI message
        setStatusType("");
        setDimensions((prev) => ({
          ...prev,
          chest_in: "",
          waist_in: "",
          hips_in: "",
          inseam_in: "",
          size: "",
        }));
      }

      return;
    }

    // Handle text input (like chest/waist)
    setDimensions((prev) => ({ ...prev, [name]: value }));

    // Size logic only for chest or waist
    if (name === "chest" || name === "waist") {
      const size = determineSize(
        {
          chest: name === "chest_in" ? value : dimensions.chest_in,
          waist: name === "chest_in" ? value : dimensions.chest_in,
        },
        false
      );

      if (size !== "Unknown") {
        setDressSize(size);
        setDimensions((prev) => ({ ...prev, size }));
      } else {
        setDressSize("");
        setDimensions((prev) => ({ ...prev, size: "" }));
      }
    } else {
      // setDressSize("");
      setIsVoting(null);
      setComment("");
    }
  };

  // Validation
  const formValidation = (typeCheck) => {
    let errors = {};

    if (typeCheck === "Form_one") {
      // Check waist and chest fields for emptiness and valid numbers
      if (!dimensions.waist.trim()) {
        errors.waist = "Enter a valid waist";
      } else if (isNaN(dimensions.waist) || dimensions.waist <= 0) {
        errors.waist = "Waist must be a positive number";
      }

      if (!dimensions.chest.trim()) {
        errors.chest = "Enter a valid chest";
      } else if (isNaN(dimensions.chest) || dimensions.chest <= 0) {
        errors.chest = "Chest must be a positive number";
      }

      // If any photo upload is required, validate them (uncomment if needed)
      // if (!dimensions.userPhoto) {
      //     errors.userPhoto = "Upload a user photo";
      // }
      // if (!dimensions.clothPhoto) {
      //     errors.clothPhoto = "Upload a cloth photo";
      // }

      setErrorMessage(errors);
      return Object.keys(errors).length === 0;
    } else if (typeCheck === "Form_two") {
      // Check lower waist, hip, inseam, and gender fields for emptiness and valid numbers
      if (!dimensions.lower_waist_in.trim()) {
        errors.lowerwaist = "Enter a valid lower waist";
      } else if (isNaN(dimensions.lower_waist_in) || dimensions.lower_waist_in <= 0) {
        errors.lowerwaist = "Lower waist must be a positive number";
      }

      if (!dimensions.hips_in.trim()) {
        errors.hip = "Enter a valid hip";
      } else if (isNaN(dimensions.hips_in) || dimensions.hips_in <= 0) {
        errors.hip = "Hip must be a positive number";
      }

      if (!dimensions.inseam_in.trim()) {
        errors.inseam = "Enter a valid inseam";
      } else if (isNaN(dimensions.inseam_in) || dimensions.inseam_in <= 0) {
        errors.inseam = "Inseam must be a positive number";
      }

      // Gender validation: Check if gender is selected
      if (!dimensions.gender) {
        errors.gender = "Please select a gender";
      }

      setErrorMessage(errors);
      return Object.keys(errors).length === 0;
    }
  };
  const formValidation2 = (typeCheck) => {
    let errors = {};
    console.log("222");
    if (typeCheck === "Form_one") {
      console.log("333");
      // if (!dimensions.height.trim()) {
      //     errors.height = "Enter a valid height";
      // }
      // if (!dimensions.bust.trim()) {
      //     errors.bust = "Enter a valid bust";
      // }
      if (!dimensions.waist.trim()) {
        errors.waist = "Enter a valid waist";
      }
      if (!dimensions.chest.trim()) {
        errors.chest = "Enter a valid chest";
      }
      // if (!dimensions.userPhoto) {
      //     errors.userPhoto = "Upload a user photo";
      // }
      // if (!dimensions.clothPhoto) {
      //     errors.clothPhoto = "Upload a cloth photo";
      // }

      setErrorMessage(errors);

      return Object.keys(errors).length === 0;
    } else {
      console.log("444");
      if (!dimensions.lower_waist_in.trim()) {
        errors.lowerwaist = "Enter a valid lower waist";
      }
      if (!dimensions.hips_in.trim()) {
        errors.hip = "Enter a valid hip";
      }
      if (!dimensions.inseam_in.trim()) {
        errors.inseam = "Enter a valid inseam";
      }
      if (!dimensions.gender.trim()) {
        errors.gender = "Enter a valid gender";
      }
      setErrorMessage(errors);

      return Object.keys(errors).length === 0;
    }
  };

  const submittedProduct = async () => {
    const payload = { chest: dimensions.chest, waist: dimensions.waist };
    setIsLoading(true);
    console.log("111");

    try {
      const response = await axios.post(
        "https://fashionai-grvw.onrender.com/api/demo/size_calculation/",
        payload,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      console.log("222");
      const getResult = await response.data;
      console.log(getResult, "mmmmm");
      // setShownResponse(true)
      // setGetResponse(getResult)
      setShownResponse(true);
      setGetResponse(getResult);
      setGetResponseError("");
      // Scroll to the ProductCatalog component
      // if (productCatalogRef.current) {
      //     productCatalogRef.current.scrollIntoView({ behavior: "smooth" });
      // }
    } catch (error) {
      console.log("error", error.response?.data?.detail);

      setShownResponse(true);
      setGetResponseError(error.response?.data?.detail || "An error occurred");
      setGetResponse([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    setLoading(true);
    // Simulate an API call
    setTimeout(() => {
      setLoading(false);
    }, 3000);
    e.preventDefault();
    console.log("111");
    setValidationOne(true);
  };

  const handleSubmitTwo = (e) => {
    e.preventDefault();
    // if (formValidation("Form_two")) {
    //     // onSubmit(dimensions);
    //     submittedProduct()
    // }
  };
  const user = JSON.parse(localStorage.getItem("userData"));
  const userId = user?.userId;

  const handleTryOnold = async () => {
    try {
      if (!dimensions.image) {
        alert("Please upload user photo.");
        return;
      }

      if (!selectProductCatalogue && !dimensions.clothPhoto) {
        alert("Please select cloth photo.");
        return;
      }

      setResultError(false);
      setLoading(true);
      setProgress(0);

      const userImg = dimensions.image;
      const clothImg = selectProductCatalogue || dimensions.clothPhoto;

      if (!(userImg instanceof File)) {
        alert("User image must be a file.");
        setLoading(false);
        return;
      }

      const formData = new FormData();
      let type =
        section === "top" ? "upper" : section === "bottom" ? "lower" : section;
      formData.append("clothing_option", type);
      formData.append("person_image", userImg);

      if (selectProductCatalogue) {
        formData.append("cloth_image_link", clothImg);
      } else {
        formData.append("cloth_image", clothImg);
      }

      formData.append("userId", userId);

      // Smart simulated progress
      let current = 0;
      const interval = setInterval(() => {
        if (current < 85) {
          current += 1; // Fast increase initially
        } else if (current < 95) {
          current += 1; // Slower as it nears 95%
        }
        setProgress(current);
      }, 300);

      const res = await axios.post(`${baseURL}/api/try-on`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      clearInterval(interval);
      setProgress(100); // jump to 100 when done
      setResultImage(res.data.url);
    } catch (error) {
      console.error("Try-on failed:", error?.response?.data || error.message);
      setResultError(true);
      setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  const handleTryOn = async () => {

    console.log("dimensions", dimensions);
    setEnhancedImage("");

    try {
      if (!dimensions.image) {
        alert("Please upload user photo.");
        return;
      }

      const isCombine = section === "combine";

      if (isCombine) {
        if (!dimensions.topPhoto && !selectProductCatalogue?.top) {
          alert("Please select or upload a top photo.");
          return;
        }
        if (!dimensions.bottomPhoto && !selectProductCatalogue?.bottom) {
          alert("Please select or upload a bottom photo.");
          return;
        }
      } else {
        const cloth = dimensions.clothPhoto || selectProductCatalogue;
        if (!cloth) {
          alert("Please select a cloth photo.");
          return;
        }
      }

      setResultError(false);
      setLoading(true);
      setProgress(0);

      const formData = new FormData();

      const clothingOption =
        section === "top"
          ? "upper"
          : section === "bottom"
            ? "lower"
            : section === "combine"
              ? "combo"
              : section === "full"
                ? "full"
                : null;

      formData.append("clothing_option", clothingOption);
      // formData.append("person_image", dimensions.image);
      formData.append("userId", userId);
      formData.append("gender", gender);
      formData.append("lengthType", lengthType);

      console.log("clothingOption", clothingOption);

      if (clothingOption === "combo") {
        const upperFile = dimensions.topPhoto || selectProductCatalogue?.top;
        const lowerFile =
          dimensions.bottomPhoto || selectProductCatalogue?.bottom;

        if (typeof upperFile === "string") {
          formData.append("upper_cloth_image_link", upperFile);
        } else {
          formData.append("upper_cloth_image", upperFile);
        }

        if (typeof lowerFile === "string") {
          formData.append("lower_cloth_image_link", lowerFile);
        } else {
          formData.append("lower_cloth_image", lowerFile);
        }
      } else {
        const singleClothFile =
          dimensions.clothPhoto ||
          dimensions.topPhoto ||
          dimensions.bottomPhoto ||
          selectProductCatalogue;

        if (typeof singleClothFile === "string") {
          formData.append("cloth_image_link", singleClothFile);
        } else {
          formData.append("cloth_image", singleClothFile);
        }
      }

      if (dimensions.image) {
        if (typeof dimensions.image === "string" && dimensions.image.startsWith("http")) {
          formData.append("person_image_link", dimensions.image);
        } else {
          formData.append("person_image", dimensions.image);
        }
      }


      // Simulated progress
      let current = 0;
      const interval = setInterval(() => {
        if (current < 85) current += 1;
        else if (current < 95) current += 1;
        setProgress(current);
      }, 300);

      const res = await axios.post(`${baseURL}/api/try-on`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("res:", res);

      clearInterval(interval);
      setProgress(100);
      setResultImage(res.data.url);
    } catch (error) {
      console.error("Try-on failed:", error?.response?.data || error.message);
      setResultError(true);
      setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  const handleTryOnPro = async () => {
  try {
    setEnhancedImage("");
    setEnhancementLoading(true); // Start loading

    console.log("🚀 Sending FormData request to /api/try-on-pro...");

    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("image_link", resultImage);
    formData.append("prompt", prompt || "Improve the image quality and make this image very clear by fitting the dress to person correctly");

    const response = await axios.post(`${baseURL}/api/try-on-pro`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    console.log("✅ Response:", response.data);

    if (response.data.status === "success") {
      setEnhancedImage(response.data.enhanced_image_url);
    } else {
      alert("Enhancement failed. Please try again.");
    }

  } catch (error) {
    console.error("Try-On Pro Error:", error);
    alert("Enhancement failed. Please try again.");
  } finally {
    setEnhancementLoading(false); // Stop loading
    setPrompt("");
  }
};

  // Select short in female

  // useEffect(() => {
  //   if (gender === "female" && (section === "full" || section === "bottom")) {
  //     setLengthType("short");
  //   } else {
  //     setLengthType("");
  //   }
  // }, [gender, section]);

  const lower_size_chart = {
    measurements: [
      { size: "XS", chest: [74, 84], waist: [64, 69] },
      { size: "S", chest: [85, 95], waist: [70, 80] },
      { size: "M", chest: [96, 105], waist: [81, 90] },
      { size: "L", chest: [106, 115], waist: [91, 100] },
      { size: "XL", chest: [116, 125], waist: [101, 108] },
      { size: "2XL", chest: [126, 136], waist: [109, 118] },
      { size: "3XL", chest: [137, 146], waist: [119, 130] },
      { size: "4XL", chest: [147, 156], waist: [131, 142] },
      { size: "5XL", chest: [157, 166], waist: [143, 156] },
    ],
  };
  const size_chart = {
    men: [
      {
        size: "XS",
        waist: [28, 29, 30],
        hip: [34, 35, 36],
        inseam: [28, 29, 30],
      },
      {
        size: "S",
        waist: [30, 31, 32],
        hip: [36, 37, 38],
        inseam: [30, 31, 32],
      },
      {
        size: "M",
        waist: [32, 33, 34],
        hip: [38, 39, 40],
        inseam: [32, 33, 34],
      },
      {
        size: "L",
        waist: [34, 35, 36],
        hip: [40, 41, 42],
        inseam: [32, 33, 34],
      },
      {
        size: "XL",
        waist: [36, 37, 38],
        hip: [42, 43, 44],
        inseam: [34, 35, 36],
      },
      {
        size: "2XL",
        waist: [38, 39, 40],
        hip: [44, 45, 46],
        inseam: [34, 35, 36],
      },
      {
        size: "3XL",
        waist: [40, 41, 42],
        hip: [46, 47, 48],
        inseam: [36, 37, 38],
      },
    ],
    women: [
      {
        size: "XS",
        waist: [24, 25, 26],
        hip: [34, 35, 36],
        inseam: [28, 29, 30],
      },
      {
        size: "S",
        waist: [26, 27, 28],
        hip: [36, 37, 38],
        inseam: [28, 29, 30],
      },
      {
        size: "M",
        waist: [28, 29, 30],
        hip: [38, 39, 40],
        inseam: [30, 31, 32],
      },
      {
        size: "L",
        waist: [30, 31, 32],
        hip: [40, 41, 42],
        inseam: [30, 31, 32],
      },
      {
        size: "XL",
        waist: [32, 33, 34],
        hip: [42, 43, 44],
        inseam: [32, 33, 34],
      },
      {
        size: "2XL",
        waist: [34, 35, 36],
        hip: [44, 45, 46],
        inseam: [32, 33, 34],
      },
      {
        size: "3XL",
        waist: [36, 37, 38],
        hip: [46, 47, 48],
        inseam: [34, 35, 36],
      },
    ],
  };

  const startCamera = async () => {
    setCameraActive(true);
    setDimensions((prevDimensions) => ({
      ...prevDimensions,
      image: null,
    }));

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Camera access denied:", err);
    }
  };

  const stopCamera = () => {
    setCameraActive(false);
    const stream = videoRef.current?.srcObject;
    if (stream) {
      const tracks = stream.getTracks();
      tracks.forEach((track) => track.stop());
    }
  };

  const capturePhotoold = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    if (canvas && video) {
      const context = canvas.getContext("2d");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        const newPhoto = new File([blob], "captured-photo.jpg", {
          type: "image/jpeg",
        });

        if (dimensions.image) {
          URL.revokeObjectURL(URL.createObjectURL(dimensions.image));
        }

        setDimensions((prevDimensions) => ({
          ...prevDimensions,
          image: newPhoto,
        }));

        stopCamera();
      }, "image/jpeg");
    }
  };

  const capturePhoto = async () => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], "captured.jpg", { type: "image/jpeg" });
        setDimensions((prev) => ({ ...prev, image: file }));
        setWasCaptured(true); // mark as captured
        setCameraActive(false);
      }
    }, "image/jpeg");
  };

  const handleImageClickold = (product) => {
    console.log("product from cat", product);
    setSelectProductCatalogue(product.image);
  };

  const handleImageClickbc = (product, part = section) => {
    console.log("product from catalog", product);

    setSelectProductCatalogue(product.image); // Optional: for preview

    // Set topPhoto or bottomPhoto in dimensions based on part
    setDimensions((prev) => ({
      ...prev,
      [`${part}Photo`]: product.image,
    }));
  };

  const handleImageClick = (product, part = section) => {
    if (section === "combine") {
      setSelectProductCatalogue((prev) => ({
        ...prev,
        [part]: product.image,
      }));
      setDimensions((prev) => ({
        ...prev,
        [`${part}Photo`]: product.image,
      }));
    } else {
      setSelectProductCatalogue(product.image);
      const key =
        section === "top"
          ? "topPhoto"
          : section === "bottom"
            ? "bottomPhoto"
            : "clothPhoto";
      setDimensions((prev) => ({
        ...prev,
        [key]: product.image,
        clothPhoto: product.image, // for backend compatibility
      }));
    }
  };

  // if (!isLoggedIn) {
  //   return (
  //     <div className="min-h-screen overflow-hidden flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 px-4">
  //       <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-md space-y-6">
  //         <div className="text-center">
  //           <h2 className="text-3xl font-extrabold text-gray-800">
  //             Welcome Back 👋
  //           </h2>
  //           <p className="text-sm text-gray-500 mt-1">
  //             Login to access your dashboard
  //           </p>
  //         </div>

  //         <form onSubmit={handleLogin} className="space-y-5">
  //           <div>
  //             <label className="text-gray-700 font-medium">Username</label>
  //             <div className="relative mt-1">
  //               <input
  //                 type="text"
  //                 placeholder="Enter username"
  //                 className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
  //                 value={username}
  //                 onChange={(e) => setUsername(e.target.value)}
  //               />
  //             </div>
  //           </div>
  //           <div>
  //             <label className="text-gray-700 font-medium">Password</label>
  //             <div className="relative mt-1">
  //               <input
  //                 type="password"
  //                 placeholder="Enter password"
  //                 className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
  //                 value={password}
  //                 onChange={(e) => setPassword(e.target.value)}
  //               />
  //             </div>
  //           </div>

  //           <button
  //             type="submit"
  //             className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2.5 rounded-lg transition duration-200"
  //           >
  //             Login
  //           </button>
  //         </form>
  //       </div>
  //     </div>
  //   );
  // }

  const [comment, setComment] = useState("");

  const currentImgUrl = resultImage;

  console.log("user..", user);
  console.log("comment....", comment);

  const [isVoting, setIsVoting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  console.log("isVoting", isVoting);

  const handleVote = async (likeValue) => {
    console.log("userIdddd..", userId, likeValue);
    setIsVoting(true);

    try {
      const response = await axios.post(`${baseURL}/api/vote`, {
        userId: userId,
        like: likeValue,
        img_url: resultImage,
        comment: comment,
      });

      console.log("Vote Response:", response.data);
      setLikeStatus(response.data.vote);
    } catch (error) {
      console.error("Vote Error:", error);
    } finally {
      setIsVoting(false);
    }
  };

  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState("");

  const handleSend = async () => {
    if (!userId || !currentImgUrl) {
      console.error("Missing userId or img_url:", { userId, currentImgUrl });
      setStatusMessage("Missing user or image info.");
      setStatusType("error");
      return;
    }

    try {
      const response = await fetch(`${baseURL}/api/comment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          img_url: currentImgUrl,
          comment: comment.trim(),
        }),
      });

      const contentType = response.headers.get("content-type");

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server returned an error:", errorText);
        setStatusMessage("Failed to send comment.");
        setStatusType("error");
        return;
      }

      if (contentType && contentType.includes("application/json")) {
        const data = await response.json();
        console.log("Comment response:", data);
        setStatusMessage("Comment sent successfully!");
        setStatusType("success");
        setComment(""); // clear input
      } else {
        console.warn("Response not JSON. Status:", response.status);
        setStatusMessage("Comment sent (non-JSON response).");
        setStatusType("success");
        setComment("");
      }
    } catch (error) {
      console.error("Error sending comment:", error);
      setStatusMessage("An error occurred. Please try again.");
      setStatusType("error");
    }
  };

  useEffect(() => {
    if (resultImage) {
      setLikeStatus(null);
      setIsVoting(false);
      setComment("");
      setStatusMessage("");
      setStatusType("");
    }
  }, [resultImage]);

  // when you fetch user details
  useEffect(() => {
    if (userDetails) {
      setDimensions({
        chest_in: userDetails.chest_in || "",
        waist_in: userDetails.waist_in || "",
        hips_in: userDetails.hips_in || "",
        inseam_in: userDetails.inseam_in || "",
        size: userDetails.size || "",
        lower_waist_in: userDetails.lower_waist_in || "",
        gender: userDetails.gender || "",
        image: userDetails.image || ""
      });
    }
  }, [userDetails]);

  useEffect(() => {
    console.log("Dimension check:", dimensions);
  }, [dimensions])

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="py-8 px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* First Column: Form */}
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md sm:max-w-lg md:max-w-2xl bg-white shadow-xl rounded-xl p-4 sm:p-6 space-y-4"
          >
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-4 sm:mb-6 tracking-wide">
              Enter Your Body Dimensions
            </h3>
            <div className="flex justify-center mb-6">
              <div className="inline-flex bg-gray-100 p-1 rounded-full shadow-inner">
                <label
                  className={`cursor-pointer px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${section === "top"
                      ? "bg-blue-500 text-white"
                      : "text-gray-600 hover:text-blue-500"
                    }`}
                >
                  <input
                    type="radio"
                    name="section"
                    value="top"
                    checked={section === "top"}
                    onChange={() => setSection("top")}
                    className="hidden"
                  />
                  TOP
                </label>
                <label
                  className={`cursor-pointer px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${section === "bottom"
                      ? "bg-blue-500 text-white"
                      : "text-gray-600 hover:text-blue-500"
                    }`}
                >
                  <input
                    type="radio"
                    name="section"
                    value="bottom"
                    checked={section === "bottom"}
                    onChange={() => setSection("bottom")}
                    className="hidden"
                  />
                  BOTTOM
                </label>
                <label
                  className={`cursor-pointer px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${section === "full"
                      ? "bg-blue-500 text-white"
                      : "text-gray-600 hover:text-blue-500"
                    }`}
                >
                  <input
                    type="radio"
                    name="section"
                    value="full"
                    checked={section === "full"}
                    onChange={() => setSection("full")}
                    className="hidden"
                  />
                  FULL
                </label>

                <label
                  className={`cursor-pointer px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${section === "combine"
                      ? "bg-blue-500 text-white"
                      : "text-gray-600 hover:text-blue-500"
                    }`}
                >
                  <input
                    type="radio"
                    name="section"
                    value="combine"
                    checked={section === "combine"}
                    onChange={() => setSection("combine")}
                    className="hidden"
                  />
                  COMBO
                </label>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex justify-center gap-6 bg-white p-4 rounded-xl shadow-md">
                {["male", "female"].map((value) => (
                  <label
                    key={value}
                    className={`cursor-pointer flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all duration-300
                      ${gender === value
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-gray-300 bg-gray-100 text-gray-800"
                      }
                      hover:border-blue-400 hover:bg-blue-100`}
                  >
                    <input
                      type="radio"
                      name="gender"
                      value={value}
                      checked={gender === value}
                      onChange={() => handleGenderChange(value)}
                      className="accent-blue-600"
                    />
                    <span className="capitalize font-medium">{value}</span>
                  </label>
                ))}
              </div>


              {errorMessage.gender && (
                <p className="text-red-500 text-sm mt-2">
                  * {errorMessage.gender}
                </p>
              )}
            </div>

            {section === "top" && (
              <>
                <div className="flex justify-end">
                  <h3
                    className="text-blue-600 cursor-pointer hover:underline"
                    onClick={() => setModalOpenLow(true)}
                  >
                    Upper size chart
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-1 gap-2">
                  {["chest_in", "waist_in"].map((field) => (
                    <div key={field}>
                      <label
                        htmlFor={field}
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        {`${field.charAt(0).toUpperCase() + field.slice(1)
                          } (inches):`}
                      </label>
                      <input
                        type="number"
                        name={field}
                        id={field}
                        value={dimensions?.[field] || ""}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500"
                      />
                      {errorMessage[field] && (
                        <p className="text-red-500 text-sm mt-1">
                          * {errorMessage[field]}
                        </p>
                      )}
                      {/* Add Save Button for "chest" and "waist" fields */}
                      {["waist"].includes(field) && (
                        <div className="flex justify-end mt-2">
                          <button
                            type="button"
                            // onClick={() => handleSave(field)}
                            onClick={handleSubmit}
                            className="px-4 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition duration-300"
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {dressSize && (
                  <div className="mt-3 p-2 bg-green-100 border border-green-300 rounded-lg text-green-800 text-sm font-medium text-center shadow">
                    Your size based on measurements:{" "}
                    <span className="text-base font-bold">{dressSize}</span>
                  </div>
                )}
                {/* <div className="flex">
                  <button
                    type="button"
                    onClick={initializeCamera}
                    className="flex items-center px-4 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition duration-300"
                  >
                    <SparklesIcon className="w-5 h-5 mr-2" /> 
                    AI Measure
                  </button>
                </div> */}
              </>
            )}
            {/* <div className="flex justify-center gap-4 mb-4"> */}
            {/* <button
          onClick={initializeCamera}
          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
        >
          Start Camera
        </button>
        <button
          onClick={deactivateCamera}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          Stop Camera
        </button> */}
            {/* </div> */}
            {isCameraOpened && (
              <div className="mb-4">
                <video
                  ref={videoElement}
                  autoPlay
                  playsInline
                  muted
                  style={{ width: "100%", transform: "scaleX(-1)" }}
                />
                {isProcessing && <p className="text-blue-500">Analyzing...</p>}
              </div>
            )}
            {section === "bottom" && (
              <>
                <div className="flex justify-end">
                  <h3
                    className="text-blue-600 cursor-pointer hover:underline"
                    onClick={() => setModalOpen(true)}
                  >
                    Lower size chart
                  </h3>
                </div>
                {/* second form  */}
                <div className="grid grid-cols-1 sm:grid-cols-1 gap-4">
                  {/* Lower Waist Field */}
                  <div>
                    <label
                      htmlFor="lowerwaist"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Lower Waist (inches):
                    </label>
                    <input
                      type="number"
                      name="lower_waist_in"
                      id="lowerwaist"
                      value={dimensions.lower_waist_in}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500"
                    />
                    {errorMessage.lowerwaist && (
                      <p className="text-red-500 text-sm mt-1">
                        * {errorMessage.lowerwaist}
                      </p>
                    )}
                  </div>

                  {/* Hip Field */}
                  <div>
                    <label
                      htmlFor="hip"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Hip (inches):
                    </label>
                    <input
                      type="number"
                      name="hips_in"
                      id="hip"
                      value={dimensions.hips_in}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500"
                    />
                    {errorMessage.hip && (
                      <p className="text-red-500 text-sm mt-1">
                        * {errorMessage.hip}
                      </p>
                    )}
                  </div>

                  {/* Inseam Field */}
                  <div>
                    <label
                      htmlFor="inseam"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Inseam (inches):
                    </label>
                    <input
                      type="number"
                      name="inseam_in"
                      id="inseam"
                      value={dimensions.inseam_in}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500"
                    />
                    {errorMessage.inseam && (
                      <p className="text-red-500 text-sm mt-1">
                        * {errorMessage.inseam}
                      </p>
                    )}
                    {/* Save Button */}
                    {/* <div> */}
                    {/* <label className="block text-sm font-medium text-gray-700 mt-3 mb-1">
                                        Gender:
                                    </label> */}
                    {/* <div className="flex gap-4"> */}
                    {/* <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="male"
                                                onChange={handleChange}
                                                checked={dimensions.gender === "male"}
                                                className="mr-2"
                                            />
                                            Male
                                        </label> */}
                    {/* <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="female"
                                                onChange={handleChange}
                                                checked={dimensions.gender === "female"}
                                                className="mr-2"
                                            />
                                            Female
                                        </label> */}
                    {/* <label className="flex items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="kids"
                                                onChange={handleChange}
                                                checked={dimensions.gender === "kids"}
                                                className="mr-2"
                                            />
                                            Kids
                                        </label> */}
                    {/* </div> */}
                    {/* {errorMessage.gender && (
                                        <p className="text-red-500 text-sm mt-1">* {errorMessage.gender}</p>
                                    )} */}
                    {/* </div> */}
                    <div className="flex justify-end mt-2">
                      <button
                        type="button"
                        onClick={handleSubmitTwo}
                        className="px-4 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition duration-300"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {section === "full" && (
              <>
                <div className="flex justify-end">
                  <h3
                    className="text-blue-600 cursor-pointer hover:underline"
                    onClick={() => setModalOpen(true)}
                  >
                    Full size chart
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-1 gap-4">
                  {fullFields.map(({ name, label }) => (
                    <div key={name}>
                      <label
                        htmlFor={name}
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        {label} (inches):
                      </label>
                      <input
                        type="number"
                        name={name}
                        id={name}
                        value={dimensions[name]}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500"
                      />
                      {errorMessage[name] && (
                        <p className="text-red-500 text-sm mt-1">
                          * {errorMessage[name]}
                        </p>
                      )}
                    </div>
                  ))}

                  {/* Save Button */}
                  <div className="flex justify-end mt-2">
                    <button
                      type="button"
                      onClick={handleSubmitTwo}
                      className="px-4 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition duration-300"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </>
            )}

            {section === "combine" && (
              <>
                <div className="flex justify-end">
                  <h3
                    className="text-blue-600 cursor-pointer hover:underline"
                    onClick={() => setModalOpen(true)}
                  >
                    Combine size chart
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-1 gap-4">
                  {combineFields.map(({ name, label }) => (
                    <div key={name}>
                      <label
                        htmlFor={name}
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        {label} (inches):
                      </label>
                      <input
                        type="number"
                        name={name}
                        id={name}
                        value={dimensions[name]}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500"
                      />
                      {errorMessage[name] && (
                        <p className="text-red-500 text-sm mt-1">
                          * {errorMessage[name]}
                        </p>
                      )}
                    </div>
                  ))}

                  {/* Save Button */}
                  <div className="flex justify-end mt-2">
                    <button
                      type="button"
                      onClick={handleSubmitTwo}
                      className="px-4 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition duration-300"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </>
            )}
            <div style={{ display: "flex" }}>
              <button
                type="submit"
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700"
              >
                Submit
              </button>
            </div>
            {isLoading && (
              <div className="flex justify-center items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce200"></div>
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce400"></div>
              </div>
            )}
            {shownResponse && getResponseError === "" && (
              <h2 className="text-green-500  mt-4">
                {getResponse.size} is available
              </h2>
            )}
            {shownResponse && getResponseError !== "" && (
              <h2 className="text-red-500  mt-4">{getResponseError}</h2>
            )}
          </form>

          {/* {shownResponse && getResponseError === "" && <ProductCatalog />} */}

          {modalOpenLow && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white p-6 rounded-lg shadow-lg max-w-lg w-full">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold">Size Chart</h3>
                  <button
                    onClick={() => setModalOpenLow(false)}
                    className="text-black-800 text-2xl hover:text-gray-700"
                  >
                    &times;
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border p-2">Size</th>
                        <th className="border p-2">Chest (inches)</th>
                        <th className="border p-2">Waist (inches)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lower_size_chart.measurements.map((row) => (
                        <tr key={row.size}>
                          <td className="border p-2 text-center">{row.size}</td>
                          <td className="border p-2 text-center">
                            {`${row.chest[0]} - ${row.chest[1]}`}
                          </td>
                          <td className="border p-2 text-center">
                            {`${row.waist[0]} - ${row.waist[1]}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          {modalOpen && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white p-4 md:p-6 rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                {/* Modal Header */}
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg md:text-xl font-semibold">
                    Size Chart
                  </h3>
                  <button
                    onClick={() => setModalOpen(false)}
                    className="text-black text-2xl hover:text-gray-700"
                  >
                    &times;
                  </button>
                </div>

                {/* Men Size Chart */}
                {gender === "male" && (
                  <div className="mb-6">
                    {/* <h4 className="text-md md:text-lg font-semibold mb-2">Men</h4> */}
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-gray-300">
                        <thead>
                          <tr className="bg-gray-100">
                            <th className="border p-1 md:p-2 text-sm md:text-base">
                              Size
                            </th>
                            <th className="border p-1 md:p-2 text-sm md:text-base">
                              Waist (in)
                            </th>
                            <th className="border p-1 md:p-2 text-sm md:text-base">
                              Hip (in)
                            </th>
                            <th className="border p-1 md:p-2 text-sm md:text-base">
                              Inseam (in)
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {size_chart.men.map((row) => (
                            <tr key={row.size}>
                              <td className="border p-1 md:p-2 text-center text-sm md:text-base">
                                {row.size}
                              </td>
                              <td className="border p-1 md:p-2 text-center text-sm md:text-base">
                                {row.waist.join(" - ")}
                              </td>
                              <td className="border p-1 md:p-2 text-center text-sm md:text-base">
                                {row.hip.join(" - ")}
                              </td>
                              <td className="border p-1 md:p-2 text-center text-sm md:text-base">
                                {row.inseam.join(" - ")}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {/* Women Size Chart */}
                {gender === "female" && (
                  <div>
                    {/* <h4 className="text-md md:text-lg font-semibold mb-2">Women</h4> */}
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-gray-300">
                        <thead>
                          <tr className="bg-gray-100">
                            <th className="border p-1 md:p-2 text-sm md:text-base">
                              Size
                            </th>
                            <th className="border p-1 md:p-2 text-sm md:text-base">
                              Waist (in)
                            </th>
                            <th className="border p-1 md:p-2 text-sm md:text-base">
                              Hip (in)
                            </th>
                            <th className="border p-1 md:p-2 text-sm md:text-base">
                              Inseam (in)
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {size_chart.women.map((row) => (
                            <tr key={row.size}>
                              <td className="border p-1 md:p-2 text-center text-sm md:text-base">
                                {row.size}
                              </td>
                              <td className="border p-1 md:p-2 text-center text-sm md:text-base">
                                {row.waist.join(" - ")}
                              </td>
                              <td className="border p-1 md:p-2 text-center text-sm md:text-base">
                                {row.hip.join(" - ")}
                              </td>
                              <td className="border p-1 md:p-2 text-center text-sm md:text-base">
                                {row.inseam.join(" - ")}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Second Column: Upload Fields */}
          {section === "combine" ? (
            <div className="bg-white p-6 shadow rounded-lg">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-4 sm:mb-6 tracking-wide">
                Upload or Capture Photos
              </h3>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <label
                    htmlFor="userPhoto"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Upload User Photo:
                  </label>
                  <div className="relative md-w-80 h-60 border-2 border-dashed border-gray-300 rounded-md mx-auto flex items-center justify-center overflow-hidden bg-gray-100">
                    {cameraActive ? (
                      <div className="absolute top-0 left-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center">
                        {dimensions.image ? (
                          <img
                            src={URL.createObjectURL(dimensions.image)}
                            alt="Captured Photo"
                            className="w-full h-full object-contain rounded-md"
                          />
                        ) : (
                          <video
                            ref={videoRef}
                            className="w-full h-full object-contain rounded-md"
                            // style={{ transform: "scaleX(-1)" }}
                            autoPlay
                            playsInline
                          ></video>
                        )}

                        <div className="absolute bottom-4 flex space-x-4 justify-center w-full">
                          <button
                            type="button"
                            onClick={capturePhoto}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 focus:ring-2 focus:ring-green-300"
                          >
                            Capture Photo
                          </button>
                          <button
                            type="button"
                            onClick={stopCamera}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 focus:ring-2 focus:ring-red-300"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : dimensions.image ? (
                      <img
                        src={URL.createObjectURL(dimensions.image)}
                        alt="User Photo Preview"
                        className={`w-full h-full object-contain rounded-md`}
                      />
                    ) : (
                      <p className="text-gray-400 text-sm">No image uploaded</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="mt-4 inline-block w-full px-4 py-2 border-2 border-gray-300 text-gray-600 text-center font-semibold rounded-lg cursor-pointer hover:bg-blue-600 hover:text-white"
                  >
                    Open Camera
                  </button>

                  <label
                    htmlFor="userPhoto-input"
                    className="mt-4 inline-block w-full px-4 py-2 border-2 border-gray-300 text-gray-600 text-center font-semibold rounded-lg cursor-pointer hover:bg-blue-600 hover:text-white"
                  >
                    Choose File
                  </label>
                  <input
                    id="userPhoto-input"
                    type="file"
                    name="image"
                    accept=".jpg, .jpeg, .png, .webp, .avif"
                    onChange={handleChange}
                    className="hidden"
                  />
                  <div className="mt-2 flex justify-between text-xs text-gray-400 font-medium">
                    <span>Supported: JPEG, JPG, PNG, WebP, AVIF</span>
                  </div>
                </div>
              </div>
              <br />

              <div className="flex flex-col md:flex-row gap-4 mt-6">
                <div className="flex-1">
                  <label
                    htmlFor="clothPhoto"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Upload Top Photo:
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg w-full h-40 flex flex-col items-center justify-center">
                    {dimensions.topPhoto &&
                      typeof dimensions.topPhoto !== "string" ? (
                      <img
                        src={URL.createObjectURL(dimensions.topPhoto)}
                        className="h-20 w-20 sm:h-24 sm:w-24 object-cover rounded-lg mb-2"
                        alt="Bottom Photo Preview"
                      />
                    ) : typeof dimensions.topPhoto === "string" ? (
                      <img
                        src={dimensions.topPhoto}
                        className="h-20 w-20 sm:h-24 sm:w-24 object-cover rounded-lg mb-2"
                        alt="Bottom Photo URL"
                      />
                    ) : (
                      <p className="text-gray-400 text-sm mb-2">
                        No image uploaded
                      </p>
                    )}
                  </div>
                  <label
                    htmlFor="topPhotoFileInput"
                    className="mt-4 inline-block w-full px-4 py-2 border-2 border-gray-300 text-gray-600 text-center font-semibold rounded-lg cursor-pointer hover:bg-blue-600 hover:text-white"
                  >
                    Choose File
                  </label>
                  <input
                    id="topPhotoFileInput"
                    type="file"
                    accept=".jpg, .jpeg, .png, .webp, .avif"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setDimensions((prev) => ({
                          ...prev,
                          topPhoto: file,
                        }));
                        setSelectProductCatalogue(null);
                      }
                    }}
                    className="hidden"
                  />

                  <div className="mt-2 flex justify-between text-xs text-gray-400 font-medium">
                    <span>Supported: JPEG, JPG, PNG, WebP, AVIF</span>
                  </div>
                </div>

                <div className="flex-1">
                  <label
                    htmlFor="clothPhoto"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Upload Bottom Photo:
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg w-full h-40 flex flex-col items-center justify-center">
                    {dimensions.bottomPhoto &&
                      typeof dimensions.bottomPhoto !== "string" ? (
                      <img
                        src={URL.createObjectURL(dimensions.bottomPhoto)}
                        className="h-20 w-20 sm:h-24 sm:w-24 object-cover rounded-lg mb-2"
                        alt="Bottom Photo Preview"
                      />
                    ) : typeof dimensions.bottomPhoto === "string" ? (
                      <img
                        src={dimensions.bottomPhoto}
                        className="h-20 w-20 sm:h-24 sm:w-24 object-cover rounded-lg mb-2"
                        alt="Bottom Photo URL"
                      />
                    ) : (
                      <p className="text-gray-400 text-sm mb-2">
                        No image uploaded
                      </p>
                    )}
                  </div>
                  <label
                    htmlFor="bottomPhotoFileInput"
                    className="mt-4 inline-block w-full px-4 py-2 border-2 border-gray-300 text-gray-600 text-center font-semibold rounded-lg cursor-pointer hover:bg-blue-600 hover:text-white"
                  >
                    Choose File
                  </label>
                  <input
                    id="bottomPhotoFileInput"
                    type="file"
                    accept=".jpg, .jpeg, .png, .webp, .avif"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setDimensions((prev) => ({
                          ...prev,
                          bottomPhoto: file,
                        }));
                        setSelectProductCatalogue(null);
                      }
                    }}
                    className="hidden"
                  />

                  <div className="mt-2 flex justify-between text-xs text-gray-400 font-medium">
                    <span>Supported: JPEG, JPG, PNG, WebP, AVIF</span>
                  </div>
                </div>
              </div>

              <div>
                <button
                  className="mt-5 w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700"
                  onClick={handleTryOn}
                >
                  Try On
                </button>
              </div>

              <canvas ref={canvasRef} className="hidden"></canvas>
              {isCameraOpen && (
                <div className="mt-4">
                  <video ref={videoRef} className="w-full rounded-lg" />
                  <button
                    onClick={capturePhoto}
                    className="mt-4 px-4 py-2 bg-green-500 text-white rounded-md"
                  >
                    Capture Photo
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-6 shadow rounded-lg">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-4 sm:mb-6 tracking-wide">
                Upload or Capture Photos
              </h3>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <label
                    htmlFor="userPhoto"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Upload User Photo:
                  </label>
                  <div className="relative w-full md:w-80 h-60 border-2 border-dashed border-gray-300 rounded-md mx-auto flex items-center justify-center overflow-hidden bg-gray-100">
                    {cameraActive ? (
                      <div className="absolute top-0 left-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center">
                        {dimensions.image ? (
                          <img
                            src={URL.createObjectURL(dimensions.image)}
                            alt="Captured Photo"
                            className="w-full h-full object-contain rounded-md"
                          />
                        ) : (
                          <video
                            ref={videoRef}
                            className="w-full h-full object-contain rounded-md"
                            // style={{ transform: "scaleX(-1)" }}
                            autoPlay
                            playsInline
                          ></video>
                        )}

                        <div className="absolute bottom-4 flex space-x-4 justify-center w-full">
                          <button
                            type="button"
                            onClick={capturePhoto}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 focus:ring-2 focus:ring-green-300"
                          >
                            Capture Photo
                          </button>
                          <button
                            type="button"
                            onClick={stopCamera}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 focus:ring-2 focus:ring-red-300"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : dimensions.image ? (
                      <>
                        <img
                          src={
                            dimensions.image instanceof File
                              ? URL.createObjectURL(dimensions.image)
                              : dimensions.image
                          }
                          alt="Captured Photo"
                          className="w-full h-full object-contain rounded-md"
                        />
                      </>
                    ) : (
                      <p className="text-gray-400 text-sm">No image uploaded</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={startCamera}
                    className="mt-4 inline-block w-full px-4 py-2 border-2 border-gray-300 text-gray-600 text-center font-semibold rounded-lg cursor-pointer hover:bg-blue-600 hover:text-white"
                  >
                    Open Camera
                  </button>

                  <label
                    htmlFor="userPhoto-input"
                    className="mt-4 inline-block w-full px-4 py-2 border-2 border-gray-300 text-gray-600 text-center font-semibold rounded-lg cursor-pointer hover:bg-blue-600 hover:text-white"
                  >
                    Choose File
                  </label>
                  <input
                    id="userPhoto-input"
                    type="file"
                    name="image"
                    accept=".jpg, .jpeg, .png, .webp, .avif"
                    onChange={handleChange}
                    className="hidden"
                  />
                  {/* Aspect ratio & file format guidance */}
                  <div className="mt-2 flex justify-between text-xs text-gray-400 font-medium">
                    <span>Supported: JPEG, JPG, PNG, WebP, AVIF</span>
                    {/* <span>Size: 4:5 (1080×1350)</span> */}
                  </div>
                </div>
              </div>
              <br />
              <div className="flex-1">
                <label
                  htmlFor="clothPhoto"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Upload Cloth Photo:
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg w-full h-40 flex flex-col items-center justify-center">
                  {dimensions.clothPhoto ? (
                    <img
                      // src={URL.createObjectURL(dimensions.clothPhoto)}
                      src={
                        typeof dimensions.clothPhoto === "string"
                          ? dimensions.clothPhoto
                          : URL.createObjectURL(dimensions.clothPhoto)
                      }
                      className="h-20 w-20 sm:h-24 sm:w-24 object-cover rounded-lg mb-2"
                    />
                  ) : selectProductCatalogue ? (
                    <img
                      src={selectProductCatalogue}
                      className="h-20 w-21 sm:h-24 sm:w-24 object-cover rounded-lg mb-2"
                    />
                  ) : (
                    <p className="text-gray-400 text-sm mb-2">
                      No image uploaded
                    </p>
                  )}
                </div>
                <label
                  htmlFor="clothFileInput"
                  className="mt-4 inline-block w-full px-4 py-2 border-2 border-gray-300 text-gray-600 text-center font-semibold rounded-lg cursor-pointer hover:bg-blue-600 hover:text-white"
                >
                  Choose File
                </label>
                <input
                  id="clothFileInput"
                  type="file"
                  accept=".jpg, .jpeg, .png, .webp, .avif"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setDimensions((prev) => ({ ...prev, clothPhoto: file }));
                      setSelectProductCatalogue(null); // Clear selected product if uploading custom
                    }
                  }}
                  className="hidden"
                />
                {/* Aspect ratio & file format guidance */}
                <div className="mt-2 flex justify-between text-xs text-gray-400 font-medium">
                  <span>Supported: JPEG, JPG, PNG, WebP, AVIF</span>
                  {/* <span>Size: 4:5  (1080×1350)</span> */}
                </div>

                <div>
                  <button
                    className="mt-5 w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700"
                    onClick={handleTryOn}
                  >
                    Try On
                  </button>
                </div>
              </div>
              <canvas ref={canvasRef} className="hidden"></canvas>
              {isCameraOpen && (
                <div className="mt-4">
                  <video ref={videoRef} className="w-full rounded-lg" />
                  <button
                    onClick={capturePhoto}
                    className="mt-4 px-4 py-2 bg-green-500 text-white rounded-md"
                  >
                    Capture Photo
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="bg-white p-6 shadow rounded-lg flex flex-col h-full">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-4 sm:mb-6 tracking-wide">
              Preview
            </h3>

            <div className="flex flex-col items-center justify-center flex-grow">
              {apiResponse ? (
                <>
                  <h4 className="text-md font-semibold mb-2">Response:</h4>
                  <pre className="bg-gray-100 p-4 rounded-md">
                    {JSON.stringify(apiResponse, null, 2)}
                  </pre>
                </>
              ) : loading || enhancementLoading ? (
                <>
                  <div className="w-24 h-24 border-4 border-t-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
                  <p className="mt-4 text-blue-500 text-sm italic">
                    {enhancementLoading ? "Enhancing image..." : "Patience.. Image being generating..."}
                  </p>
                </>
              ) : (
                <>
                  <img
                    src={
                      enhancedImage ||
                      resultImage ||
                      (gender === "female"
                        ? section === "top"
                          ? "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/src/try-on-top-1.jpg"
                          : section === "bottom"
                            ? "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/src/try-on-bottom-2.jpg"
                            : "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/src/full_women.png"
                        : section === "top"
                          ? "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/src/try-on-top-2.jpg"
                          : section === "bottom"
                            ? "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/src/try-on-bottom-1.jpg"
                            : "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/src/full_men.png")
                    }
                    alt="Preview"
                    className="w-80 h-100 object-contain rounded-md"
                  />

                  {resultImage && (
                    <>
                      {!tryOnClicked && (
                        <>
                          <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Enter your prompt for Try On Pro..."
                            className="mt-5 w-11/12 xl:w-[400px] mx-auto p-3 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            rows={2}
                          />
                          <div className="relative group mt-3">
                            <button
                              onClick={() => {
                                handleTryOnPro();
                                setTryOnClicked(true);
                              }}
                              disabled={enhancementLoading}
                              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-md transition duration-200 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-purple-500"
                            >
                              <span>Try On Pro</span>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                              </svg>
                            </button>

                            {/* Hover Tooltip */}
                            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap shadow-lg z-10">
                              Not satisfied with the results? Try Pro for even better results.
                              <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                                <div className="border-4 border-transparent border-t-gray-900"></div>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      <div className="flex justify-center gap-6 mt-6">
                        <button
                          onClick={() => handleVote(true)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-md border transition font-semibold
                          ${likeStatus === true
                              ? "bg-green-600 text-white border-green-600"
                              : "bg-white text-gray-700 border-gray-300 hover:bg-green-100"
                            }`}
                        >
                          <HandThumbUpIcon className="w-5 h-5" />
                          Like
                        </button>

                        <button
                          onClick={() => handleVote(false)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-md border transition font-semibold
                          ${likeStatus === false
                              ? "bg-red-600 text-white border-red-600"
                              : "bg-white text-gray-700 border-gray-300 hover:bg-red-100"
                            }`}
                        >
                          <HandThumbDownIcon className="w-5 h-5" />
                          Dislike
                        </button>
                      </div>

                      <div className="flex flex-col items-center mt-6">
                        <div className="relative w-80">
                          {/* <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Add your comment..."
                            className="w-full p-3 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                            rows={2}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                              }
                            }}
                          /> */}

                          {/* <button
                            onClick={handleSend}
                            disabled={!comment.trim()}
                            className={`absolute [right:1.5rem] top-2/4 -translate-y-1/2 transition 
                             ${!comment.trim()
                                ? "text-gray-400 cursor-not-allowed"
                                : "text-black hover:text-indigo-600"
                              }`}
                            aria-label="Send"
                          >
                            <PaperAirplaneIcon className="w-5 h-5 rotate-48" />
                          </button> */}
                        </div>

                        {statusMessage && (
                          <p
                            className={`mt-2 text-sm ${statusType === "success"
                                ? "text-green-600"
                                : "text-red-600"
                              }`}
                          >
                            {statusMessage}
                          </p>
                        )}
                      </div>

                      <div className="mt-6">
                        <a
                          href={resultImage}
                          onClick={handleDownload}
                          className="block px-6 py-3 border-2 border-green-300 text-green-600 font-semibold rounded-md text-md hover:bg-green-600 hover:text-white transition hover:border-transparent text-center"
                        >
                          Download
                        </a>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* {shownResponse && getResponseError === "" && (
                    <div className="col-span-3">
                        <ProductCatalog getResponse={getResponse}/>
                    </div>
                )} */}

        {/* <ProductCatalog
          getResponse={dimensions}
          onImageClick={handleImageClick}
          size={dimensions.size}
          gender={gender}
          type={section}
          resultImage={resultImage}
        /> */}

        {/* Conditional Product Catalog Display */}

        {section === "combine" ? (
          <div className="flex flex-col gap-6">
            {/* Top Catalog */}
            <div className="p-4">
              <h4 className="text-xl font-semibold mb-2 Side-heading">
                Select Top
              </h4>
              <ProductCatalog
                getResponse={dimensions}
                onImageClick={(product) => handleImageClick(product, "top")}
                size={dimensions.size}
                gender={gender}
                length_type={lengthType}
                type="top"
                resultImage={resultImage}
              />
            </div>

            {/* Bottom Catalog */}
            <div className="p-4">
              <h4 className="text-xl font-semibold mb-2 Side2-heading">
                Select Bottom
              </h4>
              <ProductCatalog
                getResponse={dimensions}
                onImageClick={(product) => handleImageClick(product, "bottom")}
                size={dimensions.size}
                gender={gender}
                type="bottom"
                length_type={lengthType}
                resultImage={resultImage}
              />
            </div>
          </div>
        ) : (
          <ProductCatalog
            getResponse={dimensions}
            onImageClick={handleImageClick}
            size={dimensions.size}
            gender={gender}
            type={section}
            length_type={lengthType}
            resultImage={resultImage}
          />
        )}
      </div>
      {/* <ChatBot /> */}
    </div>
  );
}

export default SelectProduct;

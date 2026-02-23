import React, { useEffect, useState } from "react";
import axios from "axios";
import "./styles.css";
import imageOne from "../../assets/images/productImages/profile.jpg";
import { Pencil } from "lucide-react";
import Select from "react-select";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const dropdownOptions = {
  age: ["18–24", "25–34", "35–44", "45–64"],
  gender: ["Male", "Female", "Prefer not to say"],
  body_type: ["Hourglass", "Triangle", "Rectangle", "Inverted Triangle"],
  chest: ["30", "32", "34", "36", "38", "40", "42", "44"],
  waist: ["24", "26", "28", "30", "32", "34", "36", "38"],
  hips: ["32", "34", "36", "38", "40", "42", "44", "46"],
  goals: [
    "Dress for my body type",
    "Define or refine my personal style",
    "Level up my everyday outfits",
    "Keep up with current trends",
    "Get outfit ideas for specific occasions",
    "Find items that match what I already own",
    "Feel more confident in what I wear",
    "Shop less, but better",
  ],
  personal_style: [
    "Casual",
    "Chic",
    "Bohemian",
    "Professional",
    "Athleisure",
    "Preppy",
    "Trendy",
  ],
};

const DropdownInput = ({ label, value, onChange, options, showOther }) => (
  <div className="form-group-full">
    <label className="font-semibold mb-1">{label}</label>
    <select
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className="w-full p-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white shadow-lg"
    >
      <option value="">Select {label}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
      {showOther && <option value="Other">Other</option>}
    </select>
  </div>
);

const Profile = () => {
  const [userDetails, setUserDetails] = useState({});
  const [originalDetails, setOriginalDetails] = useState({});
  const [loading, setLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [customGoals, setCustomGoals] = useState("");
  const [customStyle, setCustomStyle] = useState("");
  const [emailError, setEmailError] = useState("");

  const baseURL = import.meta.env.VITE_API_URL;

  // Get logged-in user - DECLARE ONCE ONLY
  let user = null;
  try {
    const storedUser = localStorage.getItem("userData");
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch (err) {
    console.error("Failed to parse userData:", err);
  }
  const userId = user?.userId;

  // Handle image upload immediately when file is selected
  useEffect(() => {
    if (selectedFile) {
      const updateProfileImage = async () => {
        try {
          const formData = new FormData();
          formData.append("userId", userId);
          formData.append("image", selectedFile);

          const response = await axios.put(`${baseURL}/api/user-profile-image`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });

          if (response.data.status === "Success" && response.data.userData) {
            // Update the stored user data with the new image
            const storedUser = JSON.parse(localStorage.getItem("userData") || "{}");
            const updatedUser = {
              ...storedUser,
              image: response.data.image,  // Update the root-level image
              ...response.data.userData     // Merge updated user details
            };
            
            localStorage.setItem("userData", JSON.stringify(updatedUser));
            
            // Dispatch event to notify HeaderNavBar
            window.dispatchEvent(new Event("userDataUpdated"));
            
            console.log("Profile image updated successfully");
            toast.success("Profile image updated!", { position: "bottom-center" });
          }
        } catch (error) {
          console.log("Error uploading image:", error);
          toast.error("Failed to update profile image", { position: "bottom-center" });
        }
      };

      updateProfileImage();
    }
  }, [selectedFile, userId, baseURL]);

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const parseGoals = (goals) => {
    if (!goals) return [];

    if (Array.isArray(goals)) return goals;
    if (typeof goals === "object") return Object.values(goals);

    if (typeof goals === "string") {
      try {
        const parsed = JSON.parse(goals);
        return Array.isArray(parsed) ? parsed : [parsed];
      } catch {
        return goals.split(",").map((g) => g.trim());
      }
    }

    return [];
  };

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const fetchUserDetails = async () => {
      try {
        const res = await axios.get(`${baseURL}/api/user-details/${userId}`);
        const data = res.data;
        if (data.status === "Success") {
          let details = Array.isArray(data.userData)
            ? data.userData[0]
            : data.userData;

          // normalize gender
          if (details.gender) {
            details.gender =
              details.gender.charAt(0).toUpperCase() +
              details.gender.slice(1).toLowerCase();
          }

          // Parse Goals
          const goalArr = parseGoals(details.goals);
          setSelectedGoals(
            goalArr.map((g) =>
              dropdownOptions.goals.includes(g)
                ? { value: g, label: g }
                : { value: "Other", label: "Other" }
            )
          );
          setCustomGoals(
            goalArr.filter((g) => !dropdownOptions.goals.includes(g)).join(", ")
          );

          // Handle Personal Style
          if (
            details.personal_style &&
            !dropdownOptions.personal_style.includes(details.personal_style)
          ) {
            setCustomStyle(details.personal_style);
            details.personal_style = "Other";
          } else {
            setCustomStyle("");
          }

          setUserDetails(details);
          setOriginalDetails(details);
        }
      } catch (err) {
        console.error("Error fetching user details:", err);
        setUserDetails({});
        setOriginalDetails({});
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [userId, baseURL]);

  const checkForChanges = (newDetails) => {
    const fields = [
      "fullName",
      "email",
      "number",
      "address",
      "age",
      "gender",
      "body_type",
      "chest_in",
      "waist_in",
      "hips_in",
      "personal_style",
    ];
    const formChanged =
      fields.some(
        (f) => (originalDetails[f] || "") !== (newDetails[f] || "")
      ) ||
      selectedFile ||
      customGoals ||
      customStyle ||
      selectedGoals.map((g) => g.value).join(",") !==
        (originalDetails.goals
          ? parseGoals(originalDetails.goals).join(",")
          : "");

    const hasImageChange = selectedFile !== null;

    setHasChanges(formChanged || hasImageChange);
  };

  const handleChange = (field, value) => {
    const newDetails = { ...userDetails, [field]: value };
    setUserDetails(newDetails);

    if (field === "email") {
      if (!validateEmail(value)) {
        setEmailError("Enter valid email address");
      } else {
        setEmailError("");
      }
    }
    checkForChanges(newDetails);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewImage(URL.createObjectURL(file));
      setHasChanges(true); // Image change means form has changes
    }
  };

  const handlePersonalStyleChange = (val) => {
    if (val === "Other") {
      setUserDetails({ ...userDetails, personal_style: "Other" });
    } else {
      setUserDetails({ ...userDetails, personal_style: val });
      setCustomStyle("");
    }
    checkForChanges({ ...userDetails, personal_style: val });
  };

  // Reset custom inputs when body_type is not Triangle
  useEffect(() => {
    if (userDetails.body_type !== "Triangle") {
      // Remove "Other" from Goals
      setSelectedGoals((prev) => prev.filter((g) => g.value !== "Other"));
      setCustomGoals("");
      // Reset personal style if it was "Other"
      if (userDetails.personal_style === "Other") {
        setUserDetails((prev) => ({ ...prev, personal_style: "" }));
        setCustomStyle("");
      }
    }
  }, [userDetails.body_type]);

  const handleSave = async () => {
    if (!userId || !hasChanges) return;

    // ✅ 1. Check if age and gender are selected
    if (!userDetails.age || !userDetails.gender) {
      toast.warning("Select age and gender", { position: "bottom-center" });
      return;
    }

    try {
      // ✅ 2. Check if the email has been changed
      const storedUser = JSON.parse(localStorage.getItem("userData") || "{}");
      const originalEmail = storedUser?.email || "";

      if (userDetails.email && userDetails.email !== originalEmail) {
        // Call API to verify if the new email already exists
        const emailCheck = await axios.post(`${baseURL}/api/check-email`, {
          email: userDetails.email,
        });

        if (emailCheck.data.exists) {
          toast.warning("Email is already taken by someone", {
            position: "bottom-center",
          });
          return; // stop execution if email is not unique
        }
      }

      // ✅ 3. Proceed with saving
      const formData = new FormData();
      formData.append("userId", userId);

      const fields = [
        "fullName",
        "email",
        "number",
        "address",
        "age",
        "gender",
        "body_type",
        "chest_in",
        "waist_in",
        "hips_in",
      ];
      fields.forEach((key) => {
        if (userDetails[key] !== undefined)
          formData.append(key, userDetails[key]);
      });

      // Goals
      let finalGoals = selectedGoals
        .map((g) => g.value)
        .filter((v) => v !== "Other");

      if (selectedGoals.some((g) => g.value === "Other") && customGoals.trim())
        finalGoals.push(customGoals);

      formData.append("goals", JSON.stringify(finalGoals));

      // Personal Style
      const style =
        userDetails.personal_style === "Other" && customStyle.trim()
          ? customStyle.trim() || ""
          : userDetails.personal_style;

      formData.append("personal_style", style);

      const res = await axios.put(
        `${baseURL}/api/user-details/${userId}`,
        formData
      );

      toast.success(res.data.message || "Profile updated!", {
        position: "bottom-center",
      });

      // Refresh after save
      const updatedRes = await axios.get(`${baseURL}/api/user-details/${userId}`);
      if (updatedRes.data.status === "Success") {
        let updated = Array.isArray(updatedRes.data.userData)
          ? updatedRes.data.userData[0]
          : updatedRes.data.userData;

        // Goals
        const goalArr = parseGoals(updated.goals);
        setSelectedGoals(
          goalArr.map((g) =>
            dropdownOptions.goals.includes(g)
              ? { value: g, label: g }
              : { value: "Other", label: "Other" }
          )
        );
        if (!goalArr.every((g) => dropdownOptions.goals.includes(g))) {
          setCustomGoals(
            goalArr.find((g) => !dropdownOptions.goals.includes(g))
          );
        }

        // Personal Style
        if (
          updated.personal_style &&
          !dropdownOptions.personal_style.includes(updated.personal_style)
        ) {
          setCustomStyle(updated.personal_style);
          updated.personal_style = "Other";
        } else setCustomStyle("");

        // --- Update state
        setUserDetails(updated);
        setOriginalDetails(updated);
        setSelectedFile(null);
        setHasChanges(false);

        // --- 🔑 Update localStorage + notify HeaderNavBar
        const updatedUserData = { ...storedUser, ...updated };
        localStorage.setItem("userData", JSON.stringify(updatedUserData));
        window.dispatchEvent(new Event("userDataUpdated"));
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to save profile", { position: "bottom-center" });
    }
  };

  if (loading) return <p>Loading profile...</p>;
  if (!userId) return <p>Please log in.</p>;

  const customSelectStyles = {
    multiValue: (styles) => ({
      ...styles,
      backgroundColor: "#1d9bf0",
      borderRadius: "18px",
      color: "#fff",
      padding: "2px 6px",
    }),
    multiValueLabel: (styles) => ({
      ...styles,
      color: "#fff",
      fontWeight: 500,
    }),
    multiValueRemove: (styles) => ({
      ...styles,
      color: "#fff",
      cursor: "pointer",
      ":hover": { backgroundColor: "#1d9bf0", color: "#fff" },
    }),
    option: (styles, { isSelected, isFocused }) => ({
      ...styles,
      backgroundColor: isSelected ? "#1d9bf0" : isFocused ? "#E0E7FF" : "#fff",
      color: isSelected ? "#fff" : "#000",
      borderRadius: "8px",
      padding: "10px",
    }),
  };

  return (
    <div className="profile-page-full">
      <ToastContainer />
      <div className="profile-banner-full"></div>
      <div className="profile-header-full">
        <div className="profile-avatar-wrapper-full">
          <img
            src={
              previewImage || originalDetails?.image || user?.image || imageOne
            }
            alt="Profile"
            className="profile-avatar-full"
            onError={(e) => (e.currentTarget.src = imageOne)}
          />
          <label className="upload-label-full">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
            <Pencil size={18} className="inline-block text-gray-600" />
          </label>
        </div>
        <div>
          {/* ✅ Only show saved values here */}
          <h2 className="profile-name-full">
            {originalDetails.fullName || user?.fullName || "No name provided"}
          </h2>
          <p className="profile-email-full">
            {originalDetails.email || user?.email || "No email"}
          </p>
        </div>
      </div>

      {/* Form uses userDetails (editable live) */}
      <form
        className="profile-form-container-full"
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
      >
        <div className="px-4">
          <div className="profile-form-full">
            <h3 className="form-title-full">Personal Information</h3>
            <div className="form-grid-full">
              <div className="form-group-full">
                <label>Full Name</label>
                <input
                  type="text"
                  value={userDetails.fullName || ""}
                  onChange={(e) => handleChange("fullName", e.target.value)}
                />
              </div>
              <div className="form-group-full">
                <label>Email ID</label>
                <input
                  type="email"
                  value={userDetails.email || ""}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
                {emailError && (
                  <p className="text-red-500 mt-1">{emailError}</p>
                )}
              </div>
            </div>

            <h3 className="form-title-full">Body Details</h3>
            <div className="form-grid-full">
              <DropdownInput
                label="Age"
                value={userDetails.age}
                onChange={(val) => handleChange("age", val)}
                options={dropdownOptions.age}
              />

              <DropdownInput
                label="Gender"
                value={
                  userDetails.gender
                    ? userDetails.gender.charAt(0).toUpperCase() +
                      userDetails.gender.slice(1).toLowerCase()
                    : ""
                }
                onChange={(val) => handleChange("gender", val)}
                options={dropdownOptions.gender}
              />

              <DropdownInput
                label="Body Type"
                value={userDetails.body_type}
                onChange={(val) => handleChange("body_type", val)}
                options={dropdownOptions.body_type}
              />

              <div className="form-group-full">
                <label>Chest (in)</label>
                <input
                  type="text"
                  value={userDetails.chest_in || ""}
                  onChange={(e) => handleChange("chest_in", e.target.value)}
                />
              </div>
              <div className="form-group-full">
                <label>Waist (in)</label>
                <input
                  type="text"
                  value={userDetails.waist_in || ""}
                  onChange={(e) => handleChange("waist_in", e.target.value)}
                />
              </div>
              <div className="form-group-full">
                <label>Hips (in)</label>
                <input
                  type="text"
                  value={userDetails.hips_in || ""}
                  onChange={(e) => handleChange("hips_in", e.target.value)}
                />
              </div>

              <div className="form-group-full">
                <label className="font-semibold mb-1">Goals</label>
                <Select
                  options={[
                    ...dropdownOptions.goals.map((g) => ({
                      value: g,
                      label: g,
                    })),
                    ...(userDetails.body_type === "Triangle"
                      ? [{ value: "Other", label: "Other" }]
                      : []),
                  ]}
                  value={selectedGoals}
                  onChange={(newGoals) => {
                    setSelectedGoals(newGoals);
                    checkForChanges(userDetails);
                  }}
                  isMulti
                  styles={customSelectStyles}
                />

                {selectedGoals.some((g) => g.value === "Other") && (
                  <input
                    type="text"
                    value={customGoals}
                    onChange={(e) => {
                      setCustomGoals(e.target.value);
                      checkForChanges(userDetails);
                    }}
                    placeholder="Specify your goal"
                    className="w-full mt-2 p-3 border-2 border-gray-200 rounded-xl"
                  />
                )}
              </div>

              <div className="form-group-full">
                <DropdownInput
                  label="Personal Style"
                  value={userDetails.personal_style}
                  onChange={handlePersonalStyleChange}
                  options={dropdownOptions.personal_style}
                  showOther={userDetails.body_type === "Triangle"}
                />
                {userDetails.personal_style === "Other" && (
                  <input
                    type="text"
                    value={customStyle}
                    onChange={(e) => {
                      setCustomStyle(e.target.value);
                      checkForChanges(userDetails);
                    }}
                    placeholder="Specify your style"
                    className="w-full mt-2 p-3 border-2 border-gray-200 rounded-xl"
                  />
                )}
              </div>
            </div>

            <div className="form-actions-full mt-4">
              <button
                type="submit"
                disabled={!hasChanges || emailError}
                className={`save-btn-full ${
                  !hasChanges || emailError ? "disabled" : ""
                }`}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Profile;
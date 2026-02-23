import React, { useState } from "react";
import Modal from "react-modal";
import axios from "axios";

export const InitialStoreFieldModal = ({ popupOpen, onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    chest: "",
    waist: "",
    lowerWaist: "",
    hip: "",
    inseam: "",
    photo: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  const user = JSON.parse(localStorage.getItem("userData"));
  const userId = user?.userId;

  console.log(user, userId);

  const formDataToSend = new FormData();
  formDataToSend.append("userId", userId);
  formDataToSend.append("name", formData.name);
  formDataToSend.append("age", formData.age);
  formDataToSend.append("gender", formData.gender);
  formDataToSend.append("chest_in", formData.chest);
  formDataToSend.append("waist_in", formData.waist);
  formDataToSend.append("lower_waist_in", formData.lowerWaist);
  formDataToSend.append("hip_in", formData.hip);
  formDataToSend.append("inseam_in", formData.inseam);
  if (formData.photo) {
    formDataToSend.append("image", formData.photo);
  }

  try {
    const res = await axios.post(
      "http://localhost:5000/api/user-details",
      formDataToSend,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("Response:", res.data);

    if (res.data.status === "Success") {
      alert(res.data.message);
      onClose();
    } else {
      alert("Failed to save user details");
    }
  } catch (error) {
    console.error("Error saving user details:", error);
    alert("Server error");
  }
};

  return (
    <Modal
      isOpen={popupOpen}
      onRequestClose={onClose}
      contentLabel="User Info Modal"
      className="bg-white p-6 rounded-2xl shadow-lg w-[600px] mx-auto mt-20 outline-none"
      overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center"
    >
      <h2 className="text-xl font-bold mb-4">Enter Your Details</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Name & Age */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={formData.name}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />

          <input
            type="number"
            name="age"
            placeholder="Age"
            value={formData.age}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />
        </div>

        {/* Gender - radio buttons */}
        <div>
          <label className="block font-medium mb-1">Gender:</label>
          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="gender"
                value="male"
                checked={formData.gender === "male"}
                onChange={handleChange}
              />
              Male
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="gender"
                value="female"
                checked={formData.gender === "female"}
                onChange={handleChange}
              />
              Female
            </label>
            {/* <label className="flex items-center gap-2">
              <input
                type="radio"
                name="gender"
                value="other"
                checked={formData.gender === "other"}
                onChange={handleChange}
              />
              Other
            </label> */}
          </div>
        </div>

        {/* Measurements */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="number"
            name="chest"
            placeholder="Chest (inches)"
            value={formData.chest}
            onChange={handleChange}
            className="border p-2 rounded"
          />
          <input
            type="number"
            name="waist"
            placeholder="Waist (inches)"
            value={formData.waist}
            onChange={handleChange}
            className="border p-2 rounded"
          />
          <input
            type="number"
            name="lowerWaist"
            placeholder="Lower Waist (inches)"
            value={formData.lowerWaist}
            onChange={handleChange}
            className="border p-2 rounded"
          />
          <input
            type="number"
            name="hip"
            placeholder="Hip (inches)"
            value={formData.hip}
            onChange={handleChange}
            className="border p-2 rounded"
          />
          <input
            type="number"
            name="inseam"
            placeholder="Inseam (inches)"
            value={formData.inseam}
            onChange={handleChange}
            className="border p-2 rounded"
          />
        </div>

        {/* Photo Upload */}
        <input
          type="file"
          name="photo"
          accept=".jpg, .jpeg, .png, .webp, .avif"
          onChange={handleChange}
          // disabled
          className="border p-2 rounded"
        />

        {/* Buttons */}
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="bg-gray-400 text-white px-4 py-2 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-blue-500 text-white px-4 py-2 rounded-lg"
          >
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
};

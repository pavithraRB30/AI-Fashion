import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./styles.css";

const API_BASE_URL = import.meta.env.VITE_API_URL;

const SharedNewPage = () => {
  const { voteId } = useParams(); // voteId comes from URL
  const navigate = useNavigate();

  console.log("linkkkkk",`${API_BASE_URL}/api/votes/${voteId}`);
  

  const [sharedData, setSharedData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!voteId || voteId === "null") {
      setError("Invalid vote link.");
      setLoading(false);
      return;
    }

    const fetchVoteData = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/api/votes/${voteId}`);

        console.log("Axios response:", response);

        // Axios always parses JSON, no need for response.json()
        const data = response.data;

        if (!data) throw new Error("Vote data not found");

        setSharedData({
          imgUrl: data.imgUrl,
          productId: data.product?.id,
          productName: data.product?.name || "Unknown Product",
          price: data.product?.price || "N/A",
          description: data.product?.description || "No description available",
          brand: data.product?.brand || "",
        });
      } catch (err) {
        console.error("Error fetching vote data:", err);
        setError("This shared link is invalid or the vote no longer exists.");
      } finally {
        setLoading(false);
      }
    };

    fetchVoteData();
  }, [voteId]);

  const handleTryItOn = () => {
    if (!sharedData?.productId) {
      alert("Product not available for try-on.");
      return;
    }

    navigate("/login", { state: { redirectTo: `/tryon?productId=${sharedData.productId}` } });
  };

  if (loading) {
    return (
      <div className="shared-page-container loading-page">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading product details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shared-page-container error-page">
        <div className="error-message">
          <h2>⚠️ {error}</h2>
          <button onClick={() => navigate("/")} className="home-button">
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="shared-page-container bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100">
      <div className="shared-content-wrapper">
        <div className="shared-image-section">
          <img src={sharedData.imgUrl} alt={sharedData.productName} className="shared-image" />
        </div>

        <div className="shared-details-section justify-center">
          {sharedData.brand && <p className="product-brand">{sharedData.brand}</p>}

          <h1 className="product-title">{sharedData.productName}</h1>

          {sharedData.price && (
            <div className="price-info">
              <span className="current-price">₹{sharedData.price}</span>
            </div>
          )}

          <div className="description-section">
            <h2 className="description-title">Product Description</h2>
            <p className="product-description">{sharedData.description}</p>
          </div>

          <div className="w-full flex justify-center">
            <button onClick={handleTryItOn} className="mt-6 w-[80%] try-on-button pulse">
              Try It On!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedNewPage;

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./styles.css";

const SharedPage = () => {
    const { encodedData } = useParams();
    const navigate = useNavigate();
    const [sharedData, setSharedData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        try {
            // Decode base64 data from URL
            const decodedString = atob(encodedData);
            const data = JSON.parse(decodedString);

            setSharedData({
                imgUrl: data.img,
                productId: data.pid,
                productName: data.name,
                price: data.price,
                description: data.desc,
                brand: data.brand,
            });
            setLoading(false);
        } catch (err) {
            console.error("Error decoding shared data:", err);
            setError("This shared link is invalid or corrupted.");
            setLoading(false);
        }
    }, [encodedData]);

    // Removed handleTryItOn since the button is gone, but keeping navigation for error state.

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

    const handleTryItOn = () => {
        const userData = localStorage.getItem("userData");
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("loginTime");
        localStorage.removeItem("userData");
        navigate("/login");
        // if (userData) {
        //     navigate(`/tryon?productId=${sharedData.productId}`);
        // } else {
        //     navigate("/login", { state: { redirectTo: `/tryon?productId=${sharedData.productId}` } });
        // }
    };

    return (
        <div className="shared-page-container bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100">
            <div className="shared-content-wrapper">
                <div className="shared-image-section">
                    <img
                        src={sharedData.imgUrl}
                        alt={sharedData.productName}
                        className="shared-image"
                    />
                </div>

                <div className="shared-details-section justify-center">

                    {sharedData.brand && (
                        <p className="product-brand">{sharedData.brand}</p>
                    )}

                    <h1 className="product-title">{sharedData.productName}</h1>

                    {sharedData.price && (
                        <div className="price-info">
                            <span className="current-price">₹{sharedData.price}</span>
                        </div>
                    )}

                    <div className="description-section">
                        <h2 className="description-title">Product Description</h2>
                        {sharedData.description ? (
                            <p className="product-description">{sharedData.description}</p>
                        ) : (
                            <p className="product-description no-description">No detailed description available for this item.</p>
                        )}
                    </div>


                    <div className="w-full flex justify-center">
                        <button onClick={handleTryItOn} className="mt-6 w-[80%] try-on-button pulse">
                            Try It On!
                        </button>
                    </div>

                    {/* Note: If you want to add a button to go back or to the home page, you can add it here. */}
                </div>
            </div>
        </div>
    );
};

export default SharedPage;
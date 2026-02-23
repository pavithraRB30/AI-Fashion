// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { FaDownload, FaTrash, FaHeart, FaRegHeart } from "react-icons/fa";
// import { Share2, ExternalLink } from "lucide-react";

// const Dashboard = () => {
//   const [allVotes, setAllVotes] = useState([]);
//   const [previewItem, setPreviewItem] = useState(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [isLike, setIsLike] = useState(false);

//   const baseURL = import.meta.env.VITE_API_URL;

//   let user = null;

//   try {
//     const storedUser = localStorage.getItem("userData");
//     user = storedUser ? JSON.parse(storedUser) : null;
//   } catch (err) {
//     console.error("Failed to parse userData:", err);
//   }

//   const userId = user?.userId;

//   const totalComments = allVotes.filter(
//     (item) => item.comment && item.comment.trim() !== ""
//   ).length;

//   const handleLike = async (likeValue, imgUrl) => {
//   console.log("userIdddd..", userId, likeValue);

//   const current = allVotes.find((v) => v.img_url === imgUrl);
//   const wasLiked = current?.is_liked === 1;

//   // Only optimistically update when setting a new like or dislike
//   if (!(wasLiked && likeValue === false)) {
//     setAllVotes((prevVotes) =>
//       prevVotes.map((item) =>
//         item.img_url === imgUrl
//           ? { ...item, is_liked: likeValue ? 1 : 0 }
//           : item
//       )
//     );
//   }

//   setIsLike(true);

//   try {
//     if (wasLiked && likeValue === false) {
//       // Remove the record
//       await axios.delete(`${baseURL}/api/vote`, {
//         data: { userId, img_url: imgUrl },
//       });

//       // Only now update UI
//       setAllVotes((prevVotes) =>
//         prevVotes.map((item) =>
//           item.img_url === imgUrl ? { ...item, is_liked: null } : item
//         )
//       );
//       console.log("Removed like (deleted vote)");
//       return;
//     }

//     // Normal like/dislike
//     const response = await axios.post(`${baseURL}/api/vote`, {
//       userId,
//       like: likeValue,
//       img_url: imgUrl,
//       comment: null,
//     });

//     const confirmed = response.data.vote;
//     setAllVotes((prevVotes) =>
//       prevVotes.map((item) =>
//         item.img_url === imgUrl ? { ...item, is_liked: confirmed === null ? null : confirmed ? 1 : 0 } : item
//       )
//     );
//   } catch (error) {
//     console.error("Vote Error:", error);

//     // revert UI on failure
//     setAllVotes((prevVotes) =>
//       prevVotes.map((item) =>
//         item.img_url === imgUrl ? { ...item, is_liked: current?.is_liked ?? null } : item
//       )
//     );
//   } finally {
//     setIsLike(false);
//   }
// };



//   useEffect(() => {
//     if (!userId) return;

//     const fetchVotes = async () => {
//       try {
//         const res = await axios.get(`${baseURL}/api/vote/${userId}`);
//         const votes = (res.data.liked || []).sort(
//           (a, b) => new Date(b.id) - new Date(a.id)
//         );
//         setAllVotes(votes);
//       } catch (error) {
//         console.error("Error fetching votes:", error);
//       }
//     };

//     fetchVotes();
//   }, [userId, baseURL]);

//   const handleDownload = (url, filename) => {
//     const link = document.createElement("a");
//     link.href = url;
//     link.download = filename;
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   const openModal = (item) => {
//     setPreviewItem(item);
//     setIsModalOpen(true);
//   };

//   const closeModal = () => {
//     setIsModalOpen(false);
//     setPreviewItem(null);
//   };

//   const handleDelete = async (img_url) => {
//     try {
//       await axios.delete(`${baseURL}/api/vote`, {
//         data: {
//           userId,
//           img_url,
//         },
//       });
//       setAllVotes((prev) => prev.filter((vote) => vote.img_url !== img_url));
//     } catch (error) {
//       console.error("Error deleting vote:", error);
//     }
//   };

//   const handleShare = async (item, e) => {
//     e.stopPropagation();

//     try {
//       const shareData = {
//         img: item.img_url,
//         pid: item.product_id,
//         name: item.product_name,
//         price: item.price,
//         desc: item.description,
//         brand: item.brand,
//       };

//       const encodedData = btoa(JSON.stringify(shareData));
//       const shareUrl = `${window.location.origin}/shared/${encodedData}`;

//       if (navigator.share && /mobile|android|iphone|ipad/i.test(navigator.userAgent)) {
//         await navigator.share({
//           title: `${item.product_name} - Try it on!`,
//           text: `Check out this ${item.brand} ${item.product_name}!`,
//           url: shareUrl,
//         });
//       } else {
//         window.open(shareUrl, '_blank');
//       }
//     } catch (err) {
//       console.error("Share failed:", err);
//       window.open(shareUrl, '_blank');
//     }
//   };

//   const getRetailerUrl = (item) => {
//     return `https://www.${item.brand?.toLowerCase()}.com/product/${item.product_id}`;
//   };

//   const renderCard = (item) => {
//     return (
//       <div key={item.id} className="compact-card">
//         <div className="card-image-section" onClick={() => openModal(item)}>
//           <img src={item.img_url} alt={item.product_name} className="card-image" />
//           <div className="image-overlay">
//             <span className="view-text">View Full Size</span>
//           </div>
//         </div>

//         <div className="card-content flex">
//           {(item.product_name || item.price || item.description || item.user_query || item.comment) && (
//             <>
//               <div className="card-header">
//                 {item.product_name && <h3 className="product-title">{item.product_name}</h3>}
//                 {item.brand && <span className="product-brand">{item.brand}</span>}
//               </div>

//               {item.price && <p className="product-price">${item.price}</p>}

//               {item.description && (
//                 <p className="product-description">
//                   {item.description.length > 80
//                     ? `${item.description.substring(0, 80)}...`
//                     : item.description}
//                 </p>
//               )}

//               {item.user_query && (
//                 <div className="user-query-tag">
//                   Search: <span>{item.user_query}</span>
//                 </div>
//               )}

//               {item.comment && (
//                 <div className="card-comment">
//                   <strong>Your note:</strong> {item.comment}
//                 </div>
//               )}
//             </>
//           )}

//           <div className="card-actions">
//             <div className="icon-actions">
//               <button
//                 onClick={(e) => handleShare(item, e)}
//                 className="icon-btn"
//                 title="Share"
//               >
//                 <Share2 size={18} />
//               </button>

//               <button
//                 className="icon-btn"
//                 title={item.is_liked === 1 ? "Liked" : "Like"}
//                 onClick={() => handleLike(item.is_liked === 1 ? false : true, item.img_url)} // 👈 Toggle like/unlike
//                 disabled={isLike} // optional - disable while processing
//               >
//                 {item.is_liked === 1 ? (
//                   <FaHeart className="text-red-500" size={18} />
//                 ) : (
//                   <FaRegHeart size={18} />
//                 )}
//               </button>

//               <button
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   handleDownload(item.img_url, `${item.product_name || 'product'}-${item.id}.jpg`);
//                 }}
//                 className="icon-btn"
//                 title="Download"
//               >
//                 <FaDownload size={16} />
//               </button>

//               <button
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   handleDelete(item.img_url);
//                 }}
//                 className="icon-btn icon-delete"
//                 title="Delete"
//               >
//                 <FaTrash size={16} />
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="dashboard-container">
//       <div className="stats-bar">
//         <div>
//           Total Items: <span className="stat-value">{allVotes.length}</span>
//         </div>
//         <div>
//           Liked: <span className="stat-value stat-liked">{allVotes.filter((i) => i.is_liked === 1).length}</span>
//         </div>
//         <div>
//           Disliked: <span className="stat-value stat-disliked">{allVotes.filter((i) => i.is_liked === 0).length}</span>
//         </div>
//         <div>
//           With Notes: <span className="stat-value">{totalComments}</span>
//         </div>
//       </div>

//       <div className="cards-grid">
//         {allVotes.length > 0 ? (
//           allVotes.map(renderCard)
//         ) : (
//           <p className="no-items">No items found.</p>
//         )}
//       </div>

//       {isModalOpen && previewItem && (
//         <div className="modal-overlay" onClick={closeModal}>
//           {(previewItem.product_name ||
//             previewItem.brand ||
//             previewItem.price ||
//             previewItem.description ||
//             previewItem.size_variants ||
//             previewItem.colors) ? (
//             <div className="modal-content" onClick={(e) => e.stopPropagation()}>
//               <button className="modal-close" onClick={closeModal}>✖</button>
//               <div className="modal-body">
//                 <img
//                   src={previewItem.img_url}
//                   alt={previewItem.product_name || "Preview"}
//                   className="modal-image"
//                 />
//                 <div className="modal-info">
//                   {previewItem.product_name && (
//                     <h2 className="modal-title">{previewItem.product_name}</h2>
//                   )}
//                   {previewItem.brand && (
//                     <span className="modal-brand">{previewItem.brand}</span>
//                   )}
//                   {previewItem.price && (
//                     <p className="modal-price">${previewItem.price}</p>
//                   )}
//                   {previewItem.description && (
//                     <p className="modal-description">{previewItem.description}</p>
//                   )}
//                   {previewItem.size_variants && (
//                     <div className="modal-detail">
//                       <strong>Available Sizes:</strong> {previewItem.size_variants}
//                     </div>
//                   )}
//                   {previewItem.colors && (
//                     <div className="modal-detail">
//                       <strong>Colors:</strong> {previewItem.colors.replace(/"/g, "")}
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           ) : (
//             <div className="modal-image-only" onClick={(e) => e.stopPropagation()}>
//               <button className="modal-close modal-close-image" onClick={closeModal}>✖</button>
//               <img
//                 src={previewItem.img_url}
//                 alt="Preview"
//                 className="modal-image-full"
//               />
//             </div>
//           )}
//         </div>
//       )}

//       <style>{`
//         .dashboard-container {
//           padding: 20px;
//           background-color: #f7f8fc;
//           min-height: 100vh;
//           font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
//         }

//         .stats-bar {
//           display: flex;
//           flex-wrap: wrap;
//           justify-content: center;
//           gap: 40px;
//           background: white;
//           padding: 16px 24px;
//           margin: 0 auto 24px;
//           border-radius: 12px;
//           box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
//           max-width: 1400px;
//         }

//         .stats-bar div {
//           font-size: 15px;
//           color: #333;
//           font-weight: 500;
//         }

//         .stat-value {
//           color: #4f46e5;
//           font-weight: 600;
//           margin-left: 6px;
//         }

//         .stat-liked {
//           color: #10b981;
//         }

//         .stat-disliked {
//           color: #ef4444;
//         }

//         .cards-grid {
//           display: grid;
//           grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
//           gap: 20px;
//           max-width: 1400px;
//           margin: 0 auto;
//         }

//         .compact-card {
//           background: white;
//           border-radius: 12px;
//           overflow: hidden;
//           box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
//           transition: all 0.2s ease;
//           display: flex;
//           flex-direction: column;
//         }

//         .compact-card:hover {
//           box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
//           transform: translateY(-2px);
//         }

//         .card-image-section {
//           position: relative;
//           width: 100%;
//           height: 200px;
//           overflow: hidden;
//           cursor: pointer;
//           background: #f0f0f0;
//         }

//         .card-image {
//           width: 100%;
//           height: 100%;
//           object-fit: cover;
//           transition: transform 0.3s ease;
//         }

//         .card-image-section:hover .card-image {
//           transform: scale(1.05);
//         }

//         .image-overlay {
//           position: absolute;
//           inset: 0;
//           background: rgba(0, 0, 0, 0);
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           transition: background 0.3s ease;
//         }

//         .card-image-section:hover .image-overlay {
//           background: rgba(0, 0, 0, 0.4);
//         }

//         .view-text {
//           color: white;
//           font-size: 14px;
//           font-weight: 600;
//           opacity: 0;
//           transition: opacity 0.3s ease;
//         }

//         .card-image-section:hover .view-text {
//           opacity: 1;
//         }

//         .card-content {
//           padding: 16px;
//           display: flex;
//           flex-direction: column;
//           gap: 10px;
//           flex: 1;
//         }

//         .card-header {
//           display: flex;
//           flex-direction: column;
//           gap: 4px;
//         }

//         .product-title {
//           font-size: 16px;
//           font-weight: 600;
//           color: #111;
//           margin: 0;
//           line-height: 1.3;
//         }

//         .product-brand {
//           font-size: 13px;
//           color: #666;
//           font-weight: 500;
//         }

//         .product-price {
//           font-size: 18px;
//           font-weight: 700;
//           color: #4f46e5;
//           margin: 4px 0;
//         }

//         .product-description {
//           font-size: 13px;
//           color: #555;
//           line-height: 1.4;
//           margin: 0;
//         }

//         .user-query-tag {
//           font-size: 12px;
//           color: #666;
//           background: #f3f4f6;
//           padding: 4px 8px;
//           border-radius: 4px;
//           display: inline-block;
//           align-self: flex-start;
//         }

//         .user-query-tag span {
//           font-weight: 600;
//           color: #4f46e5;
//         }

//         .card-actions {
//           display: flex;
//           gap: 8px;
//           align-items: center;
//           margin-top: auto;
//           padding-top: 8px;
//           border-top: 1px solid #e5e7eb;
//         }

//         .btn-retailer {
//           flex: 1;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           gap: 6px;
//           padding: 8px 12px;
//           background: #4f46e5;
//           color: white;
//           border: none;
//           border-radius: 6px;
//           font-size: 13px;
//           font-weight: 600;
//           cursor: pointer;
//           transition: background 0.2s ease;
//         }

//         .btn-retailer:hover {
//           background: #4338ca;
//         }

//         .icon-actions {
//           display: flex;
//           gap: 6px;
//         }

//         .icon-btn {
//           padding: 8px;
//           background: #f3f4f6;
//           border: none;
//           border-radius: 6px;
//           cursor: pointer;
//           transition: all 0.2s ease;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           color: #555;
//         }

//         .icon-btn:hover {
//           background: #e5e7eb;
//           transform: scale(1.05);
//         }

//         .icon-delete:hover {
//           background: #fee2e2;
//           color: #dc2626;
//         }

//         .card-comment {
//           font-size: 13px;
//           color: #555;
//           background: #fef3c7;
//           padding: 8px 10px;
//           border-radius: 6px;
//           border-left: 3px solid #fbbf24;
//         }

//         .card-comment strong {
//           color: #92400e;
//         }

//         .no-items {
//           grid-column: 1 / -1;
//           text-align: center;
//           padding: 40px;
//           color: #999;
//           font-size: 16px;
//         }

//         .modal-overlay {
//           position: fixed;
//           inset: 0;
//           background: rgba(0, 0, 0, 0.85);
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           z-index: 1000;
//           padding: 20px;
//         }

//         .modal-content {
//           background: #fff;
//           border-radius: 10px;
//           max-width: 900px;
//           width: 90%;
//           margin: auto;
//           overflow: hidden;
//           position: relative;
//           box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
//         }

//         .modal-image-only {
//           position: relative;
//           max-width: 90vw;
//           max-height: 90vh;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//         }

//         .modal-close {
//           position: absolute;
//           top: 12px;
//           right: 12px;
//           background: white;
//           border: none;
//           width: 32px;
//           height: 32px;
//           border-radius: 50%;
//           font-size: 18px;
//           cursor: pointer;
//           z-index: 10;
//           box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
//           transition: all 0.2s ease;
//         }

//         .modal-close:hover {
//           background: #f3f4f6;
//           transform: scale(1.1);
//         }

//         .modal-close-image {
//           background: rgba(255, 255, 255, 0.95);
//         }

//         .modal-close-image:hover {
//           background: white;
//         }

//         .modal-body {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 24px;
//           padding: 24px;
//         }

//         .modal-image {
//           width: 100%;
//           height: auto;
//           max-height: 500px;
//           object-fit: contain;
//           border-radius: 8px;
//         }

//         .modal-image-full {
//           max-width: 90vw;
//           max-height: 90vh;
//           width: auto;
//           height: auto;
//           object-fit: contain;
//           border-radius: 10px;
//           box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
//         }

//         .modal-info {
//           display: flex;
//           flex-direction: column;
//           gap: 12px;
//         }

//         .modal-title {
//           font-size: 24px;
//           font-weight: 700;
//           color: #111;
//           margin: 0;
//         }

//         .modal-brand {
//           font-size: 16px;
//           color: #666;
//           font-weight: 500;
//         }

//         .modal-price {
//           font-size: 28px;
//           font-weight: 700;
//           color: #4f46e5;
//           margin: 8px 0;
//         }

//         .modal-description {
//           font-size: 15px;
//           color: #555;
//           line-height: 1.6;
//         }

//         .modal-detail {
//           font-size: 14px;
//           color: #555;
//           padding: 8px 0;
//           border-bottom: 1px solid #e5e7eb;
//         }

//         .modal-detail strong {
//           color: #111;
//           margin-right: 8px;
//         }

//         .modal-retailer-btn {
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           gap: 8px;
//           padding: 12px 24px;
//           background: #4f46e5;
//           color: white;
//           border: none;
//           border-radius: 8px;
//           font-size: 15px;
//           font-weight: 600;
//           cursor: pointer;
//           margin-top: 16px;
//           transition: background 0.2s ease;
//         }

//         .modal-retailer-btn:hover {
//           background: #4338ca;
//         }

//         @media (max-width: 768px) {
//           .modal-body {
//             grid-template-columns: 1fr;
//           }

//           .cards-grid {
//             grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
//           }

//           .stats-bar {
//             gap: 20px;
//             font-size: 14px;
//           }
//         }

//         @media (max-width: 480px) {
//           .cards-grid {
//             grid-template-columns: 1fr;
//           }

//           .stats-bar {
//             display: grid;
//             grid-template-columns: 1fr 1fr;
//             gap: 12px;
//             text-align: center;
//           }
//         }
//       `}</style>
//     </div>
//   );
// };

// export default Dashboard;

/* MyCloset.jsx */
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  FaDownload,
  FaTrash,
  FaHeart,
  FaRegHeart,
} from "react-icons/fa";
import {
  Share2,
  Download,
  ExternalLink,
  Camera,
  X,
  Heart,
  Sparkles,
  ShoppingBag,
  User,
} from "lucide-react";

const Dashboard = () => {
  // ---------- State ----------
  const [allVotes, setAllVotes] = useState([]);          // full list from API
  const [favorites, setFavorites] = useState([]);        // is_liked === 1
  const [tryOns, setTryOns] = useState([]);              // is_liked === 0
  const [selectedImage, setSelectedImage] = useState(null);
  const [isLiking, setIsLiking] = useState(false);

  const baseURL = import.meta.env.VITE_API_URL;

  // ---------- User ----------
  let user = null;
  try {
    const stored = localStorage.getItem("userData");
    user = stored ? JSON.parse(stored) : null;
  } catch (e) {
    console.error("user parse error", e);
  }
  const userId = user ? user.userId : null;

  // ---------- Stats ----------
  const totalComments = allVotes.filter(
    (i) => i.comment && i.comment.trim() !== ""
  ).length;

  const updateSections = (votes) => {
  setFavorites(votes.filter((v) => v.is_liked === 1));
  setTryOns(votes.filter((v) => v.is_liked !== 1));
};

  // ---------- Fetch votes ----------
  useEffect(() => {
    if (!userId) return;

    const fetch = async () => {
      try {
        const { data } = await axios.get(`${baseURL}/api/vote/${userId}`);
        const votes = (data.liked || []).sort(
          (a, b) => new Date(b.id) - new Date(a.id)
        );
        setAllVotes(votes);
        updateSections(votes);

        // Split into Favorites / Try-Ons
        setFavorites(votes.filter((v) => v.is_liked === 1));
        setTryOns(votes.filter((v) => v.is_liked !== 1));

        console.log("testing data:", data, "votes: ", votes, "like data: ", data.liked);
      } catch (e) {
        console.error("fetch votes error", e);
      }
    };
    fetch();
  }, [userId, baseURL]);

  // ---------- Like / Dislike ----------
  const handleLike = async (likeValue, imgUrl) => {
  if (!userId) return;
  const current = allVotes.find((v) => v.img_url === imgUrl);
  const wasLiked = current && current.is_liked === 1;

  setIsLiking(true);
  try {
    // If clicking the same like button (removing like)
    if (wasLiked && likeValue === true) {
      await axios.delete(`${baseURL}/api/vote`, {
        data: { userId, img_url: imgUrl },
      });
      const newVotes = allVotes.filter((v) => v.img_url !== imgUrl);
      setAllVotes(newVotes);
      updateSections(newVotes);
      return;
    }

    // Otherwise, create or update the vote
    const { data } = await axios.post(`${baseURL}/api/vote`, {
      userId,
      like: likeValue,
      img_url: imgUrl,
      comment: current?.comment || null,
    });

    // Update the vote in state
    const newVotes = allVotes.map((i) =>
      i.img_url === imgUrl
        ? { ...i, is_liked: likeValue ? 1 : 0 }
        : i
    );
    
    setAllVotes(newVotes);
    updateSections(newVotes);

  } catch (e) {
    console.error("vote error", e);
    // Revert on error
    setAllVotes([...allVotes]);
    updateSections(allVotes);
  } finally {
    setIsLiking(false);
  }
};

// ---------- Delete ----------
const handleDelete = async (imgUrl) => {
  if (!userId) return;
  try {
    await axios.delete(`${baseURL}/api/vote`, {
      data: { userId, img_url: imgUrl },
    });
    
    const newVotes = allVotes.filter((v) => v.img_url !== imgUrl);
    setAllVotes(newVotes);
    updateSections(newVotes);
  } catch (e) {
    console.error("delete error", e);
  }
};

  // ---------- Download ----------
  const handleDownload = (url, title) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/\s+/g, "_")}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ---------- Share (Web Share API fallback) ----------
  const handleShare = async (item) => {
    const shareUrl = `${window.location.origin}/shared/${btoa(
      JSON.stringify({
        img: item.img_url,
        pid: item.product_id,
        name: item.product_name,
        price: item.price,
        desc: item.description,
        brand: item.brand,
      })
    )}`;

    if (
      navigator.share &&
      /mobile|android|iphone|ipad/i.test(navigator.userAgent)
    ) {
      try {
        await navigator.share({
          title: `${item.product_name} – Try it on!`,
          text: `Check out this ${item.brand} ${item.product_name}!`,
          url: shareUrl,
        });
      } catch (e) {
        console.error("share error", e);
        window.open(shareUrl, "_blank");
      }
    } else {
      window.open(shareUrl, "_blank");
    }
  };

  // ---------- Retailer URL ----------
  const getRetailerUrl = (item) => {
    if (!item.brand) return "#";
    return `https://www.${item.brand.toLowerCase()}.com/product/${item.product_id}`;
  };

  // ---------- Render Card (horizontal scroll) ----------
  const renderScrollCard = (item) => (
    <div
      key={item.id}
      className="flex-shrink-0 w-48 h-72 relative rounded-xl overflow-hidden hover-elevate active-elevate-2 cursor-pointer group"
      onClick={() =>
        setSelectedImage({
          image: item.img_url,
          title: item.product_name || "Untitled",
          price: item.price,
          purchaseUrl: getRetailerUrl(item),
          fullItem: item,
        })
      }
    >
      <img
        src={item.img_url}
        alt={item.product_name}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <p className="text-white text-sm font-medium">
            {item.product_name || "Untitled"}
          </p>
        </div>
      </div>
    </div>
  );

  // ---------- Overlay actions ----------
  const overlayShare = async () => {
    if (!selectedImage) return;
    const item = selectedImage.fullItem;
    await handleShare(item);
  };
  const overlayDownload = () => {
    if (!selectedImage) return;
    handleDownload(selectedImage.image, selectedImage.title);
  };
  const overlayTryOn = () => {
    // placeholder – you can navigate to a try-on page later
    alert(`Virtual try-on for ${selectedImage.title}`);
    setSelectedImage(null);
  };

  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-background flex flex-col">

      {/* ---------- Stats Bar ---------- */}
      {/* <div className="stats-bar">
        <div>
          Total Items: <span className="stat-value">{allVotes.length}</span>
        </div>
        <div>
          Liked:{" "}
          <span className="stat-value stat-liked">
            {favorites.length}
          </span>
        </div>
        <div>
          Disliked:{" "}
          <span className="stat-value stat-disliked">
            {tryOns.length}
          </span>
        </div>
        <div>
          With Notes: <span className="stat-value">{totalComments}</span>
        </div>
      </div> */}

      {/* ---------- Main Scrollable Content ---------- */}
      <div className="flex-1 overflow-y-auto pb-24">
        {/* Favorites */}
        <section className="py-6 px-4">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-primary" style={{ color: "#8a3d33" }} />
            <h2 className="text-xl font-serif font-semibold text-foreground">
              My Favorites
            </h2>
          </div>
          <div className="overflow-x-auto whitespace-nowrap pb-2">
            <div className="inline-flex gap-4">
              {favorites.map(renderScrollCard)}
            </div>
          </div>
        </section>

        {/* Try-Ons */}
        <section className="py-6 px-4">
          <div className="flex items-center gap-2 mb-4">
            <Camera className="w-5 h-5 text-primary" style={{ color: "#8a3d33" }} />
            <h2 className="text-xl font-serif font-semibold text-foreground">
              My Try-Ons
            </h2>
          </div>
          <div className="overflow-x-auto whitespace-nowrap pb-2">
            <div className="inline-flex gap-4">
              {tryOns.map(renderScrollCard)}
            </div>
          </div>
        </section>
      </div>

      {/* ---------- Bottom Navigation ---------- */}
      {/* <nav className="fixed bottom-0 left-0 right-0 bg-card/80 backdrop-blur-2xl border-t border-border/50 shadow-2xl z-20">
        <div className="flex items-end justify-around py-3 px-6 max-w-2xl mx-auto">
          <button className="flex flex-col items-center gap-1.5 group min-w-[70px]">
            <div
              className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center transition-all duration-200 group-hover:bg-muted hover-elevate active-elevate-2"
              style={{ border: "1px solid #8a3d33", color: "gray" }}
            >
              <svg
                className="w-8 h-8 text-muted-foreground"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.5C10.5 4.5 9.5 5.5 9.5 6.5C9.5 7.5 10.5 8.5 12 8.5M12 4.5C13.5 4.5 14.5 5.5 14.5 6.5C14.5 7.5 13.5 8.5 12 8.5M12 4.5V3M12 8.5L5 16H19L12 8.5Z"
                />
              </svg>
            </div>
          </button>

          <button
            className="flex flex-col items-center gap-2 group min-w-[70px] -mt-8"
          >
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center shadow-lg transition-shadow duration-200 group-hover:shadow-xl"
              style={{
                background: '#8a3d33',
                border: '2px solid #5e2720ff',
              }}
            >
              <Sparkles className="w-9 h-9 text-white" />
            </div>
          </button>

          <button
            className="flex flex-col items-center gap-1.5 group min-w-[70px]"
          >
            <div
              className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center transition-all duration-200 group-hover:bg-muted hover-elevate active-elevate-2"
              style={{ border: "1px solid #8a3d33", color: "gray" }}
            >
              <ShoppingBag className="w-6 h-6 text-muted-foreground" />
            </div>
          </button>
        </div>
      </nav> */}

      {/* ---------- Image Overlay Modal ---------- */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] w-full">
            <button
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImage(null);
              }}
            >
              <X className="w-6 h-6" />
            </button>

            <div
              className="relative"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={selectedImage.image}
                alt={selectedImage.title}
                className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
              />

              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 rounded-b-lg">
                <h3 className="text-white text-2xl font-serif font-semibold mb-2">
                  {selectedImage.title}
                </h3>
                {selectedImage.price && (
                  <p className="text-white text-xl font-bold mb-4">
                    {selectedImage.price}
                  </p>
                )}

                <div className="flex gap-3 mb-3">
                  <button
                    className="flex-1 flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white py-2 rounded-lg hover:bg-white/20"
                    onClick={overlayShare}
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                  <button
                    className="flex-1 flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white py-2 rounded-lg hover:bg-white/20"
                    onClick={overlayDownload}
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                </div>

                <div className="flex gap-3">
                  <button
                    className="flex-1 flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white py-2 rounded-lg hover:bg-white/20"
                    onClick={overlayTryOn}
                  >
                    <Camera className="w-4 h-4" />
                    Try On
                  </button>
                  {selectedImage.purchaseUrl && (
                    <button
                      className="flex-1 flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white py-2 rounded-lg hover:bg-white/20"
                      onClick={() =>
                        window.open(selectedImage.purchaseUrl, "_blank")
                      }
                    >
                      <ExternalLink className="w-4 h-4" />
                      Buy It
                    </button>
                  )}
                </div>

                {/* Extra actions from original card */}
                <div className="flex gap-2 mt-3 justify-center">
                  <button
                    className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20"
                    onClick={async (e) => {
                      e.stopPropagation();
                      const newLikeValue = selectedImage.fullItem.is_liked !== 1;
                      
                      // Update selectedImage immediately for instant UI feedback
                      setSelectedImage(prev => ({
                        ...prev,
                        fullItem: {
                          ...prev.fullItem,
                          is_liked: newLikeValue ? 1 : 0
                        }
                      }));
                      
                      // Then handle the API call
                      await handleLike(
                        newLikeValue,
                        selectedImage.fullItem.img_url
                      );
                    }}
                    disabled={isLiking}
                  >
                    {selectedImage.fullItem.is_liked === 1 ? (
                      <FaHeart className="w-5 h-5 text-red-500" />
                    ) : (
                      <FaRegHeart className="w-5 h-5" />
                    )}
                  </button>
                  <button
                    className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(selectedImage.fullItem.img_url);
                      setSelectedImage(null);
                    }}
                  >
                    <FaTrash className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Inline CSS (same as original + a few tweaks) ---------- */}
      <style>{`
        .bg-background { background:#f7f8fc; }
        .bg-card { background:white; }
        .text-primary { color:#4f46e5; }
        .text-foreground { color:#111; }
        .border-border { border-color:#e5e7eb; }

        .hover-elevate { transition:transform .2s,box-shadow .2s; }
        .hover-elevate:hover { transform:translateY(-2px); box-shadow:0 4px 12px rgba(0,0,0,.15); }
        .active-elevate-2:active { transform:translateY(1px); }

        .stats-bar {
          display:flex; flex-wrap:wrap; justify-content:center; gap:40px;
          background:white; padding:16px 24px; margin:20px auto 14px;
          border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,.08);
          max-width:1400px;
        }
        .stats-bar div { font-size:15px; color:#333; font-weight:500; }
        .stat-value { color:#4f46e5; font-weight:600; margin-left:6px; }
        .stat-liked { color:#10b981; }
        .stat-disliked { color:#ef4444; }

        /* scroll area fallback */
        .overflow-x-auto::-webkit-scrollbar { height:8px; }
        .overflow-x-auto::-webkit-scrollbar-thumb { background:#c1c1c1; border-radius:4px; }
      `}</style>
    </div>
  );
};

export default Dashboard;
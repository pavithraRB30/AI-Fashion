import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  ArrowLeft,
  Camera,
  Download,
  Share2,
  ExternalLink,
  Heart,
  X,
} from "lucide-react";
import "./style.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaHeart, FaRegHeart, FaTrash } from "react-icons/fa";

const rotatingPrompts = [
  "Do you have any polo shirts?",
  "What should I wear to a wedding?",
  "Show me some trendy sneakers",
  "Need help picking office wear",
  "What colors are in trend?",
];

const API_BASE_URL = import.meta.env.VITE_API_URL;

const CleoraAIFull = () => {
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [placeholder, setPlaceholder] = useState(rotatingPrompts[0]);
  const [products, setProducts] = useState([]); // landing page
  const [pendingClarification, setPendingClarification] = useState(null);
  const [chatbotProducts, setChatbotProducts] = useState([]);
  const [showOptions, setShowOptions] = useState(false);
  const [selectedOption, setSelectedOption] = useState("");
  const [shownCounts, setShownCounts] = useState({}); // NEW: per-message visible count

  console.log("messages",messages);
  

  const [selectedImage, setSelectedImage] = useState(null);
  const [allVotes, setAllVotes] = useState([]); // full list from API
  const [favorites, setFavorites] = useState([]); // is_liked === 1
  const [tryOns, setTryOns] = useState([]); // is_liked === 0
  const [isLiking, setIsLiking] = useState(false);

  const baseURL = import.meta.env.VITE_API_URL;

  console.log("selectedImage", selectedImage);

  const sliderRef = useRef(null);
  const messagesEndRef = useRef(null);
  const productSliderRefs = useRef({});
  const promptIndex = useRef(0);

  /* ---------- Placeholder rotation ---------- */
  useEffect(() => {
    const interval = setInterval(() => {
      promptIndex.current = (promptIndex.current + 1) % rotatingPrompts.length;
      setPlaceholder(rotatingPrompts[promptIndex.current]);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  /* ---------- Scroll chat to bottom ---------- */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  /* ---------- Landing-page slider ---------- */
  const scrollSlider = (direction) => {
    if (!sliderRef.current) return;
    const slider = sliderRef.current;
    const scrollAmount = slider.offsetWidth / 2;
    slider.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  /* ---------- Add message (with unique ID) ---------- */
  const addMessage = (
    text,
    sender = "bot",
    messageProducts = null,
    options = null,
    metadata = null
  ) => {
    const normalizedOptions =
      options && typeof options === "object" && Array.isArray(options.options)
        ? options.options
        : options;

    const messageId = `${Date.now()}-${Math.random()}`;

    const newMessage = {
      id: messageId,
      text,
      sender,
      timestamp: new Date(),
      products: messageProducts,
      options: normalizedOptions,
      metadata,
    };

    setMessages((prev) => [...prev, newMessage]);

    // initialise shown-count for large result sets
    if (messageProducts && messageProducts.length > 5 && sender === "bot") {
      setShownCounts((prev) => ({
        ...prev,
        [messageId]: 5,
      }));
    }

    if (normalizedOptions && sender === "bot") {
      setShowOptions(true);
      setSelectedOption("");
    }

    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 200);
  };

  /* ---------- Product search (chat) ---------- */
  async function performProductSearch(parsedData, queryText) {
    const {
      detectedColor,
      detectedKeyword,
      detectedEntityKeyword,
      specificTerm,
      detectedClothType,
      detectedGender,
      synonyms = [],
      confidence = 0,
      rejected,
      message: rejectionMessage, // NEW: Handle rejection message from parse
    } = parsedData;

    // NEW: Early exit for rejected/irrelevant queries (safety net)
    if (rejected) {
      addMessage(
        rejectionMessage ||
          "Sorry, we only show fashion clothing like shirts, pants, dresses, etc. We don't have unrelated items.",
        "bot"
      );
      return;
    }

    // validation (existing + enhanced)
    if (
      !detectedKeyword &&
      !detectedColor &&
      !detectedGender &&
      !detectedClothType &&
      !detectedEntityKeyword
    ) {
      addMessage(
        `I couldn't understand your request. Please try:\n• Mentioning a color (e.g., "red", "blue")\n• Specifying an item (e.g., "shirt", "pants", "dress")\n• Adding a category (e.g., "jeans", "trousers")\n• Adding gender (e.g., "men's", "women's")\n\nExample: "Show me men's jeans" or "Red dress for women"`,
        "bot"
      );
      return;
    }

    // gender normalisation (existing)
    let normalizedGender = null;
    if (detectedGender) {
      const g = detectedGender.toLowerCase().trim();
      if (
        [
          "men",
          "man",
          "male",
          "boy",
          "boys",
          "mens",
          "men's",
          "man's",
        ].includes(g)
      ) {
        normalizedGender = "men";
      } else if (
        [
          "women",
          "woman",
          "female",
          "girl",
          "girls",
          "ladies",
          "lady",
          "womens",
          "women's",
          "woman's",
        ].includes(g)
      ) {
        normalizedGender = "woman";
      }
    }

    // build query (existing + NEW: original_query)
    const params = new URLSearchParams();
    if (detectedEntityKeyword)
      params.append("entity_keyword", detectedEntityKeyword);
    if (detectedColor) params.append("color", detectedColor);
    if (detectedKeyword) params.append("keyword", detectedKeyword);
    if (detectedClothType) params.append("cloth_type", detectedClothType);
    if (normalizedGender) params.append("gender", normalizedGender);
    if (specificTerm) params.append("specific_term", specificTerm);
    if (synonyms.length) params.append("synonyms", JSON.stringify(synonyms));
    params.append("original_query", queryText); // NEW: Pass the effective query for backend logging/context

    const url = `${API_BASE_URL}/api/products?${params.toString()}`;
    console.log("Product API URL:", url);

    try {
      const res = await axios.get(url);
      const products = res.data?.productDetails || [];

      console.log("products...",products);
      
      const searchInfo = res.data?.searchInfo || {};
      const status = res.data?.status;

      // NEW: Handle InvalidQuery status (e.g., gender-only or backend rejection)
      if (status === "InvalidQuery") {
        addMessage(
          res.data.message ||
            "Sorry, please search for specific clothing items.",
          "bot"
        );
        return;
      }

      // store for try-on (existing)
      if (products.length) {
        setChatbotProducts((prev) => {
          const all = [...prev, ...products];
          return Array.from(
            new Map(all.map((p) => [p.product_id, p])).values()
          );
        });
      }

      // not found (existing + minor tweak for InvalidQuery safety)
      if (status === "NotFound" || products.length === 0) {
        let msg = `Sorry, I couldn't find `;
        if (detectedColor) msg += `${detectedColor} `;
        if (detectedEntityKeyword) msg += detectedEntityKeyword;
        else if (specificTerm) msg += specificTerm;
        else if (detectedKeyword) msg += `${detectedKeyword}s`;
        else msg += "items";
        if (normalizedGender)
          msg += ` for ${normalizedGender === "men" ? "men" : "women"}`;
        msg += ".\n\nTry:\n";
        if (detectedEntityKeyword)
          msg += `• "${detectedKeyword}s${
            normalizedGender
              ? ` for ${normalizedGender === "men" ? "men" : "women"}`
              : ""
          }"\n`;
        if (detectedColor && detectedKeyword)
          msg += `• "${detectedKeyword}s${
            normalizedGender
              ? ` for ${normalizedGender === "men" ? "men" : "women"}`
              : ""
          }"\n`;
        if (normalizedGender) msg += `• All ${detectedKeyword}s\n`;
        if (detectedKeyword === "pant" && !detectedEntityKeyword)
          msg += `• "jeans", "trousers", or "chinos"\n`;
        msg += `• Browsing all products`;
        addMessage(msg, "bot");
        return;
      }

      // success – send **all** products (existing)
      let txt = "Here are ";
      if (detectedColor) txt += `${detectedColor} `;
      if (detectedEntityKeyword) txt += detectedEntityKeyword;
      else if (specificTerm) txt += specificTerm;
      else if (detectedKeyword)
        txt += `${detectedKeyword}${products.length > 1 ? "s" : ""}`;
      else txt += "items";
      if (normalizedGender && !txt.includes("for"))
        txt += ` for ${normalizedGender === "men" ? "men" : "women"}`;
      if (confidence < 0.7) txt += " (related results)";
      txt += " you might like:";

      addMessage(txt, "bot", products); // <-- all products

      // extra hints (existing)
      if (searchInfo.searchMethod?.includes("cloth")) {
        setTimeout(() => {
          addMessage(
            `Showing all ${detectedClothType} wear including jeans, trousers, and more`,
            "bot"
          );
        }, 500);
      } else if (searchInfo.searchMethod?.includes("entity")) {
        setTimeout(() => {
          addMessage(
            `Filtered specifically for ${detectedEntityKeyword}`,
            "bot"
          );
        }, 500);
      }
    } catch (err) {
      console.error(err);
      addMessage("Sorry, something went wrong. Try again.", "bot");
    }
  }

  /* ---------- Clarification ---------- */
  const handleClarificationResponse = async (response) => {
    const isYes = /^(yes|yeah|yep|yup|sure|ok|okay)$/i.test(response);
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        text: response,
        sender: "user",
        timestamp: new Date(),
      },
    ]);
    setInput("");
    setIsTyping(true);

    try {
      if (isYes && pendingClarification) {
        addMessage("Great! Let me find that for you.", "bot");
        setTimeout(async () => {
          await performProductSearch(
            pendingClarification.parsedData,
            pendingClarification.correctedQuery
          );
          setPendingClarification(null);
        }, 500);
      } else {
        addMessage("Okay, searching with your original query.", "bot");
        const parseRes = await axios.post(
          `${API_BASE_URL}/api/parse-fashion-query`,
          {
            query: pendingClarification.originalQuery,
            skipTypoCorrection: true,
          }
        );

        // Handle rejection from parse (if original query is irrelevant)
        if (parseRes.data.rejected) {
          addMessage(
            parseRes.data.message ||
              "Sorry, we only show fashion clothing like shirts, pants, dresses, etc. We don't have unrelated items.",
            "bot"
          );
          setPendingClarification(null);
          setIsTyping(false);
          return;
        }

        setTimeout(async () => {
          await performProductSearch(
            parseRes.data,
            pendingClarification.originalQuery
          );
          setPendingClarification(null);
        }, 500);
      }
    } catch (err) {
      console.error(err);
      addMessage("Something went wrong. Please try again.", "bot");
      setPendingClarification(null);
    } finally {
      setIsTyping(false);
    }
  };

  const handleOptionSelect = async (option) => {
    setSelectedOption(option);
    setShowOptions(false);
    addMessage(option, "user");
    await handleClarificationResponse(
      option.toLowerCase().includes("yes") ? "yes" : "no"
    );
  };

  /* ---------- Send message ---------- */
  const handleSend = async () => {
    const messageToSend = input.trim();
    if (!messageToSend) return;

    setShowChat(true);
    if (!showToast) setShowToast(true);

    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        text: messageToSend,
        sender: "user",
        timestamp: new Date(),
      },
    ]);
    setInput("");
    setIsTyping(true);

    if (
      /^(yes|yeah|yep|yup|sure|ok|okay|no|nope|nah)$/i.test(messageToSend) &&
      pendingClarification
    ) {
      handleClarificationResponse(messageToSend);
      return;
    }

    try {
      const parseRes = await axios.post(
        `${API_BASE_URL}/api/parse-fashion-query`,
        {
          query: messageToSend,
        }
      );
      const {
        typoDetected,
        correctedQuery,
        confidence,
        corrections,
        rejected,
        message: rejectionMessage,
      } = parseRes.data;

      // Handle rejection from parse (irrelevant/non-fashion query or general conversation)
      if (rejected) {
        addMessage(
          rejectionMessage ||
            "Sorry, we only show fashion clothing like shirts, pants, dresses, etc. We don't have unrelated items.",
          "bot"
        );
        setIsTyping(false);
        return;
      }

      if (typoDetected && correctedQuery && confidence >= 0.6) {
        setPendingClarification({
          originalQuery: messageToSend,
          correctedQuery,
          parsedData: parseRes.data,
          corrections,
        });
        let msg = `Just checking — did you mean **${correctedQuery}**?`;
        if (Object.keys(corrections).length) {
          const details = Object.entries(corrections)
            .map(([w, c]) => `"${w}" to "${c}"`)
            .join(", ");
          msg += `\n\n_I noticed: ${details}_`;
        }
        addMessage(
          msg,
          "bot",
          [],
          ["Yes, that's right", "No, search as I typed"],
          {
            type: "clarification",
            options: ["Yes, that's right", "No, search as I typed"],
          }
        );
        setIsTyping(false);
        return;
      }

      await performProductSearch(parseRes.data, messageToSend);
    } catch (err) {
      console.error(err);
      addMessage("Sorry, I'm having trouble. Please try again.", "bot");
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSend();
  };

  /* ---------- Load landing-page products ---------- */
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/products`);
        setProducts(res.data?.productDetails?.slice(0, 10) || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProducts();
  }, []);

  // ---------- User ----------
  let user = null;
  try {
    const stored = localStorage.getItem("userData");
    user = stored ? JSON.parse(stored) : null;
  } catch (e) {
    console.error("user parse error", e);
  }
  const userId = user ? user.userId : null;

  console.log("userId", userId);

  const updateSections = (votes) => {
    console.log("votes", votes);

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

        console.log(
          "testing data:",
          data,
          "votes: ",
          votes,
          "like data: ",
          data.liked
        );
      } catch (e) {
        console.error("fetch votes error", e);
      }
    };
    fetch();
  }, [userId, baseURL]);

  // ---------- Like / Dislike ----------

  useEffect(() => {
  const fetchVotes = async () => {
    if (!userId) return;
    const { data } = await axios.get(`${baseURL}/api/vote?userId=${userId}`);
    setAllVotes(data);
    updateSections(data);
  };
  fetchVotes();
}, [userId]);

  const handleLike = async (likeValue, imgUrl) => {
    console.log("lllllll", likeValue, imgUrl);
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
        i.img_url === imgUrl ? { ...i, is_liked: likeValue ? 1 : 0 } : i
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

  const handleDelete = async (imgUrl) => {
    console.log("imgUrlimgUrl",imgUrl);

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
  const handleDownload = async (url) => {
    try {
      // Fetch the image as a blob
      const response = await fetch(url);
      const blob = await response.blob();

      // Create a temporary download link
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "cleora-image.png"; // You can dynamically name it
      document.body.appendChild(link);
      link.click();

      // Clean up
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error("Error downloading image:", error);
    }
  };

  // ---------- Share (Web Share API fallback) ----------
  const handleShare = async (item) => {
    const shareUrl = `${window.location.origin}/shared/${btoa(
      JSON.stringify({
        img: item.all_images,
        pid: item.product_id,
        name: item.name,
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
  const overlayTryOn = async () => {
    if (!selectedImage) return;
    try {
      await handleTryOn(selectedImage.fullItem);
      alert(`Virtual try-on for ${selectedImage.title}`);
    } finally {
      setSelectedImage(null);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-white text-black relative overflow-hidden">
      {/* ---------- LANDING PAGE (unchanged) ---------- */}
      {!showChat && (
        <div className="relative flex flex-col items-center justify-center w-full min-h-screen px-6 py-16 overflow-hidden text-white shadow-md bg-gradient-to-r from-blue-500 to-purple-600">
          {/* Header */}
          <div className="relative z-10 text-center mb-10">
            <h1 className="text-6xl md:text-7xl font-extrabold drop-shadow-2xl">
              Ask Cléora
            </h1>
            <p className="text-xl mt-4 text-white/80 tracking-wide">
              Your AI Style Assistant
            </p>
          </div>

          {/* Input */}
          <div className="relative w-full max-w-2xl z-10">
            <div className="bg-white/20 border border-white/30 rounded-full shadow p-1.5">
              <input
                type="text"
                className="w-full bg-transparent rounded-full px-6 py-4 pr-16 text-white placeholder-white/70 text-lg outline-none"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={placeholder}
              />
              <button
                onClick={handleSend}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-500 to-purple-600 hover:scale-110 text-white rounded-full p-3 shadow-lg transition-all duration-300"
              >
                <Send size={22} />
              </button>
            </div>
          </div>

          {/* Product Slider (unchanged) */}
          <div className="relative w-full max-w-6xl mx-auto mt-10 flex items-center">
            <button
              onClick={() => scrollSlider("left")}
              className="flex-shrink-0 bg-white/20 text-white rounded-full p-3 shadow-lg mr-2.5 z-10"
            >
              ◀
            </button>

            <div
              ref={sliderRef}
              className="flex overflow-x-auto scrollbar-hide gap-4 flex-1 snap-x snap-mandatory"
              style={{ scrollPadding: "0 3rem" }}
            >
              {products.map((product) => (
                <div
                  key={product.product_id}
                  className="
                    flex-none 
                    w-[160px] sm:w-[180px] md:w-[200px] lg:w-[220px] 
                    min-w-[170px] sm:min-w-[180px] md:min-w-[200px] lg:min-w-[220px]
                    bg-white/20 rounded-3xl overflow-hidden 
                    transform hover:scale-105 transition-all duration-500 
                    snap-center
                  "
                >
                  <img
                    src={product.all_images?.replace("{width}", "400")}
                    alt={product.name}
                    className="w-full h-56 object-cover"
                  />
                  <div className="p-3 text-center">
                    <p className="text-white text-sm font-medium truncate">
                      {product.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => scrollSlider("right")}
              className="flex-shrink-0 bg-white/20 text-white rounded-full p-3 shadow-lg ml-2.5 z-10"
            >
              ▶
            </button>
          </div>

          {/* Bottom icons */}
          <div className="flex justify-center mt-10 gap-8">
            <div
              onClick={() => navigate("/profile")}
              className="group w-20 h-20 rounded-3xl bg-gray-200 border-2 border-gray-300 flex items-center justify-center shadow-lg transition-shadow duration-200 hover:bg-gray-300 cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-user w-9 h-9 text-gray-800"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>

            <div
              onClick={() => navigate("/askcleora")}
              className="group w-24 h-24 rounded-3xl bg-gray-200 border-2 border-gray-300 flex items-center justify-center shadow-lg transition-transform duration-300 hover:scale-110 cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-sparkles w-12 h-12 text-blue-500"
              >
                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
              </svg>
            </div>

            <div
              onClick={() => navigate("/dashboard")}
              className="group w-20 h-20 rounded-3xl bg-gray-200 border-2 border-gray-300 flex items-center justify-center shadow-lg transition-shadow duration-200 hover:bg-gray-300 cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-gift w-9 h-9 text-gray-800"
              >
                <path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"></path>
                <path d="M12 22V12"></path>
                <path d="M6 6h12v6H6z"></path>
                <path d="M12 6v6"></path>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* ---------- CHAT (Show-More added) ---------- */}
      {showChat && (
        <div className="flex flex-col w-full min-h-screen bg-gray-100 text-gray-800 relative">
          {/* Header */}
          <div className="flex items-center p-4 bg-white shadow-md border-b border-gray-300 rounded-b-md">
            <button
              onClick={() => setShowChat(false)}
              className="p-2 hover:bg-gray-200 rounded-full transition"
            >
              <ArrowLeft size={22} />
            </button>
            <div className="flex flex-col ml-3">
              <h2 className="text-xl font-semibold tracking-wide">
                Ask Cléora AI
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Your AI Fashion Assistant
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex justify-center items-center p-6 pb-28">
            <div className="flex flex-col overflow-y-auto w-full max-w-3xl mx-auto space-y-6 scrollbar-hide">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`px-4 py-2 rounded-2xl shadow text-sm max-w-[70%] ${
                      msg.sender === "user"
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                        : "bg-white text-gray-800"
                    }`}
                  >
                    {msg.text}

                    {/* Clarification buttons */}
                    {msg.metadata?.type === "clarification" &&
                      msg.metadata.options && (
                        <div className="flex gap-3 mt-3">
                          {msg.metadata.options.map((opt, i) => (
                            <button
                              key={i}
                              onClick={() => handleOptionSelect(opt)}
                              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                                selectedOption === opt
                                  ? "bg-pink-500 text-white"
                                  : "bg-white border-gray-300 hover:bg-gray-100"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}

                    {/* PRODUCTS + SHOW MORE */}
                    {msg.products && (
                      <div className="mt-2">
                        <div
                          className="flex overflow-x-auto space-x-3 scrollbar-hide items-center"
                          ref={(el) => {
                            if (el) productSliderRefs.current[msg.id] = el;
                          }}
                        >
                          {/* Render visible products */}
                          {msg.products
                            .slice(0, shownCounts[msg.id] ?? 5)
                            .map((p) => (
                              <div
                                key={p.product_id}
                                className="flex-none w-40 p-2 border rounded-lg shadow bg-white"
                              >
                                <img
                                  src={p.all_images.replace("{width}", "300")}
                                  alt={p.name}
                                  className="w-full h-40 object-cover mb-1"
                                  onClick={() =>
                                    setSelectedImage({
                                      image: p.all_images.replace(
                                        "{width}",
                                        "800"
                                      ),
                                      title: p.name,
                                      price: p.price,
                                      purchaseUrl:
                                        p.site_link || p.link || p.url || null,
                                      fullItem: p,
                                    })
                                  }
                                  onError={(e) => {
                                    e.target.src =
                                      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMCAyMkg0NEwyNCA0NEgyMFYyMloiIGZpbGw9IiNEMUQ1REIiLz4KPC9zdmc+";
                                  }}
                                />
                                <p className="font-semibold text-sm text-black truncate">
                                  {p.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  ${p.price}
                                </p>
                                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                  <a
                                    href={p.site_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:underline text-blue-500 flex items-center gap-1 pointer"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="14"
                                      height="14"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      className="text-blue-500"
                                    >
                                      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>
                                      <path d="M3 6h18"></path>
                                      <path d="M16 10a4 4 0 0 1-8 0"></path>
                                    </svg>
                                    Buy It
                                  </a>
                                </p>
                              </div>
                            ))}

                          {/* Show More Button — inline, inside scroll */}
                          {msg.products.length > (shownCounts[msg.id] ?? 5) && (
                            <button
                              onClick={() => {
                                const newCount = Math.min(
                                  (shownCounts[msg.id] ?? 5) + 5,
                                  msg.products.length
                                );
                                setShownCounts((prev) => ({
                                  ...prev,
                                  [msg.id]: newCount,
                                }));

                                // Scroll to the button itself (which will be the last visible item)
                                setTimeout(() => {
                                  const slider =
                                    productSliderRefs.current[msg.id];
                                  const button =
                                    slider?.querySelector("button");
                                  button?.scrollIntoView({
                                    behavior: "smooth",
                                    inline: "center",
                                  });
                                }, 100);
                              }}
                              className="flex-none px-5 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-purple-600 rounded-full shadow-md transition-transform duration-200 whitespace-nowrap"
                            >
                              Show More (
                              {msg.products.length - (shownCounts[msg.id] ?? 5)}{" "}
                              left)
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* 👇 Add this at the bottom of your component (outside the map) */}

                    {selectedImage && (
                      <div
                        className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
                        onClick={() => setSelectedImage(null)}
                      >
                        <div
                          className="relative max-w-4xl max-h-[90vh] w-full"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Close Button */}
                          <button
                            className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full"
                            onClick={(e) => {
                              e.stopPropagation();

                              setSelectedImage(null);
                            }}
                          >
                            <X className="w-6 h-6" />
                          </button>
                          

                          {/* Product Image */}
                          <img
                            src={selectedImage.image}
                            alt={selectedImage.title}
                            className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
                          />

                          {/* Product Info Overlay */}
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 rounded-b-lg">
                            <h3 className="text-white text-2xl font-serif font-semibold mb-2">
                              {selectedImage.title}
                            </h3>

                            {selectedImage.price && (
                              <p className="text-white text-xl font-bold mb-4">
                                ${selectedImage.price}
                              </p>
                            )}

                            {/* Action Buttons */}
                            <div className="flex gap-3 mb-3">
                              <button
                                className="flex-1 flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white py-2 rounded-lg hover:bg-white/20"
                                onClick={overlayShare}
                              >
                                <Share2 className="w-4 h-4" />
                                Share
                              </button>

                              <button
                                className="flex-1 flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white py-2 rounded-lg hover:bg-white/20"
                                onClick={overlayDownload}
                              >
                                <Download className="w-4 h-4" />
                                Download
                              </button>

                              <button
                                className="flex-1 flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white py-2 rounded-lg hover:bg-white/20"
                                onClick={() => {
                                  if (selectedImage.purchaseUrl) {
                                    window.open(
                                      selectedImage.purchaseUrl,
                                      "_blank"
                                    );
                                  } else {
                                    alert(
                                      "No purchase link available for this product."
                                    );
                                  }
                                }}
                              >
                                <ExternalLink className="w-4 h-4" />
                                Buy It
                              </button>
                            </div>

                            {/* Try On / Buy It Buttons */}
                            <div className="flex gap-3">
                              <button
                                className="flex-1 flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white py-2 rounded-lg hover:bg-white/20"
                                onClick={overlayTryOn}
                              >
                                <Camera className="w-4 h-4" />
                                Try On
                              </button>
                            </div>

                            <div className="flex gap-2 mt-3 justify-center">
                              <button
                                className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20"
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  const newLikeValue =
                                    selectedImage.fullItem.is_liked !== 1;

                                  // Update selectedImage immediately for instant UI feedback
                                  setSelectedImage((prev) => ({
                                    ...prev,
                                    fullItem: {
                                      ...prev.fullItem,
                                      is_liked: newLikeValue ? 1 : 0,
                                    },
                                  }));

                                  // 🩵 FIXED HERE — pass the correct image field
                                  const imgUrl =
                                    selectedImage.fullItem.img_url ||
                                    selectedImage.fullItem.all_images?.replace(
                                      "{width}",
                                      "800"
                                    ) ||
                                    selectedImage.fullItem.image ||
                                    selectedImage.image; // ✅ includes actual field

                                  if (!imgUrl) {
                                    console.error(
                                      "❌ No image URL found in selectedImage"
                                    );
                                    return;
                                  }

                                  await handleLike(newLikeValue, imgUrl);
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
                                  const imgUrl =
                                    selectedImage.fullItem.img_url ||
                                    selectedImage.fullItem.all_images?.replace(
                                      "{width}",
                                      "800"
                                    ) ||
                                    selectedImage.fullItem.image ||
                                    selectedImage.image; // ✅ includes actual field
                                  e.stopPropagation();
                                  handleDelete(imgUrl);
                                  setSelectedImage(null);
                                }}
                              >
                                <FaTrash className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="text-gray-500 italic text-sm animate-pulse">
                  Cléora is typing...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Toast */}
            {showToast && (
              <div className="chat-toast animate-slide-in text-gray-500">
                <span>
                  This advice is AI-generated and may not be fully accurate.
                  Please verify.
                </span>
                <button onClick={() => setShowToast(false)}>✖</button>
              </div>
            )}
          </div>

          {/* Input bar */}
          <div className="fixed bottom-0 left-0 w-full bg-white shadow-lg border-t border-gray-300/50 p-4">
            <div className="flex items-center w-full max-w-3xl mx-auto">
              <input
                type="text"
                placeholder="Type your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 px-4 py-3 rounded-full bg-white border border-gray-300 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-blue-400 outline-none shadow-sm"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className={`ml-3 rounded-full p-3 shadow-md transition-transform transform hover:scale-110 ${
                  input.trim()
                    ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white cursor-pointer"
                    : "bg-gray-300 text-white cursor-not-allowed"
                }`}
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CleoraAIFull;

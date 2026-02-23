import React, { useState, useRef, useEffect } from "react";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  ShoppingBag,
  Heart,
  Share2,
  SendHorizonal,
} from "lucide-react";
import { image } from "@tensorflow/tfjs";
import axios from "axios";
import fuzzysort from "fuzzysort";

const API_BASE_URL = import.meta.env.VITE_API_URL;

const CléoraAI = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [apiKey] = useState(import.meta.env.VITE_OPEN_API_KEY || "");
  const [lastUserQuery, setLastUserQuery] = useState("");
  const [imageLink, setImageLink] = useState("");
  const [prompt, setPrompt] = useState("");
  const [enhancedImage, setEnhancedImage] = useState("");
  const [chatbotProducts, setChatbotProducts] = useState([]);
  const [pendingClarification, setPendingClarification] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I'm **CléoraAI**, your AI fashion assistant 🤖. Do you want me to help you **find dresses or outfits**?",
      sender: "bot",
      timestamp: new Date(),
      options: ["Yes", "No"],
    },
  ]);

  const storedUserImage = localStorage.getItem("userImage");
  const storedUserData = localStorage.getItem("userData");
  const storedUserId = storedUserData
    ? JSON.parse(storedUserData).userId
    : null;

  const [selectedOption, setSelectedOption] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [conversationState, setConversationState] = useState("initial");
  const [userPreferences, setUserPreferences] = useState({});
  const [showOptions, setShowOptions] = useState(true);
  const [selectedProductOptions, setSelectedProductOptions] = useState({});
  const [likedImages, setLikedImages] = useState({});
  const [likeStatus, setLikeStatus] = useState(null);
  const [productData, setProductData] = useState({});
  const [inputMessage, setInputMessage] = useState("");
  const [previewImage, setPreviewImage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [tryOnClicked, setTryOnClicked] = useState({});
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const [shownCounts, setShownCounts] = useState({});

  // Static product data
  // const productData = {
  //   red: [
  //     {
  //       id: 452746751,
  //       name: "PLEATED MIDI DRESS",
  //       description: "V-neck dress at the front and back. Sleeveless design with gathered detail at the shoulders. Inner lining. Concealed zip fastening at the back.",
  //       price: "4950.00",
  //       xmedia: "https://static.zara.net/assets/public/5a78/745b/2c284a7db297/f1b4331df56e/03564055600-e1/03564055600-e1.jpg"
  //     },
  //     {
  //       id: 470367627,
  //       name: "LONG DRAPED DRESS",
  //       description: "Flowing long dress with a draped fluid neckline and sleeveless design. Flared hem.",
  //       price: "3550.00",
  //       xmedia: "https://static.zara.net/assets/public/bfc8/1963/05cf488cbc3e/cb01535aa2d1/06050808641-e1/06050808641-e1.jpg"
  //     },
  //     {
  //       id: 457290720,
  //       name: "ZW COLLECTION LONG SATIN DRESS",
  //       description: "ZARA WOMAN COLLECTION\n\nLong satin dress with a round neckline and thin straps that cross at the back. Asymmetric hem.",
  //       price: "5550.00",
  //       xmedia: "https://static.zara.net/assets/public/33e7/5a0f/82e444aba535/ce865fde171d/08040019605-e1/08040019605-e1.jpg"
  //     },
  //     {
  //       id: 464424174,
  //       name: "SOFT-TOUCH LACE SHORT DRESS",
  //       description: "Short dress made in soft-touch lace. High neck and long sleeves. Inner lining. Back fastening with opening and button.",
  //       price: "2950.00",
  //       xmedia: "https://static.zara.net/assets/public/ccb0/f0d9/baf44ff3a045/b0900a6837ef/04344804606-e1/04344804606-e1.jpg"
  //     },
  //     {
  //       id: 462396288,
  //       name: "PLEATED MIDI DRESS",
  //       description: "V-neck dress with wide twisted straps. Lining. Concealed zip fastening at the back.",
  //       price: "4950.00",
  //       xmedia: "https://static.zara.net/assets/public/41ab/02ac/fa284eef8d43/9ee176010e67/03564165681-e1/03564165681-e1.jpg"
  //     }
  //   ],
  //   blue: [
  //     {
  //       id: 452746752,
  //       name: "BLUE MIDI DRESS",
  //       description: "Elegant blue midi dress with a classic fit. Perfect for both casual and formal occasions.",
  //       price: "3999.00",
  //       xmedia: "https://static.zara.net/assets/public/blue-midi-dress.jpg"
  //     }
  //   ],
  //   black: [
  //     {
  //       id: 452746753,
  //       name: "BLACK EVENING DRESS",
  //       description: "Sophisticated black evening dress with elegant draping and a timeless silhouette.",
  //       price: "6999.00",
  //       xmedia: "https://static.zara.net/assets/public/black-evening-dress.jpg"
  //     }
  //   ]
  // };

  const openModal = (imgUrl) => {
    setPreviewImage(imgUrl);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setPreviewImage(null);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/products`);
        const data = res.data;

        if (data?.productDetails) {
          // Group products by color
          const grouped = data.productDetails.reduce((acc, item) => {
            const color = item.colors?.toLowerCase() || "uncategorized";
            if (!acc[color]) {
              acc[color] = [];
            }
            acc[color].push({
              id: item.product_id,
              name: item.name,
              description: item.description,
              price: item.price,
              all_images: item.all_images,
              cloth_type: item.cloth_type,
            });
            return acc;
          }, {});

          // Split into firstFive and remaining
          const splitGrouped = {};
          Object.keys(grouped).forEach((color) => {
            splitGrouped[color] = {
              firstFive: grouped[color].slice(0, 5),
              remaining: grouped[color].slice(5),
            };
          });

          setProductData(splitGrouped);
          console.log("splitGrouped: ", splitGrouped);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    fetchProducts();
  }, []);

  const occasionData = {
    party: [
      {
        id: 452746754,
        name: "PARTY SEQUIN DRESS",
        description:
          "Sparkly sequin dress perfect for parties and celebrations.",
        price: "7999.00",
        all_images:
          "https://static.zara.net/assets/public/party-sequin-dress.jpg",
      },
    ],
    casual: [
      {
        id: 452746755,
        name: "CASUAL SUMMER DRESS",
        description: "Light and comfortable summer dress for casual outings.",
        price: "2499.00",
        all_images:
          "https://static.zara.net/assets/public/casual-summer-dress.jpg",
      },
    ],
    formal: [
      {
        id: 452746756,
        name: "FORMAL BUSINESS DRESS",
        description:
          "Professional dress suitable for business meetings and formal events.",
        price: "5499.00",
        all_images:
          "https://static.zara.net/assets/public/formal-business-dress.jpg",
      },
    ],
  };

  const handleVote = async (messageId, likeValue, img_url, comment = "") => {
    console.log("userId:", storedUserId, "vote:", likeValue);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/vote`, {
        userId: storedUserId,
        like: likeValue, // must be true/false
        img_url,
        comment, // optional, can pass "" if empty
      });

      console.log("Vote Response:", response.data);

      setLikedImages((prev) => ({
        ...prev,
        [messageId]: response.data.vote === true, // store boolean directly
      }));
    } catch (error) {
      console.error("Vote Error:", error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addMessage = (
    text,
    sender = "bot",
    products = null,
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
      products,
      options: normalizedOptions,
      metadata,
    };

    setMessages((prev) => [...prev, newMessage]);

    // Initialize shown count for product messages with more than 5 products
    if (products && products.length > 5 && sender === "bot") {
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
      const chatContainer = document.getElementById("chatContainer");
      if (chatContainer) chatContainer.scrollTop = chatContainer.scrollHeight;
    }, 200);
  };

  const simulateTyping = (callback) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      callback();
    }, 1000);
  };

  const processUserResponse = (userInput) => {
    const input = userInput.toLowerCase().trim();
    setShowOptions(false);

    switch (conversationState) {
      case "initial":
        if (input === "yes") {
          simulateTyping(() => {
            addMessage(
              "Great! Are you looking for **women's wear** or **men's wear**?",
              "bot",
              null,
              ["Women", "Men"]
            );
            setConversationState("gender_selection");
          });
        } else if (input === "no") {
          simulateTyping(() => {
            addMessage(
              "No problem! Feel free to ask me anything else about fashion or if you change your mind! 😊",
              "bot",
              null,
              ["Start Over"]
            );
            setConversationState("ended");
          });
        }
        break;

      case "gender_selection":
        if (input === "women") {
          setUserPreferences((prev) => ({ ...prev, gender: "women" }));
          simulateTyping(() => {
            addMessage(
              "Got it! Do you want to **search by color or occasion**?",
              "bot",
              null,
              ["Color", "Occasion"]
            );
            setConversationState("search_type");
          });
        } else if (input === "men") {
          simulateTyping(() => {
            addMessage(
              "I'm currently specialized in women's fashion. Would you like to explore women's wear instead?",
              "bot",
              null,
              ["Yes", "No"]
            );
            setConversationState("redirect_to_women");
          });
        }
        break;

      case "redirect_to_women":
        if (input === "yes") {
          setUserPreferences((prev) => ({ ...prev, gender: "women" }));
          simulateTyping(() => {
            addMessage(
              "Great! Do you want to **search by color or occasion**?",
              "bot",
              null,
              ["Color", "Occasion"]
            );
            setConversationState("search_type");
          });
        } else {
          simulateTyping(() => {
            addMessage(
              "I understand! I'll be expanding to men's fashion soon. Feel free to come back later! 😊",
              "bot",
              null,
              ["Start Over"]
            );
            setConversationState("ended");
          });
        }
        break;

      case "search_type":
        if (input === "color") {
          simulateTyping(() => {
            addMessage(
              "Sure! Please tell me the color you want to search for.",
              "bot",
              null,
              ["Red", "Blue", "Black"]
            );
            setConversationState("color_selection");
          });
        } else if (input === "occasion") {
          simulateTyping(() => {
            addMessage(
              "Perfect! What occasion are you shopping for?",
              "bot",
              null,
              ["Party", "Casual", "Formal"]
            );
            setConversationState("occasion_selection");
          });
        }
        break;

      case "color_selection":
        const color = input;
        if (productData[color]) {
          setUserPreferences((prev) => ({
            ...prev,
            searchType: "color",
            color,
          }));
          simulateTyping(() => {
            const products =
              productData[color].firstFive || productData[color].slice(0, 5);
            addMessage(
              `Okay, fetching **${color} dresses** from Zara, Mango, and Farfetch! Here are some options:`,
              "bot",
              products
            );
            setTimeout(() => {
              addMessage("Do you want to **see more options**?", "bot", null, [
                "Yes",
                "No",
              ]);
              setConversationState("show_more");
            }, 500);
          });
        } else {
          simulateTyping(() => {
            addMessage(
              `Sorry, I couldn't find any dresses in **${color}** color. 😔`,
              "bot"
            );
            const availableColors = Object.keys(productData);
            if (availableColors.length > 0) {
              addMessage(
                `Available colors are: ${availableColors.join(", ")}`,
                "bot",
                null,
                availableColors.map(
                  (c) => c.charAt(0).toUpperCase() + c.slice(1)
                )
              );
            }
            setConversationState("color_selection");
          });
        }
        break;

      case "occasion_selection":
        const occasion = input;
        if (occasionData[occasion]) {
          setUserPreferences((prev) => ({
            ...prev,
            searchType: "occasion",
            occasion,
          }));
          simulateTyping(() => {
            const products = occasionData[occasion];
            addMessage(
              `Perfect! Here are **${occasion} dresses** for you:`,
              "bot",
              products
            );
            setTimeout(() => {
              addMessage("Do you want to **see more options**?", "bot", null, [
                "Yes",
                "No",
              ]);
              setConversationState("show_more");
            }, 500);
          });
        }
        break;

      case "show_more":
        if (input === "yes") {
          simulateTyping(() => {
            addMessage(
              "I'm working on getting more options for you! Would you like to search for a different color or occasion?",
              "bot",
              null,
              ["Yes", "No"]
            );
            setConversationState("new_search");
          });
        } else if (input === "no") {
          simulateTyping(() => {
            addMessage(
              "Great! I hope you found something you love! Feel free to ask me anything else about fashion. 😊",
              "bot",
              null,
              ["Start Over"]
            );
            setConversationState("ended");
          });
        }
        break;

      case "new_search":
        if (input === "yes") {
          simulateTyping(() => {
            addMessage(
              "Do you want to **search by color or occasion**?",
              "bot",
              null,
              ["Color", "Occasion"]
            );
            setConversationState("search_type");
          });
        } else {
          simulateTyping(() => {
            addMessage(
              "Thank you for using CléoraAI! Have a great day! 🛍️",
              "bot",
              null,
              ["Start Over"]
            );
            setConversationState("ended");
          });
        }
        break;

      case "confirm_correction":
        if (input === "yes") {
          simulateTyping(() => {
            addMessage(
              `Got it! Searching for **${userPreferences.suggestedInput}**...`,
              "bot"
            );
          });
          setTimeout(() => {
            processUserResponse(userPreferences.suggestedInput);
          }, 500);
        } else if (input === "no") {
          simulateTyping(() => {
            addMessage("Okay, please retype your query.", "bot");
          });
          setConversationState("initial");
        }
        break;

      case "ended":
        if (input === "start over") {
          simulateTyping(() => {
            addMessage(
              "Hi again! Do you want me to help you **find dresses or outfits**?",
              "bot",
              null,
              ["Yes", "No"]
            );
            setConversationState("initial");
            setUserPreferences({});
          });
        }
        break;

      default:
        break;
    }
  };

  const handleOptionSelect = (option) => {
    setSelectedOption(option);

    // Automatically send the message and process response
    const newMessage = {
      id: messages.length + 1,
      text: option,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMessage]);

    // Process the user's response immediately
    setTimeout(() => {
      processUserResponse(option);
      setSelectedOption(""); // Clear selection after processing
    }, 100);
  };

  function getClothingType(sentence) {
    sentence = sentence.toLowerCase();

    const keywordMap = {
      upper: [
        "top",
        "upper",
        "tshirt",
        "tee",
        "shirt",
        "shirts",
        "blouse",
        "kurti",
        "kurta",
        "sweater",
        "hoodie",
        "jacket",
        "coat",
        "tank",
        "crop",
        "polo",
        "tunic",
      ],
      lower: [
        "bottom",
        "lower",
        "pant",
        "pants",
        "jean",
        "jeans",
        "trouser",
        "trousers",
        "short",
        "shorts",
        "skirt",
        "skirts",
        "legging",
        "leggings",
        "track",
        "trackpant",
        "trackpants",
        "chinos",
        "cargo",
        "palazzo",
        "dhoti",
      ],
      full: [
        "dress",
        "dresses",
        "gown",
        "frock",
        "maxi",
        "one piece",
        "jumpsuit",
        "salwar",
        "shalwar",
        "anarkali",
        "saree",
        "lehenga",
        "co-ord",
        "coord set",
      ],
    };

    // Fuzzy matching using fuzzysort
    for (const [category, keywords] of Object.entries(keywordMap)) {
      const result = fuzzysort.go(sentence, keywords, { threshold: -1000 });
      if (result && result.length > 0) return category;
    }

    return null; // unknown
  }

  async function handleSendMessage() {
    const messageToSend = inputMessage.trim() || selectedOption;
    if (!messageToSend) return;

    // 🔥 NEW: Check if this is a confirmation response (yes/no)
    const isConfirmation =
      /^(yes|yeah|yep|yup|sure|ok|okay|no|nope|nah)$/i.test(messageToSend);

    if (isConfirmation && pendingClarification) {
      handleClarificationResponse(messageToSend);
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        text: messageToSend,
        sender: "user",
        timestamp: new Date(),
      },
    ]);

    setInputMessage("");
    setSelectedOption("");
    setLastUserQuery(messageToSend);
    setIsTyping(true);

    setShownCounts({});

    try {
      console.log("🔍 Parsing query:", messageToSend);

      const parseRes = await axios.post(
        `${API_BASE_URL}/api/parse-fashion-query`,
        {
          query: messageToSend,
        }
      );

      const {
        detectedColor,
        detectedKeyword,
        detectedEntityKeyword,
        specificTerm,
        detectedClothType,
        detectedGender,
        synonyms = [],
        confidence = 0,
        typoDetected = false,
        correctedQuery = null,
        corrections = {},
        rejected = false,
        rejectionReason = null,
        generalResponse = null
      } = parseRes.data;

      console.log("🤖 AI Analysis:", parseRes.data);

      // 🔥 ENHANCED: Handle general conversation responses
      if (rejected && rejectionReason === "general_conversation" && generalResponse) {
        addMessage(generalResponse, "bot");
        setIsTyping(false);
        return;
      }

      // 🔥 NEW: TYPO HANDLING - Ask for clarification
      if (typoDetected && correctedQuery && confidence >= 0.6) {
        setPendingClarification({
          originalQuery: messageToSend,
          correctedQuery: correctedQuery,
          corrections: corrections,
          parsedData: parseRes.data,
        });

        let clarificationMsg = `Just checking — did you mean **${correctedQuery}**? 🧐`;

        if (Object.keys(corrections).length > 0) {
          const correctionDetails = Object.entries(corrections)
            .map(([wrong, correct]) => `"${wrong}" → "${correct}"`)
            .join(", ");
          clarificationMsg += `\n\n_I noticed: ${correctionDetails}_`;
        }

        // 🔥 UPDATED: Pass metadata with options
        addMessage(
          clarificationMsg,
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

      // Continue with normal search
      await performProductSearch(parseRes.data, messageToSend);
    } catch (err) {
      console.error("❌ Error:", err);
      addMessage(
        "⚠️ Sorry, I'm having trouble processing your request. Please try again.",
        "bot"
      );
    } finally {
      setIsTyping(false);
    }
  }

  async function handleClarificationResponse(response) {
    const isYes = /^(yes|yeah|yep|yup|sure|ok|okay)$/i.test(response);

    setMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        text: response,
        sender: "user",
        timestamp: new Date(),
      },
    ]);

    setInputMessage("");
    setIsTyping(true);

    try {
      if (isYes && pendingClarification) {
        // User confirmed the correction
        addMessage("Great! Let me find that for you.", "bot");

        setTimeout(async () => {
          await performProductSearch(
            pendingClarification.parsedData,
            pendingClarification.correctedQuery
          );
          setPendingClarification(null);
        }, 500);
      } else {
        // User rejected correction
        addMessage("Okay, searching with your original query.", "bot");

        const parseRes = await axios.post(
          `${API_BASE_URL}/api/parse-fashion-query`,
          {
            query: pendingClarification.originalQuery,
            skipTypoCorrection: true, // 🔥 Skip typo detection
          }
        );

        setTimeout(async () => {
          await performProductSearch(
            parseRes.data,
            pendingClarification.originalQuery
          );
          setPendingClarification(null);
        }, 500);
      }
    } catch (err) {
      console.error("❌ Error:", err);
      addMessage("⚠️ Something went wrong. Please try again.", "bot");
      setPendingClarification(null);
    } finally {
      setIsTyping(false);
    }
  }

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
    } = parsedData;

    // Validation check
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

    // ✅ Normalize gender to match database values
    let normalizedGender = null;

    if (detectedGender) {
      const genderLower = detectedGender.toLowerCase().trim();
      
      if (["men", "man", "male", "boy", "boys", "mens", "men's", "man's"].includes(genderLower)) {
        normalizedGender = "men";
      } 
      else if (["women", "woman", "female", "girl", "girls", "ladies", "lady", "womens", "women's", "woman's"].includes(genderLower)) {
        normalizedGender = "woman";
      }
    }

    console.log(`🔍 Original Gender: "${detectedGender}" → Normalized: "${normalizedGender}"`);

    // Build search query
    const params = new URLSearchParams();

    if (detectedEntityKeyword) params.append("entity_keyword", detectedEntityKeyword);
    if (detectedColor) params.append("color", detectedColor);
    if (detectedKeyword) params.append("keyword", detectedKeyword);
    if (detectedClothType) params.append("cloth_type", detectedClothType);
    if (normalizedGender) params.append("gender", normalizedGender);
    if (specificTerm) params.append("specific_term", specificTerm);
    if (synonyms && synonyms.length > 0) {
      params.append("synonyms", JSON.stringify(synonyms));
    }

    const url = `${API_BASE_URL}/api/products?${params.toString()}`;
    console.log("🌐 Product API URL:", url);

    // Fetch products
    const res = await axios.get(url);
    const products = res.data?.productDetails || [];
    const searchInfo = res.data?.searchInfo || {};
    const status = res.data?.status;

    console.log(`✅ Status: ${status}, Found ${products.length} products`);

    // Store products for Try-On
    if (products.length > 0) {
      setChatbotProducts((prev) => {
        const allProducts = [...prev, ...products];
        const uniqueProducts = Array.from(
          new Map(allProducts.map((item) => [item.product_id, item])).values()
        );
        return uniqueProducts;
      });
    }

    // Handle NotFound status
    if (status === "NotFound" || products.length === 0) {
      let notFoundMessage = `Sorry, I couldn't find `;
      
      // Build the search description
      if (detectedColor) notFoundMessage += `${detectedColor} `;
      
      if (detectedEntityKeyword) {
        notFoundMessage += `${detectedEntityKeyword}`;
      } else if (specificTerm) {
        notFoundMessage += `${specificTerm}`;
      } else if (detectedKeyword) {
        notFoundMessage += `${detectedKeyword}s`;
      } else {
        notFoundMessage += "items";
      }
      
      if (normalizedGender) {
        notFoundMessage += ` for ${normalizedGender === "men" ? "men" : "women"}`;
      }
      
      notFoundMessage += ".\n\n💡 Try:\n";
      
      // Provide helpful suggestions
      if (detectedEntityKeyword) {
        notFoundMessage += `• Searching without specific type: "${detectedKeyword}s${normalizedGender ? ` for ${normalizedGender === 'men' ? 'men' : 'women'}` : ''}"\n`;
      }
      if (detectedColor && detectedKeyword) {
        notFoundMessage += `• Removing color filter: "${detectedKeyword}s${normalizedGender ? ` for ${normalizedGender === 'men' ? 'men' : 'women'}` : ''}"\n`;
      }
      if (normalizedGender) {
        notFoundMessage += `• Browsing all ${detectedKeyword}s without gender filter\n`;
      }
      if (detectedKeyword === "pant" && !detectedEntityKeyword) {
        notFoundMessage += `• Trying specific types: "jeans", "trousers", or "chinos"\n`;
      }
      notFoundMessage += `• Browsing all products by category`;

      addMessage(notFoundMessage, "bot");
      return;
    }

    // Generate response for successful searches
    if (products.length > 0) {
      let responseText = "Here are ";

      if (detectedColor) responseText += `${detectedColor} `;
      
      if (detectedEntityKeyword) {
        responseText += `${detectedEntityKeyword}`;
      } else if (specificTerm) {
        responseText += `${specificTerm}`;
      } else if (detectedKeyword) {
        responseText += `${detectedKeyword}${products.length > 1 ? "s" : ""}`;
      } else {
        responseText += "items";
      }
      
      if (normalizedGender && !responseText.includes("for")) {
        responseText += ` for ${normalizedGender === "men" ? "men" : "women"}`;
      }
      
      if (confidence < 0.7) {
        responseText += " (showing related results)";
      }

      responseText += " you might like:";

      if (products.length > 0) {
        addMessage(responseText, "bot", products);
      }

    }
  }

  const handleShareBck = async (item, e) => {
    e.stopPropagation();

    try {
      const shareData = {
        img: item.all_images,
        pid: item.product_id,
        name: item.name,
        price: item.price,
        desc: item.description,
        brand: item.brand,
      };

      const encodedData = btoa(JSON.stringify(shareData));
      const shareUrl = `${window.location.origin}/shared/${encodedData}`;

      if (
        navigator.share &&
        /mobile|android|iphone|ipad/i.test(navigator.userAgent)
      ) {
        await navigator.share({
          title: `${item.product_name} - Try it on!`,
          text: `Check out this ${item.brand} ${item.product_name}!`,
          url: shareUrl,
        });
      } else {
        window.open(shareUrl, "_blank");
      }
    } catch (err) {
      console.error("Share failed:", err);
      window.open(shareUrl, "_blank");
    }
  };

  const [voteId, setVoteId] = useState(null);

  console.log("voteIdvoteId", voteId);

  const handleShare = async (voteId, e) => {
    console.log("voteId", voteId);
    const shareUrl = `${window.location.origin}/shared-new/${voteId}`;
    window.open(shareUrl, "_blank");

    e.stopPropagation();
    if (!voteId) return console.error("❌ No voteId available!");

    const response = await axios.get(`${API_BASE_URL}/api/votes/${voteId}`);

    console.log("response..", response.data);

    const data = await response.data;

    console.log("Fetched vote data:", data);
  };

  // Fixed Try On handler - only triggers message when clicking Try On button
  const handleTryOn = async (productId) => {
    setIsTyping(true);
    setEnhancedImage("");

    setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
          top: chatContainerRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
    }, 100);

    const flattenProducts = (dataObj) =>
      Object.values(dataObj || {})
        .flat()
        .flatMap((section) => [
          ...(section.firstFive || []),
          ...(section.remaining || []),
        ]);

    // 🔥 CRITICAL FIX: Include chatbot products in search
    const allProducts = [
      ...flattenProducts(productData),
      ...flattenProducts(occasionData),
      ...chatbotProducts, // ✅ Add chatbot search results
    ];

    console.log("🔍 Searching for product ID:", productId);
    console.log("📦 Total products available:", allProducts.length);
    console.log("🤖 Chatbot products:", chatbotProducts.length);

    const product = allProducts.find(
      (p) => p.id === productId || p.product_id === productId
    );

    console.log("🎯 Matched Product:", product);

    try {
      if (!product) {
        throw new Error("Product not found. Please try searching again.");
      }

      // Check stored user image
      console.log("🔍 Raw storedUserImage:", storedUserImage);

      let userImage;
      try {
        userImage = storedUserImage ? JSON.parse(storedUserImage) : null;
      } catch (parseError) {
        console.error("❌ Failed to parse userImage:", parseError);
        userImage = storedUserImage;
      }

      if (!userImage) {
        throw new Error(
          "No user image found in localStorage. Please upload your photo in the Select Product page first."
        );
      }

      const formData = new FormData();
      const clothingOption = product.cloth_type || "full";

      formData.append("user_query", lastUserQuery || "Virtual try-on");
      formData.append("productId", product.product_id || product.id);
      formData.append("clothing_option", clothingOption);
      formData.append("userId", storedUserId);
      formData.append("gender", product.gender || "female");
      formData.append("lengthType", "");

      // Handle person_image
      if (typeof userImage === "string") {
        if (
          userImage.startsWith("http://") ||
          userImage.startsWith("https://")
        ) {
          console.log("✅ Using HTTP URL for person_image_link");
          formData.append("person_image_link", userImage);
        } else if (userImage.startsWith("data:")) {
          console.log("✅ Converting data URL to Blob");
          try {
            const response = await fetch(userImage);
            const blob = await response.blob();
            formData.append("person_image", blob, "user_image.jpg");
          } catch (fetchError) {
            console.error("❌ Failed to convert data URL to blob:", fetchError);
            throw new Error("Invalid image data format");
          }
        } else {
          console.log("✅ Treating as URL (adding to person_image_link)");
          formData.append("person_image_link", userImage);
        }
      } else if (userImage instanceof File || userImage instanceof Blob) {
        console.log("✅ Using File/Blob object for person_image");
        formData.append("person_image", userImage);
      } else {
        console.error("❌ Unknown userImage type:", userImage);
        throw new Error(
          "Invalid user image format in localStorage. Please re-upload your photo."
        );
      }

      // Handle cloth images
      if (clothingOption === "combo") {
        if (product?.top)
          formData.append("upper_cloth_image_link", product.top);
        else throw new Error("Missing upper cloth image for combo");

        if (product?.bottom)
          formData.append("lower_cloth_image_link", product.bottom);
        else throw new Error("Missing lower cloth image for combo");

        formData.append("cloth_image_link", "string");
      } else {
        if (product?.all_images) {
          const cleanedUrl = product.all_images.replace(/\{width\}/g, "1024");
          formData.append("cloth_image_link", cleanedUrl);
        } else if (product?.image_url) {
          formData.append("cloth_image_link", product.image_url);
        } else {
          throw new Error("Missing cloth image link for single try-on");
        }
      }

      console.log("📦 FormData contents:");
      for (let [key, value] of formData.entries()) {
        console.log(
          `  ${key}:`,
          typeof value === "object"
            ? `[${value.constructor?.name || "Object"}]`
            : value
        );
      }

      const response = await fetch(`${API_BASE_URL}/api/try-on`, {
        method: "POST",
        body: formData,
      });

      console.log("🌐 Response status:", response.status);

      if (!response.ok) {
        const errText = await response.text();
        console.error("❌ Server error response:", errText);
        throw new Error(`Try-on API failed: ${errText}`);
      }

      const data = await response.json();
      const tryOnImage = data.url || data.image_url;

      console.log("✅ Try-On Image URL:", tryOnImage);

      setImageLink(tryOnImage);

      // const voteResponse = await fetch(`${API_BASE_URL}/api/vote`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({
      //     userId: storedUserId,
      //     productId: product.product_id || product.id,
      //     imgUrl: tryOnImage,
      //   }),
      // });

      // if (!voteResponse.ok) throw new Error("Failed to save vote");

      // const voteData = await voteResponse.json();
      // console.log("✅ Vote saved:", voteData);

      // // 🔹 Store voteId in state for sharing
      // setVoteId(voteData.voteId);

      addMessage(
        "",
        "bot",
        [
          {
            id: productId,
            product_id: productId,
            all_images: tryOnImage,
            name: "Virtual Try-On",
            description: "Your try-on result",
          },
        ],
        null,
        "try-on-hit"
      );

      setTimeout(() => {
        if (chatContainerRef.current) {
          chatContainerRef.current.scrollTo({
            top: chatContainerRef.current.scrollHeight,
            behavior: "smooth",
          });
        }
      }, 400);

      if (tryOnImage) {
        setTimeout(() => {
          addMessage(
            "Do you want to **see more options**?",
            "bot",
            null,
            ["Yes", "No"],
            "follow-up"
          );

          setTimeout(() => {
            if (chatContainerRef.current) {
              chatContainerRef.current.scrollTo({
                top: chatContainerRef.current.scrollHeight,
                behavior: "smooth",
              });
            }
          }, 500);
        }, 1000);
      }
    } catch (error) {
      console.error("❌ Try-on error:", error.message);
      addMessage(
        `Sorry, I couldn't generate the try-on image right now. ${
          error.message.includes("No user image")
            ? "Please make sure you have uploaded your photo first."
            : error.message.includes("Invalid")
            ? error.message
            : error.message.includes("Product not found")
            ? "The product could not be loaded. Please search again."
            : "Please try again later or contact support if the issue persists."
        }`,
        "bot",
        null,
        null,
        "try-on-error"
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleTryOnPro = async (productId) => {
    try {
      setIsTyping(true);
      setEnhancedImage("");

      console.log("🚀 Sending FormData request to /api/try-on-pro...");

      const flattenProducts = (dataObj) =>
        Object.values(dataObj || {})
          .flat()
          .flatMap((section) => [
            ...(section.firstFive || []),
            ...(section.remaining || []),
          ]);

      // 🔥 Include chatbot products
      const allProducts = [
        ...flattenProducts(productData),
        ...flattenProducts(occasionData),
        ...chatbotProducts,
      ];

      const product = allProducts.find(
        (p) => p.id === productId || p.product_id === productId
      );

      if (!product) {
        throw new Error("Product not found for enhancement");
      }

      const formData = new FormData();
      formData.append("userId", storedUserId);
      formData.append("productId", product.product_id || product.id);
      formData.append("image_link", imageLink);
      formData.append(
        "prompt",
        prompt ||
          "Improve the image quality and make this image very clear by fitting the dress to person correctly"
      );

      const response = await axios.post(
        `${API_BASE_URL}/api/try-on-pro`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("✅ Response:", response.data);

      if (response.data.status === "success") {
        const enhancedImageUrl = response.data.enhanced_image_url;

        setVoteId(response.data.voteId);

        // First message: Enhanced version ready
        addMessage(
          "✨ Enhanced version ready! Scroll down to see the improved result.",
          "bot"
        );

        // Second message: Display the enhanced image
        setTimeout(() => {
          addMessage(
            "",
            "bot",
            [
              {
                id: product.product_id || product.id,
                product_id: product.product_id || product.id,
                all_images: enhancedImageUrl,
                name: "Enhanced Try-On",
                description: "Your enhanced try-on result",
              },
            ],
            null,
            "enhanced-result" // Special metadata to identify enhanced image
          );

          // Scroll to bottom
          setTimeout(() => {
            if (chatContainerRef.current) {
              chatContainerRef.current.scrollTo({
                top: chatContainerRef.current.scrollHeight,
                behavior: "smooth",
              });
            }
          }, 100);
        }, 500);

        // Third message: Ask if they want more options
        setTimeout(() => {
          addMessage("Do you want to see more options?", "bot", null, [
            "Yes",
            "No",
          ]);
          setConversationState("show_more");

          // Scroll again after options appear
          setTimeout(() => {
            if (chatContainerRef.current) {
              chatContainerRef.current.scrollTo({
                top: chatContainerRef.current.scrollHeight,
                behavior: "smooth",
              });
            }
          }, 100);
        }, 1000);
      } else {
        alert("Enhancement failed. Please try again.");
      }
    } catch (error) {
      console.error("Try-On Pro Error:", error);
      addMessage(
        "⚠️ Sorry, enhancement failed. Please try again or use a different image.",
        "bot"
      );
    } finally {
      setIsTyping(false);
      setPrompt("");
    }
  };

  // Fixed Product Option handler - only updates selection state, no message
  const handleProductOption = (productId, option) => {
    setSelectedProductOptions((prev) => ({
      ...prev,
      [productId]: option,
    }));
  };

  const handleSendComment = async (img_url) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/comment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: storedUserId,
          img_url,
          comment: comment.trim(),
        }),
      });

      setPrompt(comment.trim());

      const contentType = response.headers.get("content-type");

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server returned an error:", errorText);
        return;
      }

      if (contentType && contentType.includes("application/json")) {
        setComment(""); // clear input
      } else {
        console.warn("Response not JSON. Status:", response.status);
        setComment("");
      }
    } catch (error) {
      console.error("Error sending comment:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && selectedOption && !isTyping) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const formatPrice = (price) => {
    return `₹${parseFloat(price).toLocaleString("en-IN")}`;
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
    setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
          top: chatContainerRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
    }, 100);
  };

  const renderMessage = (message) => {

    const formattedText = message.text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/_(.*?)_/g, "<em>$1</em>");

    return (
      <div
        key={message.id}
        className={`flex ${
          message.sender === "user" ? "justify-end" : "justify-start"
        }`}
      >
        <div
          className={`flex items-start space-x-2 max-w-[100%] ${
            message.sender === "user" ? "flex-row-reverse space-x-reverse" : ""
          }`}
        >
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
              message.sender === "user"
                ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                : "bg-gradient-to-r from-blue-500 to-indigo-500 text-white"
            }`}
          >
            {message.sender === "user" ? (
              <User size={14} />
            ) : (
              <ShoppingBag size={14} />
            )}
          </div>
          <div className="w-full max-w-full overflow-hidden">
            {/* Message Text */}
            {message.text &&
              (
              (
                <div
                  className={`px-3 py-2 rounded-lg text-sm break-words ${
                    message.sender === "user"
                      ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-br-sm"
                      : "bg-gray-100 text-gray-800 rounded-bl-sm"
                  }`}
                >
                  <div
                    className="whitespace-pre-wrap break-words"
                    dangerouslySetInnerHTML={{ __html: formattedText }}
                  />

                  {/* 🔥 NEW: Clarification Buttons */}
                  {message.metadata?.type === "clarification" &&
                    message.metadata?.options && (
                      <div className="flex gap-2 mt-3 flex-wrap">
                        {message.metadata.options.map((option, idx) => (
                          <button
                            key={idx}
                            onClick={async () => {
                              // Add user's response to chat
                              setMessages((prev) => [
                                ...prev,
                                {
                                  id: prev.length + 1,
                                  text: option,
                                  sender: "user",
                                  timestamp: new Date(),
                                },
                              ]);

                              setIsTyping(true);

                              // Check if user clicked "Yes"
                              const isYes =
                                option.toLowerCase().includes("yes") ||
                                option.toLowerCase().includes("right");

                              if (isYes && pendingClarification) {
                                // User confirmed the correction - use corrected query
                                addMessage(
                                  "Great! Let me find that for you.",
                                  "bot"
                                );

                                setTimeout(async () => {
                                  await performProductSearch(
                                    pendingClarification.parsedData,
                                    pendingClarification.correctedQuery
                                  );
                                  setPendingClarification(null);
                                  setIsTyping(false);
                                }, 500);
                              } else if (pendingClarification) {
                                // User rejected correction - use original query
                                addMessage(
                                  "Okay, searching with your original query.",
                                  "bot"
                                );

                                try {
                                  const parseRes = await axios.post(
                                    `${API_BASE_URL}/api/parse-fashion-query`,
                                    {
                                      query: pendingClarification.originalQuery,
                                      skipTypoCorrection: true,
                                    }
                                  );

                                  setTimeout(async () => {
                                    await performProductSearch(
                                      parseRes.data,
                                      pendingClarification.originalQuery
                                    );
                                    setPendingClarification(null);
                                    setIsTyping(false);
                                  }, 500);
                                } catch (err) {
                                  console.error("❌ Error:", err);
                                  addMessage(
                                    "⚠️ Something went wrong. Please try again.",
                                    "bot"
                                  );
                                  setPendingClarification(null);
                                  setIsTyping(false);
                                }
                              }
                            }}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                              idx === 0
                                ? "bg-white text-gray-800 hover:bg-gray-50 border border-gray-300 shadow-sm"
                                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                            }`}
                            disabled={isTyping}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              ))}

            {/* Product Display */}
            {message.products && message.products.length > 0 &&
              message.metadata !== "try-on-hit" &&
              message.metadata !== "enhanced-result" && (
                <div className="mt-2 space-y-2">
                  {/* Show products based on current count */}
                  {message.products
                    .slice(0, shownCounts[message.id] || 5)
                    .map((product, index) => (
                      <div
                        key={product.product_id || product.id || index}
                        className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm max-w-full"
                      >
                        <div className="flex space-x-3">
                          <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                            <img
                              src={product.all_images}
                              alt={product.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src =
                                  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMCAyMkg0NEwyNCA0NEgyMFYyMloiIGZpbGw9IiNEMUQ1REIiLz4KPC9zdmc+";
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-gray-900 truncate">
                              {product.name}
                            </h4>

                            {product.cloth_type && (
                              <div className="mt-1 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                <span className="mr-1">This cloth type is</span>
                                <span className="capitalize">{product.cloth_type}</span>
                              </div>
                            )}

                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                              {product.description}
                            </p>

                            <div className="flex items-center justify-between mt-2">
                              <span className="text-sm font-bold text-green-600">
                                {formatPrice(product.price)}
                              </span>
                            </div>

                            <div className="mt-2 flex justify-center">
                              <button
                                onClick={() => handleTryOn(product.product_id || product.id)}
                                className="text-white text-xs px-3 py-1 rounded-full transition-all duration-200 w-5/12 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 cursor-pointer"
                              >
                                TRY ON
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                  {/* Show More Button - Only shows if there are more products */}
                  {message.products.length > (shownCounts[message.id] || 5) && (
                    <div className="text-left">
                      <button
                        onClick={() => {
                          setShownCounts(prev => ({
                            ...prev,
                            [message.id]: Math.min(
                              (prev[message.id] || 5) + 5,
                              message.products.length
                            ),
                          }));
                        }}
                        className="text-blue-600 hover:text-blue-800 text-xs underline hover:no-underline transition-all duration-200"
                      >
                        Show More ({message.products.length - (shownCounts[message.id] || 5)} remaining)
                      </button>
                    </div>
                  )}
                </div>
            )}

            {message.products &&
              message.products.length > 0 &&
              message.metadata === "try-on-hit" && (
                <div className="relative mt-2 flex justify-center flex-col max-w-full overflow-hidden">
                  <img
                    src={message.products[0].all_images}
                    alt={message.products[0].name}
                    className="max-w-full h-auto rounded-lg shadow-lg"
                    onClick={() => openModal(message.products[0].all_images)}
                    onError={(e) => {
                      e.target.src =
                        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_3.jpg";
                    }}
                  />

                  {/* Pro Try On Button - only show if not clicked yet */}
                  {!tryOnClicked[message.products[0].id] && (
                    <>
                      <div className="w-full mt-4 px-2">
                        <textarea
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          placeholder="Enter your prompt for Try On Pro..."
                          className="w-full max-w-full p-3 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                          rows={2}
                        />
                      </div>
                      <div className="relative group">
                        <button
                          onClick={() => {
                            handleTryOnPro(message.products[0].product_id);
                            setTryOnClicked((prev) => ({
                              ...prev,
                              [message.products[0].id]: true,
                            }));
                          }}
                          className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-md transition duration-200 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-purple-500"
                        >
                          <span>Try On Pro</span>
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                        </button>

                        {/* Hover Tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap shadow-lg z-10">
                          Not satisfied with the results? Try Pro for even
                          better results.
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
                            <div className="border-4 border-transparent border-t-gray-900"></div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Heart Icon Overlay */}
                  <button
                    onClick={() =>
                      handleVote(
                        message.id,
                        !likedImages[message.id],
                        message.products[0].all_images,
                        "Nice dress!"
                      )
                    }
                    className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md"
                  >
                    <Heart
                      size={22}
                      className={
                        likedImages[message.id]
                          ? "text-pink-500 fill-pink-500"
                          : "text-gray-400"
                      }
                    />
                  </button>
                  {/* <button
                    onClick={(e) => handleShare(voteId, e)}
                    className="absolute top-14 right-3 bg-white rounded-full p-2 shadow-md"
                  >

                    <Share2 size={22} className="text-gray-400" />
                  </button> */}
                </div>
              )}

            {/* NEW: Add this block right after the try-on-hit block for enhanced results */}
            {message.products &&
              message.products.length > 0 &&
              message.metadata === "enhanced-result" && (
                <div className="relative mt-2 flex justify-center flex-col max-w-full overflow-hidden">
                  <img
                    src={message.products[0].all_images}
                    alt={message.products[0].name}
                    className="max-w-full h-auto rounded-lg shadow-lg"
                    onClick={() => openModal(message.products[0].all_images)}
                    onError={(e) => {
                      e.target.src =
                        "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMCAyMkg0NEwyNCA0NEgyMFYyMloiIGZpbGw9IiNEMUQ1REIiLz4KPC9zdmc+";
                    }}
                  />

                  {/* Enhanced Badge */}
                  <div className="absolute top-3 left-3 bg-green-500 text-white text-xs px-3 py-1 rounded-full font-semibold shadow-lg">
                    ✨ Enhanced
                  </div>

                  {/* Heart Icon Overlay */}
                  <button
                    onClick={() =>
                      handleVote(
                        message.id,
                        !likedImages[message.id],
                        message.products[0].all_images,
                        "Nice enhanced result!"
                      )
                    }
                    className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md"
                  >
                    <Heart
                      size={22}
                      className={
                        likedImages[message.id]
                          ? "text-pink-500 fill-pink-500"
                          : "text-gray-400"
                      }
                    />
                  </button>
                  {/* <button
                    onClick={(e) => handleShare(voteId, e)}
                    className="absolute top-14 right-3 bg-white rounded-full p-2 shadow-md"
                  >
                    <Share2 size={22} className="text-gray-400" />
                  </button> */}
                </div>
              )}

            <div
              className={`text-xs text-gray-500 mt-1 ${
                message.sender === "user" ? "text-right" : ""
              }`}
            >
              {formatTime(message.timestamp)}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 w-[90vw] sm:w-[420px] max-w-md h-[85vh] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col z-50 animate-in slide-in-from-bottom-5 duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-9 h-9 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <ShoppingBag size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-base">Cléora AI</h3>
                <p className="text-xs opacity-90">Your Fashion Assistant</p>
              </div>
            </div>
            <button
              onClick={toggleChat}
              className="hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages Container */}
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-3 custom-scrollbar"
          >
            {messages.map(renderMessage)}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-2">
                  <div className="w-7 h-7 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-full flex items-center justify-center flex-shrink-0">
                    <ShoppingBag size={14} />
                  </div>
                  <div className="bg-gray-100 px-3 py-2 rounded-lg rounded-bl-sm">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4 bg-gray-50 rounded-b-2xl">
            {/* Options Display */}
            {showOptions &&
              messages.length > 0 &&
              messages[messages.length - 1].options && (
                <div className="mb-3">
                  <div className="flex flex-wrap gap-2">
                    {messages[messages.length - 1].options.map(
                      (option, index) => (
                        <button
                          key={index}
                          onClick={() => handleOptionSelect(option)}
                          className={`px-3 py-2 rounded-lg text-sm border transition-all duration-200 ${
                            selectedOption === option
                              ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                              : "bg-white text-gray-700 hover:bg-blue-50"
                          }`}
                          disabled={isTyping}
                        >
                          {option}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

            {/* Input + Send */}
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Type a message..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
                disabled={isTyping}
              />
              <button
                onClick={handleSendMessage}
                disabled={(!inputMessage.trim() && !selectedOption) || isTyping}
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg px-4 py-2 transition-all duration-200 shadow"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Chat Button */}
      <button
        onClick={toggleChat}
        className={`fixed bottom-4 right-4 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 z-50 ${
          isOpen
            ? "bg-gray-600 hover:bg-gray-700 transform rotate-0"
            : "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transform hover:scale-110"
        }`}
      >
        {isOpen ? (
          <X size={24} className="text-white" />
        ) : (
          <MessageCircle size={24} className="text-white" />
        )}
      </button>

      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <img src={previewImage} alt="Preview" />
            <button className="modal-close" onClick={closeModal}>
              <X size={20} strokeWidth={5} className="text-black " />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default CléoraAI;

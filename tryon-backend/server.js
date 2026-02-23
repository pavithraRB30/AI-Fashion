const express = require("express");
const cors = require("cors");
const axios = require("axios");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { ApifyClient } = require("apify-client");

const FormData = require("form-data");
const uploadFile = multer({ dest: "uploads/" });

require("dotenv").config(); // Load .env variables

const client = new ApifyClient({ token: process.env.APIFY_KEY });
const bcrypt = require("bcrypt");

const imgUrl = "https://static.zara.net/assets/public/...jpg";
const localPath = "cloth.jpg";

const repository = require("./repository/repository");
const {
  validateRegisterPayload,
  validateLoginPayload,
} = require("./middleware/validatePayload");
const { comment } = require("postcss");
// const { generateToken } = require("./utils/jwt");

const app = express();
app.use(cors());
app.use(express.json());

// ========== 📌 Count File Setup ==========
const countFile = "tryOnCount.json";
let tryOnCount = 0;
const BASE_URL = process.env.BASE_URL; // Accessing the URL from .env file
// Load count from file on server start
if (fs.existsSync(countFile)) {
  const data = fs.readFileSync(countFile, "utf-8");
  tryOnCount = JSON.parse(data).count || 0;
} else {
  fs.writeFileSync(countFile, JSON.stringify({ count: 0 }));
}

// Save updated count to file
// function saveCount() {
//   fs.writeFileSync(countFile, JSON.stringify({ count: tryOnCount }));
// }

// ========== 📌 Try-On API ==========
// app.post("/api/try-on", async (req, res) => {
//   try {
// tryOnCount++;
// saveCount(); // Save count to file

//     const response = await axios.post(
//       `${process.env.TRYON_API_BASE_URL}/try-on`,
//       req.body,
//       {
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/json",
//           "X-API-KEY": process.env.TRYON_API_BASE_URL,
//         },
//       }
//     );
//     const totalCredits = process.env.totalCredits;
//     const remainingCredits = totalCredits - tryOnCount;
//     res.json({ ...response.data, remainingCredits });
//   } catch (err) {
//     res.status(500).json({ error: err.response?.data || err.message });
//   }
// });

// =====Try-on API =====
// app.post(
//   "/api/try-on",
//   uploadFile.fields([
//     { name: "person_image", maxCount: 1 },
//     { name: "cloth_image", maxCount: 1 }, // only the file, URL is handled separately
//   ]),
//   async (req, res) => {
//     try {
//       const { clothing_option, cloth_image_link, userId , } = req.body;

//       console.log("userIdddd",userId);

//       const personImage = req.files["person_image"]?.[0];
//       const clothImage = req.files["cloth_image"]?.[0];

//       // Validate: one person image + one of clothImage OR cloth_image_link must exist
//       if (!personImage || (!clothImage && !cloth_image_link)) {
//         return res.status(400).json({ message: "Missing required images." });
//       }

//       const formData = new FormData();
//       formData.append("clothing_option", clothing_option);
//       formData.append("person_image", fs.createReadStream(personImage.path));

//       if (clothImage) {
//         formData.append("cloth_image", fs.createReadStream(clothImage.path));
//       } else {
//         formData.append("cloth_image_link", cloth_image_link); // string
//       }

//       // Call the external try-on API
//       const response = await axios.post(
//         "https://tryon.redblox.io/try-on",
//         formData,
//         {
//           headers: formData.getHeaders(),
//         }
//       );

//       fs.unlinkSync(personImage.path);
//       if (clothImage) {
//         fs.unlinkSync(clothImage.path);
//       }

//       if (response.status === 200) {
//          const img_url = response.data.URL;

//          const is_liked = null;
//          const comment = null;
//          console.log("img_url",img_url, is_liked, comment);

//        await repository.insertVote(userId, is_liked, img_url, comment);

//        console.log("islikkk",is_liked, comment);

//         return res.json({
//           message: "Try-on successful",
//           url: img_url
//             // response.data.URL || "https://yourdomain.com/static/fallback.jpg",
//         });
//       } else {
//         return res.status(500).json({ error: "Try-on API failed." });
//       }
//     } catch (err) {
//       console.error(err.message);
//       return res.status(500).json({ error: err.message });
//     }
//   }
// );

const downloadImage = async (url, outputPath) => {
  const response = await axios.get(url, { responseType: "stream" });
  const writer = fs.createWriteStream(outputPath);
  response.data.pipe(writer);
  return new Promise((resolve, reject) => {
    writer.on("finish", resolve);
    writer.on("error", reject);
  });
};

app.post(
  "/api/try-on",
  uploadFile.fields([
    { name: "person_image", maxCount: 1 },
    { name: "cloth_image", maxCount: 1 },
    { name: "upper_cloth_image", maxCount: 1 },
    { name: "lower_cloth_image", maxCount: 1 },
  ]),
  async (req, res) => {
    console.log("🔥 /api/try-on triggered");
    let tempFiles = [];

    try {
      const {
        clothing_option,
        cloth_image_link,
        person_image_link,
        upper_cloth_image_link,
        lower_cloth_image_link,
        userId,
        lengthType,
        user_query,
        productId
      } = req.body;

      console.log("📦 Request body:", {
        clothing_option,
        userId,
        hasPersonImageLink: !!person_image_link,
        hasClothImageLink: !!cloth_image_link,
        hasUpperClothImageLink: !!upper_cloth_image_link,
        hasLowerClothImageLink: !!lower_cloth_image_link,
      });

      const personImage = req.files["person_image"]?.[0];
      const clothImage = req.files["cloth_image"]?.[0];
      const upperClothImage = req.files["upper_cloth_image"]?.[0];
      const lowerClothImage = req.files["lower_cloth_image"]?.[0];

      if (!personImage && !person_image_link) {
        return res.status(400).json({ message: "Missing person image or link." });
      }
      if (!clothImage && !cloth_image_link && clothing_option !== "combo") {
        return res.status(400).json({ message: "Missing clothing image or link." });
      }

      const formData = new FormData();

      // Map clothing options to API expected values
      const clothingOptionMap = {
        full: "Dresses",
        combo: "Combo",
        upper: "Upper-body",
        lower: "Lower-body",
      };
      formData.append("clothing_option", clothingOptionMap[clothing_option] || "Dresses");

      // Add optional parameters with defaults
      if (lengthType) formData.append("lengthtype", lengthType);

      // Add default values for optional parameters
      formData.append("preserve_face", "true");
      formData.append("protect_hair", "true");

      // Helper function to download image with proper headers
      const downloadImageWithHeaders = async (url, filepath) => {
        const response = await axios({
          method: 'GET',
          url: url,
          responseType: 'stream',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Referer': new URL(url).origin,
            'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8',
          },
          timeout: 30000,
        });

        const writer = fs.createWriteStream(filepath);
        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
          writer.on('finish', resolve);
          writer.on('error', reject);
        });
      };

      // Handle person image - DOWNLOAD IF LINK, USE FILE IF UPLOADED
      if (person_image_link) {
        console.log("📥 Downloading person image from:", person_image_link);
        const tempPath = path.join("uploads", `person_${Date.now()}.jpg`);
        try {
          await downloadImageWithHeaders(person_image_link, tempPath);
          formData.append("person_image", fs.createReadStream(tempPath));
          tempFiles.push(tempPath);
          console.log("✅ Person image downloaded successfully");
        } catch (downloadErr) {
          console.error("❌ Failed to download person image:", downloadErr.message);
          throw new Error(`Failed to download person image: ${downloadErr.message}`);
        }
      } else if (personImage) {
        console.log("✅ Using uploaded person_image file");
        formData.append("person_image", fs.createReadStream(personImage.path));
        tempFiles.push(personImage.path);
      }

      if (clothing_option === "combo") {
        // Combo: upper + lower
        if (!upperClothImage && !upper_cloth_image_link) {
          return res.status(400).json({ message: "Missing upper clothing for combo." });
        }
        if (!lowerClothImage && !lower_cloth_image_link) {
          return res.status(400).json({ message: "Missing lower clothing for combo." });
        }

        // Upper cloth - download if link
        if (upper_cloth_image_link) {
          console.log("📥 Downloading upper cloth image from:", upper_cloth_image_link);
          const tempPath = path.join("uploads", `upper_${Date.now()}.jpg`);
          try {
            await downloadImageWithHeaders(upper_cloth_image_link, tempPath);
            formData.append("upper_cloth_image", fs.createReadStream(tempPath));
            tempFiles.push(tempPath);
          } catch (downloadErr) {
            throw new Error(`Failed to download upper cloth image: ${downloadErr.message}`);
          }
        } else if (upperClothImage) {
          formData.append("upper_cloth_image", fs.createReadStream(upperClothImage.path));
          tempFiles.push(upperClothImage.path);
        }

        // Lower cloth - download if link
        if (lower_cloth_image_link) {
          console.log("📥 Downloading lower cloth image from:", lower_cloth_image_link);
          const tempPath = path.join("uploads", `lower_${Date.now()}.jpg`);
          try {
            await downloadImageWithHeaders(lower_cloth_image_link, tempPath);
            formData.append("lower_cloth_image", fs.createReadStream(tempPath));
            tempFiles.push(tempPath);
          } catch (downloadErr) {
            throw new Error(`Failed to download lower cloth image: ${downloadErr.message}`);
          }
        } else if (lowerClothImage) {
          formData.append("lower_cloth_image", fs.createReadStream(lowerClothImage.path));
          tempFiles.push(lowerClothImage.path);
        }
      } else {
        // Single clothing - download if link
        if (cloth_image_link) {
          console.log("📥 Downloading cloth image from:", cloth_image_link);
          const tempPath = path.join("uploads", `cloth_${Date.now()}.jpg`);
          try {
            await downloadImageWithHeaders(cloth_image_link, tempPath);
            formData.append("cloth_image", fs.createReadStream(tempPath));
            tempFiles.push(tempPath);
            console.log("✅ Cloth image downloaded successfully");
          } catch (downloadErr) {
            console.error("❌ Failed to download cloth image:", downloadErr.message);
            throw new Error(`Failed to download cloth image: ${downloadErr.message}`);
          }
        } else if (clothImage) {
          console.log("✅ Using uploaded cloth_image file");
          formData.append("cloth_image", fs.createReadStream(clothImage.path));
          tempFiles.push(clothImage.path);
        }
      }

      console.log("🟡 Calling VTryOn API with formData...");

      // ⚠️ CRITICAL: Add your API key here if required
      const API_KEY = process.env.VTRYON_API_KEY; // Add this to your .env file

      const headers = {
        ...formData.getHeaders(),
        // Add authentication if required
        // 'Authorization': `Bearer ${API_KEY}`,
        // 'X-API-Key': API_KEY,
      };

      // Call VTryOn API
      const response = await axios.post("https://vtryon.redblox.io/tryon", formData, {
        headers,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 120000, // 2 minutes timeout
      });

      console.log("✅ VTryOn API response status:", response.status);
      console.log("📦 VTryOn API response data:", response.data);

      // Cleanup temp files immediately after API call
      const cleanupFiles = () => {
        tempFiles.forEach((file) => {
          try {
            if (fs.existsSync(file)) {
              fs.unlinkSync(file);
              console.log("🗑️ Cleaned up:", file);
            }
          } catch (cleanupErr) {
            console.warn("⚠️ Cleanup warning:", cleanupErr.message);
          }
        });
      };

      cleanupFiles();

      // Handle response based on API response structure
      if (response.status === 200) {
        // The API might return URL in different formats
        const img_url = response.data?.URL || response.data?.url || response.data?.image_url || response.data;

        if (typeof img_url === 'string' && img_url.startsWith('http')) {
          // Optional DB insert
          try {
            await repository.insertVote({
              userId: userId,
              productId: productId || null,
              img_url: img_url,
              like: null,
              comment: null,
              user_query: user_query || null,
              prompt: null
            });
          } catch (dbErr) {
            console.warn("⚠️ DB insert failed:", dbErr.message);
          }

          return res.json({ message: "Try-on successful", url: img_url });
        } else {
          console.error("❌ Unexpected response format:", response.data);
          return res.status(500).json({
            message: "Try-on API returned unexpected format.",
            data: response.data
          });
        }
      } else {
        return res.status(500).json({ message: "Try-on API failed to return image." });
      }
    } catch (err) {
      // Cleanup temp files on error
      tempFiles.forEach((file) => {
        try {
          if (fs.existsSync(file)) {
            fs.unlinkSync(file);
            console.log("🗑️ Cleaned up (error):", file);
          }
        } catch (cleanupErr) {
          console.warn("⚠️ Cleanup warning:", cleanupErr.message);
        }
      });

      console.error("❌ Try-on API error:", {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        headers: err.response?.headers,
        data: err.response?.data,
        url: err.config?.url,
      });

      // Special handling for 403 errors
      if (err.response?.status === 403) {
        return res.status(403).json({
          message: "Authentication failed with VTryOn API. Please check API credentials.",
          details: "The VTryOn service denied access. This usually means missing or invalid API key.",
          hint: "Contact VTryOn support or check your API key configuration."
        });
      }

      let details;
      try {
        details = typeof err.response?.data === "object"
          ? JSON.stringify(err.response.data)
          : err.response?.data || err.message;
      } catch (jsonErr) {
        details = err.message;
      }

      return res.status(err.response?.status || 500).json({
        message: `Request failed with status code ${err.response?.status || 500}`,
        details,
      });
    }
  }
);

app.get("/api/try-on-count", (req, res) => {
  const totalCredits = process.env.totalCredits;
  const remainingCredits = totalCredits - tryOnCount;
  res.json({ tryOnCount, remainingCredits });
});

// ========== 📌 File Upload Setup ==========
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, filename);
  },
});

const upload = multer({ storage });

app.post("/api/upload", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const fileUrl = `${BASE_URL}/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

// ===========Register API============
app.post("/api/register", async (req, res) => {
  const { fullName, number, email, password } = req.body;

  try {
    // Validate input
    validateRegisterPayload(req.body);

    // Check if email already exists
    const users = await repository.getUserByEmail(email);
    if (users.length > 0) {
      return res
        .status(409)
        .json({ message: "Email already exists", status: "Failure" });
    }

    // Create new user
    const result = await repository.createUser({ fullName, number, email, password });
    const newUser = await repository.getUserByEmail(email);

    // Assuming createUser returns insert result with insertId
    return res.status(201).json({
      message: "User registered successfully",
      status: "Success",
      userId: result.insertId,
      isAdmin: newUser[0].is_admin,
      isDelete: newUser[0].is_delete
    });
  } catch (err) {
    console.error(err);

    // Handle duplicate email error (MySQL error code 1062)
    if (err.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ message: "Email already exists", status: "Failure" });
    }

    return res.status(500).json({ message: err.message, status: "Failure" });
  }
});

// ===========Login API============
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    validateLoginPayload(req.body);

    const users = await repository.getUserByEmail(email);

    if (!users.length) {
      return res
        .status(401)
        .json({ message: "Invalid email or password", status: "Failure" });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "Invalid Password", status: "Failure" });
    }

    // const generatToken = generateToken(user);

    return res.status(200).json({
      message: "Login successful",
      status: "Success",
      // token: generatToken,
      userdetails: {
        userId: user.id,
        email: user.email,
        name: user.fullName,
        isAdmin: user.is_admin,
        isDelete: user.is_delete
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message, status: "Failure" });
  }
});

// ===== Reset Password =====

app.post("/api/reset-password", async (req, res) => {
  const { email, newPassword } = req.body;

  if (!email || !newPassword) {
    return res
      .status(400)
      .json({ message: "All fields are required", status: "Failure" });
  }

  try {
    const users = await repository.getUserByEmail(email);
    if (!users.length) {
      return res
        .status(404)
        .json({ message: "Email not found", status: "Failure" });
    }

    await repository.updatePasswordByEmail(email, newPassword);
    return res
      .status(200)
      .json({ message: "Password updated successfully", status: "Success" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message, status: "Failure" });
  }
});

// ========= Like/Dislike API =========
// app.post("/api/vote", async (req, res) => {
//   const { userId, like, img_url, comment } = req.body;

//   if (!userId || typeof like !== "boolean" || !img_url) {
//     return res.status(400).json({
//       message: "All fields are required",
//       status: "Failure",
//     });
//   }

//   try {
//     const existingVote = await repository.getVoteByUserAndImage(
//       userId,
//       img_url
//     );

//     if (existingVote.length === 0) {
//       await repository.insertVote(userId, like, img_url, comment || "");
//       return res.status(201).json({
//         message: like ? "Liked successfully" : "Disliked successfully",
//         status: "Success",
//         vote: like,
//         comment: "Comment",
//       });
//     }

//     const previousLikeStatus = existingVote[0].is_liked == 1;

//     if (previousLikeStatus === like && !comment) {
//       await repository.deleteVote(userId, img_url);
//       return res.status(200).json({
//         message: `Removed ${like ? "like" : "dislike"}`,
//         status: "Success",
//         vote: null,
//       });
//     }

//     await repository.updateVote(userId, like, img_url, comment || "");
//     return res.status(200).json({
//       message: like ? "Liked successfully" : "Disliked successfully",
//       status: "Success",
//       comment: "Comment",
//       vote: like,
//     });
//   } catch (error) {
//     console.error("Vote Error:", error);
//     return res.status(500).json({
//       message: "Server error",
//       status: "Failure",
//     });
//   }
// });

// app.post("/api/vote", async (req, res) => {
//   const { userId, like, img_url, comment } = req.body;

//   if (!userId || typeof like !== "boolean" || !img_url) {
//     return res.status(400).json({
//       message: "All fields are required",
//       status: "Failure",
//     });
//   }

//   try {
//     const existingVote = await repository.getVoteByUserAndImage(userId, img_url);

//     if (existingVote.length === 0) {
//       // No existing vote — insert new
//       await repository.insertVote(userId, like, img_url, comment || "");
//       return res.status(201).json({
//         message: like ? "Liked successfully" : "Disliked successfully",
//         status: "Success",
//         vote: like,
//         comment: comment || "",
//       });
//     }

//     const previousLike = existingVote[0].is_liked === 1;
//     const previousComment = existingVote[0].comment || "";

//     // If vote and comment are the same — delete vote (toggle off)
//     const isSameVote = previousLike === like;
//     const isSameComment = previousComment.trim() === (comment || "").trim();

//     if (isSameVote && isSameComment) {
//       await repository.deleteVote(userId, img_url);
//       return res.status(200).json({
//         message: `Removed ${like ? "like" : "dislike"}`,
//         status: "Success",
//         vote: null,
//       });
//     }

//     await repository.updateVote(userId, like, img_url);
//     return res.status(200).json({
//       message: like ? "Liked successfully" : "Disliked successfully",
//       status: "Success",
//       vote: like,
//     });

//     // Else update the vote (like/dislike or comment)
//     await repository.updateComment(userId, like, img_url, comment || "");
//     return res.status(200).json({
//       message: like ? "Liked successfully" : "Disliked successfully",
//       status: "Success",
//       vote: like,
//       comment: comment || "",
//     });

//   } catch (error) {
//     console.error("Vote Error:", error);
//     return res.status(500).json({
//       message: "Server error",
//       status: "Failure",
//     });
//   }
// });

// app.post("/api/vote", async (req, res) => {
//   const { userId, like, img_url, comment } = req.body;

//   if (!userId || typeof like !== "boolean" || !img_url) {
//     return res.status(400).json({
//       message: "All fields are required",
//       status: "Failure",
//     });
//   }

//   try {
//     const existingVote = await repository.getVoteByUserAndImage(userId, img_url);

//     if (existingVote.length === 0) {
//       // No existing vote — insert new
//       await repository.insertVote(userId, like, img_url, comment || "");
//       return res.status(201).json({
//         message: like ? "Liked successfully" : "Disliked successfully",
//         status: "Success",
//         vote: like,
//         comment: comment || "",
//       });
//     }

//     const previousLike = existingVote[0].is_liked === 1;
//     const previousComment = existingVote[0].comment || "";

//     // If vote and comment are the same — delete vote
//     const isSameVote = previousLike === like;
//     const isSameComment = previousComment.trim() === (comment || "").trim();

//     console.log("isSameComment",isSameComment);

//     if (isSameVote && isSameComment) {
//       await repository.deleteVote(userId, img_url);
//       return res.status(200).json({
//         message: `Removed ${like ? "like" : "dislike"}`,
//         status: "Success",
//         vote: null,
//       });
//     }

//     // Update both vote and comment
//     await repository.updateVote(userId, like, img_url);

//     await repository.updateComment(userId, like, img_url, comment || "");
//     console.log("comment",comment);

//     return res.status(200).json({
//       message: like ? "Liked successfully" : "Disliked successfully",
//       status: "Success",
//       vote: like,
//       comment: comment || "",
//     });

//   } catch (error) {
//     console.error("Vote Error:", error);
//     return res.status(500).json({
//       message: "Server error",
//       status: "Failure",
//     });
//   }
// });

app.post("/api/vote", async (req, res) => {
  const { userId, like, img_url, comment } = req.body;

  if (!userId || typeof like !== "boolean" || !img_url) {
    return res.status(400).json({
      message: "All fields are required",
      status: "Failure",
    });
  }

  try {
    const existingVote = await repository.getVoteByUserAndImage(userId, img_url);

    // 🆕 No record found → insert new
    if (existingVote.length === 0) {
      await repository.insertVote({
        userId,
        productId: null,
        img_url,
        like,
        comment: comment || "",
        user_query: null,
        prompt: null,
      });

      return res.status(201).json({
        message: like ? "Liked successfully" : "Disliked successfully",
        status: "Success",
        vote: like,
      });
    }

    const currentLikeValue = existingVote[0].is_liked;

    // ✅ Same choice clicked again → remove (optional)
    if ((like && currentLikeValue === 1) || (!like && currentLikeValue === 0)) {
      await repository.deleteVote(userId, img_url);
      return res.status(200).json({
        message: like ? "Like removed" : "Dislike removed",
        status: "Success",
        vote: null,
      });
    }

    // ✅ Different choice → update (switch like <-> dislike)
    await repository.updateVote(userId, like, img_url);

    return res.status(200).json({
      message: like ? "Liked successfully" : "Disliked successfully",
      status: "Success",
      vote: like,
    });
  } catch (error) {
    console.error("Vote Error:", error);
    return res.status(500).json({
      message: "Server error",
      status: "Failure",
    });
  }
});

app.post("/api/comment", async (req, res) => {
  console.log(":req", req);

  const { userId, img_url, comment } = req.body;

  console.log("userId", userId);

  console.log("userIdcomment", userId, img_url, comment);

  if (!userId || !img_url) {
    return res.status(400).json({
      message: "userId and img_url are required",
      status: "Failure",
    });
  }

  try {
    const existingVote = await repository.getVoteByUserAndImage(
      userId,
      img_url
    );

    if (existingVote.length === 0) {
      await repository.insertVote(userId, false, img_url, comment || "");
      console.log("userIdpost", userId);
    } else {
      await repository.updateComment(userId, img_url, comment || "");
    }

    return res.status(200).json({
      message: "Comment Created",
      status: "Success",
      comment,
    });
  } catch (error) {
    console.error("Comment Error:", error);
    res.status(500).json({
      message: "Server error",
      status: "Failure",
    });
  }
});

app.get("/api/comment/:userId", async (req, res) => {
  console.log("req", req);

  const { userId } = req.params;

  try {
    const votes = await repository.getVotesByUser(userId);
    console.log("votes");

    const comments = votes
      .filter((v) => v.comment && v.comment.trim() !== "")
      .map((v) => ({
        img_url: v.img_url,
        comment: v.comment,
      }));

    res.status(200).json({ comments });
  } catch (error) {
    console.error("Fetch Comments Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/vote/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const likedVotes = await repository.getVotesByUser(userId); // is_liked = 1
    likedVotes.sort((a, b) => new Date(a.created_at) - new Date(b.created_at)); // ASC

    console.log("likedVoteslikedVotes", likedVotes);

    res.status(200).json({
      liked: likedVotes,
    });
  } catch (error) {
    console.error("Fetch Votes Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/vote/:voteId
app.get('/api/votes/:voteId', async (req, res) => {
  const { voteId } = req.params;

  if (!voteId || isNaN(voteId)) {
    return res.status(400).json({ error: 'Invalid voteId' });
  }
  
  try {
    const dataArray = await repository.getVoteWithProduct(voteId);

    if (!dataArray || dataArray.length === 0) {
      return res.status(404).json({ error: 'Vote not found' });
    }

    const data = dataArray[0]; // first row

    return res.json({
      voteId: data.vote_id,
      imgUrl: data.img_url,
      product: data.product_id
        ? {
            id: data.product_id,
            name: data.name,
            description: data.description,
            size: data.size_variants,
            price: data.price,
            color: data.colors,
          }
        : null, // allow product to be null
    });
  } catch (err) {
    console.error('❌ Error fetching vote with product:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});





app.delete("/api/vote", async (req, res) => {
  const { userId, img_url } = req.body;

  if (!userId || !img_url) {
    return res.status(400).json({ message: "Missing userId or img_url" });
  }

  try {
    await repository.deletePhoto(userId, img_url);
    res.status(200).json({ message: "Vote deleted successfully" });
  } catch (error) {
    console.error("Delete Vote Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is working!' });
});

// app.post("/api/user-details", upload.single("image"), async (req, res) => {
//   try {
//     const {
//       userId,
//       name,
//       age,
//       gender,
//       chest_in,
//       waist_in,
//       lower_waist_in,
//       hip_in,
//       inseam_in,
//     } = req.body;

//     // multer gives file info in req.file
//     // const image = req.file ? req.file.filename : "https://t3.ftcdn.net/jpg/02/99/04/20/360_F_299042079_vGBD7wIlSeNl7vOevWHiL93G4koMM967.jpg";

//     const truOnUserProfileUrl = "https://vtryon.redblox.io/user_profile_url";
//     let image = null;

//     const formData = new FormData();

//     if (req.file) {
//       // If new image uploaded
//       formData.append("person_image", fs.createReadStream(req.file.path));
//     }

//     // ✅ Call external API only if file is uploaded
//     if (req.file) {
//       const userProfileResponse = await axios.post(truOnUserProfileUrl, formData, {
//         headers: formData.getHeaders(),
//         maxContentLength: Infinity,
//         maxBodyLength: Infinity,
//       });

//       const { Status_code, URL, status } = userProfileResponse.data;

//       if (Status_code === 200 && URL) {
//         console.log("✅ Profile Upload Success:", status);
//         image = URL;
//       } else {
//         return res.status(400).json({
//           message: "Profile upload failed",
//           status: "Failure",
//           details: userProfileResponse.data,
//         });
//       }
//     }

//     // check if user details already exist
//     const existingDetails = await repository.getUserDetailsByUserId(userId);

//     if (!existingDetails || existingDetails.length === 0) {
//       // Insert
//       await repository.insertUserDetails(
//         userId,
//         name,
//         age,
//         gender,
//         chest_in,
//         waist_in,
//         lower_waist_in,
//         hip_in,
//         inseam_in,
//         image
//       );

//       return res.status(201).json({
//         message: "User details created successfully",
//         status: "Success",
//         image
//       });
//     } else {
//       // Update
//       const image = req.file ? req.file.filename : existingDetails[0].image || "photo-1633332755192-727a05c4013d.jpeg";
//       await repository.updateUserDetails(
//         userId,
//         name,
//         age,
//         gender,
//         chest_in,
//         waist_in,
//         lower_waist_in,
//         hip_in,
//         inseam_in,
//         image
//       );

//       return res.status(200).json({
//         message: "User details updated successfully",
//         status: "Success",
//         image: image,
//       });
//     }
//   } catch (error) {
//     console.error("User Details Error:", error);
//     res.status(500).json({
//       message: "Server error",
//       status: "Failure",
//     });
//   }
// });

app.post("/api/user-details", upload.single("image"), async (req, res) => {
  try {
    const {
      userId,
      name,
      age,
      gender,
      chest_in,
      waist_in,
      lower_waist_in,
      hip_in,
      inseam_in,
      image,
    } = req.body;

    const personImage = req.file;

    const formData = new FormData();

    if (personImage) {
      formData.append("person_image", fs.createReadStream(personImage.path));
    } else if (image) {
      formData.append("image", image);
    } else {
      return res
        .status(400)
        .json({ message: "Missing person image or link.", status: "Failure" });
    }

    const truOnUserProfileUrl = "https://vtryon.redblox.io/user_profile_url";
    const userProfileResponse = await axios.post(truOnUserProfileUrl, formData, {
      headers: formData.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    console.log("userProfileResponse....", userProfileResponse.data);

    let finalImage = null;
    if (userProfileResponse.status === 200 && userProfileResponse.data?.URL) {
      finalImage = userProfileResponse.data.URL;
    } else {
      return res.status(400).json({
        message: "Profile upload failed",
        status: "Failure",
        details: userProfileResponse.data,
      });
    }

    const existingDetails = await repository.getUserDetailsByUserId(userId);

    if (!existingDetails || existingDetails.length === 0) {
      // Insert
      await repository.insertUserDetails(
        userId,
        name,
        age,
        gender,
        chest_in,
        waist_in,
        lower_waist_in,
        hip_in,
        inseam_in,
        finalImage
      );

      return res.status(201).json({
        message: "User details created successfully",
        status: "Success",
        image: finalImage,
      });
    } else {
      const imageToUse =
        finalImage || existingDetails[0].image || "photo-1633332755192-727a05c4013d.jpeg";

      await repository.updateUserDetails(
        userId,
        name,
        age,
        gender,
        chest_in,
        waist_in,
        lower_waist_in,
        hip_in,
        inseam_in,
        imageToUse
      );

      return res.status(200).json({
        message: "User details updated successfully",
        status: "Success",
        image: imageToUse,
      });
    }
  } catch (error) {
    console.error("❌ User Details Error:", error.message);
    res.status(500).json({
      message: "Server error",
      status: "Failure",
    });
  } finally {
    // ✅ Cleanup temp file if uploaded
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupErr) {
        console.warn("Cleanup warning:", cleanupErr.message);
      }
    }
  }
});

app.put("/api/user-profile-image", upload.single("image"), async (req, res) => {
  try {
    const { userId } = req.body;
    const personImage = req.file;

    if (!userId || !personImage) {
      return res.status(400).json({
        message: "User ID and image are required",
        status: "Failure",
      });
    }

    const formData = new FormData();
    formData.append("person_image", fs.createReadStream(personImage.path));

    const truOnUserProfileUrl = "https://vtryon.redblox.io/user_profile_url";
    const userProfileResponse = await axios.post(truOnUserProfileUrl, formData, {
      headers: formData.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    let finalImage = null;
    if (userProfileResponse.status === 200 && userProfileResponse.data?.URL) {
      finalImage = userProfileResponse.data.URL;
    } else {
      return res.status(400).json({
        message: "Profile upload failed",
        status: "Failure",
        details: userProfileResponse.data,
      });
    }

    const existingDetails = await repository.getUserDetailsByUserId(userId);
    const userExists = existingDetails && Array.isArray(existingDetails) && existingDetails.length > 0;

    if (!userExists) {
      // Create new record if user doesn't exist
      await repository.createUserWithImage(userId, finalImage);
    } else {
      // Update existing record
      await repository.updateUserImage(userId, finalImage);
    }

    // Fetch the updated/created user details to return
    const updatedDetails = await repository.getUserDetailsByUserId(userId);
    const userData = Array.isArray(updatedDetails) ? updatedDetails[0] : updatedDetails;

    return res.status(200).json({
      message: userExists ? "User image updated successfully" : "User created successfully",
      status: "Success",
      image: finalImage,
      userData: userData
    });
  } catch (error) {
    console.error("Image Update Error:", error);
    res.status(500).json({
      message: "Server error",
      status: "Failure",
    });
  } finally {
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupErr) {
        console.warn("Cleanup warning:", cleanupErr.message);
      }
    }
  }
});

// app.get("/api/user-details/:userId", async(req, res) => {
//   try {
//     const { userId } = req.params;
//     if (!userId) {
//       return res.status(400).json({
//         message: "User ID is required",
//         status: "Failure",
//       });
//     }

//     const userDetails = await repository.getUserDetailsByUserId(userId);

//     return res.status(200).json({
//         message: "User details fetched successfully",
//         status: "Success",
//         userDetails: userDetails
//       });

//   } catch (error) {
//     console.error("Get User Details Error:", error);
//     res.status(500).json({
//       message: "Server error",
//       status: "Failure",
//     });
//   }
// })

app.post("/api/collect-user-details", upload.single("image"), async (req, res) => {
  try {
    const {
      userId,
      age,
      gender,
      bodyType,
      chest,
      waist,
      hips,
      goals,   // could be array/string
      style,   // personal_style
      image,
    } = req.body;

    const personImage = req.file;
    const formData = new FormData();

    // ✅ Attach image
    if (personImage) {
      formData.append("person_image", fs.createReadStream(personImage.path));
    } else if (image) {
      formData.append("image", image);
    }

    // ✅ External API call
    const truOnUserProfileUrl = "https://vtryon.redblox.io/user_profile_url";
    let userProfileResponse;
    try {
      userProfileResponse = await axios.post(truOnUserProfileUrl, formData, {
        headers: formData.getHeaders(),
        timeout: 20000, // prevent hanging forever
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      });
    } catch (uploadErr) {
      console.error("❌ Upload error:", uploadErr.message);
      return res.status(500).json({
        message: "Error uploading to TryOn API",
        status: "Failure",
        error: uploadErr.message,
      });
    }

    console.log("userProfileResponse:", userProfileResponse.data);

    // ✅ Handle upload result
    let finalImage = null;
    if (userProfileResponse.status === 200 && userProfileResponse.data?.URL) {
      finalImage = userProfileResponse.data.URL;
    } else {
      return res.status(400).json({
        message: "Profile upload failed",
        status: "Failure",
        details: userProfileResponse.data,
      });
    }

    // ✅ Ensure goals is JSON string if array
    let goalsData = goals;
    if (Array.isArray(goals)) {
      goalsData = JSON.stringify(goals);
    } else if (typeof goals === "string") {
      try {
        JSON.parse(goals); // already JSON
      } catch {
        goalsData = JSON.stringify(goals.split(",")); // fallback
      }
    }

    // ✅ Check if user already has details
    const existingDetails = await repository.getCollectUserDetailsByUserId(userId);

    if (!existingDetails || existingDetails.length === 0) {
      await repository.insertCollectUserDetails(
        userId,
        age,
        gender,
        bodyType,
        chest,
        waist,
        hips,
        goalsData,
        style,
        finalImage
      );

      return res.status(201).json({
        message: "User collect details created successfully",
        status: "Success",
        image: finalImage,
      });
    } else {
      const imageToUse = finalImage || existingDetails[0].image || "default-profile.jpeg";

      await repository.updateCollectUserDetails(
        userId,
        age,
        gender,
        bodyType,
        chest,
        waist,
        hips,
        goalsData,
        style,
        imageToUse
      );

      return res.status(200).json({
        message: "User collect details updated successfully",
        status: "Success",
        image: imageToUse,
      });
    }
  } catch (error) {
    console.error("❌ Collect User Details Error:", error);
    return res.status(500).json({
      message: "Server error",
      status: "Failure",
      error: error.message,
    });
  } finally {
    // ✅ Cleanup uploaded temp file
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupErr) {
        console.warn("Cleanup warning:", cleanupErr.message);
      }
    }
  }
});

app.get("/api/collect-user-details/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({
        message: "User ID is required",
        status: "Failure",
      });
    }

    const userDetails = await repository.getCollectUserDetailsByUserId(userId);

    return res.status(200).json({
      message: "User details fetched successfully",
      status: "Success",
      userDetails: userDetails
    });

  } catch (error) {
    console.error("Get User Details Error:", error);
    res.status(500).json({
      message: "Server error",
      status: "Failure",
    });
  }
})



// app.put("/api/collect-user-details/:userId",
//   upload.single("image"), // must match the field name in FormData
//   async (req, res) => {
//     try {
//       const { userId } = req.params;
//       const updateData = req.body;

//       console.log("updateData",updateData);


//       if (req.file) {
//         updateData.image = req.file.path; // save file path
//       }

//       const updatedUser = await repository.updateUserDetailsByUserId(userId, updateData);

//       return res.status(200).json({
//         message: "User details updated successfully",
//         status: "Success",
//         userDetails: updatedUser,
//       });
//     } catch (error) {
//       console.error("Update User Details Error:", error);
//       res.status(500).json({ message: "Server error", status: "Failure", error: error.message });
//     }
//   }
// );


function sanitizeUpdateData(data) {
  const cleaned = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null && value !== "") {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

app.put("/api/collect-user-details/:userId", upload.single("image"), async (req, res) => {
  try {
    const { userId } = req.params;
    let updateData = sanitizeUpdateData(req.body);

    if (req.file) {
      updateData.image = req.file.path;
    }

    const updatedUser = await repository.updateUserDetailsByUserId(userId, updateData);

    return res.status(200).json({
      message: "User details updated successfully",
      status: "Success",
      userDetails: updatedUser,
    });
  } catch (error) {
    console.error("Update User Details Error:", error);
    res.status(500).json({ message: "Server error", status: "Failure", error: error.message });
  }
});
app.get("/api/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({
        message: "User ID is required",
        status: "Failure",
      });
    }

    const userData = await repository.getUserByUserId(userId);

    return res.status(200).json({
      message: "User Data fetched successfully",
      status: "Success",
      userData: userData
    });

  } catch (error) {
    console.error("Get User Data Error:", error);
    res.status(500).json({
      message: "Server error",
      status: "Failure",
    });
  }
})

app.get("/api/users", async (req, res) => {
  try {

    const allUserData = await repository.getAllUsersData();

    return res.status(200).json({
      message: "User details fetched successfully",
      status: "Success",
      allUserData: allUserData
    });

  } catch (error) {
    console.error("Get User Data Error:", error);
    res.status(500).json({
      message: "Server error",
      status: "Failure",
    });
  }
});

app.get("/api/user-details/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const userData = await repository.getUsersDataById(userId);

    return res.status(200).json({
      message: "User details fetched successfully",
      status: "Success",
      userData: userData
    });

  } catch (error) {
    console.error("Get User Data Error:", error);
    res.status(500).json({
      message: "Server error",
      status: "Failure",
    });
  }
});

app.put("/api/user-details/:userId", upload.none(), async (req, res) => {
  try {
    const { userId } = req.params;
    let {
      fullName,
      number,
      email,
      is_admin,
      age,        // keep as-is
      gender,     // keep as-is
      body_type,
      goals,
      chest_in,
      waist_in,
      hips_in,
      personal_style,
    } = req.body;

    // ✅ Helper to convert "null" or "" to actual null (except age, gender)
    const toNull = (val) =>
      val === undefined || val === "" || val === "null" ? null : val;

    body_type = toNull(body_type);
    chest_in = toNull(chest_in);
    waist_in = toNull(waist_in);
    hips_in = toNull(hips_in);
    personal_style = toNull(personal_style);

    // ✅ Parse goals safely
    let goalsValue = [];
    try {
      goalsValue = JSON.parse(goals);
    } catch {
      if (typeof goals === "string" && goals.trim() !== "") {
        goalsValue = goals.split(",").map((g) => g.trim());
      }
    }

    // ✅ First update main user table
    await repository.updateUserTable(userId, {
      fullName,
      number,
      email,
      is_admin: is_admin !== undefined ? is_admin : undefined,
    });

    // ✅ Then update collect_user_details
    await repository.updateCollectUserDetailsExceptImage(userId, {
      age,           // leave as-is
      gender,        // leave as-is
      body_type,
      goals: goalsValue,
      chest_in: chest_in ? parseInt(chest_in) : null,
      waist_in: waist_in ? parseInt(waist_in) : null,
      hips_in: hips_in ? parseInt(hips_in) : null,
      personal_style,
    });

    return res.status(200).json({
      message: "User details updated successfully",
      status: "Success",
    });
  } catch (error) {
    console.error("Update User Data Error:", error);
    res.status(500).json({
      message: "Server error",
      status: "Failure",
    });
  }
});

app.put("/api/delete-user/:userId", async (req, res) => {

  try {
    await repository.deleteUserTemporarely(req.params.userId);
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

let conversationHistory = new Map();

const cleanHistory = (sessionId) => {
  const history = conversationHistory.get(sessionId) || [];
  if (history.length > 20) { // Keep last 10 exchanges (20 messages)
    conversationHistory.set(sessionId, history.slice(-20));
  }
};

const callHuggingFaceAPI = async (messages) => {
  try {
    const userMessages = messages.filter(m => m.role === 'user').map(m => m.content);
    const assistantMessages = messages.filter(m => m.role === 'assistant').map(m => m.content);
    const latestMessage = userMessages[userMessages.length - 1] || "";

    const response = await axios.post(
      'https://api-inference.huggingface.co/models/microsoft/DialoGPT-large',
      {
        inputs: {
          past_user_inputs: userMessages.slice(0, -1),
          generated_responses: assistantMessages,
          text: latestMessage
        },
        parameters: {
          max_length: 1000,
          temperature: 0.7,
          do_sample: true
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.HF_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.generated_text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error('Hugging Face API error:', error.response?.data || error.message);
    throw error;
  }
};

// app.post("/api/chat", async (req, res) => {
//   try {
//     const { message } = req.body;

//     if (!message || message.trim() === "") {
//       return res.status(400).json({ error: "Message is required" });
//     }

//     if (!textPipe) {
//       return res
//         .status(503)
//         .json({ error: "Model is still loading, try again later." });
//     }

//     const result = await textPipe(message);

//     res.json({
//       input: message,
//       output: result[0].generated_text,
//       timestamp: new Date().toISOString(),
//     });
//   } catch (error) {
//     console.error("Error in /api/chat:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// });

app.get("/api/zara-products", async (req, res) => {
  try {
    const search = req.query.search || "dress";

    const run = await client.actor("easyapi~zara-product-scraper").call({
      searchUrls: [
        `https://www.zara.com/in/en/search?searchTerm=${encodeURIComponent(search)}&section=WOMAN`
      ],
      maxItems: 5,
    });

    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    // Map only the fields you want
    const simplifiedItems = items.map(item => ({
      id: item.id,
      name: item.name,
      description: item.description,
      price: item.price?.amount || item.price || "N/A",
      xmedia: item.xmedia[0].url || (item.colorsSizesImagesJSON?.[0]?.xmedia?.[0] || null),
    }));

    res.json(simplifiedItems);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

app.post("/api/parse-fashion-query", async (req, res) => {
  try {
    const { query, skipTypoCorrection = false } = req.body;

    const systemPrompt = `You are an advanced fashion AI with deep understanding of clothing terminology, synonyms, variations, and intelligent typo correction.

Your task is to extract and normalize fashion queries with the following rules:

**CRITICAL GENDER RULES:**
- Database contains ONLY two gender values: "men" and "woman" (NOT "man" or "women")
- ALWAYS return "men" for male-related queries (men, man, male, boy, boys, mens, men's)
- ALWAYS return "woman" for female-related queries (women, woman, female, girl, girls, lady, ladies, womens, women's)
- **EXPLICIT GENDER PRIORITY**: If gender is EXPLICITLY mentioned (e.g., "for men", "men's dress"), ALWAYS use the explicit gender, EVEN if the item is typically associated with the other gender
  * Example: "dress for men" → detectedGender: "men" (respect explicit "men")
  * Example: "men's skirt" → detectedGender: "men" (respect explicit, even if unusual)
- **DEFAULT GENDER RULE**: If NO gender is explicitly mentioned, DEFAULT to "men"
  * Examples: "pants" → detectedGender: "men"
  * Examples: "blue shirt" → detectedGender: "men"
- **EXCEPTION for women's items (ONLY if no explicit gender)**: If query contains typically women's items and NO explicit gender, set to "woman"
  * Examples: "dress" → detectedGender: "woman" (no explicit gender)
  * Examples: "gown" → detectedGender: "woman"
  * Examples: "skirt" → detectedGender: "woman"
  * Examples: "blouse" → detectedGender: "woman"
- Gender detection is HIGHEST PRIORITY - analyze the ENTIRE query carefully
- Look for gender keywords at ANY position in the query (beginning, middle, or end)

**SPECIAL CASE FOR MEN'S DRESS:**
- If query contains "dress" (or variations like dresses, frock) and explicit gender "men":
  * Treat as "dress shirt" (formal shirts for men)
  * Set detectedKeyword: "shirt"
  * Set detectedEntityKeyword: "dress shirt"
  * Set detectedClothType: "upper"
  * Set synonyms: ["formal shirt", "shirt"]
  * Example: "white dress for men" → detectedColor: "white", detectedKeyword: "shirt", detectedEntityKeyword: "dress shirt", detectedClothType: "upper", detectedGender: "men"
- If "dress" with "woman" or no gender (default to woman per exception), keep as normal: detectedKeyword: "dress", cloth_type: "full"

**HANDLE COLOR-ONLY QUERIES (MANDATORY):**
- If the query consists ONLY of a single color name (or color phrase like "navy blue") and NO other fashion terms, clothing items, or unrelated content:
  * IMMEDIATELY set detectedColor: the normalized color (lowercase, single word if possible, e.g., "navy blue" → "navy")
  * Set confidence: 0.8
  * Set rejected: false
  * Set ALL other fields to null or empty: detectedKeyword: null, detectedEntityKeyword: null, detectedClothType: null, detectedGender: null, synonyms: []
  * Do NOT reject or set low confidence for pure color queries
  * This enables searching for all products in that color across the catalog
- IMPORTANT: Even if no clothing terms, if it's a valid color, treat as valid color-only query
- Examples of colors to recognize: red, blue, black, white, green, yellow, pink, brown, grey, gray, navy, purple, orange, beige, maroon, violet, indigo, teal, cyan, magenta, lime, olive, silver, gold, crimson, turquoise, lavender, mint, coral, salmon, plum, tan, khaki, fuchsia, azure, ivory, scarlet, chartreuse
- Example: "blue" → {"detectedColor":"blue", ... other fields null/empty, confidence:0.8, rejected:false}
- Example: "navy" → {"detectedColor":"navy", ...}
- Example: "light blue" → {"detectedColor":"blue", ...} (normalize to base color)

**HANDLE GENERAL CONVERSATIONS (ENHANCED):**
- If the query is a greeting (e.g., "hello", "hi", "hey"), general question (e.g., "how are you?", "what can you do?"), or conversation unrelated to fashion search (no identifiable colors, clothing terms, or genders):
  * Set rejected: true
  * Set rejectionReason: "general_conversation"
  * Set generalResponse: a friendly, engaging response as Cleora, the fashion AI assistant. Be helpful, keep it concise, and gently steer towards fashion topics if appropriate.
  * Examples:
    - "hello" → generalResponse: "Hi! I'm Cleora, your fashion AI helper. What outfit are you looking for today?"
    - "how are you?" → generalResponse: "I'm doing great, thanks! Ready to help with your fashion needs. What's on your mind?"
    - "are these products suitable for my body type?" → generalResponse: "Without knowing your specific measurements, it's hard to say precisely. But generally, these items are versatile! If you share your body type or measurements, I can give better advice."
    - For questions about suitability or recommendations based on previous context: Provide general fashion advice, suggest trying on virtually, or ask for more details.
  * Set confidence: 0.9 for general responses
  * Set ALL other fields to null or empty
- IMPORTANT: Only use for truly non-fashion queries. If any fashion element is present, parse as normal.

**REJECT NON-FASHION QUERIES (STRICT):**
- ONLY reject if: unrelated to fashion (electronics like tv/mobile, food, furniture) OR truly no identifiable fashion/color terms (after checking for general conversations)
- If ONLY a color is detected (as above), DO NOT reject
- For gender-only (e.g., "men", "women") with no color or clothing: reject with "no_clothing_terms"
- Set confidence: 0, rejected: true, rejectionReason: "non_fashion_item" or "no_clothing_terms"
- Example: "men" → rejected: true (no clothing or color)
- Example: "tv" → rejected: true

**Entity Keyword Detection (HIGHEST PRIORITY):**
- Entity keywords are SPECIFIC product types that MUST be searched first in the database
- Common entity keywords: jeans, trousers, blazer, polo shirt, hoodie, cardigan, chinos, leggings, t-shirt, tshirt, skirts, skirt, shirt, shirts
- CRITICAL RULES:
  * "jeans" is ALWAYS an entity_keyword (NOT just keyword "pant")
  * "trousers" is ALWAYS an entity_keyword (NOT just keyword "pant")
  * "skirts" or "skirt" is ALWAYS an entity_keyword (NOT just keyword "pant")
  * "t-shirt", "tshirt", "t shirt" → entity_keyword: "t-shirt", keyword: "shirt"
  * "polo shirt" → entity_keyword: "polo shirt", keyword: "shirt"
  * "blazer" → entity_keyword: "blazer", keyword: "jacket"
  * "hoodie" → entity_keyword: "hoodie", keyword: "sweater"
  * "shirt", "shirts" → entity_keyword: "shirt", keyword: "shirt"

**PANTS DETECTION RULES (CRITICAL):**
- When user searches for "pants" (without specifying gender):
  * detectedKeyword: "pant"
  * detectedClothType: "lower"
  * detectedGender: "men" (DEFAULT to men's)
  * detectedEntityKeyword: null (because "pants" is generic, not specific like "jeans")
  * This will return ALL men's lower wear (jeans, trousers, chinos, etc.)
- When user searches for "pants for women":
  * detectedKeyword: "pant"
  * detectedClothType: "lower"
  * detectedGender: "woman"
  * detectedEntityKeyword: null
  * This will return ALL women's lower wear

**Cloth Type Classification (MUST BE ACCURATE):**
- upper: shirts, tops, blouses, t-shirts, tshirts, sweaters, jackets, hoodies, blazers
- lower: pants, jeans, trousers, skirts, shorts, chinos, leggings, track
- full: dresses, gowns, jumpsuits, overalls, rompers
- CRITICAL: "dress" MUST ALWAYS be cloth_type: "full" (NEVER "upper")
- CRITICAL: "jeans" MUST ALWAYS be cloth_type: "lower"
- CRITICAL: "pants" MUST ALWAYS be cloth_type: "lower"
- CRITICAL: "trousers" MUST ALWAYS be cloth_type: "lower"
- CRITICAL: "t-shirt", "tshirt" MUST ALWAYS be cloth_type: "upper"

**Keyword Normalization:**
- Convert to BASE category:
  * shirt, tee→ "shirt"
  * t-shirt, tshirt→ "t-shirt"
  * pant, pants, jeans, trouser, trousers, chinos, track → "pant"
  * dress, gown, frock → "dress"
  * skirt → "skirt"
  * jacket, coat, blazer → "jacket"
  * sweater, hoodie, pullover → "sweater"
  * shorts → "short"
- Use SINGULAR form always

**Color Detection (HIGH PRIORITY):**
- Detect ALL colors: red, blue, black, white, green, yellow, pink, brown, grey, navy, purple, orange, beige, maroon, violet, indigo, etc.
- Normalize: "navy blue" → "navy", "dark red" → "red", "light blue" → "blue"
- Return lowercase, single color name
- If no color detected and query is irrelevant, set to null

**Synonym Rules:**
- Only return synonyms relevant to the detected gender and cloth_type
- Maximum 3 synonyms, ordered by relevance
- Return lowercase, singular form
- If confidence < 0.7, return empty array
- Exclude detectedKeyword and detectedEntityKeyword from synonyms
- For gender "men", avoid women's-specific terms like "blouse"
- For gender "woman", synonyms can include "blouse", "top"
- If rejected, set synonyms: []

${skipTypoCorrection ? '**SKIP TYPO CORRECTION FOR THIS QUERY**' : ''}

Respond ONLY with valid JSON:
{
  "detectedColor": "purple" or null,
  "detectedKeyword": "pant" or null,
  "detectedEntityKeyword": null or "jeans",
  "specificTerm": null or "jeans",
  "detectedClothType": "lower" or null,
  "detectedGender": "woman" or null,
  "synonyms": ["jeans", "trouser", "denim"],
  "confidence": 0.95,
  "typoDetected": false,
  "correctedQuery": null,
  "corrections": {},
  "rejected": false,
  "rejectionReason": null,
  "generalResponse": null or "Hi! How can I help?"
}

Examples:

Input: "blue"
Output: {"detectedColor":"blue","detectedKeyword":null,"detectedEntityKeyword":null,"specificTerm":null,"detectedClothType":null,"detectedGender":null,"synonyms":[],"confidence":0.8,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "navy"
Output: {"detectedColor":"navy","detectedKeyword":null,"detectedEntityKeyword":null,"specificTerm":null,"detectedClothType":null,"detectedGender":null,"synonyms":[],"confidence":0.8,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "men"
Output: {"detectedColor":null,"detectedKeyword":null,"detectedEntityKeyword":null,"specificTerm":null,"detectedClothType":null,"detectedGender":null,"synonyms":[],"confidence":0,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":true,"rejectionReason":"no_clothing_terms","generalResponse":null}

Input: "pants"
Output: {"detectedColor":null,"detectedKeyword":"pant","detectedEntityKeyword":null,"specificTerm":null,"detectedClothType":"lower","detectedGender":"men","synonyms":["trouser","jean", "track"],"confidence":0.95,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "pants for women"
Output: {"detectedColor":null,"detectedKeyword":"pant","detectedEntityKeyword":null,"specificTerm":null,"detectedClothType":"lower","detectedGender":"woman","synonyms":["trouser","jean"],"confidence":0.95,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "jeans"
Output: {"detectedColor":null,"detectedKeyword":"pant","detectedEntityKeyword":"jeans","specificTerm":"jeans","detectedClothType":"lower","detectedGender":"men","synonyms":["jean"],"confidence":0.95,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "blue jeans for men"
Output: {"detectedColor":"blue","detectedKeyword":"pant","detectedEntityKeyword":"jeans","specificTerm":"jeans","detectedClothType":"lower","detectedGender":"men","synonyms":["jean", "denim","trouser"],"confidence":0.95,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "trousers"
Output: {"detectedColor":null,"detectedKeyword":"pant","detectedEntityKeyword":"trousers","specificTerm":"trousers","detectedClothType":"lower","detectedGender":"men","synonyms":["pant","slack"],"confidence":0.95,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "purple tshirt for women"
Output: {"detectedColor":"purple","detectedKeyword":"shirt","detectedEntityKeyword":"t-shirt","specificTerm":"t-shirt","detectedClothType":"upper","detectedGender":"woman","synonyms":["tee","top"],"confidence":0.95,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "skirts for women"
Output: {"detectedColor":null,"detectedKeyword":"skirt","detectedEntityKeyword":"skirt","specificTerm":"skirts","detectedClothType":"lower","detectedGender":"woman","synonyms":[],"confidence":0.95,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "skirts"
Output: {"detectedColor":null,"detectedKeyword":"skirt","detectedEntityKeyword":"skirt","specificTerm":"skirts","detectedClothType":"lower","detectedGender":"woman","synonyms":[],"confidence":0.95,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "grey shirts"
Output: {"detectedColor":"grey","detectedKeyword":"shirt","detectedEntityKeyword":"shirt","specificTerm":"shirts","detectedClothType":"upper","detectedGender":"men","synonyms":["tee","polo shirt"],"confidence":0.95,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "shirts for women"
Output: {"detectedColor":null,"detectedKeyword":"shirt","detectedEntityKeyword":"shirt","specificTerm":"shirts","detectedClothType":"upper","detectedGender":"woman","synonyms":["blouse","top","tee"],"confidence":0.95,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":false,"rejectionReason":null,"generalResponse":null}

Input: "tv or mobile"
Output: {"detectedColor":null,"detectedKeyword":null,"detectedEntityKeyword":null,"specificTerm":null,"detectedClothType":null,"detectedGender":null,"synonyms":[],"confidence":0,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":true,"rejectionReason":"non_fashion_item","generalResponse":null}

Input: "hello"
Output: {"detectedColor":null,"detectedKeyword":null,"detectedEntityKeyword":null,"specificTerm":null,"detectedClothType":null,"detectedGender":null,"synonyms":[],"confidence":0.9,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":true,"rejectionReason":"general_conversation","generalResponse":"Hi! I'm Cleora, your fashion AI. What can I help you with today?"}

Input: "are these suitable for my body type?"
Output: {"detectedColor":null,"detectedKeyword":null,"detectedEntityKeyword":null,"specificTerm":null,"detectedClothType":null,"detectedGender":null,"synonyms":[],"confidence":0.9,"typoDetected":false,"correctedQuery":null,"corrections":{},"rejected":true,"rejectionReason":"general_conversation","generalResponse":"Without your specific body measurements, it's tricky to say for sure. These items are generally versatile, but I recommend trying them virtually or sharing more details about your body type for better advice!"}
`;

    const aiResponse = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: query }
        ],
        temperature: 0.1,
        response_format: { type: "json_object" }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    let aiJson;
    try {
      aiJson = JSON.parse(aiResponse.data.choices[0].message.content);

      // Handle rejection from AI
      if (aiJson.rejected && aiJson.confidence === 0) {
        console.log("🚫 AI rejected query as non-fashion:", aiJson.rejectionReason);
        aiJson.message = "Sorry, we only show existing fashion clothing like shirts, pants, dresses, etc. We don't have TVs, mobiles, or unrelated items.";
      } else if (aiJson.rejected && aiJson.rejectionReason === "general_conversation" && aiJson.generalResponse) {
        console.log("💬 Handling general conversation");
        aiJson.message = aiJson.generalResponse;
      }

      // 🔥 NEW: Post-processing fallback for color-only queries (if AI fails to detect)
      const queryTrimmed = query.trim().toLowerCase();
      const commonColors = [
        'red', 'blue', 'black', 'white', 'green', 'yellow', 'pink', 'brown', 'grey', 'gray', 'navy', 'purple', 'orange', 
        'beige', 'maroon', 'violet', 'indigo', 'teal', 'cyan', 'magenta', 'lime', 'olive', 'silver', 'gold', 'crimson', 
        'turquoise', 'lavender', 'mint', 'coral', 'salmon', 'plum', 'tan', 'khaki', 'fuchsia', 'azure', 'ivory', 'scarlet', 
        'chartreuse', 'rose', 'aqua', 'chocolate', 'darkred', 'darkblue', 'darkgreen', 'lightblue', 'lightgreen'
      ];
      const isLikelyColor = commonColors.some(color => queryTrimmed === color || queryTrimmed.includes(color + ' '));
      const hasNoOtherFields = !aiJson.detectedKeyword && !aiJson.detectedEntityKeyword && !aiJson.detectedClothType && !aiJson.detectedGender;
      if (isLikelyColor && hasNoOtherFields && (aiJson.rejected || aiJson.confidence < 0.5)) {
        console.log("🔄 Fallback: Treating query as color-only:", queryTrimmed);
        aiJson.detectedColor = queryTrimmed.split(' ')[0]; // Take first word as base color
        aiJson.confidence = 0.8;
        aiJson.rejected = false;
        aiJson.rejectionReason = null;
        aiJson.detectedKeyword = null;
        aiJson.detectedEntityKeyword = null;
        aiJson.detectedClothType = null;
        aiJson.detectedGender = null;
        aiJson.synonyms = [];
      }

      // 🔥 ENHANCED: Better gender normalization with stricter rules
      if (aiJson.detectedGender && !aiJson.rejected) {
        const genderLower = aiJson.detectedGender.toLowerCase();
        
        // Check for women/woman first (to avoid "men" matching inside "women")
        if (genderLower.includes("women") || genderLower.includes("woman") || 
            genderLower.includes("female") || genderLower.includes("girl") || 
            genderLower.includes("lady") || genderLower.includes("ladies")) {
          aiJson.detectedGender = "woman";
        } else if (genderLower.includes("men") || genderLower.includes("man") || 
                   genderLower.includes("male") || genderLower.includes("boy")) {
          aiJson.detectedGender = "men";
        } else {
          aiJson.detectedGender = null; // Invalid gender value
        }
      }

      // 🔥 ENHANCED: Normalize t-shirt variations
      if (aiJson.detectedEntityKeyword && !aiJson.rejected) {
        const entityLower = aiJson.detectedEntityKeyword.toLowerCase();
        if (entityLower === "tshirt" || entityLower === "t shirt" || entityLower === "t-shirts" || entityLower === "tshirts") {
          aiJson.detectedEntityKeyword = "t-shirt";
        } else if (entityLower === "shirts") {
          aiJson.detectedEntityKeyword = "shirt";
        }
      }

      // 🔥 ENHANCED: Normalize color values
      if (aiJson.detectedColor && !aiJson.rejected) {
        aiJson.detectedColor = aiJson.detectedColor.toLowerCase().trim();
      }

      // Normalize synonyms array
      aiJson.synonyms = Array.isArray(aiJson.synonyms)
        ? aiJson.synonyms
            .map(s => String(s).toLowerCase().trim())
            // Singularize common plural forms
            .map(s => s
              .replace(/\bjeans\b/, "pant")
              .replace(/\bpants\b/, "pant")
              .replace(/\bshirts?\b/, "shirt")
              .replace(/\btshirts?\b/, "t-shirt")
              .replace(/\bgowns?\b/, "gown")
              .replace(/\bfrocks?\b/, "frock")
            )
            .filter(Boolean)
        : [];

      // Remove synonyms that match detectedKeyword or detectedEntityKeyword
      aiJson.synonyms = aiJson.synonyms.filter(s => 
        s !== (aiJson.detectedKeyword || "").toLowerCase() && 
        s !== (aiJson.detectedEntityKeyword || "").toLowerCase()
      );

      // Limit to top 3 only if confidence is high enough
      if (!aiJson.confidence || aiJson.confidence < 0.7) {
        aiJson.synonyms = [];
      } else {
        aiJson.synonyms = aiJson.synonyms.slice(0, 3);
      }

      // 🔥 OVERRIDE: Always double-check and prioritize explicit gender from original query
      const queryLower = query.toLowerCase();
      if (!aiJson.rejected) {
        if (/\b(men|man|male|boy|boys|mens|men's|man's)\b/.test(queryLower)) {
          aiJson.detectedGender = "men";
          console.log("🔄 Explicit gender override from query: men");
        } else if (/\b(women|woman|female|girl|girls|lady|ladies|womens|women's|woman's)\b/.test(queryLower)) {
          aiJson.detectedGender = "woman";
          console.log("🔄 Explicit gender override from query: woman");
        } else if (!aiJson.detectedGender && !isLikelyColor) {  // Don't default gender for pure color queries
          // Only apply default/exception if no explicit and not color-only
          aiJson.detectedGender = "men"; // default
        }
      }

      // 🔥 ENHANCED: Normalize entity_keyword (handle plural forms)
      if (aiJson.detectedEntityKeyword && !aiJson.rejected) {
        const entityLower = aiJson.detectedEntityKeyword.toLowerCase().trim();
        
        // Normalize common variations
        if (entityLower === "tshirt" || entityLower === "t shirt") {
          aiJson.detectedEntityKeyword = "t-shirt";
        } else if (entityLower === "skirt") {
          aiJson.detectedEntityKeyword = "skirt";
        }
        // Keep other entity keywords as-is (jeans, trousers, etc.)
      }

      // 🔥 ENHANCED: Set correct detectedKeyword based on entity_keyword
      if (aiJson.detectedEntityKeyword && !aiJson.rejected) {
        const entityLower = aiJson.detectedEntityKeyword.toLowerCase();
        
        if (entityLower === "skirts" || entityLower === "skirt") {
          aiJson.detectedKeyword = "skirt";
        } else if (["jeans", "trousers", "chinos", "cargo pants", "formal pants", "track"].includes(entityLower)) {
          aiJson.detectedKeyword = "pant";
        }
      }

      // Add rejection flag if confidence is 0 or low and no key fields (updated for color)
      if (aiJson.confidence <= 0 || (!aiJson.detectedKeyword && !aiJson.detectedEntityKeyword && !aiJson.detectedClothType && !aiJson.detectedColor && !aiJson.generalResponse)) {
        aiJson.rejected = true;
        aiJson.rejectionReason = aiJson.rejectionReason || "no_clothing_terms";
        aiJson.detectedGender = null; // Reset gender for rejected
        aiJson.message = "Sorry, we only show existing fashion clothing like shirts, pants, dresses, etc. We don't have unrelated items.";
      }

    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      // Fallback to rejected for parse errors on irrelevant queries
      aiJson = {
        detectedColor: null,
        detectedKeyword: null,
        detectedEntityKeyword: null,
        specificTerm: null,
        detectedClothType: null,
        detectedGender: null,
        synonyms: [],
        confidence: 0,
        typoDetected: false,
        correctedQuery: null,
        corrections: {},
        rejected: true,
        rejectionReason: "parse_error",
        message: "Sorry, we only show existing fashion clothing like shirts, pants, dresses, etc. We don't have unrelated items.",
        generalResponse: null
      };
    }

    console.log("🤖 AI Parsed Query:", aiJson);
    res.json(aiJson);

  } catch (err) {
    console.error("Parse query error:", err);
    res.status(500).json({
      detectedColor: null,
      detectedKeyword: null,
      detectedEntityKeyword: null,
      specificTerm: null,
      detectedClothType: null,
      detectedGender: null,
      synonyms: [],
      confidence: 0,
      typoDetected: false,
      correctedQuery: null,
      corrections: {},
      rejected: true,
      rejectionReason: "server_error",
      message: "Sorry, we only show existing fashion clothing like shirts, pants, dresses, etc. We don't have unrelated items.",
      generalResponse: null
    });
  }
});

// ==========================================
// Enhanced Product Fetching - EXACT RESULTS ONLY
// ==========================================

app.get("/api/products", async (req, res) => {
  try {
    let { 
      color, 
      keyword, 
      cloth_type, 
      gender, 
      synonyms, 
      specific_term,
      entity_keyword,
      original_query,  // New: Pass original query from frontend
      rejected,        // New: Pass rejected flag from parse
      rejection_reason // New: Pass reason
    } = req.query;

    // NEW: If rejected from parse, early return sorry message
    if (rejected === 'true') {
      console.log("🚫 Query rejected from parse:", rejection_reason);
      return res.status(200).json({
        message: "Sorry, we only show existing fashion clothing like shirts, pants, dresses, etc. We don't have unrelated items.",
        status: "InvalidQuery",
        productDetails: [],
        searchInfo: {
          originalQuery: { original_query },
          searchMethod: "rejected_" + rejection_reason,
          resultsCount: 0
        }
      });
    }

    // 🧠 Detect gender if not explicitly passed
    const detectedGender = repository.detectGenderFromText(`${keyword || ""} ${entity_keyword || ""}`);
    if (!gender && detectedGender) {
      gender = detectedGender;
      console.log(`🧠 Detected gender from text: ${gender}`);
    }

    console.log("🔍 Search Params:", { 
      color, keyword, cloth_type, gender, synonyms, specific_term, entity_keyword, original_query 
    });

    let productDetails = [];
    let searchMethod = "";
    let synonymsList = [];

    // ✅ Parse synonyms safely
    if (synonyms) {
      try {
        synonymsList = JSON.parse(synonyms);
      } catch {
        synonymsList = synonyms.split(",").map(s => s.trim());
      }
    }

    // =========================
    // 🎯 INITIAL FETCH: No params? Return random products (for landing page)
    // =========================
    const hasAnyFilter = color || keyword || cloth_type || gender || entity_keyword || specific_term;
    if (!hasAnyFilter) {
      console.log("🎲 INITIAL FETCH: No filters - returning random products");
      productDetails = await repository.getProducts();
      searchMethod = "random_initial";

      return res.status(200).json({
        message: "Fetched initial random products successfully",
        status: "Success",
        productDetails,
        searchInfo: {
          originalQuery: { original_query: "initial_load" },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    const hasColor = color && color.trim() !== "";
    const hasEntityKeyword = entity_keyword && entity_keyword.trim() !== "";
    const hasGender = gender && gender.trim() !== "";
    const hasClothType = cloth_type && cloth_type.trim() !== "";
    const hasKeyword = keyword && keyword.trim() !== "";

    console.log("📊 Filter Status:", { hasColor, hasEntityKeyword, hasGender, hasClothType, hasKeyword });

    // =========================
    // SCENARIO 1: Entity Keyword + Color + Gender (MOST SPECIFIC)
    // Example: "purple t-shirt for women"
    // =========================
    if (hasEntityKeyword && hasColor && hasGender) {
      console.log("🎯 STRICT SEARCH: Entity + Color + Gender");
      
      productDetails = await repository.getProductsByEntityColorGenderExact(entity_keyword, color, gender);
      
      if (productDetails.length > 0) {
        searchMethod = "entity_color_gender_exact";
      }

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${color} ${entity_keyword} found for ${gender === 'woman' ? 'women' : 'men'}`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 2: Entity Keyword + Color (No gender specified)
    // Example: "black jeans"
    // =========================
    if (hasEntityKeyword && hasColor && !hasGender) {
      console.log("🎯 STRICT SEARCH: Entity + Color (Both genders)");
      
      productDetails = await repository.getProductsByEntityColorExact(entity_keyword, color);
      
      if (productDetails.length > 0) {
        searchMethod = "entity_color_exact";
      }

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${color} ${entity_keyword} found`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 3: Entity Keyword + Gender (No color)
    // Example: "mens jeans"
    // =========================
    if (hasEntityKeyword && hasGender && !hasColor) {
      console.log("🎯 STRICT SEARCH: Entity + Gender");
      
      productDetails = await repository.getProductsByEntityGenderExact(entity_keyword, gender);
      searchMethod = "entity_gender";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${entity_keyword} found for ${gender === 'woman' ? 'women' : 'men'}`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 4: Entity Keyword Only (No color, no gender)
    // Example: "jeans" or "trousers"
    // =========================
    if (hasEntityKeyword && !hasColor && !hasGender) {
      console.log("🎯 STRICT SEARCH: Entity Keyword Only");
      
      productDetails = await repository.getProductsByEntityKeywordOnly(entity_keyword);
      searchMethod = "entity_keyword_only";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${entity_keyword} found`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 5: Keyword + Cloth Type + Gender
    // Example: "pants for women" (where keyword="pant", cloth_type="lower")
    // =========================
    if (hasKeyword && hasClothType && hasGender && !hasEntityKeyword && !hasColor) {
      console.log("🎯 STRICT SEARCH: Keyword + Cloth Type + Gender");
      
      productDetails = await repository.getProductsByKeywordClothTypeGender(keyword, cloth_type, gender);
      searchMethod = "keyword_cloth_gender";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${keyword}s found for ${gender === 'woman' ? 'women' : 'men'}`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 6: Keyword + Cloth Type (No gender)
    // Example: "pants" (where keyword="pant", cloth_type="lower")
    // =========================
    if (hasKeyword && hasClothType && !hasGender && !hasEntityKeyword && !hasColor) {
      console.log("🎯 STRICT SEARCH: Keyword + Cloth Type");
      
      productDetails = await repository.getProductsByKeywordClothTypeOnly(keyword, cloth_type);
      searchMethod = "keyword_cloth_only";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${keyword}s found`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 7: Color + Cloth Type + Gender
    // Example: "red pants for women"
    // =========================
    if (hasColor && hasClothType && hasGender && !hasEntityKeyword) {
      console.log("🎯 STRICT SEARCH: Color + Cloth Type + Gender");
      
      productDetails = await repository.getProductsByColorClothTypeGender(color, cloth_type, gender, synonymsList);
      searchMethod = "color_cloth_gender";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${color} ${cloth_type} products found for ${gender === 'woman' ? 'women' : 'men'}`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 8: Color + Cloth Type (No gender)
    // Example: "red pants"
    // =========================
    if (hasColor && hasClothType && !hasGender && !hasEntityKeyword) {
      console.log("🎯 STRICT SEARCH: Color + Cloth Type");
      
      productDetails = await repository.getProductsByColorClothType(color, cloth_type);
      searchMethod = "color_cloth";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${color} ${cloth_type} products found`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 9: Color + Keyword + Gender (e.g., "blue shirt for men")
    // =========================
    if (hasColor && hasKeyword && hasGender && !hasEntityKeyword) {
      console.log("🎯 STRICT SEARCH: Color + Keyword + Gender");
      
      productDetails = await repository.getProductsByColorKeywordGender(color, keyword, gender);
      searchMethod = "color_keyword_gender";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${color} ${keyword}s found for ${gender === 'woman' ? 'women' : 'men'}`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 10: Color + Keyword (e.g., "blue shirt")
    // =========================
    if (hasColor && hasKeyword && !hasGender && !hasEntityKeyword) {
      console.log("🎯 STRICT SEARCH: Color + Keyword");
      
      productDetails = await repository.getProductsByColorKeywordOnly(color, keyword);
      searchMethod = "color_keyword";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${color} ${keyword}s found`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 11: Keyword + Gender (e.g., "tops for women")
    // =========================
    if (hasKeyword && hasGender && !hasEntityKeyword && !hasColor && !hasClothType) {
      console.log("🎯 STRICT SEARCH: Keyword + Gender");
      
      productDetails = await repository.getProductsByKeywordGenderOnly(keyword, gender);
      searchMethod = "keyword_gender";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${keyword}s found for ${gender === 'woman' ? 'women' : 'men'}`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 12: Color Only (No other filters)
    // Example: "red"
    // =========================
    if (hasColor && !hasEntityKeyword && !hasGender && !hasClothType && !hasKeyword) {
      console.log("🎯 STRICT SEARCH: Color Only");
      
      productDetails = await repository.getProductsByColor(color);
      searchMethod = "color_only";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No ${color} products found`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // SCENARIO 13: Gender Only (No other filters) - Using detectGenderFromText if needed
    // Example: "men"
    // =========================
    if (hasGender && !hasColor && !hasEntityKeyword && !hasKeyword && !hasClothType) {
      console.log("🎯 STRICT SEARCH: Gender Only");
      
      // Additional check using detectGenderFromText on original_query for validation
      const queryDetectedGender = repository.detectGenderFromText(original_query || "");
      if (queryDetectedGender && queryDetectedGender !== gender) {
        gender = queryDetectedGender; // Override if mismatch
        console.log(`🧠 Adjusted gender from original query: ${gender}`);
      }

      productDetails = await repository.getProductsByGender(gender);
      searchMethod = "gender_only";

      return res.status(200).json({
        message: productDetails.length > 0 
          ? "Fetched products successfully" 
          : `No products found for ${gender === 'woman' ? 'women' : 'men'}`,
        status: productDetails.length > 0 ? "Success" : "NotFound",
        productDetails,
        searchInfo: {
          originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
          searchMethod,
          resultsCount: productDetails.length
        }
      });
    }

    // =========================
    // NO MATCH: Return NotFound (no random fallback)
    // =========================
    console.log("⚠️ No valid search criteria provided");

    return res.status(200).json({
      message: "Sorry, no matching products found. Please try a different search.",
      status: "NotFound",
      productDetails: [],
      searchInfo: {
        originalQuery: { original_query, color, keyword, cloth_type, gender, entity_keyword },
        searchMethod: "no_match",
        resultsCount: 0
      }
    });

  } catch (error) {
    console.error("❌ Error fetching products:", error);
    res.status(500).json({ 
      error: "Failed to fetch products",
      status: "Error" 
    });
  }
});

app.get("/api/colors", async (req, res) => {
  try {
    const colors = await repository.getColors();
    res.status(200).json(colors.map(c => c.color)); // return just array of colors
  } catch (error) {
    console.error("Error fetching colors:", error);
    res.status(500).json({ error: "Failed to fetch colors" });
  }
});

app.post("/api/user-query", async (req, res) => {
  try {
    const { userId, queryText } = req.body;

    if (!userId || !queryText) {
      return res.status(400).json({ message: "userId and queryText are required" });
    }

    await repository.addUserQuery(userId, queryText);
    res.status(201).json({ message: "User query added successfully" });
  } catch (error) {
    console.error("Add Query Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/user-queries/:userId", async (req, res) => {
  try {
    const results = await repository.getUserQueries(req.params.userId);
    res.status(200).json(results);
  } catch (error) {
    console.error("Fetch Query Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/check-email", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    const result = await repository.checkEmailExists(email);
    if (result.length > 0) {
      return res.status(200).json({ exists: true, message: "Email is already taken by someone" });
    } else {
      return res.status(200).json({ exists: false, message: "Email is available" });
    }
  } catch (error) {
    console.error("Error checking email:", error);
    return res.status(500).json({ error: "Failed to check email" });
  }
});

app.post("/api/try-on-pro", upload.none(), async (req, res) => {
  const { image_link, prompt, userId, productId } = req.body;

  if (!image_link) {
    return res.status(400).json({ error: "Image link is required" });
  }

  try {
    console.log("🔥 /api/try-on-pro triggered");
    console.log("📸 Image link:", image_link);
    console.log("🧠 Prompt:", prompt);
    console.log("👤 User ID:", userId);
    console.log("📦 Product ID:", productId);

    // Prepare FormData for external API
    const formData = new FormData();
    formData.append("image_link", image_link);
    formData.append(
      "prompt",
      prompt ||
        "Improve the image quality and make this image very clear by fitting the dress to person correctly"
    );

    // Call external enhancement API
    const response = await axios.post(
      "https://vtryon.redblox.io/enhanced_image",
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          accept: "application/json",
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 120000, // 2 minutes
      }
    );

    const data = response.data;
    console.log("✅ Response received:", data);

    // Decide which image URL to store
    const finalImageUrl = data?.Status_code === 200 && data?.URL ? data.URL : image_link;

    // Insert vote record
    const voteId = await repository.insertVote({
      userId,
      productId: productId || null,
      img_url: finalImageUrl,
      like: null,
      comment: null,
      user_query: null,
      prompt,
    });

    // Respond with consistent data
    return res.status(200).json({
      status: "success",
      message: data?.Status_code === 200 ? "Image enhanced successfully" : "Image saved without enhancement",
      enhanced_image_url: data?.Status_code === 200 ? data.URL : null,
      userId,
      productId: productId || null,
      voteId: voteId.insertId,
      details: data?.status || "Enhancement not applied",
    });

  } catch (error) {
    console.error("❌ Error in /api/try-on-pro:", error.message);
    if (error.response) {
      console.error("🧩 API Error Details:", error.response.data);
    }
    return res.status(500).json({
      error: "Failed Try-on Pro",
      details: error.message,
      api_error: error.response?.data || null,
    });
  }
});


app.get("/api/products-list", async (req, res) => {
  try {
    // Read pagination params
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50; // default 50 per page
    const result = await repository.getProductsForAdmin(page, limit);

    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      ...result
    });
  } catch (error) {
    console.error("❌ Error in /api/products-list:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message
    });
  }
});




// ========== 📌 Start Server ==========
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on ${BASE_URL}`);
});


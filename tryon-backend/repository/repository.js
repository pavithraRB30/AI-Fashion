const { databaseConnect } = require('../config/db');
const bcrypt = require("bcrypt");


const createUser = async ({ fullName, number, email, password }) => {
  const hashedPassword = await bcrypt.hash(password, 10);
  const query = 'INSERT INTO users (fullName, number, email, password, is_admin, is_delete) VALUES (?, ?, ?, ?, ?, ?)';
  const values = [fullName, number, email, hashedPassword, 0, 0];
  return await databaseConnect(query, values);
};

const getUserByEmail = async (email) => {
  const query = 'SELECT * FROM users WHERE email = ?';
  return await databaseConnect(query, [email]);
};

const updatePasswordByEmail = async (email, newPassword) => {
  const hashed = await bcrypt.hash(newPassword, 10);
  const query = "UPDATE users SET password = ? WHERE email = ?";
  return await databaseConnect(query, [hashed, email]);
};



const getVoteByUserAndImage = async (userId, img_url) => {
  const query = 'SELECT * FROM votes WHERE user_id = ? AND img_url = ?' ;
  return await databaseConnect(query, [userId, img_url]);
};

const insertVote = async ({ userId, productId, img_url, like, comment, user_query, prompt }) => {
  const query = `
    INSERT INTO votes (user_id, product_id, img_url, is_liked, comment, user_query, prompt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  return await databaseConnect(query, [
    userId,
    productId,
    img_url,
    like,
    comment,
    user_query,
    prompt,
  ]);
};

const updateVote = async (userId, like, img_url) => {
  const query = 'UPDATE votes SET is_liked = ? WHERE user_id = ? AND img_url = ?';
  return await databaseConnect(query, [like ? 1 : 0, userId, img_url]);
};

const deleteVote = async (userId, img_url) => {
  const query = 'DELETE FROM votes WHERE user_id = ? AND img_url = ?';
  return await databaseConnect(query, [userId, img_url]);
};

const deletePhoto = async (userId, img_url) => {
  const query = 'DELETE FROM votes WHERE user_id = ? AND img_url = ?';
  return await databaseConnect(query, [userId, img_url]);
};

const getVotesByUser = async (userId) => {
  const query = `
    SELECT 
      v.id,
      v.user_id,
      v.product_id,
      v.img_url,
      v.is_liked,
      v.comment,
      v.user_query,
      v.prompt,
      p.name AS product_name,
      p.price,
      p.colors,
      p.size_variants,
      p.description,
      p.all_images,
      p.entity_keyword,
      p.brand,
      p.cloth_type,
      p.gender,
      p.category
    FROM votes v
    LEFT JOIN products p ON v.product_id = p.product_id
    WHERE v.user_id = ?
  `;
  return await databaseConnect(query, [userId]);
};


const updateComment = async (userId, img_url, comment) => {  
  const query = 'UPDATE votes SET comment = ? WHERE user_id = ? AND img_url = ?';
  return await databaseConnect(query, [comment, userId, img_url]);
};

// Insert new record
const insertUserDetails = async (userId, name, age, gender, chest_in, waist_in, lower_waist_in, hip_in, inseam_in, image) => {
  const query = `
    INSERT INTO user_details 
    (user_id, name, age, gender, chest_in, waist_in, lower_waist_in, hip_in, inseam_in, image) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  return await databaseConnect(query, [userId, name, age, gender, chest_in, waist_in, lower_waist_in, hip_in, inseam_in, image]);
};

// Update existing record
const updateUserDetails = async (userId, name, age, gender, chest_in, waist_in, lower_waist_in, hip_in, inseam_in, image) => {
  let query, params;

  if (image) {
    query = `
      UPDATE user_details 
      SET name=?, age=?, gender=?, chest_in=?, waist_in=?, lower_waist_in=?, hip_in=?, inseam_in=?, image=? 
      WHERE user_id=?
    `;
    params = [name, age, gender, chest_in, waist_in, lower_waist_in, hip_in, inseam_in, image, userId];
  } else {
    query = `
      UPDATE user_details 
      SET name=?, age=?, gender=?, chest_in=?, waist_in=?, lower_waist_in=?, hip_in=?, inseam_in=? 
      WHERE user_id=?
    `;
    params = [name, age, gender, chest_in, waist_in, lower_waist_in, hip_in, inseam_in, userId];
  }

  return await databaseConnect(query, params);
};

// Check if record exists
const getUserDetailsByUserId = async (userId) => {
  const query = `SELECT * FROM collect_user_details WHERE userId=? LIMIT 1`;
  return await databaseConnect(query, [userId]);
};

const insertCollectUserDetails = async (
  userId,
  age,
  gender,
  bodyType,
  chest,
  waist,
  hips,
  goals,
  style,
  image
) => {
  const query = `
    INSERT INTO collect_user_details 
    (userId, age, gender, body_type, chest_in, waist_in, hips_in, goals, personal_style, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const values = [userId, age, gender, bodyType, chest, waist, hips, goals, style, image];
  return await databaseConnect(query, values);
}

const updateCollectUserDetails = async(
  userId,
  age,
  gender,
  bodyType,
  chest,
  waist,
  hips,
  goals,
  style,
  image
) => {
  const query = `
    UPDATE collect_user_details
    SET age=?, gender=?, body_type=?, chest_in=?, waist_in=?, hips_in=?, goals=?, personal_style=?, image=?
    WHERE userId=?`;

  const values = [age, gender, bodyType, chest, waist, hips, goals, style, image, userId];
  return await databaseConnect(query, values);
}

const getCollectUserDetailsByUserId = async(userId) => {
  const query = `SELECT * FROM collect_user_details WHERE userId=? LIMIT 1`;
  return await databaseConnect(query, [userId]);
}

const updateUserDetailsByUserId = async (userId, data) => {
  const fields = [];
  const values = [];

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null && value !== "") {
      fields.push(`${key}=?`);
      values.push(value);
    }
  }

  if (fields.length === 0) {
    return; // nothing to update
  }

  const query = `
    UPDATE collect_user_details
    SET ${fields.join(", ")}
    WHERE userId=?`;

  values.push(userId);

  return await databaseConnect(query, values);
};



const getUserByUserId = async(userId) => {
  const query = `SELECT * FROM users WHERE id=? LIMIT 1`;
  return await databaseConnect(query, [userId]);
}

const getAllUsersData = async() => {
  const query = `
      SELECT 
        u.id AS userId,
        u.fullName,
        u.number,
        u.email,
        u.is_admin,
        c.age,
        c.gender,
        c.body_type,
        c.goals,
        c.chest_in,
        c.waist_in,
        c.hips_in,
        c.personal_style,
        c.image,
        u.is_delete
      FROM users u
      LEFT JOIN collect_user_details c ON u.id = c.userId;
    `;
  return await databaseConnect(query, []);
}

const getUsersDataById = async(userId) => {
  const query = `
      SELECT 
        u.id AS userId,
        u.fullName,
        u.number,
        u.email,
        u.is_admin,
        c.age,
        c.gender,
        c.body_type,
        c.goals,
        c.chest_in,
        c.waist_in,
        c.hips_in,
        c.personal_style,
        c.image
      FROM users u
      LEFT JOIN collect_user_details c ON u.id = userId where u.id = ?;
    `;
  return await databaseConnect(query, [userId]);
}

// ✅ Update users table
const updateUserTable = async (userId, { fullName, number, email, is_admin }) => {
  let query = `
    UPDATE users 
    SET fullName = ?, number = ?, email = ?`;
  let params = [fullName, number, email];

  if (is_admin !== undefined) {
    query += `, is_admin = ?`;
    params.push(is_admin);
  }

  query += ` WHERE id = ?`;
  params.push(userId);

  return await databaseConnect(query, params);
};

const updateCollectUserDetailsExceptImage = async (
  userId,
  { age, gender, body_type, goals, chest_in, waist_in, hips_in, personal_style }
) => {
  let goalsValue = Array.isArray(goals) ? JSON.stringify(goals) : goals;

  const query = `
    UPDATE collect_user_details
    SET age = ?, gender = ?, body_type = ?, goals = ?, chest_in = ?, waist_in = ?, hips_in = ?, personal_style = ?
    WHERE userId = ?;
  `;

  return await databaseConnect(query, [
    age,
    gender,
    body_type,
    goalsValue,
    chest_in,
    waist_in,
    hips_in,
    personal_style,
    userId,
  ]);
};

const deleteUserTemporarely = async (userId) => {
  const query = 'UPDATE users SET is_delete = 1 WHERE id = ?';
  return await databaseConnect(query, [userId]);
}

// const getProducts = async () => {
//   const query = 'SELECT * FROM product_details';
//   return await databaseConnect(query, []);
// }

const detectGenderFromText = (text = "") => {
  const lower = text.toLowerCase();

  // CRITICAL: Check for "women" and "woman" FIRST (more specific)
  // This prevents "men" from matching inside "women"
  if (/\b(women|woman|female|girl|girls|lady|ladies|womens|women's|woman's|womans)\b/.test(lower)) {
    return "woman"; // ✅ Matches database value
  }

  // Then check for male-related terms
  if (/\b(men|man|male|boy|boys|mens|men's|man's|mans)\b/.test(lower)) {
    return "men"; // ✅ Matches database value
  }

  return "";
};

const getProductsByEntityKeyword = async (entityKeyword) => {
  // First try EXACT match
  let query = `
    SELECT * FROM products
    WHERE LOWER(entity_keyword) = LOWER(?)
    ORDER BY product_id DESC
    LIMIT 50
  `;
  let results = await databaseConnect(query, [entityKeyword]);
  
  // If no exact match, try LIKE (but more precise)
  if (results.length === 0) {
    query = `
      SELECT * FROM products
      WHERE LOWER(entity_keyword) LIKE LOWER(?)
      ORDER BY product_id DESC
      LIMIT 50
    `;
    results = await databaseConnect(query, [`%${entityKeyword}%`]);
  }
  
  return results;
};

const getProductsByColor = async (color) => {
  const query = `
    SELECT * FROM products
    WHERE FIND_IN_SET(
      LOWER(?),
      REPLACE(REPLACE(LOWER(colors), ', ', ','), ' ', '')
    ) > 0
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [color.toLowerCase()]);
};

const getProductsByKeyword = async (keyword) => {
  const query = `
    SELECT * FROM products
    WHERE LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
       OR LOWER(name) LIKE CONCAT('%', LOWER(?), '%')
       OR LOWER(description) LIKE CONCAT('%', LOWER(?), '%')
    ORDER BY 
      CASE 
        WHEN LOWER(entity_keyword) = LOWER(?) THEN 1
        WHEN LOWER(entity_keyword) LIKE CONCAT(LOWER(?), '%') THEN 2
        ELSE 3
      END,
      product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [
    keyword, keyword, keyword,
    keyword, keyword
  ]);
};

const getProductsByGender = async (gender) => {
  const query = `
    SELECT * FROM products
    WHERE LOWER(gender) = LOWER(?)
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [gender]);
};

const getProducts = async () => {
  const query = "SELECT * FROM products ORDER BY RAND() LIMIT 50";
  return await databaseConnect(query, []);
};

// Get distinct colors dynamically
const getColors = async () => {
  const query = `
    SELECT DISTINCT TRIM(LOWER(REPLACE(REPLACE(colors, ', ', ','), ' ', ''))) AS color
    FROM products
    WHERE colors IS NOT NULL AND colors != ''
  `;
  return await databaseConnect(query, []);
};

async function updateUserImage(userId, imageUrl) {
  const query = `UPDATE collect_user_details SET image = ? WHERE userId = ?`;
  return await databaseConnect(query, [imageUrl, userId]);
}

async function createUserWithImage(userId, imageUrl) {
  const query = `INSERT INTO collect_user_details (userId, gender, age, image) VALUES (?, 'Prefer not to say', '18–24', ?)`;
  return await databaseConnect(query, [userId, imageUrl]);
}

const addUserQuery = async (userId, queryText, queryType = 'chatbot') => {
  const query = `INSERT INTO user_query (user_id, user_query, query_type) VALUES (?, ?, ?)`;
  return await databaseConnect(query, [userId, queryText, queryType]);
};

const getUserQueries = async (userId) => {
  const allQueries = await databaseConnect(
    `SELECT * FROM user_query WHERE user_id = ? ORDER BY id ASC`,
    [userId]
  );

  // Separate chatbot sessions from try-on sessions
  const chatbotSessions = [];
  const tryOnSessions = [];
  let currentChatbotSession = [];
  
  for (const query of allQueries) {
    if (query.query_type === 'tryon') {
      // Try-on sessions are individual entries
      tryOnSessions.push(query);
    } else {
      // Chatbot sessions use the END marker
      if (query.user_query === "[END_OF_QUERY_SESSION]") {
        if (currentChatbotSession.length > 0) {
          chatbotSessions.push([...currentChatbotSession]);
          currentChatbotSession = [];
        }
      } else {
        currentChatbotSession.push(query);
      }
    }
  }
  
  return {
    chatbotSessions,
    tryOnSessions
  };
};

const checkEmailExists = async (email) => {
  const query = `
    SELECT id FROM users WHERE email = ? AND is_delete = 0
  `;
  return await databaseConnect(query, [email]);
};

const getVoteWithProduct = async (voteId) => {
  const query = `
    SELECT 
        v.id AS vote_id,
        v.img_url,
        v.user_id,
        v.product_id,
        p.name,
        p.price,
        p.colors,
        p.size_variants,
        p.description
    FROM votes v
    LEFT JOIN products p ON v.product_id = p.product_id
    WHERE v.id = ?
  `;
  return await databaseConnect(query, [voteId]);

};

// ==========================================
// DATABASE QUERY FUNCTIONS (Add to repository file)
// ==========================================

const getProductsByEntityColorGenderExact = async (keyword, color, gender) => {
  const query = `
    SELECT *
    FROM products
    WHERE (
      LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
      OR LOWER(name) LIKE CONCAT('%', LOWER(?), '%')
      OR LOWER(description) LIKE CONCAT('%', LOWER(?), '%')
    )
      AND LOWER(gender) = LOWER(?)
      AND (
        FIND_IN_SET(?, REPLACE(LOWER(colors), ' ', '')) > 0
        OR LOWER(colors) LIKE CONCAT('%', ?, '%')
      )
      AND LOWER(colors) NOT LIKE '%multicoloured%'
      AND LOWER(colors) NOT LIKE '%multicolored%'
      AND LOWER(colors) NOT LIKE '%multi color%'
      AND LOWER(colors) NOT LIKE '%multi-colour%'
      AND LOWER(colors) NOT LIKE '%multi colour%'
    ORDER BY product_id DESC
    LIMIT 50
  `;

  const params = [
    keyword,       // for entity_keyword
    keyword,       // for name
    keyword,       // for description
    gender,        // gender filter
    color.toLowerCase(), // FIND_IN_SET for color
    color.toLowerCase(), // LIKE for color
  ];

  return await databaseConnect(query, params);
};

const getProductsByEntityColorExact = async (entityKeyword, color) => {  // tomorrow
  const query = `
    SELECT * FROM products
    WHERE LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
      AND (
        FIND_IN_SET(?, REPLACE(LOWER(colors), ' ', '')) > 0
        OR LOWER(colors) LIKE CONCAT('%', ?, '%')
      )
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [entityKeyword, color.toLowerCase(), color.toLowerCase()]);
};

const getProductsByEntityGenderExact = async (entityKeyword, gender) => {
  console.log("getProductsByEntityGenderExact products for entityKeyword:", entityKeyword, "and gender:", gender);
  
  const query = `
    SELECT * FROM products
    WHERE LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
      AND LOWER(gender) = LOWER(?)
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [entityKeyword, gender]);
};

const getProductsByColorClothTypeGender = async (color, clothType, gender, synonyms = []) => {
  // Build dynamic conditions for entity_keyword + synonyms
  const synonymConditions = synonyms.map(() => `LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')`).join(' OR ');
  const allKeywordConditions = `
    (
      LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
      ${synonymConditions ? ' OR ' + synonymConditions : ''}
      OR LOWER(cloth_type) LIKE CONCAT('%', LOWER(?), '%')
    )
  `;

  const query = `
    SELECT *
    FROM products
    WHERE ${allKeywordConditions}
      AND LOWER(gender) = LOWER(?)
      AND (
        FIND_IN_SET(?, REPLACE(LOWER(colors), ' ', '')) > 0
        OR LOWER(colors) LIKE CONCAT('%', ?, '%')
      )
      AND LOWER(colors) NOT LIKE '%multicoloured%'
      AND LOWER(colors) NOT LIKE '%multicolored%'
      AND LOWER(colors) NOT LIKE '%multi color%'
      AND LOWER(colors) NOT LIKE '%multi-colour%'
      AND LOWER(colors) NOT LIKE '%multi colour%'
    ORDER BY product_id DESC
    LIMIT 50
  `;

  // Parameters
  const params = [
    clothType, // first for cloth_type check
    ...synonyms, // add all synonyms for entity_keyword
    clothType, // again for cloth_type LIKE
    gender,
    color.toLowerCase(),
    color.toLowerCase()
  ];

  return await databaseConnect(query, params);
};

const getProductsByColorClothType = async (color, clothType) => {
  const query = `
    SELECT * FROM products
    WHERE LOWER(cloth_type) = LOWER(?)
      AND (
        FIND_IN_SET(?, REPLACE(LOWER(colors), ' ', '')) > 0
        OR LOWER(colors) LIKE CONCAT('%', ?, '%')
      )
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [clothType, color.toLowerCase(), color.toLowerCase()]);
};

const getProductsByColorKeywordGender = async (color, keyword, gender) => {
  const query = `
    SELECT * FROM products
    WHERE LOWER(gender) = LOWER(?)
      AND (
        LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
        OR LOWER(name) LIKE CONCAT('%', LOWER(?), '%')
        OR LOWER(description) LIKE CONCAT('%', LOWER(?), '%')
      )
      AND (
        FIND_IN_SET(?, REPLACE(LOWER(colors), ' ', '')) > 0
        OR LOWER(colors) LIKE CONCAT('%', ?, '%')
      )
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [gender, keyword, keyword, keyword, color.toLowerCase(), color.toLowerCase()]);
};

const getProductsByColorKeywordOnly = async (color, keyword) => {
  const query = `
    SELECT * FROM products
    WHERE (
      LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
      OR LOWER(name) LIKE CONCAT('%', LOWER(?), '%')
      OR LOWER(description) LIKE CONCAT('%', LOWER(?), '%')
    )
    AND (
      FIND_IN_SET(?, REPLACE(LOWER(colors), ' ', '')) > 0
      OR LOWER(colors) LIKE CONCAT('%', ?, '%')
    )
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [keyword, keyword, keyword, color.toLowerCase(), color.toLowerCase()]);
};

const getProductsByKeywordGenderOnly = async (keyword, gender) => {
  const query = `
    SELECT * FROM products
    WHERE LOWER(gender) = LOWER(?)
      AND (
        LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
        OR LOWER(name) LIKE CONCAT('%', LOWER(?), '%')
        OR LOWER(description) LIKE CONCAT('%', LOWER(?), '%')
      )
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [gender, keyword, keyword, keyword]);
};

const getProductsByKeywordClothTypeOnly = async (keyword, clothType) => {
  const query = `
    SELECT * FROM products
    WHERE LOWER(cloth_type) = LOWER(?)
      AND (
        LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
        OR LOWER(name) LIKE CONCAT('%', LOWER(?), '%')
        OR LOWER(description) LIKE CONCAT('%', LOWER(?), '%')
      )
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [clothType, keyword, keyword, keyword]);
};

const getProductsByKeywordClothTypeGender = async (keyword, clothType, gender) => {
  const query = `
    SELECT * FROM products
    WHERE LOWER(cloth_type) = LOWER(?)
      AND LOWER(gender) = LOWER(?)
      AND (
        LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
        OR LOWER(name) LIKE CONCAT('%', LOWER(?), '%')
        OR LOWER(description) LIKE CONCAT('%', LOWER(?), '%')
      )
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [clothType, gender, keyword, keyword, keyword]);
};

const getProductsByEntityKeywordOnly = async (entityKeyword) => {
  const query = `
    SELECT * FROM products
    WHERE LOWER(entity_keyword) LIKE CONCAT('%', LOWER(?), '%')
    ORDER BY product_id DESC
    LIMIT 50
  `;
  return await databaseConnect(query, [entityKeyword]);
};

const getProductsForAdmin = async (page = 1, limit = 10) => {
  const offset = (page - 1) * limit;

  const countQuery = "SELECT COUNT(*) as total FROM products";
  const countResult = await databaseConnect(countQuery);
  const total = countResult[0]?.total || 0;

  const query = `
    SELECT 
      product_id, name, price, colors, size_variants, description,
      all_images, entity_keyword, brand, cloth_type, time_stamp,
      gender, country, site_link, category
    FROM products
    ORDER BY time_stamp DESC
    LIMIT ? OFFSET ?
  `;

  const rawProducts = await databaseConnect(query, [limit, offset]);

  return {
    products: rawProducts,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalProducts: total,
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  };
};

module.exports = { createUser, getUserByEmail , updatePasswordByEmail, getVoteByUserAndImage, insertVote, updateVote, deleteVote, deletePhoto, getVotesByUser, updateComment, insertUserDetails, updateUserDetails, getUserDetailsByUserId, insertCollectUserDetails, updateCollectUserDetails, getCollectUserDetailsByUserId, updateUserDetailsByUserId, getUserByUserId, getAllUsersData, getUsersDataById, updateUserTable, updateCollectUserDetailsExceptImage, 
  deleteUserTemporarely, getProducts, getProductsByColor, getProductsByKeyword, getColors,
  updateUserImage, createUserWithImage, addUserQuery, getUserQueries, checkEmailExists, getProductsByGender, getVoteWithProduct, getProductsByEntityKeyword, detectGenderFromText,
getProductsByEntityColorGenderExact,
getProductsByEntityColorExact,
getProductsByEntityGenderExact, getProductsByColorClothTypeGender, getProductsByColorClothType,
getProductsByColorKeywordGender, getProductsByColorKeywordOnly,
getProductsByKeywordGenderOnly, getProductsByKeywordClothTypeOnly, getProductsByKeywordClothTypeGender, getProductsByEntityKeywordOnly, getProductsForAdmin };

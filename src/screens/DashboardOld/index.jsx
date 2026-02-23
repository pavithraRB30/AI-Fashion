import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './styles.css';

const Dashboard = () => {
  const [commentedItems, setCommentedItems] = useState([]);
  const baseURL = import.meta.env.VITE_API_URL;

  console.log("commentedItems",commentedItems);
  
  const user = JSON.parse(localStorage.getItem("userData"));

  // const userId = user?.userId;
  console.log("user",user);
  
  try {
    const storedUser = localStorage.getItem("userData");
    console.log("storedUser",storedUser);
    
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch (err) {
    console.error("Failed to parse userData:", err);
  }

  const userId = user?.userId;

  console.log("userId",userId);
  

  useEffect(() => {
    if (!userId) return;

    const fetchVotes = async () => {
      try {
        const res = await axios.get(`${baseURL}/api/vote/${userId}`);
        const votes = res.data.liked || [];

        // ✅ Filter only those with non-empty comments
        const commented = votes.filter(vote => vote.comment && vote.comment.trim() !== "");
        setCommentedItems(commented);
      } catch (error) {
        console.error("Error fetching comments:", error);
      }
    };

    fetchVotes();
  }, [userId, baseURL]);

  return (
    <div className="gallery-container">
      <h2>My Try-On Comments</h2>
      <div className="gallery">
        {commentedItems.length === 0 ? (
          <p>No comments available.</p>
        ) : (
          commentedItems.map((item) => (
             
              <div className="comments">
                <div className="comment">
                  <strong>Comment:</strong> {item.comment}
                </div>
              </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;

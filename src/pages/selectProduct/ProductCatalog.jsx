import React, { useState } from "react";
import imagePath from "../../components/imagePath";
import "./style.css";
import { useEffect } from "react";
import axios from "axios";

const ProductCatalog = ({
  getResponse,
  onImageClick,
  size,
  gender,
  type,
  resultImage = null,
  length_type = "",
}) => {
  const onZoomClick = (imageUrl) => {
    // Show modal or use any lightbox lib like react-image-lightbox
    setModalImage(imageUrl);
    setShowModal(true);
  };
  const [showModal, setShowModal] = useState(false);
  const [modalImage, setModalImage] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);

  // useEffect(() => {
  //     // Sample API call on component mount
  //     axios.get("http://:5000/api/try-on")
  //         .then(response => {
  //             console.log("API Response:", response.data);
  //         })
  //         .catch(error => {
  //             console.error("Error fetching API:", error);
  //         });
  // }, []);
  // const productsLists = [
  //     {
  //         id: 1,
  //         name: "Red Dress",
  //         description: "A stylish red dress for any occasion.",
  //         price: 49.99,
  //         image: imagePath.imageOne,
  //     },
  //     {
  //         id: 2,
  //         name: "Blue Jacket",
  //         description: "A cool blue jacket to keep you warm.",
  //         price: 79.99,
  //         image: imagePath.imageTwo,
  //     },
  //     {
  //         id: 3,
  //         name: "Louis Philippe",
  //         description: "long coat-like tunic, usually made of luxurious fabrics.",
  //         price: 86.69,
  //         image: imagePath.imageThree,
  //     },
  //     {
  //         id: 4,
  //         name: "ColorFul synthetic",
  //         description: "Stylish wall, shot with cotton.",
  //         price: 70.69,
  //         image: imagePath.imageFour,
  //     },
  //     {
  //         id: 5,
  //         name: "Fabric curts and jeans",
  //         description: "Blue wall, jean with long-fit.",
  //         price: 40.69,
  //         image: imagePath.imageFive,
  //     },
  //     {
  //         id: 6,
  //         name: "Peter England Elite",
  //         description: "Men Printed Bandhgala Slim-Fit.",
  //         price: 106.69,
  //         image: "http://assets.myntassets.com/v1/images/style/properties/ce424f00da35e5aaf200393b1bf7d9dd_images.jpg",
  //     },
  //     {
  //         id: 7,
  //         name: "Peter England Elite",
  //         description: "Men Printed Bandhgala Slim-Fit.",
  //         price: 106.69,
  //         image: "http://assets.myntassets.com/v1/images/style/properties/5fd41c8046d45cbdc8b3b9690a6fd6be_images.jpg",
  //     },
  //     {
  //         id: 8,
  //         name: "Peter England Elite",
  //         description: "Men Printed Bandhgala Slim-Fit.",
  //         price: 106.69,
  //         image: "http://assets.myntassets.com/v1/images/style/properties/bfa6bc3cf0134934aefc6abfa07486dc_images.jpg",
  //     },
  //     {
  //         id: 9,
  //         name: "nine",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/Nike-Sahara-Team-India-Fanwear-Round-Neck-Jersey_2d27392cc7d7730e8fee0755fd41d30c_images.jpg",
  //     },
  //     {
  //         id: 10,
  //         name: "Ten",
  //         image: "http://assets.myntassets.com/assets/images/1165/2018/2/28/11519814282010-Nike-Mean-Team-India-Cricket-Jersey-6241519814281812-1.jpg",
  //     },
  //     {
  //         id: 11,
  //         name: "Eleven",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/1338763a483e61bccc60b62c7a9026c6_images.jpg",
  //     },
  //     {
  //         id: 12,
  //         name: "Twealth",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/aa0b42f2cdd16107a56b7190b4a1f542_images.jpg",
  //     },
  //     {
  //         id: 13,
  //         name: "Thirteen",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/470f495a596697306cc22fe87b8c5916_images.jpg",
  //     },
  //     {
  //         id: 14,
  //         name: "Fourteen",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/6646ae2e4751cf5b135c233ad900f333_images.jpg",
  //     },
  //     {
  //         id: 15,
  //         name: "Fifteen",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/5fd41c8046d45cbdc8b3b9690a6fd6be_images.jpg",
  //     },
  //     {
  //         id: 16,
  //         name: "Sixteen",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/ce424f00da35e5aaf200393b1bf7d9dd_images.jpg",
  //     },
  //     {
  //         id: 17,
  //         name: "Seventeen",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/c1fb30361762f0d1e5d553422eb718e8_images.jpg",
  //     },
  //     {
  //         id: 18,
  //         name: "Eighteen",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/ce424f00da35e5aaf200393b1bf7d9dd_images.jpg",
  //     },
  //     {
  //         id: 19,
  //         name: "Nighteen",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/20a4bd409d2f3d7d03f73d271870ec43_images.jpg",
  //     },
  //     {
  //         id: 20,
  //         name: "Twenty",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/2c88e0246d886c8e25ee48051415d29a_images.jpg",
  //     },
  //     {
  //         id: 21,
  //         name: "Twentyone",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/1f978791c85838728fdd3140592da89a_images.jpg",
  //     },
  //     {
  //         id: 22,
  //         name: "Twentytwo",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/de56aa695dee85e52940259ae95026cc_images.jpg",
  //     },
  //     {
  //         id: 23,
  //         name: "Twentythree",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/f64b458800bc9aff9805bb53ea1d01e3_images.jpg",
  //     },
  //     {
  //         id: 24,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/9fde418adaf266ebb1b66bfe9640bd61_images.jpg",
  //     },
  //     {
  //         id: 25,
  //         name: "twofive",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/09a1078b51c583bdb9bd4f54c6a10e75_images.jpg",
  //     },
  //     {
  //         id: 26,
  //         name: "twosix",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/e5bbf781372cc7f852f7346c89eb2924_images.jpg",
  //     },
  //     {
  //         id: 27,
  //         name: "twoseven",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/e4aec9cca8e2b2f1f4e1957c22d28f1e_images.jpg",
  //     },
  //     {
  //         id: 28,
  //         name: "twoeight",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/9fde418adaf266ebb1b66bfe9640bd61_images.jpg",
  //     },
  //     {
  //         id: 29,
  //         name: "twonine",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/51ab8d8d88276ff2d28ec56d35924083_images.jpg",
  //     },
  //     {
  //         id: 30,
  //         name: "threezero",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/4ed9caa5bcfa7c21903551be139494c8_images.jpg",
  //     },
  //     {
  //         id: 31,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/a49d13348e9ba3088fb82e43ea059391_images.jpg",
  //     },
  //     {
  //         id: 32,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/9489239f68c0eff77a204ba9f6bc18fd_images.jpg",
  //     },
  //     {
  //         id: 33,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/7042626a26ad0a3a00a087a4f249b81a_images.jpg",
  //     },
  //     {
  //         id: 34,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/7ef5127388be765faf04dad2d78903c8_images.jpg",
  //     },
  //     {
  //         id: 35,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/cfcc721cdc48cc2d913e19988972066c_images.jpg",
  //     },
  //     {
  //         id: 36,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/cf402a4495f34da7b778eb6b998232cd_images.jpg",
  //     },
  //     {
  //         id: 37,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/9fde418adaf266ebb1b66bfe9640bd61_images.jpg",
  //     },
  //     {
  //         id: 38,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/f5c0932dbfb3f6b11292de54225c8fc5_images.jpg",
  //     },
  //     {
  //         id: 39,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/1e91b2c8dbfbe44174871ec3cf1cf314_images.jpg",
  //     },
  //     {
  //         id: 40,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/7233b46682d780c87b390552c4ac9c50_images.jpg",
  //     },
  //     {
  //         id: 41,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/564c1317c204066e6e7c440cfb69e7f5_images.jpg",
  //     },
  //     {
  //         id: 42,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/94de00f5c102026ccf319360ae23bd3a_images.jpg",
  //     },
  //     {
  //         id: 43,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/6b6acd9a9543e1f1c9c40af34dc1060d_images.jpg",
  //     },
  //     {
  //         id: 44,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/c17c1c3db552b6572ac65a7da9015e97_images.jpg",
  //     },
  //     {
  //         id: 45,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/3ad30506d9eb990e98e6268f916ab507_images.jpg",
  //     },
  //     {
  //         id: 46,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/72fe4b02d02bbc90015f42b89e657cdc_images.jpg",
  //     },
  //     {
  //         id: 47,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/cf289bb7bc9dfa25dfdfeeb1f34aab73_images.jpg",
  //     },
  //     {
  //         id: 48,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/809975ee7971d8a9faa437db7460eb9c_images.jpg",
  //     },
  //     {
  //         id: 49,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/977b2d350edf51bf7875066e3c54b0b8_images.jpg",
  //     },
  //     {
  //         id: 50,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/e5a36d93c76a5b336d60a125cb812904_images.jpg",
  //     },
  //     {
  //         id: 51,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/eead597be9188766bd6703e5bca0c7b6_images.jpg",
  //     },
  //     {
  //         id: 52,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/60311352abfe03e7e3a351a9a9c1b7c6_images.jpg",
  //     },
  //     {
  //         id: 53,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/daa6b5b46f0c9dbf02c1edf0377b9b4a_images.jpg",
  //     },
  //     {
  //         id: 54,
  //         name: "Twentyfour",
  //         image: "http://assets.myntassets.com/v1/images/style/properties/Kipsta-Men-Sports-White-T-shirt_079739496595d1f7110903caccce6619_images.jpg",
  //     },
  // ];

  // const productsLists = [{ "id": 1, "name": "Female Bottom 1....", "description": "Stylish and modern look.", "price": 41.46, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_1.jpg", "gender": "female", "type": "bottom", "size": ["L", "XL"] }, { "id": 2, "name": "Female Bottom 2", "description": "Perfect for everyday wear.", "price": 71.16, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_2.jpg", "gender": "female", "type": "bottom", "size": ["M", "XL", "XS"] }, { "id": 3, "name": "Female Bottom 3", "description": "Stylish and modern look.", "price": 52.23, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_3.jpg", "gender": "female", "type": "bottom", "size": ["S", "M"] }, { "id": 4, "name": "Female Bottom 4", "description": "Elegant and versatile outfit.", "price": 64.95, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_4.jpg", "gender": "female", "type": "bottom", "size": ["L", "XS"] }, { "id": 5, "name": "Female Bottom 5", "description": "Trendy and comfortable design.", "price": 77.39, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_5.jpg", "gender": "female", "type": "bottom", "size": ["XS", "XL", "L", "S"] }, { "id": 6, "name": "Female Bottom 6", "description": "Perfect for everyday wear.", "price": 56.49, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_6.jpg", "gender": "female", "type": "bottom", "size": ["XS", "M"] }, { "id": 7, "name": "Female Bottom 7", "description": "Stylish and modern look.", "price": 28.25, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_7.jpg", "gender": "female", "type": "bottom", "size": ["XL", "M", "XS", "S"] }, { "id": 8, "name": "Female Full 1", "description": "Trendy and comfortable design.", "price": 30.44, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/full/img_1.jpg", "gender": "female", "type": "full", "size": ["XL", "M", "L"] }, { "id": 9, "name": "Female Full 2", "description": "Elegant and versatile outfit.", "price": 26.27, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/full/img_2.jpg", "gender": "female", "type": "full", "size": ["M", "XL", "XS"] }, { "id": 10, "name": "Female Full 3", "description": "Stylish and modern look.", "price": 26.52, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/full/img_3.jpg", "gender": "female", "type": "full", "size": ["XS", "XL"] }, { "id": 11, "name": "Female Full 4", "description": "Elegant and versatile outfit.", "price": 57.65, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/full/img_4.jpg", "gender": "female", "type": "full", "size": ["XS", "XL", "M"] }, { "id": 12, "name": "Female Top 1", "description": "Elegant and versatile outfit.", "price": 39.36, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_1.png", "gender": "female", "type": "top", "size": ["M", "XL"] }, { "id": 13, "name": "Female Top 2", "description": "Perfect for everyday wear.", "price": 55.3, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_2.png", "gender": "female", "type": "top", "size": ["XL", "M", "S", "L"] }, { "id": 14, "name": "Female Top 3", "description": "Perfect for everyday wear.", "price": 69.83, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_3.png", "gender": "female", "type": "top", "size": ["XL", "L"] }, { "id": 15, "name": "Female Top 4", "description": "Stylish and modern look.", "price": 63.79, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_4.png", "gender": "female", "type": "top", "size": ["M", "S", "L"] }, { "id": 16, "name": "Female Top 5", "description": "Trendy and comfortable design.", "price": 49.62, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_5.png", "gender": "female", "type": "top", "size": ["XL", "M"] }, { "id": 17, "name": "Female Top 6", "description": "Stylish and modern look.", "price": 49.98, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_6.png", "gender": "female", "type": "top", "size": ["S", "XS", "M"] }, { "id": 18, "name": "Female Top 7", "description": "Elegant and versatile outfit.", "price": 57.24, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_7.png", "gender": "female", "type": "top", "size": ["M", "XL", "XS", "S"] }, { "id": 19, "name": "Female Top 8", "description": "Perfect for everyday wear.", "price": 40.61, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_8.png", "gender": "female", "type": "top", "size": ["L", "S"] }, { "id": 20, "name": "Female Top 9", "description": "Trendy and comfortable design.", "price": 67.87, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_9.png", "gender": "female", "type": "top", "size": ["S", "M"] }, { "id": 21, "name": "Female Top 10", "description": "Stylish and modern look.", "price": 51.78, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_10.png", "gender": "female", "type": "top", "size": ["M", "XS"] }, { "id": 22, "name": "Female Top 11", "description": "Perfect for everyday wear.", "price": 63.36, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_11.png", "gender": "female", "type": "top", "size": ["XS", "L"] }, { "id": 23, "name": "Female Top 12", "description": "Stylish and modern look.", "price": 41.41, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_12.png", "gender": "female", "type": "top", "size": ["M", "XL", "S"] }, { "id": 24, "name": "Female Top 13", "description": "Trendy and comfortable design.", "price": 46.66, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_13.png", "gender": "female", "type": "top", "size": ["XL", "M", "S"] }, { "id": 25, "name": "Female Top 14", "description": "Trendy and comfortable design.", "price": 71.07, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_14.png", "gender": "female", "type": "top", "size": ["M", "S"] }, { "id": 26, "name": "Female Top 15", "description": "Perfect for everyday wear.", "price": 68.92, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_15.png", "gender": "female", "type": "top", "size": ["S", "M"] }, { "id": 27, "name": "Female Top 16", "description": "Elegant and versatile outfit.", "price": 37.08, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_16.png", "gender": "female", "type": "top", "size": ["L", "S", "M", "XS"] }, { "id": 28, "name": "Female Top 17", "description": "Stylish and modern look.", "price": 42.96, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_17.png", "gender": "female", "type": "top", "size": ["L", "S", "XL", "XS"] }, { "id": 29, "name": "Female Top 18", "description": "Trendy and comfortable design.", "price": 40.69, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_18.png", "gender": "female", "type": "top", "size": ["XS", "L"] }, { "id": 30, "name": "Female Top 19", "description": "Stylish and modern look.", "price": 41.32, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_19.png", "gender": "female", "type": "top", "size": ["M", "XL"] }, { "id": 31, "name": "Female Top 20", "description": "Perfect for everyday wear.", "price": 67.2, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_20.png", "gender": "female", "type": "top", "size": ["S", "XL"] }, { "id": 32, "name": "Female Top 21", "description": "Trendy and comfortable design.", "price": 44.44, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_21.png", "gender": "female", "type": "top", "size": ["M", "S", "L", "XL"] }, { "id": 33, "name": "Female Top 22", "description": "Perfect for everyday wear.", "price": 61.18, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_22.png", "gender": "female", "type": "top", "size": ["M", "S", "XS"] }, { "id": 34, "name": "Female Top 23", "description": "Perfect for everyday wear.", "price": 38.54, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_23.png", "gender": "female", "type": "top", "size": ["XL", "M"] }, { "id": 35, "name": "Female Top 24", "description": "Perfect for everyday wear.", "price": 78.05, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_24.png", "gender": "female", "type": "top", "size": ["XL", "L", "M"] }, { "id": 36, "name": "Male Bottom 1", "description": "Trendy and comfortable design.", "price": 50.83, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_1.jpg", "gender": "male", "type": "bottom", "size": ["M", "S", "XL"] }, { "id": 37, "name": "Male Bottom 2", "description": "Perfect for everyday wear.", "price": 34.62, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_2.jpg", "gender": "male", "type": "bottom", "size": ["XL", "S", "L"] }, { "id": 38, "name": "Male Bottom 3", "description": "Trendy and comfortable design.", "price": 58.12, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_3.jpg", "gender": "male", "type": "bottom", "size": ["XS", "M", "S", "L"] }, { "id": 39, "name": "Male Bottom 4", "description": "Elegant and versatile outfit.", "price": 42.54, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_4.jpg", "gender": "male", "type": "bottom", "size": ["XS", "XL", "S"] }, { "id": 40, "name": "Male Bottom 5", "description": "Perfect for everyday wear.", "price": 59.64, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_5.jpg", "gender": "male", "type": "bottom", "size": ["XL", "L", "S", "M"] }, { "id": 41, "name": "Male Bottom 6", "description": "Perfect for everyday wear.", "price": 58.53, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_6.jpg", "gender": "male", "type": "bottom", "size": ["S", "M"] }, { "id": 42, "name": "Male Top 1", "description": "Elegant and versatile outfit.", "price": 76.69, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_1.jpg", "gender": "male", "type": "top", "size": ["S", "XL", "XS", "L"] }, { "id": 43, "name": "Male Top 2", "description": "Elegant and versatile outfit.", "price": 61.43, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_2.jpg", "gender": "male", "type": "top", "size": ["S", "XL", "XS"] }, { "id": 44, "name": "Male Top 3", "description": "Trendy and comfortable design.", "price": 69.09, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_3.jpg", "gender": "male", "type": "top", "size": ["S", "M", "XS"] }, { "id": 45, "name": "Male Top 4", "description": "Trendy and comfortable design.", "price": 70.88, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_4.jpg", "gender": "male", "type": "top", "size": ["L", "XS"] }, { "id": 46, "name": "Male Top 5", "description": "Perfect for everyday wear.", "price": 42.26, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_5.jpg", "gender": "male", "type": "top", "size": ["S", "XL", "L", "XS"] }, { "id": 47, "name": "Male Top 6", "description": "Elegant and versatile outfit.", "price": 74.04, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_6.jpg", "gender": "male", "type": "top", "size": ["M", "L", "S", "XL"] },{ "id": 43, "name": "Male Full 1", "description": "Elegant and versatile outfit.", "price": 60.12, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_1.jpg", "gender": "male", "type": "full", "size": ["M", "L", "XL"] },{ "id": 44, "name": "Male Full 2", "description": "Stylish and modern look.", "price": 54.75, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_2.jpg", "gender": "male", "type": "full", "size": ["S", "M", "XL"] },{ "id": 45, "name": "Male Full 3", "description": "Perfect for everyday wear.", "price": 47.89, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_3.jpg", "gender": "male", "type": "full", "size": ["L", "XL", "M"] },{ "id": 46, "name": "Male Full 4", "description": "Trendy and comfortable design.", "price": 65.43, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_4.jpg", "gender": "male", "type": "full", "size": ["S", "M", "L"] },{ "id": 47, "name": "Male Full 5", "description": "Elegant and versatile outfit.", "price": 59.21, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_5.jpg", "gender": "male", "type": "full", "size": ["XS", "S", "M"] },{ "id": 48, "name": "Male Full 6", "description": "Stylish and modern look.", "price": 61.78, "image": "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_6.jpg", "gender": "male", "type": "full", "size": ["M", "L", "XL", "XS"] }];

  const productsLists = [
    {
      id: 1,
      name: "Female Bottom 1....",
      description: "Stylish and modern look.",
      price: 41.46,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_1.jpg",
      gender: "female",
      type: "bottom",
      size: ["L", "XL"],
      length_type: "",
    },
    {
      id: 2,
      name: "Female Bottom 2",
      description: "Perfect for everyday wear.",
      price: 71.16,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_2.jpg",
      gender: "female",
      type: "bottom",
      size: ["M", "XL", "XS"],
      length_type: "",
    },
    {
      id: 3,
      name: "Female Bottom 3",
      description: "Stylish and modern look.",
      price: 52.23,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_3.jpg",
      gender: "female",
      type: "bottom",
      size: ["S", "M"],
      length_type: "",
    },
    {
      id: 4,
      name: "Female Bottom 4",
      description: "Elegant and versatile outfit.",
      price: 64.95,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_4.jpg",
      gender: "female",
      type: "bottom",
      size: ["L", "XS"],
      length_type: "",
    },
    {
      id: 5,
      name: "Female Bottom 5",
      description: "Trendy and comfortable design.",
      price: 77.39,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_5.jpg",
      gender: "female",
      type: "bottom",
      size: ["XS", "XL", "L", "S"],
      length_type: "",
    },
    {
      id: 6,
      name: "Female Bottom 6",
      description: "Perfect for everyday wear.",
      price: 56.49,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_6.jpg",
      gender: "female",
      type: "bottom",
      size: ["XS", "M"],
      length_type: "",
    },
    {
      id: 7,
      name: "Female Bottom 7",
      description: "Stylish and modern look.",
      price: 28.25,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/img_7.jpg",
      gender: "female",
      type: "bottom",
      size: ["XL", "M", "XS", "S"],
      length_type: "",
    },
    {
      id: 8,
      name: "Female Full 1",
      description: "Trendy and comfortable design.",
      price: 30.44,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/full/img_1.jpg",
      gender: "female",
      type: "full",
      size: ["XL", "M", "L"],
      length_type: "",
    },
    {
      id: 9,
      name: "Female Full 2",
      description: "Elegant and versatile outfit.",
      price: 26.27,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/full/img_2.jpg",
      gender: "female",
      type: "full",
      size: ["M", "XL", "XS"],
      length_type: "",
    },
    {
      id: 10,
      name: "Female Full 3",
      description: "Stylish and modern look.",
      price: 26.52,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/full/img_3.jpg",
      gender: "female",
      type: "full",
      size: ["XS", "XL"],
      length_type: "",
    },
    {
      id: 11,
      name: "Female Full 4",
      description: "Elegant and versatile outfit.",
      price: 57.65,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/full/img_4.jpg",
      gender: "female",
      type: "full",
      size: ["XS", "XL", "M"],
      length_type: "",
    },
    {
      id: 12,
      name: "Female Top 1",
      description: "Elegant and versatile outfit.",
      price: 39.36,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_1.png",
      gender: "female",
      type: "top",
      size: ["M", "XL"],
      length_type: "",
    },
    {
      id: 13,
      name: "Female Top 2",
      description: "Perfect for everyday wear.",
      price: 55.3,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_2.png",
      gender: "female",
      type: "top",
      size: ["XL", "M", "S", "L"],
      length_type: "",
    },
    {
      id: 14,
      name: "Female Top 3",
      description: "Perfect for everyday wear.",
      price: 69.83,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_3.png",
      gender: "female",
      type: "top",
      size: ["XL", "L"],
      length_type: "",
    },
    {
      id: 15,
      name: "Female Top 4",
      description: "Stylish and modern look.",
      price: 63.79,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_4.png",
      gender: "female",
      type: "top",
      size: ["M", "S", "L"],
      length_type: "",
    },
    {
      id: 16,
      name: "Female Top 5",
      description: "Trendy and comfortable design.",
      price: 49.62,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_5.png",
      gender: "female",
      type: "top",
      size: ["XL", "M"],
      length_type: "",
    },
    {
      id: 17,
      name: "Female Top 6",
      description: "Stylish and modern look.",
      price: 49.98,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_6.png",
      gender: "female",
      type: "top",
      size: ["S", "XS", "M"],
      length_type: "",
    },
    {
      id: 18,
      name: "Female Top 7",
      description: "Elegant and versatile outfit.",
      price: 57.24,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_7.png",
      gender: "female",
      type: "top",
      size: ["M", "XL", "XS", "S"],
      length_type: "",
    },
    {
      id: 19,
      name: "Female Top 8",
      description: "Perfect for everyday wear.",
      price: 40.61,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_8.png",
      gender: "female",
      type: "top",
      size: ["L", "S"],
      length_type: "",
    },
    {
      id: 20,
      name: "Female Top 9",
      description: "Trendy and comfortable design.",
      price: 67.87,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_9.png",
      gender: "female",
      type: "top",
      size: ["S", "M"],
      length_type: "",
    },
    {
      id: 21,
      name: "Female Top 10",
      description: "Stylish and modern look.",
      price: 51.78,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_10.png",
      gender: "female",
      type: "top",
      size: ["M", "XS"],
      length_type: "",
    },
    {
      id: 22,
      name: "Female Top 11",
      description: "Perfect for everyday wear.",
      price: 63.36,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_11.png",
      gender: "female",
      type: "top",
      size: ["XS", "L"],
      length_type: "",
    },
    {
      id: 23,
      name: "Female Top 12",
      description: "Stylish and modern look.",
      price: 41.41,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_12.png",
      gender: "female",
      type: "top",
      size: ["M", "XL", "S"],
      length_type: "",
    },
    {
      id: 24,
      name: "Female Top 13",
      description: "Trendy and comfortable design.",
      price: 46.66,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_13.png",
      gender: "female",
      type: "top",
      size: ["XL", "M", "S"],
      length_type: "",
    },
    {
      id: 25,
      name: "Female Top 14",
      description: "Trendy and comfortable design.",
      price: 71.07,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_14.png",
      gender: "female",
      type: "top",
      size: ["M", "S"],
      length_type: "",
    },
    {
      id: 26,
      name: "Female Top 15",
      description: "Perfect for everyday wear.",
      price: 68.92,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_15.png",
      gender: "female",
      type: "top",
      size: ["S", "M"],
      length_type: "",
    },
    {
      id: 27,
      name: "Female Top 16",
      description: "Elegant and versatile outfit.",
      price: 37.08,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_16.png",
      gender: "female",
      type: "top",
      size: ["L", "S", "M", "XS"],
      length_type: "",
    },
    {
      id: 28,
      name: "Female Top 17",
      description: "Stylish and modern look.",
      price: 42.96,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_17.png",
      gender: "female",
      type: "top",
      size: ["L", "S", "XL", "XS"],
      length_type: "",
    },
    {
      id: 29,
      name: "Female Top 18",
      description: "Trendy and comfortable design.",
      price: 40.69,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_18.png",
      gender: "female",
      type: "top",
      size: ["XS", "L"],
      length_type: "",
    },
    {
      id: 30,
      name: "Female Top 19",
      description: "Stylish and modern look.",
      price: 41.32,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_19.png",
      gender: "female",
      type: "top",
      size: ["M", "XL"],
      length_type: "",
    },
    {
      id: 31,
      name: "Female Top 20",
      description: "Perfect for everyday wear.",
      price: 67.2,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_20.png",
      gender: "female",
      type: "top",
      size: ["S", "XL"],
      length_type: "",
    },
    {
      id: 32,
      name: "Female Top 21",
      description: "Trendy and comfortable design.",
      price: 44.44,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_21.png",
      gender: "female",
      type: "top",
      size: ["M", "S", "L", "XL"],
      length_type: "",
    },
    {
      id: 33,
      name: "Female Top 22",
      description: "Perfect for everyday wear.",
      price: 61.18,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_22.png",
      gender: "female",
      type: "top",
      size: ["M", "S", "XS"],
      length_type: "",
    },
    {
      id: 34,
      name: "Female Top 23",
      description: "Perfect for everyday wear.",
      price: 38.54,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_23.png",
      gender: "female",
      type: "top",
      size: ["XL", "M"],
      length_type: "",
    },
    {
      id: 35,
      name: "Female Top 24",
      description: "Perfect for everyday wear.",
      price: 78.05,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/top/img_24.png",
      gender: "female",
      type: "top",
      size: ["XL", "L", "M"],
      length_type: "",
    },
    {
      id: 36,
      name: "Male Bottom 1",
      description: "Trendy and comfortable design.",
      price: 50.83,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_1.jpg",
      gender: "male",
      type: "bottom",
      size: ["M", "S", "XL"],
      length_type: "",
    },
    {
      id: 37,
      name: "Male Bottom 2",
      description: "Perfect for everyday wear.",
      price: 34.62,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_2.jpg",
      gender: "male",
      type: "bottom",
      size: ["XL", "S", "L"],
      length_type: "",
    },
    {
      id: 38,
      name: "Male Bottom 3",
      description: "Trendy and comfortable design.",
      price: 58.12,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_3.jpg",
      gender: "male",
      type: "bottom",
      size: ["XS", "M", "S", "L"],
      length_type: "",
    },
    {
      id: 39,
      name: "Male Bottom 4",
      description: "Elegant and versatile outfit.",
      price: 42.54,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_4.jpg",
      gender: "male",
      type: "bottom",
      size: ["XS", "XL", "S"],
      length_type: "",
    },
    {
      id: 40,
      name: "Male Bottom 5",
      description: "Perfect for everyday wear.",
      price: 59.64,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_5.jpg",
      gender: "male",
      type: "bottom",
      size: ["XL", "L", "S", "M"],
      length_type: "",
    },
    {
      id: 41,
      name: "Male Bottom 6",
      description: "Perfect for everyday wear.",
      price: 58.53,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/bottom/img_6.jpg",
      gender: "male",
      type: "bottom",
      size: ["S", "M"],
      length_type: "",
    },
    {
      id: 42,
      name: "Male Top 1",
      description: "Elegant and versatile outfit.",
      price: 76.69,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_1.jpg",
      gender: "male",
      type: "top",
      size: ["S", "XL", "XS", "L"],
      length_type: "",
    },
    {
      id: 43,
      name: "Male Top 2",
      description: "Elegant and versatile outfit.",
      price: 61.43,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_2.jpg",
      gender: "male",
      type: "top",
      size: ["S", "XL", "XS"],
      length_type: "",
    },
    {
      id: 44,
      name: "Male Top 3",
      description: "Trendy and comfortable design.",
      price: 69.09,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_3.jpg",
      gender: "male",
      type: "top",
      size: ["S", "M", "XS"],
      length_type: "",
    },
    {
      id: 45,
      name: "Male Top 4",
      description: "Trendy and comfortable design.",
      price: 70.88,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_4.jpg",
      gender: "male",
      type: "top",
      size: ["L", "XS"],
      length_type: "",
    },
    {
      id: 46,
      name: "Male Top 5",
      description: "Perfect for everyday wear.",
      price: 42.26,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_5.jpg",
      gender: "male",
      type: "top",
      size: ["S", "XL", "L", "XS"],
      length_type: "",
    },
    {
      id: 47,
      name: "Male Top 6",
      description: "Elegant and versatile outfit.",
      price: 74.04,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/top/img_6.jpg",
      gender: "male",
      type: "top",
      size: ["M", "L", "S", "XL"],
      length_type: "",
    },
    {
      id: 43,
      name: "Male Full 1",
      description: "Elegant and versatile outfit.",
      price: 60.12,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_1.jpg",
      gender: "male",
      type: "full",
      size: ["M", "L", "XL"],
      length_type: "",
    },
    {
      id: 44,
      name: "Male Full 2",
      description: "Stylish and modern look.",
      price: 54.75,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_2.jpg",
      gender: "male",
      type: "full",
      size: ["S", "M", "XL"],
      length_type: "",
    },
    {
      id: 45,
      name: "Male Full 3",
      description: "Perfect for everyday wear.",
      price: 47.89,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_3.jpg",
      gender: "male",
      type: "full",
      size: ["L", "XL", "M"],
      length_type: "",
    },
    {
      id: 46,
      name: "Male Full 4",
      description: "Trendy and comfortable design.",
      price: 65.43,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_4.jpg",
      gender: "male",
      type: "full",
      size: ["S", "M", "L"],
      length_type: "",
    },
    {
      id: 47,
      name: "Male Full 5",
      description: "Elegant and versatile outfit.",
      price: 59.21,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_5.jpg",
      gender: "male",
      type: "full",
      size: ["XS", "S", "M"],
      length_type: "",
    },
    {
      id: 48,
      name: "Male Full 6",
      description: "Stylish and modern look.",
      price: 61.78,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/male/full/img_6.jpg",
      gender: "male",
      type: "full",
      size: ["M", "L", "XL", "XS"],
      length_type: "",
    },
    {
      id: 49,
      name: "Female short 1",
      description: "Stylish and modern look.",
      price: 61.78,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/shorts_img.jpeg",
      gender: "female",
      type: "bottom",
      size: ["M", "L", "XL", "XS"],
      length_type: "",
    },
    {
      id: 50,
      name: "Female short 2",
      description: "Stylish and modern look.",
      price: 61.78,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/skirt_img.jpeg",
      gender: "female",
      type: "bottom",
      size: ["M", "L", "XL", "XS"],
      length_type: "",
    },
    {
      id: 51,
      name: "Male Full 6",
      description: "Stylish and modern look.",
      price: 61.78,
      image:
        "https://ai-fashion-inventory.s3.ap-south-1.amazonaws.com/clothes/female/bottom/medi_img.png",
      gender: "female",
      type: "full",
      size: ["M", "L", "XL", "XS"],
      length_type: "",
    },
  ];
  console.log(getResponse, "getResponse...m");
  console.log("getResponse...m");

  console.log("productsLists", productsLists);

  // let displayedProducts = [];
  const filteredProducts = productsLists.filter((product) => {
    const matchesSize = !size || product.size.includes(size);
    const matchesGender = !gender || product.gender === gender;
    const matchesType = !type || product.type === type;
    const matchesLengthType =
      !length_type || product.length_type === length_type;

    return matchesSize && matchesGender && matchesType && matchesLengthType;
  });

  console.log("filteredProducts", filteredProducts);

  // if (getResponse.size === "XS") {
  //     displayedProducts = productsLists.slice(0, 6);
  // } else if (getResponse.size === "S") {
  //     displayedProducts = productsLists.slice(6, 12);
  // } else if (getResponse.size === "M") {
  //     displayedProducts = productsLists.slice(12, 18);
  // } else if (getResponse.size === "L") {
  //     displayedProducts = productsLists.slice(18, 24);
  // } else if (getResponse.size === "XL") {
  //     displayedProducts = productsLists.slice(24, 30);
  // } else if (getResponse.size === "2XL") {
  //     displayedProducts = productsLists.slice(36, 42);
  // } else if (getResponse.size === "3XL") {
  //     displayedProducts = productsLists.slice(48, 54);
  // } else if (getResponse.size === "4XL") {
  //     displayedProducts = productsLists.slice(36, 42);
  // } else if (getResponse.size === "5XL") {
  //     displayedProducts = productsLists.slice(12, 18);
  // }

  // console.log("getResponse", getResponse.size);

  // const handleImageClick = (product) => {
  //     console.log(product , "product...");
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-blue-50 p-6">
      <h3 className="product-heading">Product Catalog</h3>

      <div className="grid">
        {/* First grid */}
        <div className="flex-1 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {filteredProducts?.map((product, index) => (
            <div
              key={product.id}
              className="relative group overflow-hidden rounded-lg transition-transform duration-300 hover:scale-105"
              style={{
                animation: `screenOpen 0.8s ease-in-out`,
                animationDelay: `${index * 0.1}s`,
                animationFillMode: "forwards",
              }}
            >
              {/* Zoom on click icon */}
              <button
                onClick={() => onZoomClick(product.image)}
                className="absolute top-2 right-2 bg-white p-1 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
                title="View"
              >
                🔍
              </button>

              {/* Select on click image */}
              <div
                onClick={() => {
                  onImageClick(product), setSelectedProductId(product.id);
                }}
                className={`cursor-pointer border-2 ${
                  selectedProductId === product.id
                    ? "border-blue-500"
                    : "border-transparent"
                } hover:border-blue-400 rounded-lg`}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full max-w-[150px] h-auto max-h-[150px] object-cover rounded-lg mx-auto"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Second grid */}
        {/* <div className="flex-1 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2"> */}
        {/* {displayedProducts?.map((product, index) => (
                        <div
                            key={product.id}
                            className="overflow-hidden rounded-lg transition-transform duration-300 hover:scale-105"
                            style={{
                                animation: `screenOpen 0.8s ease-in-out`,
                                animationDelay: `${index * 0.1}s`,
                                animationFillMode: "forwards",
                            }}
                        >
                            <img
                                src={product.image}
                                alt={product.name}
                                className="w-full max-w-[150px] h-auto max-h-[150px] object-cover rounded-lg mx-auto"
                            />
                        </div>
                    ))} */}
        {/* </div> */}

        {/* Third grid */}
        {/* <div className="flex-1 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2"> */}
        {/* {displayedProducts?.map((product, index) => (
                        <div
                            key={product.id}
                            className="overflow-hidden rounded-lg transition-transform duration-300 hover:scale-105"
                            style={{
                                animation: `screenOpen 0.8s ease-in-out`,
                                animationDelay: `${index * 0.1}s`,
                                animationFillMode: "forwards",
                            }}
                        >
                            <img
                                src={product.image}
                                alt={product.name}
                                className="w-full max-w-[150px] h-auto max-h-[150px] object-cover rounded-lg mx-auto"
                            />
                        </div>
                    ))} */}
        {/* </div> */}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="relative">
            <button
              className="absolute top-2 right-2 text-white text-xl"
              onClick={() => setShowModal(false)}
            >
              ✖
            </button>
            <img
              src={modalImage}
              alt="Zoomed"
              className="max-w-[90vw] max-h-[90vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductCatalog;

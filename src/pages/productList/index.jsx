import React, { useEffect, useState } from 'react';
import { Eye, X, Trash2, Edit, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL;

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(false);
  
  // ✅ Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [limit, setLimit] = useState(10); // Products per page

  // Fetch products with pagination
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${baseURL}/api/products-list?page=${currentPage}&limit=${limit}`);
        
        // ✅ Handle products array properly
        const productsData = Array.isArray(res.data.products) ? 
                            res.data.products : 
                            [];
        
        setProducts(productsData);
        setTotalPages(res.data.pagination.totalPages);
        setTotalProducts(res.data.pagination.totalProducts);
        
        console.log('Products loaded:', productsData.length); // Debug log
        console.log('Current page products:', productsData); // Debug log
      } catch (err) {
        console.error('Failed to fetch products:', err);
        alert('Failed to load products');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [currentPage, limit]);

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Handle limit change
  const handleLimitChange = (e) => {
    setLimit(Number(e.target.value));
    setCurrentPage(1); // Reset to first page
  };

  // View product
  const handleView = (product) => {
    setSelectedProduct(product);
    setShowViewModal(true);
  };

  // Prepare edit form
  const handleEditClick = (product) => {
    setEditForm({
      product_id: product.product_id,
      name: product.name || '',
      price: product.price || '',
      colors: product.colors || '',
      size_variants: product.size_variants || '',
      description: product.description || '',
      all_images: product.all_images || '',
      entity_keyword: product.entity_keyword || '',
      brand: product.brand || '',
      cloth_type: product.cloth_type || '',
      gender: product.gender || '',
      country: product.country || '',
      site_link: product.site_link || '',
      category: product.category || '',
    });
    setSelectedProduct(product);
    setShowEditModal(true);
  };

  // Handle form input change
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  // Submit edit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`${baseURL}/api/products/${editForm.product_id}`, editForm);
      setProducts((prev) =>
        prev.map((p) => (p.product_id === editForm.product_id ? { ...p, ...editForm } : p))
      );
      setShowEditModal(false);
      setSelectedProduct(null);
    } catch (err) {
      console.error('Edit failed:', err);
      alert('Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  // Delete product
  const handleDelete = async () => {
    if (!selectedProduct) return;
    try {
      await axios.delete(`${baseURL}/api/products/${selectedProduct.product_id}`);
      // Refresh current page
      const res = await axios.get(`${baseURL}/api/products-list?page=${currentPage}&limit=${limit}`);
      
      const productsData = Array.isArray(res.data.products) ? 
                          res.data.products : 
                          [];
      
      setProducts(productsData);
      setTotalPages(res.data.pagination.totalPages);
      setTotalProducts(res.data.pagination.totalProducts);
      setShowConfirmDelete(false);
      setSelectedProduct(null);
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Failed to delete product');
    }
  };

  // Parse all_images (JSON string or comma-separated)
  const parseImages = (all_images) => {
    if (!all_images) return [];
    try {
      const parsed = JSON.parse(all_images);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch (e) {
      if (all_images.includes(',')) {
        return all_images.split(',').map(url => url.trim()).filter(Boolean);
      } else {
        return all_images.trim() ? [all_images.trim()] : [];
      }
    }
  };

  // Get first image for preview
  const getFirstImage = (all_images) => {
    const images = parseImages(all_images);
    return images.length > 0 ? images[0] : '';
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-[95%] mx-auto">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800">Products List</h2>
            <p className="text-gray-600 mt-1">Manage and edit product information</p>
          </div>

          {/* ✅ Pagination Controls */}
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Showing {Math.min((currentPage - 1) * limit + 1, totalProducts)} - {Math.min(currentPage * limit, totalProducts)} of {totalProducts} products
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={limit}
                onChange={handleLimitChange}
                className="border border-gray-300 rounded px-3 py-1 text-sm"
              >
                <option value={10}>10/page</option>
                <option value={25}>25/page</option>
                <option value={50}>50/page</option>
                <option value={100}>100/page</option>
              </select>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} />
                </button>
                
                <span className="px-3 py-1 border border-gray-300 rounded">
                  {currentPage} of {totalPages}
                </span>
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IMAGE</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">NAME</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PRICE</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">COLORS</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ENTITY KEYWORD</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {products.map((product, index) => (
                  <tr key={product.product_id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{(currentPage - 1) * limit + index + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        {getFirstImage(product.all_images) ? (
                          <img
                            src={getFirstImage(product.all_images).startsWith('http') ? 
                                 getFirstImage(product.all_images) : 
                                 `${baseURL}/images/${getFirstImage(product.all_images)}`}
                            alt={`Product ${index + 1}`}
                            className="w-10 h-10 object-cover rounded"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center">
                            <ImageIcon size={16} className="text-gray-500" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{product.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">${product.price}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{product.colors}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{product.entity_keyword}</td>
                    <td className="px-4 py-3 whitespace-nowrap space-x-2">
                      <button
                        onClick={() => handleView(product)}
                        className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                        title="View"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleEditClick(product)}
                        className="text-green-600 hover:text-green-800 p-1 rounded hover:bg-green-50"
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedProduct(product);
                          setShowConfirmDelete(true);
                        }}
                        className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ✅ Pagination Footer */}
          <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center">
            <div className="text-sm text-gray-700">
              Total products: {totalProducts}
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="px-3 py-1 text-sm border border-gray-300 rounded">
                {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* View Modal */}
      {showViewModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-xl font-bold">Product Details</h3>
              <button onClick={() => setShowViewModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Images */}
                <div>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <ImageIcon size={18} /> Images
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {parseImages(selectedProduct.all_images).map((img, i) => (
                      <img
                        key={i}
                        src={img.startsWith('http') ? img : `${baseURL}/images/${img}`}
                        alt={`Product ${i + 1}`}
                        className="w-20 h-20 object-cover rounded border"
                        onError={(e) => (e.target.style.display = 'none')}
                      />
                    ))}
                    {parseImages(selectedProduct.all_images).length === 0 && (
                      <p className="text-gray-500">No images</p>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-3">
                  <p><span className="font-medium">Name:</span> {selectedProduct.name}</p>
                  <p><span className="font-medium">Price:</span> ${selectedProduct.price}</p>
                  <p><span className="font-medium">Colors:</span> {selectedProduct.colors}</p>
                  <p><span className="font-medium">Entity Keyword:</span> {selectedProduct.entity_keyword}</p>
                  <p><span className="font-medium">Brand:</span> {selectedProduct.brand}</p>
                  <p><span className="font-medium">Cloth Type:</span> {selectedProduct.cloth_type}</p>
                  <p><span className="font-medium">Gender:</span> {selectedProduct.gender}</p>
                  <p><span className="font-medium">Category:</span> {selectedProduct.category}</p>
                  <p><span className="font-medium">Country:</span> {selectedProduct.country}</p>
                  <p><span className="font-medium">Site Link:</span> <a href={selectedProduct.site_link} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">{selectedProduct.site_link}</a></p>
                  <p><span className="font-medium">Description:</span> {selectedProduct.description}</p>
                  <p><span className="font-medium">Size Variants:</span> {selectedProduct.size_variants}</p>
                </div>
              </div>
            </div>
            <div className="p-4 border-t flex justify-end">
              <button
                onClick={() => setShowViewModal(false)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-xl font-bold">Edit Product</h3>
              <button onClick={() => setShowEditModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Product ID</label>
                  <input
                    type="text"
                    name="product_id"
                    value={editForm.product_id}
                    onChange={handleEditChange}
                    disabled
                    className="mt-1 block w-full border border-gray-300 rounded px-3 py-2 bg-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Price</label>
                  <input
                    type="number"
                    step="0.01"
                    name="price"
                    value={editForm.price}
                    onChange={handleEditChange}
                    className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Colors (comma-separated)</label>
                <input
                  type="text"
                  name="colors"
                  value={editForm.colors}
                  onChange={handleEditChange}
                  placeholder="e.g., red, blue, black"
                  className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Entity Keyword</label>
                <input
                  type="text"
                  name="entity_keyword"
                  value={editForm.entity_keyword}
                  onChange={handleEditChange}
                  className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Brand</label>
                  <input
                    type="text"
                    name="brand"
                    value={editForm.brand}
                    onChange={handleEditChange}
                    className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Cloth Type</label>
                  <input
                    type="text"
                    name="cloth_type"
                    value={editForm.cloth_type}
                    onChange={handleEditChange}
                    className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Gender</label>
                  <input
                    type="text"
                    name="gender"
                    value={editForm.gender}
                    onChange={handleEditChange}
                    className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category</label>
                  <input
                    type="text"
                    name="category"
                    value={editForm.category}
                    onChange={handleEditChange}
                    className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Country</label>
                  <input
                    type="text"
                    name="country"
                    value={editForm.country}
                    onChange={handleEditChange}
                    className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Site Link</label>
                  <input
                    type="url"
                    name="site_link"
                    value={editForm.site_link}
                    onChange={handleEditChange}
                    className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Size Variants (JSON or comma-separated)</label>
                <textarea
                  name="size_variants"
                  value={editForm.size_variants}
                  onChange={handleEditChange}
                  rows="2"
                  className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">All Images (JSON or comma-separated URLs)</label>
                <textarea
                  name="all_images"
                  value={editForm.all_images}
                  onChange={handleEditChange}
                  rows="2"
                  className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  rows="3"
                  className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showConfirmDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete product "{selectedProduct?.name}"?
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowConfirmDelete(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-white bg-red-600 rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
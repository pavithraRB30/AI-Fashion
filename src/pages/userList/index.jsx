
import React, { useEffect, useState } from 'react';
import { Eye, X, Mail, Phone, User, Calendar, MapPin, Briefcase, Users, Ruler, ShirtIcon, Palette, Target, Trash2 } from 'lucide-react';
import axios from 'axios';
const baseURL = import.meta.env.VITE_API_URL;

const UserList = () => {
    const [selectedUser, setSelectedUser] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [userData, setUserData] = useState([]);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleDelete = async (userId) => {
        try {
            console.log('Item deleted', userId);
            await axios.put(`${baseURL}/api/delete-user/${userId}`);
            const updatedUserData = userData.filter((user) => user.userId !== userId);
            setUserData(updatedUserData);
            setSelectedUser(null);
        } catch (error) {
            console.log("Delete User Error:", error.message);
        }
        setShowConfirm(false);
    };

    // Sample user data
    useEffect(() => {
        const fetchAllUsers = async () => {
            try {
                const response = await axios.get(`${baseURL}/api/users`);
                const allUserData = response.data.allUserData;
                const filterUserData = allUserData.filter((data) => data.is_admin !== 1 && data.is_delete !== 1);
                console.log("allUserData: ", filterUserData);
                setUserData(filterUserData);
            } catch (error) {
                console.log("Get fetchAllUsers Error:", error.message);
            }
        }

        fetchAllUsers()
    }, [])

    const clickDeleteAction = (user) => {
        setSelectedUser(user);
        setShowConfirm(true);
    }
    const handleViewMore = (user) => {
        setSelectedUser(user);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedUser(null);
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-[90%] mx-auto">
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-800">Users Data Table</h2>
                        <p className="text-gray-600 mt-1">Manage and view user information</p>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        ID
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        View More
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        User Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Phone Number
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Email
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {userData.map((user, index) => (
                                    <tr key={user.userId} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {index + 1}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <button
                                                onClick={() => handleViewMore(user)}
                                                className="text-blue-600 hover:text-blue-800 transition-colors p-1 rounded-full hover:bg-blue-50"
                                                aria-label="View more details"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10">
                                                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center">
                                                        <User className="h-5 w-5 text-white" />
                                                    </div>
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{user.fullName}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {user.number}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {user.email}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <button
                                                onClick={() => clickDeleteAction(user)}
                                                className="text-red-600 hover:text-red-800 transition-colors p-1 rounded-full hover:bg-red-50"
                                                aria-label="View more details"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {showConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            Confirm Delete
                        </h3>
                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete this user?
                        </p>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={()=>{handleDelete(selectedUser.userId)}}
                                className="px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal */}
            {showModal && selectedUser && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-4xl w-full max-h-screen overflow-y-auto">
                        <div className="flex items-center justify-between p-6 border-b border-gray-200">
                            <h3 className="text-xl font-semibold text-gray-800">User Details</h3>
                            <button
                                onClick={closeModal}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="flex items-center mb-6">
                                <div className="h-16 w-16 rounded-full overflow-hidden">
                                    {selectedUser.image ? (
                                        <img
                                            className="h-16 w-16 rounded-full object-cover"
                                            src={selectedUser.image.startsWith('http') ? selectedUser.image : `/images/${selectedUser.image}`}
                                            alt={selectedUser.fullName}
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                                e.target.nextSibling.style.display = 'flex';
                                            }}
                                        />
                                    ) : null}
                                    <div className={`h-16 w-16 rounded-full bg-gradient-to-r ${selectedUser.gender === 'male' ? 'from-blue-400 to-blue-600' : 'from-pink-400 to-pink-600'
                                        } flex items-center justify-center ${selectedUser.image ? 'hidden' : 'flex'}`}>
                                        <User className="h-8 w-8 text-white" />
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <h4 className="text-2xl font-bold text-gray-800">{selectedUser.fullName}</h4>
                                    <p className="text-gray-600 capitalize">{selectedUser.age} years old • {selectedUser.gender}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">

                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-sm font-medium text-blue-600">UID</span>
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">User ID</p>
                                            <p className="font-medium text-gray-900">{selectedUser.userId}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                                <User className="w-4 h-4 text-green-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Full Name</p>
                                            <p className="font-medium text-gray-900">{selectedUser.fullName}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                                <Phone className="w-4 h-4 text-purple-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Phone Number</p>
                                            <p className="font-medium text-gray-900">{selectedUser.number}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                                <Mail className="w-4 h-4 text-red-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Email</p>
                                            <p className="font-medium text-gray-900">{selectedUser.email}</p>
                                        </div>
                                    </div>

                                    {selectedUser.age && <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                                                <Calendar className="w-4 h-4 text-yellow-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Age</p>
                                            <p className="font-medium text-gray-900">{selectedUser.age} years</p>
                                        </div>
                                    </div>}

                                    {selectedUser.gender && <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                                <Users className="w-4 h-4 text-indigo-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Gender</p>
                                            <p className="font-medium text-gray-900 capitalize">{selectedUser.gender}</p>
                                        </div>
                                    </div>}

                                    {selectedUser.body_type && <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                                                <ShirtIcon className="w-4 h-4 text-teal-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Body Type</p>
                                            <p className="font-medium text-gray-900">{selectedUser.body_type}</p>
                                        </div>
                                    </div>}

                                    {selectedUser.personal_style && <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                                                <Palette className="w-4 h-4 text-pink-600" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Personal Style</p>
                                            <p className="font-medium text-gray-900">{selectedUser.personal_style}</p>
                                        </div>
                                    </div>}
                                </div>

                                <div className="space-y-4">
                                    {selectedUser.goals && <div className="bg-gray-50 rounded-lg p-4">
                                        <h5 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                                            <Target className="w-5 h-5 mr-2 text-orange-600" />
                                            Goals
                                        </h5>
                                        <div className="space-y-2">
                                            {selectedUser?.goals?.map((goal, index) => (
                                                <div key={index} className="flex items-start space-x-2">
                                                    <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0"></div>
                                                    <p className="text-sm text-gray-700">{goal}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>}

                                    {(selectedUser.chest_in !== null || selectedUser.waist_in !== null || selectedUser.hips_in !== null) && <div className="bg-gray-50 rounded-lg p-4">
                                        <h5 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                                            <Ruler className="w-5 h-5 mr-2 text-blue-600" />
                                            Body Measurements
                                        </h5>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <p className="text-sm text-gray-500">Chest</p>
                                                <p className="font-medium text-gray-900">
                                                    {selectedUser.chest_in && selectedUser.chest_in > 0 ? selectedUser.chest_in : "N/A"} inches
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Waist</p>
                                                <p className="font-medium text-gray-900">{selectedUser.waist_in && selectedUser.waist_in > 0 ? selectedUser.waist_in : "N/A"} inches</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Hip</p>
                                                <p className="font-medium text-gray-900">{selectedUser.hips_in && selectedUser.hips_in > 0 ? selectedUser.hips_in : "N/A"} inches</p>
                                            </div>
                                        </div>
                                    </div>}
                                </div>

                                <div className="space-y-4">


                                    {selectedUser.image && (
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h5 className="text-lg font-semibold text-gray-800 mb-3">Profile Image</h5>
                                            <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-200">
                                                <img
                                                    src={selectedUser.image.startsWith('http') ? selectedUser.image : `/images/${selectedUser.image}`}
                                                    alt={`${selectedUser.fullName} profile`}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgdmlld0JveD0iMCAwIDEyOCAxMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMjgiIGhlaWdodD0iMTI4IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik04NCA2NEMgODQgNzQuNDA3IDc0LjQwNyA4NCA2NCA4NEM1My41OTMgODQgNDQgNzQuNDA3IDQ0IDY0QzQ0IDUzLjU5MyA1My41OTMgNDQgNjQgNDRDNzQuNDA3IDQ0IDg0IDUzLjU5MyA4NCA2NFoiIGZpbGw9IiM2QjcyODAiLz4KPC9zdmc+';
                                                    }}
                                                />
                                            </div>
                                            <p className="text-xs text-gray-500 mt-2 break-all">{selectedUser.image}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
                            <button
                                onClick={closeModal}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserList
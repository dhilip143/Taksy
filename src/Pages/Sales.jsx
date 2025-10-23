import { useState, useEffect } from 'react';

function Sales() {
    // State for salesman data, assignments, and notes
    const [salesmanData, setSalesmanData] = useState(null);
    const [assignments, setAssignments] = useState([]);
    const [notes, setNotes] = useState([]);
    const [activeTab, setActiveTab] = useState('assignments');
    const [shopData, setShopData] = useState({ name: '', location: '', contact: '' });
    const [distributionData, setDistributionData] = useState({});
    const [reportMessage, setReportMessage] = useState('');

    // Load salesman data and assignments from localStorage
    useEffect(() => {
        // In real app, this would come from login/auth
        const savedSalesman = JSON.parse(localStorage.getItem('current_salesman')) || {
            id: 1,
            name: 'John Salesman',
            area: 'Downtown Area',
            contact: '9876543210'
        };
        setSalesmanData(savedSalesman);

        // Load assignments for this salesman
        const allAssignments = JSON.parse(localStorage.getItem('admin_assignments')) || [];
        const myAssignments = allAssignments.filter(assignment => 
            assignment.salesmanId === savedSalesman.id
        );
        setAssignments(myAssignments);

        // Load products to get assignment details
        const products = JSON.parse(localStorage.getItem('admin_products')) || [];

        // Enhance assignments with product details
        const assignmentsWithDetails = myAssignments.map(assignment => {
            const product = products.find(p => p.id === assignment.productId);
            return {
                ...assignment,
                productName: product?.name,
                productQuantity: product?.quantity,
                productPrice: product?.price
            };
        });
        setAssignments(assignmentsWithDetails);

        // Load notes for this salesman
        const allNotes = JSON.parse(localStorage.getItem('admin_notes')) || [];
        const myNotes = allNotes.filter(note => note.salesmanId === savedSalesman.id);
        setNotes(myNotes);

        // Mark unread notes as read
        const unreadNotes = myNotes.filter(note => !note.read);
        if (unreadNotes.length > 0) {
            const updatedNotes = allNotes.map(note => 
                note.salesmanId === savedSalesman.id ? { ...note, read: true } : note
            );
            localStorage.setItem('admin_notes', JSON.stringify(updatedNotes));
        }
    }, []);

    // Add new shop
    const addShop = () => {
        if (shopData.name && shopData.location) {
            const shop = {
                id: Date.now(),
                ...shopData,
                salesmanId: salesmanData?.id,
                addedDate: new Date().toLocaleDateString()
            };
            
            const existingShops = JSON.parse(localStorage.getItem('salesman_shops')) || [];
            const updatedShops = [...existingShops, shop];
            localStorage.setItem('salesman_shops', JSON.stringify(updatedShops));
            
            setShopData({ name: '', location: '', contact: '' });
            alert('Shop added successfully!');
        }
    };

    // Update distribution data
    const updateDistribution = (assignmentId, field, value) => {
        setDistributionData(prev => ({
            ...prev,
            [assignmentId]: {
                ...prev[assignmentId],
                [field]: value
            }
        }));
    };

    // Submit distribution report
    const submitDistributionReport = (assignmentId) => {
        const distribution = distributionData[assignmentId];
        if (!distribution || !distribution.shopName || !distribution.distributedQuantity) {
            alert('Please fill all required fields');
            return;
        }

        // Update assignment status
        const allAssignments = JSON.parse(localStorage.getItem('admin_assignments')) || [];
        const updatedAssignments = allAssignments.map(assignment =>
            assignment.id === assignmentId 
                ? { ...assignment, status: 'completed', reportMessage }
                : assignment
        );
        localStorage.setItem('admin_assignments', JSON.stringify(updatedAssignments));

        // Save distribution record
        const distributionRecord = {
            id: Date.now(),
            assignmentId,
            salesmanId: salesmanData?.id,
            salesmanName: salesmanData?.name,
            ...distribution,
            reportMessage,
            reportDate: new Date().toLocaleString(),
            status: 'completed'
        };

        const existingDistributions = JSON.parse(localStorage.getItem('distribution_records')) || [];
        localStorage.setItem('distribution_records', JSON.stringify([...existingDistributions, distributionRecord]));

        // Update local state
        setAssignments(prev => prev.map(assignment =>
            assignment.id === assignmentId 
                ? { ...assignment, status: 'completed' }
                : assignment
        ));

        setDistributionData(prev => {
            const newData = { ...prev };
            delete newData[assignmentId];
            return newData;
        });
        setReportMessage('');

        alert('Distribution report submitted successfully!');
    };

    // Get shops added by this salesman
    const getMyShops = () => {
        const allShops = JSON.parse(localStorage.getItem('salesman_shops')) || [];
        return allShops.filter(shop => shop.salesmanId === salesmanData?.id);
    };

    // Stats for dashboard
    const stats = {
        totalAssignments: assignments.length,
        pendingAssignments: assignments.filter(a => a.status === 'assigned').length,
        completedAssignments: assignments.filter(a => a.status === 'completed').length,
        totalShops: getMyShops().length,
        unreadNotes: notes.filter(note => !note.read).length
    };

    if (!salesmanData) {
        return <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <div className="text-xl text-gray-600">Loading...</div>
        </div>;
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Sales Dashboard</h1>
                            <p className="text-gray-600">Welcome, {salesmanData.name} | {salesmanData.area}</p>
                        </div>
                        <div className="flex space-x-4">
                            <button 
                                onClick={() => setActiveTab('assignments')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'assignments' 
                                    ? 'bg-green-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Assignments
                            </button>
                            <button 
                                onClick={() => setActiveTab('shops')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'shops' 
                                    ? 'bg-green-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                My Shops
                            </button>
                            <button 
                                onClick={() => setActiveTab('notes')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'notes' 
                                    ? 'bg-green-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Notes {stats.unreadNotes > 0 && (
                                    <span className="ml-1 bg-red-500 text-white rounded-full px-2 py-1 text-xs">
                                        {stats.unreadNotes}
                                    </span>
                                )}
                            </button>
                            <button 
                                onClick={() => setActiveTab('reports')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'reports' 
                                    ? 'bg-green-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Reports
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700">Total Assignments</h3>
                        <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalAssignments}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700">Pending</h3>
                        <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pendingAssignments}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700">Completed</h3>
                        <p className="text-3xl font-bold text-green-600 mt-2">{stats.completedAssignments}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700">My Shops</h3>
                        <p className="text-3xl font-bold text-purple-600 mt-2">{stats.totalShops}</p>
                    </div>
                </div>

                {/* Assignments Tab */}
                {activeTab === 'assignments' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">My Assignments</h2>
                            </div>
                            <div className="p-6">
                                {assignments.length === 0 ? (
                                    <p className="text-gray-500 text-center py-8">No assignments yet</p>
                                ) : (
                                    <div className="space-y-6">
                                        {assignments.map(assignment => (
                                            <div key={assignment.id} className="border border-gray-200 rounded-lg p-6">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h3 className="text-lg font-semibold text-gray-800">
                                                            {assignment.productName}
                                                        </h3>
                                                        <p className="text-gray-600">
                                                            Quantity: {assignment.productQuantity} | Price: ${assignment.productPrice}
                                                        </p>
                                                        <p className="text-sm text-gray-500">
                                                            Assigned on: {assignment.assignedDate}
                                                        </p>
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                                        assignment.status === 'assigned' 
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-green-100 text-green-800'
                                                    }`}>
                                                        {assignment.status}
                                                    </span>
                                                </div>

                                                {assignment.status === 'assigned' && (
                                                    <div className="bg-gray-50 p-4 rounded-lg">
                                                        <h4 className="font-semibold text-gray-700 mb-3">Submit Distribution Report</h4>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                                                            <input
                                                                type="text"
                                                                placeholder="Shop Name"
                                                                value={distributionData[assignment.id]?.shopName || ''}
                                                                onChange={(e) => updateDistribution(assignment.id, 'shopName', e.target.value)}
                                                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                                                            />
                                                            <input
                                                                type="number"
                                                                placeholder="Distributed Quantity"
                                                                value={distributionData[assignment.id]?.distributedQuantity || ''}
                                                                onChange={(e) => updateDistribution(assignment.id, 'distributedQuantity', e.target.value)}
                                                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                                                            />
                                                            <input
                                                                type="text"
                                                                placeholder="Shop Contact"
                                                                value={distributionData[assignment.id]?.shopContact || ''}
                                                                onChange={(e) => updateDistribution(assignment.id, 'shopContact', e.target.value)}
                                                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                                                            />
                                                            <input
                                                                type="text"
                                                                placeholder="Location"
                                                                value={distributionData[assignment.id]?.location || ''}
                                                                onChange={(e) => updateDistribution(assignment.id, 'location', e.target.value)}
                                                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                                                            />
                                                        </div>
                                                        <textarea
                                                            placeholder="Additional notes or report message..."
                                                            value={reportMessage}
                                                            onChange={(e) => setReportMessage(e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 mb-3"
                                                            rows="3"
                                                        />
                                                        <button
                                                            onClick={() => submitDistributionReport(assignment.id)}
                                                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
                                                        >
                                                            Submit Report
                                                        </button>
                                                    </div>
                                                )}

                                                {assignment.status === 'completed' && (
                                                    <div className="bg-green-50 p-4 rounded-lg">
                                                        <p className="text-green-700 font-medium">✓ Distribution completed and reported</p>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Shops Tab */}
                {activeTab === 'shops' && (
                    <div className="space-y-6">
                        {/* Add Shop Form */}
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">Add New Shop</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <input
                                    type="text"
                                    placeholder="Shop Name"
                                    value={shopData.name}
                                    onChange={(e) => setShopData({...shopData, name: e.target.value})}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                                />
                                <input
                                    type="text"
                                    placeholder="Location"
                                    value={shopData.location}
                                    onChange={(e) => setShopData({...shopData, location: e.target.value})}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                                />
                                <input
                                    type="text"
                                    placeholder="Contact Number"
                                    value={shopData.contact}
                                    onChange={(e) => setShopData({...shopData, contact: e.target.value})}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                                />
                            </div>
                            <button
                                onClick={addShop}
                                className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
                            >
                                Add Shop
                            </button>
                        </div>

                        {/* My Shops List */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">My Shops</h2>
                            </div>
                            <div className="p-6">
                                {getMyShops().length === 0 ? (
                                    <p className="text-gray-500 text-center py-8">No shops added yet</p>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {getMyShops().map(shop => (
                                            <div key={shop.id} className="border border-gray-200 rounded-lg p-4">
                                                <h3 className="font-semibold text-lg text-gray-800 mb-2">{shop.name}</h3>
                                                <p className="text-gray-600 mb-1">📍 {shop.location}</p>
                                                <p className="text-gray-600 mb-1">📞 {shop.contact}</p>
                                                <p className="text-sm text-gray-500">Added: {shop.addedDate}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Notes Tab */}
                {activeTab === 'notes' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">Notes from Admin</h2>
                            </div>
                            <div className="p-6">
                                {notes.length === 0 ? (
                                    <p className="text-gray-500 text-center py-8">No notes from admin</p>
                                ) : (
                                    <div className="space-y-4">
                                        {notes.map(note => (
                                            <div key={note.id} className={`border-l-4 ${
                                                note.read ? 'border-gray-300' : 'border-blue-500 bg-blue-50'
                                            } p-4 rounded`}>
                                                <div className="flex justify-between items-start mb-2">
                                                    <p className="text-gray-800 font-medium">{note.note}</p>
                                                    {!note.read && (
                                                        <span className="bg-blue-500 text-white px-2 py-1 rounded-full text-xs">
                                                            New
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-500">{note.date}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Reports Tab */}
                {activeTab === 'reports' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">My Distribution Reports</h2>
                            </div>
                            <div className="p-6">
                                {(() => {
                                    const distributions = JSON.parse(localStorage.getItem('distribution_records')) || [];
                                    const myDistributions = distributions.filter(d => d.salesmanId === salesmanData.id);
                                    
                                    return myDistributions.length === 0 ? (
                                        <p className="text-gray-500 text-center py-8">No distribution reports yet</p>
                                    ) : (
                                        <div className="space-y-4">
                                            {myDistributions.map(distribution => (
                                                <div key={distribution.id} className="border border-gray-200 rounded-lg p-4">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h3 className="font-semibold text-gray-800">{distribution.shopName}</h3>
                                                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">
                                                            Completed
                                                        </span>
                                                    </div>
                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-2">
                                                        <div>Qty: {distribution.distributedQuantity}</div>
                                                        <div>Contact: {distribution.shopContact}</div>
                                                        <div>Location: {distribution.location}</div>
                                                        <div>Date: {distribution.reportDate}</div>
                                                    </div>
                                                    {distribution.reportMessage && (
                                                        <p className="text-gray-700 bg-gray-50 p-2 rounded">
                                                            {distribution.reportMessage}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Sales;
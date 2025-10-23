import { useState, useEffect } from 'react';

function Admin() {
    // State for products, salesmen, and assignments
    const [products, setProducts] = useState([]);
    const [salesmen, setSalesmen] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [newProduct, setNewProduct] = useState({ name: '', quantity: '', price: '' });
    const [newSalesman, setNewSalesman] = useState({ name: '', area: '' });
    const [activeTab, setActiveTab] = useState('dashboard');

    // Load data from localStorage on component mount
    useEffect(() => {
        const savedProducts = JSON.parse(localStorage.getItem('admin_products')) || [];
        const savedSalesmen = JSON.parse(localStorage.getItem('admin_salesmen')) || [];
        const savedAssignments = JSON.parse(localStorage.getItem('admin_assignments')) || [];
        
        setProducts(savedProducts);
        setSalesmen(savedSalesmen);
        setAssignments(savedAssignments);
    }, []);

    // Save to localStorage whenever data changes
    useEffect(() => {
        localStorage.setItem('admin_products', JSON.stringify(products));
    }, [products]);

    useEffect(() => {
        localStorage.setItem('admin_salesmen', JSON.stringify(salesmen));
    }, [salesmen]);

    useEffect(() => {
        localStorage.setItem('admin_assignments', JSON.stringify(assignments));
    }, [assignments]);

    // Add new product
    const addProduct = () => {
        if (newProduct.name && newProduct.quantity && newProduct.price) {
            const product = {
                id: Date.now(),
                ...newProduct,
                createdAt: new Date().toLocaleDateString()
            };
            setProducts([...products, product]);
            setNewProduct({ name: '', quantity: '', price: '' });
        }
    };

    // Add new salesman
    const addSalesman = () => {
        if (newSalesman.name && newSalesman.area) {
            const salesman = {
                id: Date.now(),
                ...newSalesman,
                status: 'active'
            };
            setSalesmen([...salesmen, salesman]);
            setNewSalesman({ name: '', area: '' });
        }
    };

    // Assign product to salesman
    const assignToSalesman = (productId, salesmanId) => {
        const assignment = {
            id: Date.now(),
            productId,
            salesmanId,
            status: 'assigned',
            assignedDate: new Date().toLocaleDateString(),
            notes: ''
        };
        setAssignments([...assignments, assignment]);
    };

    // Send note to salesman
    const sendNote = (salesmanId, note) => {
        const noteObj = {
            id: Date.now(),
            salesmanId,
            note,
            date: new Date().toLocaleString(),
            read: false
        };
        // Save notes to localStorage
        const existingNotes = JSON.parse(localStorage.getItem('admin_notes')) || [];
        localStorage.setItem('admin_notes', JSON.stringify([...existingNotes, noteObj]));
        alert('Note sent to salesman!');
    };

    // Dashboard Stats
    const stats = {
        totalProducts: products.length,
        totalSalesmen: salesmen.length,
        activeAssignments: assignments.filter(a => a.status === 'assigned').length,
        completedAssignments: assignments.filter(a => a.status === 'completed').length
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                        <div className="flex space-x-4">
                            <button 
                                onClick={() => setActiveTab('dashboard')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'dashboard' 
                                    ? 'bg-blue-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Dashboard
                            </button>
                            <button 
                                onClick={() => setActiveTab('products')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'products' 
                                    ? 'bg-blue-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Products
                            </button>
                            <button 
                                onClick={() => setActiveTab('salesmen')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'salesmen' 
                                    ? 'bg-blue-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Sales Team
                            </button>
                            <button 
                                onClick={() => setActiveTab('assignments')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'assignments' 
                                    ? 'bg-blue-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Assignments
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Dashboard Tab */}
                {activeTab === 'dashboard' && (
                    <div className="space-y-6">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-700">Total Products</h3>
                                <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalProducts}</p>
                            </div>
                            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-700">Sales Team</h3>
                                <p className="text-3xl font-bold text-green-600 mt-2">{stats.totalSalesmen}</p>
                            </div>
                            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-700">Active Assignments</h3>
                                <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.activeAssignments}</p>
                            </div>
                            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-700">Completed</h3>
                                <p className="text-3xl font-bold text-purple-600 mt-2">{stats.completedAssignments}</p>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">Recent Activity</h2>
                            </div>
                            <div className="p-6">
                                {assignments.slice(-5).reverse().map(assignment => {
                                    const product = products.find(p => p.id === assignment.productId);
                                    const salesman = salesmen.find(s => s.id === assignment.salesmanId);
                                    return (
                                        <div key={assignment.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                                            <div>
                                                <p className="font-medium text-gray-800">
                                                    {salesman?.name} assigned to distribute {product?.name}
                                                </p>
                                                <p className="text-sm text-gray-500">{assignment.assignedDate}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                assignment.status === 'assigned' 
                                                ? 'bg-yellow-100 text-yellow-800'
                                                : 'bg-green-100 text-green-800'
                                            }`}>
                                                {assignment.status}
                                            </span>
                                        </div>
                                    );
                                })}
                                {assignments.length === 0 && (
                                    <p className="text-gray-500 text-center py-4">No recent activity</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Products Tab */}
                {activeTab === 'products' && (
                    <div className="space-y-6">
                        {/* Add Product Form */}
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">Add New Product</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <input
                                    type="text"
                                    placeholder="Product Name"
                                    value={newProduct.name}
                                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <input
                                    type="number"
                                    placeholder="Quantity"
                                    value={newProduct.quantity}
                                    onChange={(e) => setNewProduct({...newProduct, quantity: e.target.value})}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <input
                                    type="number"
                                    placeholder="Price"
                                    value={newProduct.price}
                                    onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <button
                                onClick={addProduct}
                                className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200"
                            >
                                Add Product
                            </button>
                        </div>

                        {/* Products List */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">Product Inventory</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Added</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {products.map(product => (
                                            <tr key={product.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">{product.quantity}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">${product.price}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">{product.createdAt}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <select 
                                                        onChange={(e) => {
                                                            if (e.target.value) {
                                                                assignToSalesman(product.id, parseInt(e.target.value));
                                                                e.target.value = '';
                                                            }
                                                        }}
                                                        className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                                    >
                                                        <option value="">Assign to...</option>
                                                        {salesmen.map(salesman => (
                                                            <option key={salesman.id} value={salesman.id}>
                                                                {salesman.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}
                                        {products.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                                                    No products added yet
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* Salesmen Tab */}
                {activeTab === 'salesmen' && (
                    <div className="space-y-6">
                        {/* Add Salesman Form */}
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">Add New Salesman</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <input
                                    type="text"
                                    placeholder="Salesman Name"
                                    value={newSalesman.name}
                                    onChange={(e) => setNewSalesman({...newSalesman, name: e.target.value})}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <input
                                    type="text"
                                    placeholder="Area"
                                    value={newSalesman.area}
                                    onChange={(e) => setNewSalesman({...newSalesman, area: e.target.value})}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <button
                                onClick={addSalesman}
                                className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
                            >
                                Add Salesman
                            </button>
                        </div>

                        {/* Salesmen List */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">Sales Team</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Area</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {salesmen.map(salesman => (
                                            <tr key={salesman.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{salesman.name}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-500">{salesman.area}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                        salesman.status === 'active' 
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                    }`}>
                                                        {salesman.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <button
                                                        onClick={() => {
                                                            const note = prompt('Enter note for ' + salesman.name);
                                                            if (note) sendNote(salesman.id, note);
                                                        }}
                                                        className="text-blue-600 hover:text-blue-900 mr-4"
                                                    >
                                                        Send Note
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSalesmen(salesmen.filter(s => s.id !== salesman.id));
                                                        }}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        Remove
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {salesmen.length === 0 && (
                                            <tr>
                                                <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                                                    No salesmen added yet
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* Assignments Tab */}
                {activeTab === 'assignments' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">All Assignments</h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salesman</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Date</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {assignments.map(assignment => {
                                            const product = products.find(p => p.id === assignment.productId);
                                            const salesman = salesmen.find(s => s.id === assignment.salesmanId);
                                            return (
                                                <tr key={assignment.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">{salesman?.name}</div>
                                                        <div className="text-sm text-gray-500">{salesman?.area}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">{product?.name}</div>
                                                        <div className="text-sm text-gray-500">Qty: {product?.quantity} | ${product?.price}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-500">{assignment.assignedDate}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                            assignment.status === 'assigned' 
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : 'bg-green-100 text-green-800'
                                                        }`}>
                                                            {assignment.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {assignments.length === 0 && (
                                            <tr>
                                                <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                                                    No assignments yet
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Admin;
import { useState, useEffect } from 'react';

function Shop() {
    // State for shop data, products, and orders
    const [shopData, setShopData] = useState(null);
    const [availableProducts, setAvailableProducts] = useState([]);
    const [myOrders, setMyOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('products');
    const [orderData, setOrderData] = useState({ productType: '', quantity: '', notes: '' });
    const [shopInfo, setShopInfo] = useState({ name: '', owner: '', location: '', contact: '' });
    const [isRegistered, setIsRegistered] = useState(false);

    // Load shop data and products
    useEffect(() => {
        // Check if shop is registered
        const savedShop = JSON.parse(localStorage.getItem('current_shop')) || null;
        if (savedShop) {
            setShopData(savedShop);
            setIsRegistered(true);
        }

        // Load available products from distributions
        const distributions = JSON.parse(localStorage.getItem('distribution_records')) || [];
        const products = JSON.parse(localStorage.getItem('admin_products')) || [];
        
        // Get products that have been distributed to shops
        const distributedProducts = distributions.map(distribution => {
            const product = products.find(p => p.id === distribution.productId);
            if (product) {
                return {
                    ...product,
                    distributedBy: distribution.salesmanName,
                    distributedDate: distribution.reportDate,
                    shopName: distribution.shopName
                };
            }
            return null;
        }).filter(product => product !== null);

        // Remove duplicates and show only unique products
        const uniqueProducts = distributedProducts.reduce((acc, product) => {
            if (!acc.find(p => p.id === product.id)) {
                acc.push(product);
            }
            return acc;
        }, []);

        setAvailableProducts(uniqueProducts);

        // Load shop's orders
        const allOrders = JSON.parse(localStorage.getItem('shop_orders')) || [];
        const shopOrders = allOrders.filter(order => 
            savedShop && order.shopId === savedShop.id
        );
        setMyOrders(shopOrders);
    }, []);

    // Register shop
    const registerShop = () => {
        if (shopInfo.name && shopInfo.owner && shopInfo.location) {
            const shop = {
                id: Date.now(),
                ...shopInfo,
                registrationDate: new Date().toLocaleDateString(),
                status: 'active'
            };
            
            localStorage.setItem('current_shop', JSON.stringify(shop));
            setShopData(shop);
            setIsRegistered(true);
            alert('Shop registered successfully!');
        } else {
            alert('Please fill all required fields');
        }
    };

    // Place order
    const placeOrder = () => {
        if (!orderData.productType || !orderData.quantity) {
            alert('Please enter product type and quantity');
            return;
        }

        const order = {
            id: Date.now(),
            shopId: shopData.id,
            shopName: shopData.name,
            productType: orderData.productType,
            quantity: orderData.quantity,
            notes: orderData.notes,
            orderDate: new Date().toLocaleString(),
            status: 'pending',
            orderNumber: `ORD-${Date.now()}`
        };

        const existingOrders = JSON.parse(localStorage.getItem('shop_orders')) || [];
        const updatedOrders = [...existingOrders, order];
        localStorage.setItem('shop_orders', JSON.stringify(updatedOrders));

        setMyOrders([...myOrders, order]);
        setOrderData({ productType: '', quantity: '', notes: '' });
        
        alert(`Order placed successfully! Order #${order.orderNumber}`);
    };

    // Update order status (for demo purposes)
    const updateOrderStatus = (orderId, status) => {
        const allOrders = JSON.parse(localStorage.getItem('shop_orders')) || [];
        const updatedOrders = allOrders.map(order =>
            order.id === orderId ? { ...order, status } : order
        );
        localStorage.setItem('shop_orders', JSON.stringify(updatedOrders));

        setMyOrders(prev => prev.map(order =>
            order.id === orderId ? { ...order, status } : order
        ));
    };

    // Get order statistics
    const getOrderStats = () => {
        return {
            totalOrders: myOrders.length,
            pendingOrders: myOrders.filter(order => order.status === 'pending').length,
            confirmedOrders: myOrders.filter(order => order.status === 'confirmed').length,
            deliveredOrders: myOrders.filter(order => order.status === 'delivered').length
        };
    };

    const stats = getOrderStats();

    // Shop Registration Form
    if (!isRegistered) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
                    <div>
                        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                            Shop Registration
                        </h2>
                        <p className="mt-2 text-center text-sm text-gray-600">
                            Register your shop to start ordering products
                        </p>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Shop Name *</label>
                            <input
                                type="text"
                                value={shopInfo.name}
                                onChange={(e) => setShopInfo({...shopInfo, name: e.target.value})}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                                placeholder="Enter shop name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Owner Name *</label>
                            <input
                                type="text"
                                value={shopInfo.owner}
                                onChange={(e) => setShopInfo({...shopInfo, owner: e.target.value})}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                                placeholder="Enter owner name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Location *</label>
                            <input
                                type="text"
                                value={shopInfo.location}
                                onChange={(e) => setShopInfo({...shopInfo, location: e.target.value})}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                                placeholder="Enter shop location"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Contact Number</label>
                            <input
                                type="text"
                                value={shopInfo.contact}
                                onChange={(e) => setShopInfo({...shopInfo, contact: e.target.value})}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                                placeholder="Enter contact number"
                            />
                        </div>
                        <button
                            onClick={registerShop}
                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                        >
                            Register Shop
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Shop Dashboard</h1>
                            <p className="text-gray-600">
                                Welcome, {shopData.name} | {shopData.location}
                            </p>
                        </div>
                        <div className="flex space-x-4">
                            <button 
                                onClick={() => setActiveTab('products')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'products' 
                                    ? 'bg-orange-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Available Products
                            </button>
                            <button 
                                onClick={() => setActiveTab('orders')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'orders' 
                                    ? 'bg-orange-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                My Orders
                            </button>
                            <button 
                                onClick={() => setActiveTab('profile')}
                                className={`px-4 py-2 rounded-lg ${
                                    activeTab === 'profile' 
                                    ? 'bg-orange-600 text-white' 
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                            >
                                Shop Profile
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
                        <h3 className="text-lg font-semibold text-gray-700">Total Orders</h3>
                        <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalOrders}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700">Pending</h3>
                        <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pendingOrders}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700">Confirmed</h3>
                        <p className="text-3xl font-bold text-green-600 mt-2">{stats.confirmedOrders}</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-700">Delivered</h3>
                        <p className="text-3xl font-bold text-purple-600 mt-2">{stats.deliveredOrders}</p>
                    </div>
                </div>

                {/* Products Tab */}
                {activeTab === 'products' && (
                    <div className="space-y-6">
                        {/* Available Products */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">Available Products</h2>
                                <p className="text-gray-600 text-sm mt-1">
                                    Products distributed by sales team that you can order
                                </p>
                            </div>
                            <div className="p-6">
                                {availableProducts.length === 0 ? (
                                    <div className="text-center py-8">
                                        <div className="text-gray-400 text-6xl mb-4">📦</div>
                                        <p className="text-gray-500 text-lg">No products available yet</p>
                                        <p className="text-gray-400 text-sm mt-2">
                                            Products will appear here once distributed by sales team
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {availableProducts.map(product => (
                                            <div key={product.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                                                <h3 className="font-semibold text-lg text-gray-800 mb-2">
                                                    {product.name}
                                                </h3>
                                                <div className="space-y-2 text-sm text-gray-600">
                                                    <p>💰 Price: ${product.price}</p>
                                                    <p>📦 Available Quantity: {product.quantity}</p>
                                                    <p>👤 Distributed by: {product.distributedBy}</p>
                                                    <p>📅 Date: {product.distributedDate}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Place Order Form */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">Place New Order</h2>
                            </div>
                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Product Type *
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Enter product type (e.g., Electronics, Grocery, Clothing)"
                                            value={orderData.productType}
                                            onChange={(e) => setOrderData({...orderData, productType: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Quantity *
                                        </label>
                                        <input
                                            type="number"
                                            placeholder="Enter quantity"
                                            value={orderData.quantity}
                                            onChange={(e) => setOrderData({...orderData, quantity: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            min="1"
                                        />
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Order Notes (Optional)
                                    </label>
                                    <textarea
                                        placeholder="Any special instructions or notes..."
                                        value={orderData.notes}
                                        onChange={(e) => setOrderData({...orderData, notes: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                        rows="3"
                                    />
                                </div>
                                <button
                                    onClick={placeOrder}
                                    disabled={!orderData.productType || !orderData.quantity}
                                    className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition duration-200 font-semibold"
                                >
                                    {!orderData.productType || !orderData.quantity ? 'Enter Product Type & Quantity' : 'Place Order'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Orders Tab */}
                {activeTab === 'orders' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">My Orders</h2>
                            </div>
                            <div className="p-6">
                                {myOrders.length === 0 ? (
                                    <div className="text-center py-8">
                                        <div className="text-gray-400 text-6xl mb-4">📋</div>
                                        <p className="text-gray-500 text-lg">No orders placed yet</p>
                                        <p className="text-gray-400 text-sm mt-2">
                                            Start by placing your first order from available products
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {myOrders.map(order => (
                                            <div key={order.id} className="border border-gray-200 rounded-lg p-6">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h3 className="font-semibold text-lg text-gray-800">
                                                            {order.productType}
                                                        </h3>
                                                        <p className="text-gray-600">
                                                            Order #: {order.orderNumber} | 
                                                            Quantity: {order.quantity}
                                                        </p>
                                                        <p className="text-sm text-gray-500">
                                                            Ordered on: {order.orderDate}
                                                        </p>
                                                        {order.notes && (
                                                            <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">
                                                                📝 {order.notes}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="text-right">
                                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                                            order.status === 'pending' 
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : order.status === 'confirmed'
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-green-100 text-green-800'
                                                        }`}>
                                                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                        </span>
                                                        <p className="text-sm text-gray-500 mt-2">
                                                            {order.status === 'pending' && 'Waiting for confirmation'}
                                                            {order.status === 'confirmed' && 'Order confirmed'}
                                                            {order.status === 'delivered' && 'Delivered successfully'}
                                                        </p>
                                                    </div>
                                                </div>
                                                
                                                {/* Demo status update buttons (in real app, this would be admin side) */}
                                                <div className="flex space-x-2 mt-4 pt-4 border-t border-gray-100">
                                                    <button
                                                        onClick={() => updateOrderStatus(order.id, 'confirmed')}
                                                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
                                                    >
                                                        Mark as Confirmed
                                                    </button>
                                                    <button
                                                        onClick={() => updateOrderStatus(order.id, 'delivered')}
                                                        className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
                                                    >
                                                        Mark as Delivered
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (confirm('Cancel this order?')) {
                                                                updateOrderStatus(order.id, 'cancelled');
                                                            }
                                                        }}
                                                        className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
                                                    >
                                                        Cancel Order
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-800">Shop Information</h2>
                            </div>
                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Shop Name
                                            </label>
                                            <p className="text-lg font-semibold text-gray-800">{shopData.name}</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Owner Name
                                            </label>
                                            <p className="text-lg text-gray-800">{shopData.owner}</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Registration Date
                                            </label>
                                            <p className="text-gray-600">{shopData.registrationDate}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Location
                                            </label>
                                            <p className="text-gray-600">{shopData.location}</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Contact Number
                                            </label>
                                            <p className="text-gray-600">{shopData.contact || 'Not provided'}</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Status
                                            </label>
                                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                                                {shopData.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="mt-8 pt-6 border-t border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
                                    <div className="flex space-x-4">
                                        <button
                                            onClick={() => {
                                                const newName = prompt('Enter new shop name:', shopData.name);
                                                if (newName) {
                                                    const updatedShop = { ...shopData, name: newName };
                                                    setShopData(updatedShop);
                                                    localStorage.setItem('current_shop', JSON.stringify(updatedShop));
                                                }
                                            }}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200"
                                        >
                                            Edit Shop Name
                                        </button>
                                        <button
                                            onClick={() => {
                                                const newContact = prompt('Enter new contact:', shopData.contact);
                                                if (newContact !== null) {
                                                    const updatedShop = { ...shopData, contact: newContact };
                                                    setShopData(updatedShop);
                                                    localStorage.setItem('current_shop', JSON.stringify(updatedShop));
                                                }
                                            }}
                                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-200"
                                        >
                                            Update Contact
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (confirm('Are you sure you want to logout?')) {
                                                    localStorage.removeItem('current_shop');
                                                    setIsRegistered(false);
                                                    setShopData(null);
                                                }
                                            }}
                                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
                                        >
                                            Logout Shop
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Shop;
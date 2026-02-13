import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Pie } from "react-chartjs-2";



ChartJS.register(ArcElement, Tooltip, Legend);

function App() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [activePage, setActivePage] = useState("dashboard");
  const [products, setProducts] = useState([]);
const [productName, setProductName] = useState("");
const [productPrice, setProductPrice] = useState("");
const [productStock, setProductStock] = useState("");
const [productThreshold, setProductThreshold] = useState("");
const [alerts, setAlerts] = useState([]);


 useEffect(() => {
  fetchStats();
  fetchOrders();
}, []);

useEffect(() => {
  if (activePage === "alerts") {
    fetchAlerts();
  }
}, [activePage]);


  const fetchStats = async () => {
    const res = await axios.get("http://localhost:3000/stats");
    setStats(res.data);
  };

  const fetchOrders = async () => {
    const res = await axios.get("http://localhost:3000/orders");
    setOrders(res.data);
  };

  const fetchProducts = async () => {
  try {
    const res = await axios.get("http://localhost:3000/products");
    setProducts(res.data);
  } catch (err) {
    console.error(err);
  }
};

const fetchAlerts = async () => {
  const res = await axios.get("http://localhost:3000/alerts");
  setAlerts(res.data);
};

const addProduct = async () => {
  try {
    await axios.post("http://localhost:3000/products", {
      name: productName,
      price: productPrice,
      stock: productStock,
      threshold: productThreshold,
    });

    setProductName("");
    setProductPrice("");
    setProductStock("");
    setProductThreshold("");

    fetchProducts();
  } catch (err) {
    console.error(err);
  }
};

const deleteProduct = async (id) => {
  try {
    await axios.delete(`http://localhost:3000/products/${id}`);
    fetchProducts();
  } catch (err) {
    console.error(err);
  }
};

const updateStock = async (id, newStock) => {
  try {
    await axios.put(`http://localhost:3000/products/${id}`, {
      stock: newStock,
    });

    fetchProducts();
  } catch (err) {
    console.error(err);
  }
};

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`http://localhost:3000/orders/${id}/status`, {
        status,
      });
      fetchOrders();
      fetchStats();
      fetchAlerts();
    } catch (err) {
      alert(err.response?.data?.error);
    }
  };

  const chartData = stats
    ? {
        labels: stats.statusCounts.map((s) => s.status),
        datasets: [
          {
            data: stats.statusCounts.map((s) => s._count.status),
            backgroundColor: [
              "#6366F1",
              "#10B981",
              "#F59E0B",
              "#EF4444",
              "#3B82F6",
            ],
          },
        ],
      }
    : null;

  return (

    <div className="flex h-screen bg-gray-100">

      {/* Sidebar */}
      <div className="w-64 bg-indigo-600 text-white p-6 space-y-6">
        <h2 className="text-2xl font-bold">Admin Panel</h2>
<button
  onClick={() => setActivePage("dashboard")}
  className={`block w-full text-left p-2 rounded transition-all duration-300 ${
    activePage === "dashboard"
      ? "bg-white text-indigo-600 font-semibold"
      : "hover:bg-indigo-500"
  }`}
>
  Dashboard
</button>

        <button
  onClick={() => setActivePage("orders")}
  className={`block w-full text-left p-2 rounded transition-all duration-300 ${
    activePage === "orders"
      ? "bg-white text-indigo-600 font-semibold"
      : "hover:bg-indigo-500"
  }`}
>
  Orders
</button>
<button
  onClick={() => {
    setActivePage("products");
    fetchProducts();
  }}
  className={`block w-full text-left p-2 rounded transition-all duration-300 ${
    activePage === "products"
      ? "bg-white text-indigo-600 font-semibold"
      : "hover:bg-indigo-500"
  }`}
>
  Products
</button>

      </div>

      {/* Main Section */}
      <div className="flex-1 p-8 overflow-y-auto">

        {/* Dashboard */}
<motion.div
  key={activePage}
  initial={{ opacity: 0, y: 15 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  {activePage === "dashboard" && stats && (
    <>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-3 gap-6 mb-10">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white p-6 rounded-2xl shadow-lg"
        >
          <h3 className="text-gray-500">Total Orders</h3>
          <p className="text-3xl font-bold">{stats.totalOrders}</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white p-6 rounded-2xl shadow-lg"
        >
          <h3 className="text-gray-500">Revenue</h3>
          <p className="text-3xl font-bold">₹{stats.totalRevenue}</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white p-6 rounded-2xl shadow-lg"
        >
          <h3 className="text-gray-500">Low Stock Alerts</h3>
          <p className="text-3xl font-bold">{stats.lowStockAlerts}</p>
        </motion.div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-lg w-96">
        <Pie data={chartData} />
      </div>
    </>
  )}

  {activePage === "orders" && (
    <>
      <h1 className="text-3xl font-bold mb-8">Orders</h1>
      <div className="bg-white p-6 rounded-2xl shadow-lg">
        <table className="w-full text-center">
          <thead>
            <tr className="border-b">
              <th>ID</th>
              <th>Status</th>
              <th>Total</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b">
                <td>{order.id}</td>
                <td>{order.status}</td>
                <td>₹{order.totalAmount}</td>
                <td>
                  <select
                    className="border p-1 rounded"
                    onChange={(e) =>
                      updateStatus(order.id, e.target.value)
                    }
                  >
                    <option value="">Change</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="RETURNED">RETURNED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )}

  {activePage === "products" && (
  <>
    <h1 className="text-3xl font-bold mb-8">Products</h1>

    <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
      <div className="grid grid-cols-4 gap-4">
        <input
          placeholder="Name"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          placeholder="Price"
          value={productPrice}
          onChange={(e) => setProductPrice(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          placeholder="Stock"
          value={productStock}
          onChange={(e) => setProductStock(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          placeholder="Threshold"
          value={productThreshold}
          onChange={(e) => setProductThreshold(e.target.value)}
          className="border p-2 rounded"
        />
      </div>

      <button
        onClick={addProduct}
        className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded"
      >
        Add Product
      </button>
    </div>

    <div className="bg-white p-6 rounded-2xl shadow-lg">
      <table className="w-full text-center">
        <thead>
          <tr className="border-b">
            <th>ID</th>
            <th>Name</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Threshold</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
  {products.map((p) => (
    <tr key={p.id} className="border-b">
      <td>{p.id}</td>
      <td>{p.name}</td>
      <td>₹{p.price}</td>

      <td>
        <input
          type="number"
          defaultValue={p.stock}
          onBlur={(e) =>
            updateStock(p.id, parseInt(e.target.value))
          }
          className="border p-1 w-20 text-center rounded"
        />
      </td>

      <td>{p.threshold}</td>

      <td>
        <button
          onClick={() => deleteProduct(p.id)}
          className="text-red-600"
        >
          Delete
        </button>
      </td>
    </tr>
  ))}
</tbody>

      </table>
    </div>
  </>
)}
{activePage === "alerts" && (
  <>
    <h1 className="text-3xl font-bold mb-8">Inventory Alerts</h1>

    <div className="bg-white p-6 rounded-2xl shadow-lg">
      <table className="w-full text-center">
        <thead>
          <tr className="border-b">
            <th>Product</th>
            <th>Stock</th>
            <th>Threshold</th>
            <th>Type</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((alert) => (
            <tr key={alert.id} className="border-b">
              <td>{alert.product.name}</td>
              <td className="text-red-600 font-semibold">
                {alert.stock}
              </td>
              <td>{alert.product.threshold}</td>
              <td>{alert.alertType}</td>
              <td>
                {new Date(alert.createdAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </>
)}

</motion.div>

      </div>
    </div>
  );
}

export default App;

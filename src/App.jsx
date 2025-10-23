import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Admin from "./Pages/Admin";
import Sales from "/src/Pages/Sales.jsx";
import Shop from "./Pages/Shop";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/shop" element={<Shop />} />
      </Routes>
    </Router>
  );
}

export default App;

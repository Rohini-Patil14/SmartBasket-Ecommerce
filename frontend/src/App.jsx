import {BrowserRouter as Router,Route,Routes} from 'react-router-dom';
import ProductsList from "./pages/ProductsList";
import ProductsDetails from "./pages/ProductsDetails";
import Navbar from './components/Navbar';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import PrivateRouter from './components/PrivateRouter';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from "./pages/AdminDashboard";
import AdminLayout from "./components/AdminLayout";
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";
import AdminCustomers from "./pages/AdminCustomers";
import AdminSalesReport from "./pages/AdminSalesReport";
import OrderTracking from "./pages/OrderTracking";
import Chatbot from "./components/Chatbot";
import AccountProfile from "./pages/AccountProfile";
import Wishlist from "./pages/Wishlist";
function App(){
  
  return(
    <Router>
      <Navbar/>
      <Routes>
      <Route path="/account" element={<AccountProfile />} />
      <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/" element={<ProductsList/>}/>
        <Route path="/product/:id" element={<ProductsDetails/>}/>
        <Route path="/cart" element={<CartPage/>}/>
        <Route element={<PrivateRouter/>}>
        <Route path="/checkout" element={<CheckoutPage/>}/>
        <Route element={<PrivateRouter />}>
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/my-orders" element={<OrderTracking />} />
                    
                </Route>
          </Route>
          <Route path="/login" element={<Login/>}/>
          <Route path="/signup" element={<Signup/>}/>
          <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/customers" element={<AdminCustomers />} />
          <Route path="/admin/sales-report" element={<AdminSalesReport />} />
          </Route>
          
      </Routes>
      <Chatbot />
    </Router>
    
  );
}
export default App;

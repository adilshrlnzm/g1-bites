import { BrowserRouter, Routes, Route } from 'react-router'
import { AuthProvider } from './context/AuthProvider.jsx'
import { CartProvider } from './context/CartProvider.jsx'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import VendorPage from './pages/VendorPage.jsx'
import CartPage from './pages/CartPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import FavouritesPage from './features/favourites/FavouritesPage.jsx'
import ReviewsPage from './features/reviews/ReviewsPage.jsx'
import GroupOrdersPage from './features/grouporders/GroupOrdersPage.jsx'   // 2418547
import GroupOrderPage from './features/grouporders/GroupOrderPage.jsx'     // 2418547
import PromosPage from './features/promotions/PromosPage.jsx' 
import OrderChatPage from './features/OrderChat/OrderChatPage.jsx'
import ChatRoomPage from './features/OrderChat/ChatRoomPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="vendor/:id" element={<VendorPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              {/* Everything inside ProtectedRoute needs a signed-in user */}
              <Route element={<ProtectedRoute />}>
                <Route path="cart" element={<CartPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="reviews" element={<ReviewsPage />} />
                <Route path="favourites" element={<FavouritesPage />} />
                <Route path="groups" element={<GroupOrdersPage />} />
                <Route path="groups/:id" element={<GroupOrderPage />} />
                <Route path="promos" element={<PromosPage />} />
                <Route path="groups" element={<GroupOrdersPage />} />
                <Route path="groups/:id" element={<GroupOrderPage />} />
                <Route path="OrderChat" element={<OrderChatPage />} />
                <Route path="OrderChat/:chatId" element={<ChatRoomPage />} />
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
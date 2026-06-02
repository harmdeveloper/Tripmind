import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import App from './App.jsx'
import CreateTrip from './create-trip/index.jsx'
import Contact from './contact/contact.jsx'
import Header from './components/ui/custom/Header.jsx'
import Footer from './components/ui/custom/Footer.jsx'

import './index.css'
import "animate.css/animate.min.css"
import { ToastContainer } from 'react-toastify'
import { Toaster } from 'sonner'
import Viewtrip from './view-trip/[tripId]/index.jsx'
import MyTrips from './my-trips/index.jsx'
import EditTrip from './my-trips/components/EditTrip.jsx'
import HotelProvider from './hotel-provider/HotelProvider.jsx'
import AdminPanel from './admin/AdminPanel.jsx'
import ProtectedRoute from './components/ui/custom/ProtectedRoute.jsx'
import HotelRequest from './admin/HotelRequests.jsx'
import Providers from './admin/Providers.jsx'
import Analytics from './admin/Analytics.jsx'
import Reports from './admin/Reports.jsx'
import HotelDashboard from './hotel-provider/HotelDashboard.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import HotelsPage from './hotel/HotelsPage.jsx'
import HotelDetails from './hotel/HotelDetails.jsx'
import BookingPage from './hotel/BookingPage.jsx'
import TransportPage from './transport/TransportPage.jsx'



const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <>
        <Header />
        <Outlet />
        <Footer />
      </>
    ),
    children: [
      { index: true, element: <App /> },
      { path: 'create-trip', element: <CreateTrip /> },
      { path: 'contact', element: <Contact /> },
      { path: 'view-trip/:tripId', element: <Viewtrip /> },
      { path: 'my-trips', element: <MyTrips /> },
      { path: 'edit-trip/:id', element: <EditTrip /> },
      { path: 'hotel-provider',   element: <HotelProvider />,},
      {path: "/admin",element: <ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>,
  children: [ { index: true, element: <AdminPanel /> },
    { path: "requests", element: <HotelRequest /> },
    { path: "providers", element: <Providers /> },
    { path: "analytics", element: <Analytics /> },
    { path: "reports", element: <Reports /> },],},
      {path: "hotel-dashboard",element: ( <ProtectedRoute role="provider"><HotelDashboard /></ProtectedRoute>),},
      { path:"hotels" ,element : ( <ProtectedRoute role="user"><HotelsPage /></ProtectedRoute>), },
      { path:"hotel/:id", element :<HotelDetails /> },
      { path:"booking/:id", element:<BookingPage /> },
      { path: "transport", element: ( <ProtectedRoute role="user"><TransportPage /></ProtectedRoute>), }
    ],
  },
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID}>
    <ToastContainer />
    <Toaster />
    <RouterProvider router={router} />
    </GoogleOAuthProvider>
  </React.StrictMode>
)

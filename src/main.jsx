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














// import React from 'react'
// import ReactDOM from 'react-dom/client'
// import App from './App.jsx'
// import "animate.css/animate.min.css";
// import './index.css'
// import { createBrowserRouter,RouterProvider } from 'react-router-dom'
// import CreateTrip from './create-trip/index.jsx'
// import Header from './components/ui/custom/Header.jsx'
// import Footer from './components/ui/custom/Footer.jsx';
// import { Toaster } from 'sonner';
// import { ToastContainer } from 'react-toastify';
// import Contact from './contact/contact.jsx';

// const router =createBrowserRouter([
//   {
//     path: "/",element: <App />,
//   },
//   {
//     path: "/create-trip",element: <CreateTrip/>,
//   },
//   {
//     path: "/contact",element: <Contact/>
//   },
// ]);
// ReactDOM.createRoot(document.getElementById('root')).render(
//   <React.StrictMode>
//     <Header/>
//     <ToastContainer />
//     <Toaster/>
//     <RouterProvider router={router}/>
//     <Footer/>
//   </React.StrictMode>,
// )
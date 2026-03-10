import { useState } from 'react'

import './App.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import HomePage from './Pages/HomePage.jsx'
import LoginPage from './Pages/LoginPage.jsx'
import NotFoundPage from './Pages/NotFoundPage.jsx'
import { UserProvider } from './Context/UserContext.jsx'
import LinesPage from './Pages/LinesPage.jsx'
import MainPage from './Pages/MainPage.jsx'
import UserPage from './Pages/UserPage.jsx'
import Alerts from './Pages/Alerts.jsx'
import AlertRules from './Pages/AlertRules.jsx'
import Dashboard from './Pages/Dashboard.jsx'
import ProtectedRoute from './Components/ProtectedRoute.jsx'
import LineDetailsPage from './Pages/LineDetailsPage.jsx'
import AboutPage from './Pages/AboutPage.jsx'

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <MainPage />,
      children: [
        {
          path: "lines",
          element: <ProtectedRoute role="Admin">
            <LinesPage />
          </ProtectedRoute>

        },
        {
          path: "",
          element: <HomePage />
        },
        {
          path: "users",
          element: <ProtectedRoute role="Admin">
            <UserPage />
          </ProtectedRoute>
        },
        {
          path:"about",
          element:<AboutPage/>
        },
        {
          path: "lines/:lineId",
          element: <ProtectedRoute>
            <LineDetailsPage />
          </ProtectedRoute>
        },
        {
          path: "alerts",
          element: <ProtectedRoute>
            <Alerts />
          </ProtectedRoute>
        },
        {
          path: "rules",
          element: <ProtectedRoute role="Admin">
            <AlertRules />
          </ProtectedRoute>
        },
        {
          path: "dashboard",
          element: <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      ]
    },
    {
      path: "/login",
      element: <LoginPage />
    },
    {
      path: "*",
      element: <NotFoundPage />
    },

  ])

  return (
    <UserProvider>
      <RouterProvider router={router} />
    </UserProvider>
  )

}

export default App

import React from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../Components/Navbar.jsx'

function MainPage() {
    return (

        <div className="min-h-screen w-full">
            {/* Navbar */}
            <div className="h-18 w-full ">
                <Navbar />
            </div>
            {/* The Pages */}
            <Outlet />
        </div>
    )
}

export default MainPage
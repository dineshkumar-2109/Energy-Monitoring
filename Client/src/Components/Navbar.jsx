import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect, useContext } from 'react';
import { UserContext } from '../Context/UserContext';
import api from '../Helpers/api';



function Navbar() {
    const { user, setUser } = useContext(UserContext);
    const [managerId, setManagerId] = useState(null);
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigate = useNavigate();


    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);
    useEffect(() => {

        const fetchManagerId = async () => {
            console.log("Fetching manager line id for user:", user.id)
            const res = await api.get(`/User/line/${user.id}`);
            setManagerId(res.data);
        }
        if (user !== null && user?.role === "Manager") fetchManagerId();

    }, [])

    useEffect(() => {
        // Close menu when clicking outside
        const handleClickOutside = (e) => {
            if (mobileMenuOpen && e.target.closest('.mobile-menu') === null && e.target.closest('.hamburger-btn') === null) {
                setMobileMenuOpen(false);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [mobileMenuOpen]);
    /*useEffect(()=>{
        if(user!==null&&user?.role=="Manager"){
            
        }

    },[user])*/

    const logout = async () => {
        // Implement logout functionality here
        //setMobileMenuOpen(false);
        const res = await fetch('/User/logout');
        console.log(res);
        setOpen(false);
        localStorage.removeItem("user");
        setUser(null);
        navigate("/")
    }

    const handleMenuItemClick = () => {
        setMobileMenuOpen(prev=>!prev);
    }
    return (
        <>
            {/* Desktop & Mobile Navbar */}
            <div className={`fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 sm:px-8 py-4 transition-all rounded-b-xl duration-500 ${scrolled
                ? "bg-linear-to-b from-blue-900 to-transparent shadow-lg"
                : "bg-blue-900"
                }`}>

                {/* Logo - Mobile Top Left */}
                <div className="text-white font-bold text-lg sm:hidden">
                    Power Pulse
                </div>

                {/* Hamburger Menu Button - Mobile Only */}
                {user && user?.role !== "Employee" && <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="hamburger-btn sm:hidden flex flex-col gap-1.5 cursor-pointer z-50"
                >
                    <span className={`h-1 w-6 bg-white rounded transition-all duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
                    <span className={`h-1 w-6 bg-white rounded transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`}></span>
                    <span className={`h-1 w-6 bg-white rounded transition-all duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
                </button>}

                {/* Desktop Menu */}
                {user && <div className="space-x-3 sm:space-x-6 p-4 flex-1 text-white font-medium hidden sm:flex">
                    {user && user?.role !== "Employee" && <Link
                        className="px-4 py-1 rounded shadow-xl transition duration-200 hover:bg-white hover:text-black text-sm"
                        to="/"
                    >
                        Home
                    </Link>}
                    {user?.role === "Admin" && <Link
                        className="px-4 py-1 rounded transition duration-200 hover:bg-white hover:text-black text-sm"
                        to="/lines"
                    >
                        Lines
                    </Link>}
                    {managerId !== null && <button
                        className="px-4 py-1 rounded transition duration-200 hover:bg-white hover:text-black text-sm"
                        onClick={() => navigate(`/lines/${managerId}`)}

                    >Line</button>}

                    {user?.role === "Admin" && <Link
                        className="px-4 py-1 rounded transition duration-200 hover:bg-white hover:text-black text-sm"
                        to="/users"
                    >
                        Users
                    </Link>}
                    {user?.role === "Admin" && <Link
                        className="px-4 py-1 rounded transition duration-200 hover:bg-white hover:text-black text-sm"
                        to="/rules"
                    >
                        Alert Rules
                    </Link>}
                    <div className="relative inline-block text-left">
                        {/* Username button */}
                        <div
                            onClick={() => setOpen(!open)}
                            className="flex items-center gap-2 px-4 py-1 rounded-md text-white 
                                   hover:bg-blue-800 transition duration-200 cursor-pointer"
                        >
                            {user?.name}
                            {/*user&&<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /> </svg>*/}
                        </div>

                        {/* Dropdown */}
                        {open && (
                            <div className="absolute right-0 mt-2 w-26 bg-red-500 border border-gray-200 rounded-md shadow-lg z-50">
                                <button onClick={logout} className="block w-full text-left px-4 py-2 text-sm text-white" >
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>}

                {/* Logo - Right Side (Desktop Only) */}
                <div className={`text-white  font-bold hidden  text-3xl sm:block ${user ? 'text-lg ' : 'm-auto'}`}>
                    Power Pulse
                </div>
            </div>

            {/* Mobile Side Menu */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-30 sm:hidden"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            <div className={`mobile-menu fixed top-0 left-0 h-screen w-64 bg-linear-to-b from-blue-500 to-blue-400 z-40 sm:hidden shadow-xl transform transition-transform duration-300 ease-in-out ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}>
                {/* Menu Items */}
                <nav className="flex flex-col space-y-1 pt-20 px-4">
                    {user && user?.role !== "Employee" && <Link
                        to="/"
                        onClick={handleMenuItemClick}
                        className="px-4 py-3 text-white rounded-lg transition duration-200 hover:bg-blue-700 flex items-center"
                    >

                        <span>Home</span>
                    </Link>}

                    {user?.role === "Admin" && <Link
                        to="/lines"
                        onClick={handleMenuItemClick}
                        className="px-4 py-3 text-white rounded-lg transition duration-200 hover:bg-blue-700 flex items-center"
                    >

                        <span>Lines</span>
                    </Link>}
                    {user && user?.role === "Manager" && <Link
                        to="/"
                        onClick={handleMenuItemClick}
                        className="px-4 py-3 text-white rounded-lg transition duration-200 hover:bg-blue-700 flex items-center"
                    >

                        <span>Line</span>
                    </Link>}

                    {user?.role === "Admin" && <Link
                        to="/users"
                        onClick={handleMenuItemClick}
                        className="px-4 py-3 text-white rounded-lg transition duration-200 hover:bg-blue-700 flex items-center"
                    >

                        <span>Users</span>
                    </Link>}

                    {user?.role === "Admin" && <Link
                        to="/rules"
                        onClick={handleMenuItemClick}
                        className="px-4 py-3 text-white rounded-lg transition duration-200 hover:bg-blue-700 flex items-center"
                    >

                        <span>Alert Rules</span>
                    </Link>}

                    {user && user?.role !== "Manager" && <Link
                        to="/alerts"
                        onClick={handleMenuItemClick}
                        className="px-4 py-3 text-white rounded-lg transition duration-200 hover:bg-blue-700 flex items-center"
                    >

                        <span>Alerts</span>
                    </Link>}

                    {user && (
                        <>
                            <div className="border-t border-blue-700 my-3"></div>
                            <button
                                onClick={logout}
                                className="px-4 py-3 text-white rounded-lg transition duration-200 hover:bg-red-600 flex items-center w-full cursor-pointer"
                            >

                                <span>Logout</span>
                            </button>
                        </>
                    )}
                </nav>

                {/* Bottom Section */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-blue-700">
                    <p className="text-blue-200 text-xs text-center">Power Pulse</p>
                </div>
            </div>
        </>
    );
}

export default Navbar



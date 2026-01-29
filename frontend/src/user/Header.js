import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from '../hooks/useAuth'; // Import useAuth hook
import '../css/Header.css';

function Header() {
    const { user, isLoading } = useAuth();
    const location = useLocation();
    const navigate = useNavigate(); // Hook สำหรับ navigate
    const { logout, isLoggedIn } = useAuth(); // ดึงฟังก์ชัน logout และ isLoggedIn จาก useAuth hook
    const handleLogout = () => {
        logout(); // เรียกฟังก์ชัน logout จาก useAuth
        navigate('/login'); // เปลี่ยนเส้นทางไปหน้า login หลังจาก logout
    };

    return (
        <header className="header">
            <nav>
                <ul className="nav-list">
                    <li>
                        <Link
                            to="/search"
                            className={`nav-link ${location.pathname === "/search" ? "active" : ""}`}
                        >
                            ค้นหาเมนูอาหาร
                        </Link>
                    </li>
                    <li>
                        <Link
                            to="/add-menu"
                            className={`nav-link ${location.pathname === "/add-menu" ? "active" : ""}`}
                        >
                            เพิ่มเมนูอาหาร
                        </Link>
                    </li>
                    <li>
                        <Link
                            to="/ingredient"
                            className={`nav-link ${location.pathname === "/ingredient" ? "active" : ""}`}
                        >
                            วัตถุดิบที่มี
                        </Link>
                    </li>
                </ul>
                <div className="user-info">
                    <p>Username: {user ? user.userName : 'Guest'}</p>
                    {/* เพิ่มปุ่ม Logout */}
                    {isLoggedIn && ( // แสดงปุ่ม logout เฉพาะเมื่อ isLoggedIn เป็น true
                        <button className="nav-link logout-button" onClick={handleLogout}>
                            Logout
                        </button>
                    )}
                </div>
            </nav>

        </header>
    );
}

export default Header;
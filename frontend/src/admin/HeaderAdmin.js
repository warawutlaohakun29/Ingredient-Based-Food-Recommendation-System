import React from "react";
import { Link, useLocation, useNavigate  } from "react-router-dom";
import useAuth from '../hooks/useAuth';
import '../css/HeaderAdmin.css';

function HeaderAdmin() {
  const { user, isLoading } = useAuth();
  const location = useLocation(); // ตรวจสอบ URL ปัจจุบัน
  const navigate = useNavigate(); // Hook สำหรับ navigate
  const { logout, isLoggedIn } = useAuth(); 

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
              to="/ManageFood"
              className={`nav-link ${location.pathname === "/ManageFood" ? "active" : ""}`}
            >
              จัดการเมนูอาหาร
            </Link>
          </li>
          <li>
            <Link
              to="/ManageIngredient"
              className={`nav-link ${location.pathname === "/ManageIngredient" ? "active" : ""}`}
            >
              จัดการวัตถุดิบ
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

export default HeaderAdmin;

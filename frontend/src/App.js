import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, Navigate, Outlet, useNavigate, useLocation } from "react-router-dom";
import SearchPage from './user/SearchPage';
import AddMenuPage from "./user/AddMenuPage";
import IngredientPage from "./user/IngredientPage";
import Header from "./user/Header";
import HeaderAdmin from "./admin/HeaderAdmin";
import FoodDetail from './user/FoodDetail';
import EditFood from './user/EditFood';
import ManageFood from './admin/ManageFood';
import ManageIngredient from './admin/ManageIngredient';
import LoginPage from './LoginPage';
import useAuth from './hooks/useAuth';
import RegisterPage from './RegisterPage';
import './css/App.css';
import EditFoodAdmin from './admin/EditFoodAdmin';
import AddFoodAdmin from './admin/AddFoodAdmin';

function App() {
    const { isLoggedIn, isAdmin, login, logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const ContentWrapper = ({ children, headerType, onLogout }) => {
        const HeaderComponent = headerType === 'user' ? Header : headerType === 'admin' ? HeaderAdmin : null;
        return (
            <>
                {HeaderComponent && <HeaderComponent onLogout={onLogout} />}
                {children}
            </>
        );
    };

    return (
        <Routes>
            <Route path="/login" element={!isLoggedIn ? <LoginPage onLogin={login} /> : <Navigate to={isAdmin ? "/manageFood" : "/search"} />} />
            <Route path="/register" element={<RegisterPage />} /> 

            <Route element={<RequireAuth allowedRoles={['user', 'admin']} />}>
                <Route path="/" element={<Navigate to={isAdmin ? "/manageFood" : "/search"} replace />} />
                <Route path="/search" element={<ContentWrapper headerType="user"><SearchPage /></ContentWrapper>} />
                <Route path="/add-menu" element={<ContentWrapper headerType="user"><AddMenuPage /></ContentWrapper>} />
                <Route path="/ingredient" element={<ContentWrapper headerType="user"><IngredientPage /></ContentWrapper>} />
                <Route path="/food/:id" element={<ContentWrapper headerType="user"><FoodDetail /></ContentWrapper>} />
                <Route path="/food/:id/edit" element={<ContentWrapper headerType="user"><EditFood /></ContentWrapper>} />
            </Route>

            <Route element={<RequireAuth allowedRoles={['admin']} />}>
                <Route path="/manageFood" element={<ContentWrapper headerType="admin" onLogout={handleLogout}><ManageFood /></ContentWrapper>} />
                <Route path="/manageIngredient" element={<ContentWrapper headerType="admin" onLogout={handleLogout}><ManageIngredient /></ContentWrapper>} />
                <Route path="/admin/food/:id/edit" element={<ContentWrapper headerType="admin" onLogout={handleLogout}><EditFoodAdmin /></ContentWrapper>} />
                <Route path="/admin/add-food" element={<ContentWrapper headerType="admin" onLogout={handleLogout}><AddFoodAdmin /></ContentWrapper>} />
            </Route>
        </Routes>
    );
}

const RequireAuth = ({ allowedRoles }) => {
    const { isLoggedIn, user, isLoading } = useAuth(); // Ensure user object is available
    const location = useLocation();
  
    if (isLoading) {
      return <div>กำลังโหลด...</div>;
    }
  
    if (!isLoggedIn) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Use optional chaining in case user object is not immediately available
    const userRole = user?.isAdmin ? 'admin' : 'user';
  
    if (allowedRoles && !allowedRoles.includes(userRole)) {
        // Redirect to a default location based on the actual user role
        const redirectTo = user?.isAdmin ? "/manageFood" : "/search";  // Or a dedicated '/forbidden' route
        return <Navigate to={redirectTo} replace />;
      }
  
    return <Outlet />;
  };

export default App;
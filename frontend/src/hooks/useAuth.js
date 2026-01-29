import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const decodeToken = (token) => {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload;
    } catch (error) {
        return null;
    }
};

const useAuth = () => {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (token) {
            const decodedToken = decodeToken(token);
            console.log("Decoded Token:", decodedToken); // เพิ่มบรรทัดนี้เพื่อแสดงผลใน console

            if (decodedToken) {
                setIsLoggedIn(true);
                setIsAdmin(!!decodedToken.is_admin);
                setUser(decodedToken);
            } else {
                localStorage.removeItem('token');
            }
        }
        setIsLoading(false);
    }, []);

   const login = (userData) => {
        localStorage.setItem('token', userData.token);
        setIsLoggedIn(true);
        setUser(userData);
        setIsAdmin(userData.isAdmin);

        const decodedToken = decodeToken(userData.token);
        console.log(new Date(), "user:", user);
        console.log(new Date(), "decodedToken in login:", decodedToken);
        console.log(new Date(), "decodedToken in login:", decodedToken.isAdmin);
        let isAdminValue = decodedToken ? !!decodedToken.isAdmin : false;

        if (decodedToken) {
            if (decodedToken.isAdmin === 1 || decodedToken.is_admin === true) {
              isAdminValue = true;
            } else {
              isAdminValue = false;
            }
          } else {
        }
        const newIsAdmin = decodedToken?.is_admin === 1 || decodedToken?.isAdmin === true;
        if (isAdmin !== newIsAdmin) {
            setIsAdmin(newIsAdmin);
        }
        if (JSON.stringify(decodedToken) !== JSON.stringify(user)) {
            setUser(decodedToken);
        }
        console.log(new Date(), "isAdmin in login:", isAdminValue);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setIsLoggedIn(false);
        setIsAdmin(false);
        setUser(null);
        navigate(`/login`);
    };

    return { isLoggedIn, isAdmin, user, login, logout, isLoading };
};

export default useAuth;
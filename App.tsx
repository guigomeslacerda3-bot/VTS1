import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ParkingArea from './pages/ParkingArea';
import History from './pages/History';
import Reworkers from './pages/Reworkers';
import SupplyParts from './pages/SupplyParts';
import { User } from './types';

// Simple Context for Auth
export const AuthContext = React.createContext<{
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}>({
  user: null,
  login: () => {},
  logout: () => {},
});

// Explicitly define Props for ProtectedRoute to resolve TypeScript errors
interface ProtectedRouteProps {
  children?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user } = React.useContext(AuthContext);
  if (!user) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const AppContent = () => {
  const { user, logout } = React.useContext(AuthContext);
  const location = useLocation();
  const isLoginPage = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {!isLoginPage && user && (
        <header className="bg-gwm-dark text-white p-4 shadow-md flex justify-between items-center sticky top-0 z-50">
          <div className="flex items-center space-x-2">
             <h1 className="text-xl font-bold tracking-wider">GWM VTS</h1>
             <span className="text-xs text-gray-400 hidden sm:inline">(Vehicle Traceability System / 车辆追溯系统)</span>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-sm text-right">
                <p className="font-semibold text-gwm-red">{user.username}</p>
                <p className="text-xs text-gray-400">{user.role}</p>
             </div>
             <button 
                onClick={logout}
                className="bg-gwm-red hover:bg-red-700 text-white px-4 py-2 rounded text-sm transition font-bold"
             >
                Logout (退出)
             </button>
          </div>
        </header>
      )}

      <main className="flex-grow bg-gray-100">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route 
            path="/box-repair" 
            element={
              <ProtectedRoute>
                <ParkingArea areaType="BOX_REPAIR" title="GWM Box Repair" />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/parking" 
            element={
              <ProtectedRoute>
                <ParkingArea areaType="PARKING" title="GWM Parking" />
              </ProtectedRoute>
            } 
          />
          <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
          <Route path="/reworkers" element={<ProtectedRoute><Reworkers /></ProtectedRoute>} />
          <Route path="/supply" element={<ProtectedRoute><SupplyParts /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('gwm_vts_session');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const login = (u: User) => {
    setUser(u);
    localStorage.setItem('gwm_vts_session', JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('gwm_vts_session');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <HashRouter>
        <AppContent />
      </HashRouter>
    </AuthContext.Provider>
  );
}
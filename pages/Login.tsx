import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { StorageService } from '../services/storageService';
import { Role } from '../types';
import { UserPlus, LogIn, AlertCircle, CheckCircle } from 'lucide-react';

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('USER');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const validate = () => {
    const regex = /^[a-zA-Z0-9]{3,13}$/;
    if (!regex.test(username)) return "Username must be 3-13 alphanumeric characters (用户名必须是3-13个字母数字字符)";
    if (!regex.test(password)) return "Password must be 3-13 alphanumeric characters (密码必须是3-13个字母数字字符)";
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (isRegistering) {
      const registered = StorageService.register(username, role);
      if (registered) {
        setSuccess('User registered successfully! Please login. (用户注册成功！请登录。)');
        setIsRegistering(false);
        setPassword('');
      } else {
        setError('User already exists (用户已存在)');
      }
    } else {
      const user = StorageService.login(username);
      if (user) {
        login(user);
        navigate('/dashboard');
      } else {
        setError('Invalid credentials or user not found (凭据无效或未找到用户)');
      }
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{ backgroundImage: `url('https://wallpapers.com/images/featured/haval-089etj9zc9genyvy.jpg')` }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm"></div>
      
      <div className="relative z-10 w-full max-w-md bg-white/95 rounded-xl shadow-2xl overflow-hidden p-8 border-t-4 border-gwm-red">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gwm-dark mb-2">GWM VTS</h1>
          <p className="text-gray-500 text-sm">Vehicle Traceability System (车辆追溯系统)</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 flex items-start gap-2 rounded">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-100 border-l-4 border-green-500 text-green-700 flex items-start gap-2 rounded">
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm">{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Username (用户名)
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gwm-red focus:border-gwm-red outline-none transition"
              placeholder="3-13 chars"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password (密码)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gwm-red focus:border-gwm-red outline-none transition"
              placeholder="3-13 chars"
            />
          </div>

          {isRegistering && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role (角色)
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gwm-red outline-none"
              >
                <option value="USER">User/Reparador (用户)</option>
                <option value="LOGISTICS">Logistics (物流)</option>
                <option value="ADMIN">Admin (管理员)</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            className="w-full flex justify-center items-center gap-2 bg-gwm-dark hover:bg-black text-white py-3 rounded-lg font-bold transition shadow-lg hover:shadow-xl"
          >
            {isRegistering ? (
              <>
                <UserPlus className="w-5 h-5" /> Register (注册)
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5" /> Login (登录)
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
              setSuccess('');
            }}
            className="text-sm text-gwm-blue hover:underline font-medium"
          >
            {isRegistering
              ? "Already have an account? Login (已有账号？登录)"
              : "Need an account? Register (需要账号？注册)"}
          </button>
        </div>
      </div>
    </div>
  );
}
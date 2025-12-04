import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Wrench, History, Package, ClipboardList } from 'lucide-react';

const MenuCard = ({ to, title, subTitle, icon: Icon, bgImage }: any) => (
  <Link 
    to={to}
    className="relative group overflow-hidden rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 h-64 flex flex-col justify-end p-6 border-2 border-transparent hover:border-gwm-red"
  >
    <div 
      className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
      style={{ backgroundImage: `url('${bgImage}')` }}
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
    
    <div className="relative z-10 text-white">
      <div className="mb-3 bg-gwm-red w-12 h-12 rounded-full flex items-center justify-center shadow-lg">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-2xl font-bold mb-1">{title}</h3>
      <p className="text-sm text-gray-300 font-medium">{subTitle}</p>
    </div>
  </Link>
);

export default function Dashboard() {
  return (
    <div 
      className="min-h-full p-8 flex flex-col items-center justify-center gap-10 bg-fixed bg-cover bg-center"
      style={{ 
        backgroundImage: `url('https://wallpapers.com/images/featured/haval-089etj9zc9genyvy.jpg')`,
        minHeight: 'calc(100vh - 64px)'
      }}
    >
      <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm z-0" />
      
      <div className="relative z-10 w-full max-w-6xl">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-extrabold text-white mb-2">Welcome to GWM VTS</h2>
          <p className="text-gray-400">Select an operation below (请在下方选择操作)</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <MenuCard 
            to="/box-repair"
            title="GWM Box Repair"
            subTitle="GWM 盒子维修"
            icon={Wrench}
            bgImage="https://images.unsplash.com/photo-1599256621730-d3df51635587?auto=format&fit=crop&q=80"
          />
          <MenuCard 
            to="/parking"
            title="GWM Parking"
            subTitle="GWM 停车场"
            icon={Car}
            bgImage="https://images.unsplash.com/photo-1470224114660-3f6686c562eb?auto=format&fit=crop&q=80"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to="/history" className="bg-white/10 backdrop-blur hover:bg-white/20 p-6 rounded-xl border border-white/10 transition text-white flex flex-col items-center text-center">
            <History className="w-8 h-8 mb-3 text-gwm-red" />
            <span className="font-bold text-lg">History (历史)</span>
            <span className="text-xs text-gray-400">Allocations / Alocações</span>
          </Link>

          <Link to="/reworkers" className="bg-white/10 backdrop-blur hover:bg-white/20 p-6 rounded-xl border border-white/10 transition text-white flex flex-col items-center text-center">
            <ClipboardList className="w-8 h-8 mb-3 text-gwm-red" />
            <span className="font-bold text-lg">Reworkers (返工)</span>
            <span className="text-xs text-gray-400">Repair Tracking</span>
          </Link>

          <Link to="/supply" className="bg-white/10 backdrop-blur hover:bg-white/20 p-6 rounded-xl border border-white/10 transition text-white flex flex-col items-center text-center">
            <Package className="w-8 h-8 mb-3 text-gwm-red" />
            <span className="font-bold text-lg">Supply Parts (零部件供应)</span>
            <span className="text-xs text-gray-400">Logistics Requests</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
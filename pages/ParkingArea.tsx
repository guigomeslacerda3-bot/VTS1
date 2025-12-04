import React, { useState, useEffect, useContext } from 'react';
import { StorageService } from '../services/storageService';
import { Spot, SHOPS } from '../types';
import { AuthContext } from '../App';
import { Search, Car, Info, ArrowLeft, Download, AlertTriangle } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';
import * as XLSX from 'xlsx';
import { useNavigate } from 'react-router-dom';

interface Props {
  areaType: 'BOX_REPAIR' | 'PARKING';
  title: string;
}

export default function ParkingArea({ areaType, title }: Props) {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [spots, setSpots] = useState<Spot[]>([]);
  const [refresh, setRefresh] = useState(0);
  
  // Form State
  const [vin, setVin] = useState('');
  const [responsible, setResponsible] = useState('');
  const [lane, setLane] = useState('');
  const [spotNum, setSpotNum] = useState('');
  const [obs, setObs] = useState('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Search State
  const [searchVin, setSearchVin] = useState('');
  const [highlightedSpotId, setHighlightedSpotId] = useState<string | null>(null);

  // Stats
  const [stats, setStats] = useState<any[]>([]);
  const [topPriority, setTopPriority] = useState<Spot[]>([]);

  useEffect(() => {
    const data = StorageService.getSpots(areaType);
    setSpots(data);
    calculateStats(data);
  }, [areaType, refresh]);

  // Blink effect
  useEffect(() => {
    if (highlightedSpotId) {
      const timer = setTimeout(() => setHighlightedSpotId(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [highlightedSpotId]);

  const calculateStats = (data: Spot[]) => {
    const total = data.length;
    const occupied = data.filter(s => s.status === 'OCCUPIED').length;
    setStats([
      { name: 'Occupied (已占用)', value: occupied, color: '#1e3a8a' },
      { name: 'Empty (空闲)', value: total - occupied, color: '#e5e7eb' },
    ]);

    // Priority logic: Longest entryTime
    const occupiedSpots = data
      .filter(s => s.status === 'OCCUPIED' && s.vehicle?.entryTime)
      .sort((a, b) => new Date(a.vehicle!.entryTime).getTime() - new Date(b.vehicle!.entryTime).getTime())
      .slice(0, 10);
    setTopPriority(occupiedSpots);
  };

  const handleAllocate = (e: React.FormEvent) => {
    e.preventDefault();
    if (vin.length !== 17) {
      setMsg({ type: 'error', text: 'VIN must be 17 characters (VIN 必须是 17 个字符)' });
      return;
    }
    
    // Auto-select spot if Lane/Num provided, otherwise need validation
    const targetId = areaType === 'BOX_REPAIR' ? `BOX-${lane}-${spotNum}` : `PARK-${lane}-${spotNum}`;
    
    // For Parking, responsible is current user
    const finalResponsible = areaType === 'PARKING' ? user?.username || 'Unknown' : responsible;

    const success = StorageService.allocate(targetId, vin, finalResponsible, obs, user?.username || 'Admin');
    
    if (success) {
      setMsg({ type: 'success', text: 'Vehicle Allocated Successfully! (车辆分配成功！)' });
      setVin('');
      setObs('');
      if(areaType === 'BOX_REPAIR') setResponsible('');
      setRefresh(prev => prev + 1);
    } else {
      setMsg({ type: 'error', text: 'Failed: Spot occupied or invalid, or VIN duplicate. (失败：车位被占用或无效，或 VIN 重复)' });
    }
  };

  const handleDeallocate = (vinToDeallocate: string) => {
    if (window.confirm(`Confirm deallocation for VIN ${vinToDeallocate}? (确认取消分配 VIN ${vinToDeallocate}？)`)) {
      const success = StorageService.deallocate(vinToDeallocate, user?.username || 'Admin');
      if (success) {
        setMsg({ type: 'success', text: 'Deallocated Successfully (取消分配成功)' });
        setRefresh(prev => prev + 1);
      } else {
        setMsg({ type: 'error', text: 'Vehicle not found (未找到车辆)' });
      }
    }
  };

  const handleSearch = () => {
    const found = spots.find(s => 
      s.status === 'OCCUPIED' && 
      (s.vehicle?.vin === searchVin || s.vehicle?.vin.endsWith(searchVin))
    );
    if (found) {
      setHighlightedSpotId(found.id);
      // Scroll to view
      document.getElementById(found.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      alert('Vehicle not found (未找到车辆)');
    }
  };

  const findNextPriority = () => {
    if (topPriority.length > 0) {
      const next = topPriority[0];
      setHighlightedSpotId(next.id);
      document.getElementById(next.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const exportHistory = () => {
    const history = StorageService.getHistory().filter(h => h.area === areaType);
    const ws = XLSX.utils.json_to_sheet(history);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "History");
    XLSX.writeFile(wb, `GWM_${areaType}_History.xlsx`);
  };

  // Group spots by Lane for rendering
  const lanes = Array.from(new Set(spots.map(s => s.lane))).sort();

  return (
    <div className="p-6 max-w-7xl mx-auto pb-20">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gwm-dark">{title} <span className="text-lg font-normal text-gray-500">({areaType === 'BOX_REPAIR' ? 'GWM 盒子维修' : 'GWM 停车场'})</span></h2>
        <div className="flex gap-2">
            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700">
                <ArrowLeft size={16} /> Menu (菜单)
            </button>
            <button onClick={exportHistory} className="flex items-center gap-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                <Download size={16} /> Export (导出)
            </button>
        </div>
      </div>

      {msg && (
        <div className={`p-4 mb-6 rounded text-center font-bold text-white ${msg.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
          {msg.text}
        </div>
      )}

      {/* Controls Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Allocation Form */}
        <div className="bg-white p-6 rounded-xl shadow-md border-t-4 border-blue-600 lg:col-span-1">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Car size={20}/> Allocate Vehicle (分配车辆)</h3>
          <form onSubmit={handleAllocate} className="space-y-4">
            <div>
                <label className="block text-xs font-bold text-gray-700">VIN (17 chars)</label>
                <input required maxLength={17} value={vin} onChange={e => setVin(e.target.value.toUpperCase())} className="w-full border p-2 rounded uppercase" placeholder="VIN NUMBER" />
            </div>
            
            {areaType === 'BOX_REPAIR' && (
                <div>
                    <label className="block text-xs font-bold text-gray-700">Responsible (负责人)</label>
                    <select required value={responsible} onChange={e => setResponsible(e.target.value)} className="w-full border p-2 rounded">
                        <option value="">Select...</option>
                        {SHOPS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            )}

            <div className="flex gap-2">
                <div className="w-1/2">
                    <label className="block text-xs font-bold text-gray-700">Lane (车道)</label>
                    <select required value={lane} onChange={e => setLane(e.target.value)} className="w-full border p-2 rounded">
                        <option value="">--</option>
                        {lanes.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                </div>
                <div className="w-1/2">
                    <label className="block text-xs font-bold text-gray-700">Spot # (车位号)</label>
                    <input required type="number" value={spotNum} onChange={e => setSpotNum(e.target.value)} className="w-full border p-2 rounded" placeholder="#" />
                </div>
            </div>

            <div>
                 <label className="block text-xs font-bold text-gray-700">Observations (备注)</label>
                 <textarea value={obs} onChange={e => setObs(e.target.value)} className="w-full border p-2 rounded" rows={2}></textarea>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700">ALLOCATE (分配)</button>
          </form>
        </div>

        {/* Deallocate & Search */}
        <div className="bg-white p-6 rounded-xl shadow-md border-t-4 border-gwm-red lg:col-span-1 flex flex-col gap-6">
            <div>
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-gwm-red"><Search size={20}/> Search & Deallocate (搜索和取消)</h3>
                <div className="flex gap-2 mb-2">
                    <input 
                        value={searchVin} 
                        onChange={e => setSearchVin(e.target.value.toUpperCase())} 
                        className="flex-1 border p-2 rounded uppercase" 
                        placeholder="Full VIN or Last 6"
                    />
                    <button onClick={handleSearch} className="bg-gray-800 text-white px-4 rounded hover:bg-black"><Search size={18}/></button>
                </div>
                <button 
                    onClick={() => handleDeallocate(searchVin)}
                    className="w-full bg-red-100 text-red-700 border border-red-300 py-2 rounded hover:bg-red-200 text-sm font-bold"
                >
                    DEALLOCATE SEARCHED VIN (取消分配)
                </button>
            </div>

            <div className="bg-gray-50 p-4 rounded border">
                <h4 className="font-bold text-sm mb-2 flex justify-between items-center">
                    Top Priority (High Dwell Time)
                    <button onClick={findNextPriority} className="text-xs bg-red-600 text-white px-2 py-1 rounded animate-pulse">Find Next (查找下一个)</button>
                </h4>
                <ul className="text-xs space-y-1 max-h-40 overflow-y-auto">
                    {topPriority.length === 0 && <li className="text-gray-400">No vehicles...</li>}
                    {topPriority.map((s, i) => (
                        <li key={s.id} className="flex justify-between border-b pb-1">
                            <span>#{i+1} {s.vehicle?.vin.slice(-6)}</span>
                            <span className="text-gray-500">{new Date(s.vehicle!.entryTime).toLocaleDateString()}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>

        {/* Stats */}
        <div className="bg-white p-6 rounded-xl shadow-md border-t-4 border-green-600 lg:col-span-1">
             <h3 className="font-bold text-lg mb-4">Occupancy Stats (占用统计)</h3>
             <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={stats}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {stats.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <RechartsTooltip />
                        <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="text-center font-bold text-2xl mt-[-100px] pointer-events-none">
                 {Math.round((stats[0]?.value / (stats[0]?.value + stats[1]?.value || 1)) * 100)}%
             </div>
        </div>
      </div>

      {/* Map Visualization */}
      <div className="bg-white p-8 rounded-xl shadow-lg overflow-x-auto">
         <h3 className="text-2xl font-bold mb-6 text-center border-b pb-4">Area Map (区域地图)</h3>
         <div className="flex flex-col gap-8 min-w-[800px]">
            {lanes.map(laneName => (
                <div key={laneName} className="flex flex-col">
                    <div className="mb-2 font-bold text-gray-500 border-l-4 border-gray-400 pl-2">LANE {laneName}</div>
                    <div className="flex flex-wrap gap-3">
                        {spots.filter(s => s.lane === laneName).sort((a,b) => a.number - b.number).map(spot => {
                             const isOccupied = spot.status === 'OCCUPIED';
                             const isBlinking = highlightedSpotId === spot.id;
                             return (
                                <div
                                    id={spot.id}
                                    key={spot.id}
                                    onClick={() => isOccupied && handleDeallocate(spot.vehicle!.vin)}
                                    className={`
                                        relative w-16 h-24 rounded border-2 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 group
                                        ${isBlinking ? 'bg-red-500 border-red-700 animate-pulse text-white' : ''}
                                        ${!isBlinking && isOccupied ? 'bg-gwm-blue border-blue-800 text-white shadow-lg' : 'bg-gray-100 border-gray-300 text-gray-400 hover:border-gray-500'}
                                    `}
                                >
                                    <span className="text-xs font-bold mb-1">{spot.lane}-{spot.number}</span>
                                    {isOccupied && (
                                        <>
                                            <Car size={20} className="mb-1" />
                                            <span className="text-[10px] font-mono">{spot.vehicle?.vin.slice(-6)}</span>
                                            
                                            {/* Tooltip */}
                                            <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 w-48 bg-black/90 text-white text-xs p-2 rounded opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity">
                                                <p><strong>VIN:</strong> {spot.vehicle?.vin}</p>
                                                <p><strong>In:</strong> {new Date(spot.vehicle!.entryTime).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo'})}</p>
                                                <p><strong>Resp:</strong> {spot.responsible}</p>
                                                {spot.observations && <p><strong>Obs:</strong> {spot.observations}</p>}
                                                <div className="absolute bottom-[-4px] left-1/2 transform -translate-x-1/2 w-2 h-2 bg-black/90 rotate-45"></div>
                                            </div>
                                        </>
                                    )}
                                </div>
                             );
                        })}
                    </div>
                </div>
            ))}
         </div>
      </div>
    </div>
  );
}
import React, { useState, useEffect, useContext } from 'react';
import { StorageService } from '../services/storageService';
import { RepairJob, SHOPS } from '../types';
import { AuthContext } from '../App';
import * as XLSX from 'xlsx';
import { ArrowLeft, Play, Pause, CheckSquare, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Reworkers() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [repairs, setRepairs] = useState<RepairJob[]>([]);
  
  // New Job Form
  const [vin, setVin] = useState('');
  const [shop, setShop] = useState(SHOPS[0]);
  const [defects, setDefects] = useState(1);
  const [obs, setObs] = useState('');

  useEffect(() => {
    setRepairs(StorageService.getRepairs());
  }, []);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const newJob: RepairJob = {
      id: Date.now().toString(),
      vin: vin.toUpperCase(),
      user: user.username,
      startTime: new Date().toISOString(),
      totalPausedTimeMs: 0,
      shop,
      defectQty: defects,
      observations: obs,
      status: 'IN_PROGRESS'
    };

    StorageService.addRepair(newJob);
    setRepairs(StorageService.getRepairs());
    setVin('');
    setObs('');
    setDefects(1);
  };

  const updateStatus = (id: string, newStatus: 'PAUSED' | 'IN_PROGRESS' | 'COMPLETED') => {
    const job = repairs.find(r => r.id === id);
    if (!job) return;

    const now = new Date();

    if (newStatus === 'PAUSED') {
      job.lastPauseTime = now.toISOString();
    } else if (newStatus === 'IN_PROGRESS' && job.status === 'PAUSED' && job.lastPauseTime) {
      const pausedDuration = now.getTime() - new Date(job.lastPauseTime).getTime();
      job.totalPausedTimeMs += pausedDuration;
      job.lastPauseTime = undefined;
    } else if (newStatus === 'COMPLETED') {
      job.endTime = now.toISOString();
      // If completing from pause, add final pause time logic if needed, but usually complete from active
    }

    job.status = newStatus;
    StorageService.updateRepair(job);
    setRepairs([...StorageService.getRepairs()]);
  };

  const exportData = () => {
    const ws = XLSX.utils.json_to_sheet(repairs);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Reworkers");
    XLSX.writeFile(wb, "GWM_Reworkers_Log.xlsx");
  };

  // Only Admin sees export
  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gwm-dark">Reworkers (返工)</h2>
        <div className="flex gap-2">
            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700">
                <ArrowLeft size={16} /> Menu
            </button>
            {isAdmin && (
                <button onClick={exportData} className="flex items-center gap-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                    <Download size={16} /> History (历史)
                </button>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="bg-white p-6 rounded-xl shadow border-t-4 border-yellow-500 h-fit">
           <h3 className="font-bold text-lg mb-4">New Repair Job (新维修工作)</h3>
           <form onSubmit={handleStart} className="space-y-4">
             <div>
                <label className="block text-xs font-bold text-gray-700">VIN</label>
                <input required value={vin} onChange={e => setVin(e.target.value)} className="w-full border p-2 rounded uppercase" maxLength={17} />
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-700">User (用户)</label>
                <input disabled value={user?.username} className="w-full border p-2 rounded bg-gray-100 text-gray-500" />
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-700">Shop (车间)</label>
                <select value={shop} onChange={e => setShop(e.target.value)} className="w-full border p-2 rounded">
                    {SHOPS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-700">Defects Qty (缺陷数量)</label>
                <input type="number" min="1" value={defects} onChange={e => setDefects(Number(e.target.value))} className="w-full border p-2 rounded" />
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-700">Observations (备注)</label>
                <textarea value={obs} onChange={e => setObs(e.target.value)} className="w-full border p-2 rounded" rows={3} />
             </div>
             <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 rounded flex justify-center items-center gap-2">
                <Play size={20} /> START REPAIR (开始维修)
             </button>
           </form>
        </div>

        {/* Active List */}
        <div className="lg:col-span-2 space-y-4">
           <h3 className="font-bold text-lg">Active Repairs (进行中的维修)</h3>
           {repairs.filter(r => r.status !== 'COMPLETED').length === 0 && <p className="text-gray-400">No active repairs.</p>}
           
           {repairs.filter(r => r.status !== 'COMPLETED').map(job => (
             <div key={job.id} className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-lg font-mono">{job.vin}</span>
                        <span className={`text-xs px-2 py-0.5 rounded text-white ${job.status === 'IN_PROGRESS' ? 'bg-green-500' : 'bg-orange-500'}`}>
                            {job.status}
                        </span>
                    </div>
                    <p className="text-sm text-gray-600">{job.shop} | Defects: {job.defectQty}</p>
                    <p className="text-xs text-gray-400">Started: {new Date(job.startTime).toLocaleString('pt-BR')}</p>
                </div>
                
                <div className="flex gap-2">
                    {job.status === 'IN_PROGRESS' ? (
                        <button onClick={() => updateStatus(job.id, 'PAUSED')} className="bg-orange-500 text-white p-2 rounded hover:bg-orange-600" title="Pause">
                            <Pause />
                        </button>
                    ) : (
                        <button onClick={() => updateStatus(job.id, 'IN_PROGRESS')} className="bg-green-500 text-white p-2 rounded hover:bg-green-600" title="Resume">
                            <Play />
                        </button>
                    )}
                    <button onClick={() => updateStatus(job.id, 'COMPLETED')} className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700" title="Finish">
                        <CheckSquare />
                    </button>
                </div>
             </div>
           ))}

           {isAdmin && (
             <div className="mt-8 pt-8 border-t">
               <h3 className="font-bold text-lg mb-4 text-gray-500">Completed History (Last 5)</h3>
               {repairs.filter(r => r.status === 'COMPLETED').slice(-5).reverse().map(job => (
                   <div key={job.id} className="text-xs text-gray-500 border-b py-2">
                       {job.vin} - {job.user} - {new Date(job.endTime!).toLocaleString()}
                   </div>
               ))}
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
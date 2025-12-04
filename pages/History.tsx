import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { AllocationHistory } from '../types';
import * as XLSX from 'xlsx';
import { ArrowLeft, Download, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function History() {
  const [history, setHistory] = useState<AllocationHistory[]>([]);
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setHistory(StorageService.getHistory().reverse()); // Newest first
  }, []);

  const filtered = history.filter(h => 
    h.vin.includes(filter) || h.responsible.toLowerCase().includes(filter.toLowerCase())
  );

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filtered);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "FullHistory");
    XLSX.writeFile(wb, "GWM_Full_History.xlsx");
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
            <h2 className="text-3xl font-bold text-gwm-dark">History (历史记录)</h2>
            <p className="text-gray-500">Allocation Logs / 调拨日志</p>
        </div>
        
        <div className="flex gap-2">
            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700">
                <ArrowLeft size={16} /> Back
            </button>
            <button onClick={exportExcel} className="flex items-center gap-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                <Download size={16} /> Export Excel
            </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input 
                value={filter}
                onChange={e => setFilter(e.target.value)}
                placeholder="Search VIN or Responsible..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-gwm-blue outline-none"
            />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-gray-600 text-sm uppercase">
                <tr>
                    <th className="p-4 border-b">Time (Brasilia)</th>
                    <th className="p-4 border-b">Action</th>
                    <th className="p-4 border-b">VIN</th>
                    <th className="p-4 border-b">Area</th>
                    <th className="p-4 border-b">Spot</th>
                    <th className="p-4 border-b">Responsible</th>
                    <th className="p-4 border-b">User</th>
                </tr>
            </thead>
            <tbody className="text-sm">
                {filtered.map(row => (
                    <tr key={row.id} className="hover:bg-gray-50">
                        <td className="p-4 border-b">
                            {new Date(row.timestamp).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
                        </td>
                        <td className="p-4 border-b">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${row.action === 'ALLOCATE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {row.action}
                            </span>
                        </td>
                        <td className="p-4 border-b font-mono">{row.vin}</td>
                        <td className="p-4 border-b">{row.area}</td>
                        <td className="p-4 border-b">{row.spotId}</td>
                        <td className="p-4 border-b">{row.responsible}</td>
                        <td className="p-4 border-b text-gray-500">{row.user}</td>
                    </tr>
                ))}
            </tbody>
        </table>
        {filtered.length === 0 && <div className="p-8 text-center text-gray-400">No records found.</div>}
      </div>
    </div>
  );
}
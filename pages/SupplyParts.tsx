import React, { useState, useEffect, useContext } from 'react';
import { StorageService } from '../services/storageService';
import { SupplyRequest } from '../types';
import { AuthContext } from '../App';
import * as XLSX from 'xlsx';
import { ArrowLeft, Plus, Download, XCircle, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { differenceInHours } from 'date-fns';

export default function SupplyParts() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [requests, setRequests] = useState<SupplyRequest[]>([]);
  
  // Form
  const [vin, setVin] = useState('');
  const [partNum, setPartNum] = useState('');
  const [partName, setPartName] = useState('');
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState('');
  const [deliverer, setDeliverer] = useState('');

  // Comment Modal
  const [commentId, setCommentId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const isLogistics = user?.role === 'LOGISTICS' || user?.role === 'ADMIN';

  useEffect(() => {
    setRequests(StorageService.getSupplyRequests().reverse());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq: SupplyRequest = {
      id: Date.now().toString(),
      vin: vin.toUpperCase(),
      partNumber: partNum,
      partName,
      quantity: qty,
      reason,
      requester: user?.username || 'Unknown',
      deliverer,
      createdAt: new Date().toISOString(),
      status: 'OPEN'
    };
    StorageService.addSupplyRequest(newReq);
    setRequests(StorageService.getSupplyRequests().reverse());
    // Reset
    setVin(''); setPartNum(''); setPartName(''); setQty(1); setReason(''); setDeliverer('');
  };

  const closeRequest = (id: string) => {
    if (!isLogistics) return;
    const req = requests.find(r => r.id === id);
    if (req) {
        req.status = 'CLOSED';
        StorageService.updateSupplyRequest(req);
        setRequests(StorageService.getSupplyRequests().reverse());
    }
  };

  const addComment = () => {
    if (commentId) {
        const req = requests.find(r => r.id === commentId);
        if (req) {
            req.logisticsComment = commentText;
            StorageService.updateSupplyRequest(req);
            setRequests(StorageService.getSupplyRequests().reverse());
            setCommentId(null);
            setCommentText('');
        }
    }
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(requests);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SupplyParts");
    XLSX.writeFile(wb, "GWM_Supply_Parts.xlsx");
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gwm-dark">Supply Parts (零部件供应)</h2>
        <div className="flex gap-2">
            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700">
                <ArrowLeft size={16} /> Menu
            </button>
            <button onClick={exportExcel} className="flex items-center gap-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                <Download size={16} /> Export
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Request Form */}
        <div className="bg-white p-6 rounded-xl shadow border-t-4 border-purple-600 h-fit">
            <h3 className="font-bold text-lg mb-4">New Request (新请求)</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-gray-700">VIN</label>
                    <input required value={vin} onChange={e => setVin(e.target.value)} className="w-full border p-2 rounded uppercase" maxLength={17}/>
                </div>
                <div className="flex gap-2">
                    <div className="w-2/3">
                        <label className="block text-xs font-bold text-gray-700">Part Number (零件号)</label>
                        <input required value={partNum} onChange={e => setPartNum(e.target.value)} className="w-full border p-2 rounded"/>
                    </div>
                    <div className="w-1/3">
                        <label className="block text-xs font-bold text-gray-700">Qty (数量)</label>
                        <input type="number" min="1" value={qty} onChange={e => setQty(Number(e.target.value))} className="w-full border p-2 rounded"/>
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-700">Part Name (Optional) (零件名称)</label>
                    <input value={partName} onChange={e => setPartName(e.target.value)} className="w-full border p-2 rounded"/>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-700">Reason (原因)</label>
                    <input required value={reason} onChange={e => setReason(e.target.value)} className="w-full border p-2 rounded"/>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-700">Deliverer (交付人)</label>
                    <input required value={deliverer} onChange={e => setDeliverer(e.target.value)} className="w-full border p-2 rounded"/>
                </div>
                <button type="submit" className="w-full bg-purple-600 text-white py-2 rounded font-bold hover:bg-purple-700 flex justify-center items-center gap-2">
                    <Plus size={18} /> CREATE REQUEST (创建请求)
                </button>
            </form>
        </div>

        {/* List */}
        <div className="lg:col-span-2 overflow-x-auto bg-white rounded-xl shadow">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 uppercase text-gray-600 font-bold">
                    <tr>
                        <th className="p-3">Time</th>
                        <th className="p-3">VIN</th>
                        <th className="p-3">Part</th>
                        <th className="p-3">Qty</th>
                        <th className="p-3">Reason</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {requests.map(req => {
                        const hoursSince = differenceInHours(new Date(), new Date(req.createdAt));
                        const isLate = hoursSince >= 24 && req.status === 'OPEN';
                        return (
                            <tr key={req.id} className={`border-b ${isLate ? 'bg-red-50' : 'hover:bg-gray-50'}`}>
                                <td className={`p-3 ${isLate ? 'text-red-600 font-bold' : ''}`}>
                                    {new Date(req.createdAt).toLocaleString('pt-BR')}
                                    {isLate && <span className="block text-[10px]">Over 24h!</span>}
                                </td>
                                <td className="p-3 font-mono">{req.vin.slice(-6)}</td>
                                <td className="p-3">
                                    <div className="font-bold">{req.partNumber}</div>
                                    <div className="text-xs text-gray-500">{req.partName}</div>
                                </td>
                                <td className="p-3">{req.quantity}</td>
                                <td className="p-3">
                                    {req.reason}
                                    <div className="text-xs text-gray-400">By: {req.requester}</div>
                                </td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 rounded text-xs text-white ${req.status === 'OPEN' ? 'bg-green-500' : 'bg-gray-500'}`}>
                                        {req.status}
                                    </span>
                                </td>
                                <td className="p-3">
                                    {isLogistics && req.status === 'OPEN' && (
                                        <div className="flex gap-2">
                                            <button onClick={() => closeRequest(req.id)} className="bg-blue-600 text-white p-1 rounded hover:bg-blue-700" title="Close Request">
                                                <XCircle size={16}/>
                                            </button>
                                            {isLate && (
                                                <button onClick={() => setCommentId(req.id)} className="bg-yellow-500 text-white p-1 rounded hover:bg-yellow-600" title="Add Comment">
                                                    <MessageSquare size={16}/>
                                                </button>
                                            )}
                                        </div>
                                    )}
                                    {req.logisticsComment && (
                                        <div className="text-xs text-red-600 mt-1 italic">Note: {req.logisticsComment}</div>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
      </div>

      {/* Comment Modal */}
      {commentId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-96">
                <h3 className="font-bold mb-4">Add Logicstics Comment (添加物流评论)</h3>
                <textarea 
                    value={commentText}
                    onChange={e => setCommentText(e.target.value)}
                    className="w-full border p-2 rounded mb-4"
                    rows={4}
                    placeholder="Explain delay..."
                />
                <div className="flex justify-end gap-2">
                    <button onClick={() => setCommentId(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                    <button onClick={addComment} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}
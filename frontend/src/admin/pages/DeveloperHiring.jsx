import { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Trash2 } from 'lucide-react';

export default function DeveloperHiring() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => { fetchData(); }, [pagination.page, search, statusFilter]);

  const fetchData = async () => {
    setLoading(true);
    try { const res = await api.get('/developer-hiring', { params: { page: pagination.page, limit: 20, search, status: statusFilter } }); setItems(res.data.hirings); setPagination(res.data.pagination); } catch (e) { console.error(e); }
    setLoading(false);
  };

  const updateStatus = async (id, status) => { try { await api.patch(`/developer-hiring/${id}/status`, { status }); fetchData(); } catch (e) { console.error(e); } };
  const handleDelete = async (id) => { try { await api.delete(`/developer-hiring/${id}`); setConfirmDelete(null); fetchData(); } catch (e) { alert(e.response?.data?.message); } };

  const statusColors = { pending: 'bg-yellow-100 text-yellow-700', reviewing: 'bg-blue-100 text-blue-700', contacted: 'bg-purple-100 text-purple-700', completed: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700' };

  const columns = [
    { header: 'Client', render: (r) => (<div><p className="font-medium">{r.clientName}</p><p className="text-xs text-gray-500">{r.clientEmail}</p></div>) },
    { header: 'Requirement', render: (r) => <span className="truncate max-w-xs block">{r.requirement}</span> },
    { header: 'Skills', render: (r) => <div className="flex gap-1 flex-wrap">{(r.skills || []).slice(0, 3).map((s, i) => <span key={i} className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded text-xs">{s}</span>)}</div> },
    { header: 'Budget', key: 'budget' },
    { header: 'Duration', key: 'duration' },
    { header: 'Status', render: (r) => (
      <select value={r.status} onChange={(e) => updateStatus(r.id, e.target.value)} className={`px-2 py-1 rounded text-xs font-medium border-0 ${statusColors[r.status]} cursor-pointer`}>
        {['pending', 'reviewing', 'contacted', 'completed', 'rejected'].map(s => <option key={s} value={s}>{s}</option>)}
      </select>
    )},
    { header: 'Date', render: (r) => new Date(r.created_at).toLocaleDateString() },
    { header: 'Actions', render: (r) => (<button onClick={() => setConfirmDelete(r)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>) },
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold text-gray-900">Developer Hiring</h1><p className="text-gray-500 text-sm mt-1">Manage hiring requests</p></div>
      <DataTable columns={columns} data={items} searchValue={search} onSearchChange={(v) => { setSearch(v); setPagination(p => ({ ...p, page: 1 })); }} pagination={pagination} onPageChange={(p) => setPagination(prev => ({ ...prev, page: p }))} loading={loading}
        filters={[{ key: 'status', label: 'All Status', value: statusFilter, options: [{ value: 'pending', label: 'Pending' }, { value: 'reviewing', label: 'Reviewing' }, { value: 'contacted', label: 'Contacted' }, { value: 'completed', label: 'Completed' }, { value: 'rejected', label: 'Rejected' }] }]}
        onFilterChange={(k, v) => { setStatusFilter(v); setPagination(p => ({ ...p, page: 1 })); }} />
      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Request">
        <p className="text-gray-600 mb-4">Are you sure you want to delete this hiring request?</p>
        <div className="flex gap-3"><button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button><button onClick={() => handleDelete(confirmDelete?.id)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">Delete</button></div>
      </Modal>
    </div>
  );
}

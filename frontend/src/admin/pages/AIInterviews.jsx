import { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Trash2, Eye } from 'lucide-react';

export default function AIInterviews() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => { fetchData(); }, [pagination.page, search]);

  const fetchData = async () => {
    setLoading(true);
    try { const res = await api.get('/ai-interviews', { params: { page: pagination.page, limit: 20, search } }); setItems(res.data.interviews); setPagination(res.data.pagination); } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleDelete = async (id) => { try { await api.delete(`/ai-interviews/${id}`); setConfirmDelete(null); fetchData(); } catch (e) { alert(e.response?.data?.message); } };

  const columns = [
    { header: 'Interview', render: (r) => (<div><p className="font-medium text-gray-900">{r.title}</p><p className="text-xs text-gray-500">{r.category}</p></div>) },
    { header: 'User', render: (r) => r.userId ? `${r.userId.firstName} ${r.userId.lastName}` : 'N/A' },
    { header: 'Score', render: (r) => <span className={`font-medium ${r.overallScore >= 70 ? 'text-green-600' : r.overallScore > 0 ? 'text-red-600' : 'text-gray-400'}`}>{r.overallScore > 0 ? `${r.overallScore}/${r.maxScore}` : '-'}</span> },
    { header: 'Status', render: (r) => <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.status === 'completed' ? 'bg-green-100 text-green-700' : r.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>{r.status}</span> },
    { header: 'Reviewed', render: (r) => r.isReviewed ? '✓' : '—' },
    { header: 'Actions', render: (r) => (
      <div className="flex items-center gap-1">
        <button onClick={() => { setSelected(r); setViewModal(true); }} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Eye className="w-4 h-4" /></button>
        <button onClick={() => setConfirmDelete(r)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold text-gray-900">AI Interviews</h1><p className="text-gray-500 text-sm mt-1">Manage AI interview sessions</p></div>
      <DataTable columns={columns} data={items} searchValue={search} onSearchChange={(v) => { setSearch(v); setPagination(p => ({ ...p, page: 1 })); }} pagination={pagination} onPageChange={(p) => setPagination(prev => ({ ...prev, page: p }))} loading={loading} />
      <Modal isOpen={viewModal} onClose={() => setViewModal(false)} title="Interview Details" size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Title:</span> <span className="ml-2 font-medium">{selected.title}</span></div>
              <div><span className="text-gray-500">Category:</span> <span className="ml-2">{selected.category}</span></div>
              <div><span className="text-gray-500">User:</span> <span className="ml-2">{selected.userId?.firstName} {selected.userId?.lastName}</span></div>
              <div><span className="text-gray-500">Role:</span> <span className="ml-2">{selected.role || 'N/A'}</span></div>
              <div><span className="text-gray-500">Overall Score:</span> <span className="ml-2 font-bold">{selected.overallScore}/{selected.maxScore}</span></div>
              <div><span className="text-gray-500">Technical:</span> <span className="ml-2">{selected.technicalScore}</span></div>
              <div><span className="text-gray-500">Communication:</span> <span className="ml-2">{selected.communicationScore}</span></div>
              <div><span className="text-gray-500">Problem Solving:</span> <span className="ml-2">{selected.problemSolvingScore}</span></div>
            </div>
            {selected.feedback && <div><p className="text-sm text-gray-500 mb-1">Feedback:</p><p className="text-sm bg-gray-50 p-3 rounded-lg">{selected.feedback}</p></div>}
          </div>
        )}
      </Modal>
      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Interview">
        <p className="text-gray-600 mb-4">Are you sure you want to delete this interview?</p>
        <div className="flex gap-3"><button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button><button onClick={() => handleDelete(confirmDelete?._id)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">Delete</button></div>
      </Modal>
    </div>
  );
}

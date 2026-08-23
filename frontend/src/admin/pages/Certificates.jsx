import { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Trash2, Eye, Ban, Search } from 'lucide-react';

export default function Certificates() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [confirmRevoke, setConfirmRevoke] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => { fetchData(); }, [pagination.page, search]);

  const fetchData = async () => {
    setLoading(true);
    try { const res = await api.get('/certificates', { params: { page: pagination.page, limit: 20, search } }); setItems(res.data.certificates); setPagination(res.data.pagination); } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleRevoke = async (id) => { try { await api.patch(`/certificates/${id}/revoke`, { reason: 'Revoked by admin' }); setConfirmRevoke(null); fetchData(); } catch (e) { alert(e.response?.data?.message); } };
  const handleDelete = async (id) => { try { await api.delete(`/certificates/${id}`); setConfirmDelete(null); fetchData(); } catch (e) { alert(e.response?.data?.message); } };

  const columns = [
    { header: 'Certificate ID', render: (r) => <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{r.certificateId}</span> },
    { header: 'Recipient', render: (r) => <span className="font-medium">{r.recipientName}</span> },
    { header: 'Course/Quiz', key: 'courseName' },
    { header: 'Type', render: (r) => <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">{r.courseOrQuiz}</span> },
    { header: 'Score', render: (r) => r.score ? `${r.score}%` : '-' },
    { header: 'Grade', render: (r) => r.grade ? <span className="font-medium text-primary-600">{r.grade}</span> : '-' },
    { header: 'Status', render: (r) => <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{r.status}</span> },
    { header: 'Issued', render: (r) => new Date(r.issueDate || r.createdAt).toLocaleDateString() },
    { header: 'Actions', render: (r) => (
      <div className="flex items-center gap-1">
        <button onClick={() => { setSelected(r); setViewModal(true); }} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Eye className="w-4 h-4" /></button>
        {r.status === 'active' && <button onClick={() => setConfirmRevoke(r)} className="p-1.5 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg"><Ban className="w-4 h-4" /></button>}
        <button onClick={() => setConfirmDelete(r)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold text-gray-900">Certificates</h1><p className="text-gray-500 text-sm mt-1">Manage and verify certificates</p></div>
      <DataTable columns={columns} data={items} searchValue={search} onSearchChange={(v) => { setSearch(v); setPagination(p => ({ ...p, page: 1 })); }} pagination={pagination} onPageChange={(p) => setPagination(prev => ({ ...prev, page: p }))} loading={loading} />
      <Modal isOpen={viewModal} onClose={() => setViewModal(false)} title="Certificate Details" size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="bg-primary-50 border border-primary-200 rounded-xl p-6 text-center">
              <p className="text-xs text-primary-600 uppercase tracking-wider mb-2">Certificate of Completion</p>
              <p className="text-xl font-bold text-gray-900 mb-1">{selected.recipientName}</p>
              <p className="text-gray-600 text-sm">has successfully completed</p>
              <p className="text-lg font-semibold text-primary-700 mt-1">{selected.courseName}</p>
              <p className="text-xs text-gray-500 mt-3 font-mono">{selected.certificateId}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Issued:</span> <span className="ml-2">{new Date(selected.issueDate || selected.createdAt).toLocaleDateString()}</span></div>
              <div><span className="text-gray-500">Status:</span> <span className={`ml-2 font-medium ${selected.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>{selected.status}</span></div>
              <div><span className="text-gray-500">Score:</span> <span className="ml-2">{selected.score || 'N/A'}</span></div>
              <div><span className="text-gray-500">Grade:</span> <span className="ml-2 font-medium">{selected.grade || 'N/A'}</span></div>
            </div>
          </div>
        )}
      </Modal>
      <Modal isOpen={!!confirmRevoke} onClose={() => setConfirmRevoke(null)} title="Revoke Certificate">
        <p className="text-gray-600 mb-4">Are you sure you want to revoke certificate <strong>{confirmRevoke?.certificateId}</strong>?</p>
        <div className="flex gap-3"><button onClick={() => setConfirmRevoke(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button><button onClick={() => handleRevoke(confirmRevoke?._id)} className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm font-medium">Revoke</button></div>
      </Modal>
      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Certificate">
        <p className="text-gray-600 mb-4">Are you sure you want to delete certificate <strong>{confirmDelete?.certificateId}</strong>?</p>
        <div className="flex gap-3"><button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button><button onClick={() => handleDelete(confirmDelete?._id)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">Delete</button></div>
      </Modal>
    </div>
  );
}

import { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Trash2, Eye, Mail, CheckCircle } from 'lucide-react';

export default function Contacts() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => { fetchData(); }, [pagination.page, search, statusFilter]);

  const fetchData = async () => {
    setLoading(true);
    try { const res = await api.get('/contacts', { params: { page: pagination.page, limit: 20, search, status: statusFilter } }); setItems(res.data.messages); setPagination(res.data.pagination); } catch (e) { console.error(e); }
    setLoading(false);
  };

  const markAsRead = async (id) => { try { await api.patch(`/contacts/${id}/read`); fetchData(); } catch (e) { console.error(e); } };
  const markAsResolved = async (id) => { try { await api.patch(`/contacts/${id}/resolve`); fetchData(); } catch (e) { console.error(e); } };
  const handleDelete = async (id) => { try { await api.delete(`/contacts/${id}`); setConfirmDelete(null); fetchData(); } catch (e) { alert(e.response?.data?.message); } };

  const statusColors = { unread: 'bg-red-100 text-red-700', read: 'bg-blue-100 text-blue-700', replied: 'bg-green-100 text-green-700', resolved: 'bg-gray-100 text-gray-600', archived: 'bg-gray-100 text-gray-500' };

  const columns = [
    { header: 'From', render: (r) => (<div><p className="font-medium">{r.name}</p><p className="text-xs text-gray-500">{r.email}</p></div>) },
    { header: 'Subject', key: 'subject' },
    { header: 'Category', render: (r) => <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-xs">{r.category}</span> },
    { header: 'Priority', render: (r) => <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.priority === 'high' || r.priority === 'urgent' ? 'bg-red-100 text-red-700' : r.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>{r.priority}</span> },
    { header: 'Status', render: (r) => <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[r.status]}`}>{r.status}</span> },
    { header: 'Date', render: (r) => new Date(r.createdAt).toLocaleDateString() },
    { header: 'Actions', render: (r) => (
      <div className="flex items-center gap-1">
        <button onClick={() => { setSelected(r); setViewModal(true); if (r.status === 'unread') markAsRead(r._id); }} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><Eye className="w-4 h-4" /></button>
        {r.status !== 'resolved' && <button onClick={() => markAsResolved(r._id)} className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg"><CheckCircle className="w-4 h-4" /></button>}
        <button onClick={() => setConfirmDelete(r)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold text-gray-900">Contact & Inquiries</h1><p className="text-gray-500 text-sm mt-1">Manage contact messages and inquiries</p></div>
      <DataTable columns={columns} data={items} searchValue={search} onSearchChange={(v) => { setSearch(v); setPagination(p => ({ ...p, page: 1 })); }} pagination={pagination} onPageChange={(p) => setPagination(prev => ({ ...prev, page: p }))} loading={loading}
        filters={[{ key: 'status', label: 'All Status', value: statusFilter, options: [{ value: 'unread', label: 'Unread' }, { value: 'read', label: 'Read' }, { value: 'replied', label: 'Replied' }, { value: 'resolved', label: 'Resolved' }] }]}
        onFilterChange={(k, v) => { setStatusFilter(v); setPagination(p => ({ ...p, page: 1 })); }} />
      <Modal isOpen={viewModal} onClose={() => setViewModal(false)} title="Message Details" size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center"><Mail className="w-5 h-5 text-primary-600" /></div>
              <div><p className="font-medium">{selected.name}</p><p className="text-sm text-gray-500">{selected.email}</p></div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Subject:</span> <span className="ml-2 font-medium">{selected.subject}</span></div>
              <div><span className="text-gray-500">Category:</span> <span className="ml-2">{selected.category}</span></div>
              <div><span className="text-gray-500">Priority:</span> <span className="ml-2">{selected.priority}</span></div>
              <div><span className="text-gray-500">Status:</span> <span className="ml-2">{selected.status}</span></div>
            </div>
            <div><p className="text-sm text-gray-500 mb-1">Message:</p><p className="text-sm bg-gray-50 p-3 rounded-lg">{selected.message}</p></div>
            <div className="flex gap-3">
              {selected.status !== 'resolved' && <button onClick={() => { markAsResolved(selected._id); setViewModal(false); }} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium">Mark as Resolved</button>}
            </div>
          </div>
        )}
      </Modal>
      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Message">
        <p className="text-gray-600 mb-4">Are you sure you want to delete this message?</p>
        <div className="flex gap-3"><button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button><button onClick={() => handleDelete(confirmDelete?._id)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">Delete</button></div>
      </Modal>
    </div>
  );
}

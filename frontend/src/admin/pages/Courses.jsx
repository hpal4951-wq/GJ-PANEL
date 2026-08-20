import { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Plus, Trash2, ExternalLink } from 'lucide-react';

export default function Courses() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: '', price: 0, isFree: true, instructor: '', difficulty: 'beginner' });

  useEffect(() => { fetchData(); }, [pagination.page, search]);

  const fetchData = async () => {
    setLoading(true);
    try { const res = await api.get('/courses', { params: { page: pagination.page, limit: 20, search } }); setItems(res.data.courses); setPagination(res.data.pagination); } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try { await api.post('/courses', form); setModalOpen(false); setForm({ title: '', description: '', category: '', price: 0, isFree: true, instructor: '', difficulty: 'beginner' }); fetchData(); } catch (error) { alert(error.response?.data?.message || 'Error'); }
  };
  const handleDelete = async (id) => { try { await api.delete(`/courses/${id}`); setConfirmDelete(null); fetchData(); } catch (e) { alert(e.response?.data?.message); } };
  const togglePublish = async (id) => { try { await api.patch(`/courses/${id}/toggle-publish`); fetchData(); } catch (e) { console.error(e); } };

  const columns = [
    { header: 'Course', render: (r) => (<div><p className="font-medium text-gray-900">{r.title}</p><p className="text-xs text-gray-500">{r.category}</p></div>) },
    { header: 'Instructor', key: 'instructor' },
    { header: 'Difficulty', render: (r) => <span className={`px-2 py-0.5 rounded text-xs ${r.difficulty === 'advanced' ? 'bg-red-100 text-red-700' : r.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{r.difficulty}</span> },
    { header: 'Enrolled', key: 'enrolledCount' },
    { header: 'Rating', render: (r) => <span className="text-yellow-500">★</span> + ' ' + (r.rating || 0) },
    { header: 'Published', render: (r) => <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{r.isPublished ? 'Published' : 'Draft'}</span> },
    { header: 'Actions', render: (r) => (
      <div className="flex items-center gap-1">
        <button onClick={() => togglePublish(r._id)} className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg"><ExternalLink className="w-4 h-4" /></button>
        <button onClick={() => setConfirmDelete(r)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-900">Courses</h1><p className="text-gray-500 text-sm mt-1">Manage courses and learning content</p></div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium"><Plus className="w-4 h-4" /> Add Course</button>
      </div>
      <DataTable columns={columns} data={items} searchValue={search} onSearchChange={(v) => { setSearch(v); setPagination(p => ({ ...p, page: 1 })); }} pagination={pagination} onPageChange={(p) => setPagination(prev => ({ ...prev, page: p }))} loading={loading} />
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Course" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Title *</label><input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Description *</label><textarea required rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Category *</label><input required value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Instructor</label><input value={form.instructor} onChange={e => setForm({...form, instructor: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label><select value={form.difficulty} onChange={e => setForm({...form, difficulty: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Price</label><input type="number" value={form.price} onChange={e => setForm({...form, price: Number(e.target.value)})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div className="flex items-end"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isFree} onChange={e => setForm({...form, isFree: e.target.checked})} className="rounded" /> Free Course</label></div>
          </div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button><button type="submit" className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium">Create</button></div>
        </form>
      </Modal>
      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Course">
        <p className="text-gray-600 mb-4">Are you sure you want to delete <strong>{confirmDelete?.title}</strong>?</p>
        <div className="flex gap-3"><button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button><button onClick={() => handleDelete(confirmDelete?._id)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">Delete</button></div>
      </Modal>
    </div>
  );
}

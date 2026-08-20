import { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Plus, Trash2, Eye, Edit2, ExternalLink } from 'lucide-react';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({ title: '', company: '', description: '', location: '', jobType: 'full-time', experience: '', salary: '', deadline: '' });

  useEffect(() => { fetchJobs(); }, [pagination.page, search, statusFilter]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: 20 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/jobs', { params });
      setJobs(res.data.jobs); setPagination(res.data.pagination);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try { await api.post('/jobs', form); setModalOpen(false); setForm({ title: '', company: '', description: '', location: '', jobType: 'full-time', experience: '', salary: '', deadline: '' }); fetchJobs(); }
    catch (error) { alert(error.response?.data?.message || 'Error'); }
  };

  const handleDelete = async (id) => {
    try { await api.delete(`/jobs/${id}`); setConfirmDelete(null); fetchJobs(); } catch (e) { alert(e.response?.data?.message || 'Error'); }
  };

  const togglePublish = async (id) => {
    try { await api.patch(`/jobs/${id}/toggle-publish`); fetchJobs(); } catch (e) { console.error(e); }
  };

  const columns = [
    { header: 'Job', render: (r) => (<div><p className="font-medium text-gray-900">{r.title}</p><p className="text-xs text-gray-500">{r.company}</p></div>) },
    { header: 'Location', key: 'location' },
    { header: 'Type', render: (r) => <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">{r.jobType}</span> },
    { header: 'Salary', key: 'salary' },
    { header: 'Status', render: (r) => <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{r.status}</span> },
    { header: 'Actions', render: (r) => (
      <div className="flex items-center gap-1">
        <button onClick={() => togglePublish(r.id)} className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg" title="Toggle Publish"><ExternalLink className="w-4 h-4" /></button>
        <button onClick={() => setConfirmDelete(r)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-900">Jobs</h1><p className="text-gray-500 text-sm mt-1">Manage job postings</p></div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium"><Plus className="w-4 h-4" /> Add Job</button>
      </div>
      <DataTable columns={columns} data={jobs} searchValue={search} onSearchChange={(v) => { setSearch(v); setPagination(p => ({ ...p, page: 1 })); }} pagination={pagination} onPageChange={(p) => setPagination(prev => ({ ...prev, page: p }))} loading={loading}
        filters={[{ key: 'status', label: 'All Status', value: statusFilter, options: [{ value: 'published', label: 'Published' }, { value: 'draft', label: 'Draft' }, { value: 'closed', label: 'Closed' }] }]}
        onFilterChange={(k, v) => { setStatusFilter(v); setPagination(p => ({ ...p, page: 1 })); }}
      />
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Job" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Title *</label><input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Company *</label><input required value={form.company} onChange={e => setForm({...form, company: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Description *</label><textarea required rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Location *</label><input required value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Job Type</label><select value={form.jobType} onChange={e => setForm({...form, jobType: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"><option value="full-time">Full-time</option><option value="part-time">Part-time</option><option value="contract">Contract</option><option value="remote">Remote</option></select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Experience</label><input value={form.experience} onChange={e => setForm({...form, experience: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" placeholder="e.g., 2-3 years" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Salary</label><input value={form.salary} onChange={e => setForm({...form, salary: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" placeholder="e.g., $50k-$70k" /></div>
          </div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">Cancel</button><button type="submit" className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium">Create</button></div>
        </form>
      </Modal>
      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Job">
        <p className="text-gray-600 mb-4">Are you sure you want to delete <strong>{confirmDelete?.title}</strong>?</p>
        <div className="flex gap-3"><button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button><button onClick={() => handleDelete(confirmDelete?.id)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">Delete</button></div>
      </Modal>
    </div>
  );
}

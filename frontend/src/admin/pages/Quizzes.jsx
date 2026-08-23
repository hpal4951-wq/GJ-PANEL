import { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Plus, Trash2, Eye } from 'lucide-react';

export default function Quizzes() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: '', timeLimit: 10, passingScore: 60, questions: [{ questionText: '', options: ['', '', '', ''], correctAnswer: 0, marks: 1 }] });

  useEffect(() => { fetchData(); }, [pagination.page, search]);

  const fetchData = async () => {
    setLoading(true);
    try { const res = await api.get('/quizzes', { params: { page: pagination.page, limit: 20, search } }); setItems(res.data.quizzes); setPagination(res.data.pagination); } catch (e) { console.error(e); }
    setLoading(false);
  };

  const addQuestion = () => setForm({ ...form, questions: [...form.questions, { questionText: '', options: ['', '', '', ''], correctAnswer: 0, marks: 1 }] });
  const removeQuestion = (i) => setForm({ ...form, questions: form.questions.filter((_, idx) => idx !== i) });
  const updateQuestion = (i, field, val) => { const q = [...form.questions]; q[i][field] = val; setForm({ ...form, questions: q }); };
  const updateOption = (qi, oi, val) => { const q = [...form.questions]; q[qi].options[oi] = val; setForm({ ...form, questions: q }); };

  const handleCreate = async (e) => {
    e.preventDefault();
    try { await api.post('/quizzes', form); setModalOpen(false); fetchData(); } catch (error) { alert(error.response?.data?.message || 'Error'); }
  };
  const handleDelete = async (id) => { try { await api.delete(`/quizzes/${id}`); setConfirmDelete(null); fetchData(); } catch (e) { alert(e.response?.data?.message); } };
  const toggleActive = async (id) => { try { await api.patch(`/quizzes/${id}/toggle-active`); fetchData(); } catch (e) { console.error(e); } };

  const columns = [
    { header: 'Quiz', render: (r) => (<div><p className="font-medium text-gray-900">{r.title}</p><p className="text-xs text-gray-500">{r.category}</p></div>) },
    { header: 'Questions', render: (r) => r.questions?.length || 0 },
    { header: 'Time Limit', render: (r) => `${r.timeLimit} min` },
    { header: 'Passing Score', render: (r) => `${r.passingScore}%` },
    { header: 'Attempts', key: 'attemptsCount' },
    { header: 'Status', render: (r) => <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{r.isActive ? 'Active' : 'Inactive'}</span> },
    { header: 'Actions', render: (r) => (
      <div className="flex items-center gap-1">
        <button onClick={() => toggleActive(r._id)} className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg" title="Toggle"><Eye className="w-4 h-4" /></button>
        <button onClick={() => setConfirmDelete(r)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-900">Quizzes</h1><p className="text-gray-500 text-sm mt-1">Manage quizzes and assessments</p></div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium"><Plus className="w-4 h-4" /> Add Quiz</button>
      </div>
      <DataTable columns={columns} data={items} searchValue={search} onSearchChange={(v) => { setSearch(v); setPagination(p => ({ ...p, page: 1 })); }} pagination={pagination} onPageChange={(p) => setPagination(prev => ({ ...prev, page: p }))} loading={loading} />
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Quiz" size="xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Title *</label><input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Category *</label><input required value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea rows={2} value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Time Limit (min) *</label><input type="number" required value={form.timeLimit} onChange={e => setForm({...form, timeLimit: Number(e.target.value)})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Passing Score (%) *</label><input type="number" required value={form.passingScore} onChange={e => setForm({...form, passingScore: Number(e.target.value)})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2"><label className="text-sm font-medium text-gray-700">Questions</label><button type="button" onClick={addQuestion} className="text-primary-600 text-sm hover:underline">+ Add Question</button></div>
            {form.questions.map((q, qi) => (
              <div key={qi} className="border border-gray-200 rounded-lg p-3 mb-3">
                <div className="flex items-start gap-2 mb-2">
                  <input value={q.questionText} onChange={e => updateQuestion(qi, 'questionText', e.target.value)} placeholder="Question text" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" required />
                  {form.questions.length > 1 && <button type="button" onClick={() => removeQuestion(qi)} className="text-red-500 hover:text-red-700 text-sm">Remove</button>}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <input type="radio" name={`q${qi}`} checked={q.correctAnswer === oi} onChange={() => updateQuestion(qi, 'correctAnswer', oi)} className="text-primary-600" />
                      <input value={opt} onChange={e => updateOption(qi, oi, e.target.value)} placeholder={`Option ${oi + 1}`} className="flex-1 px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button><button type="submit" className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium">Create</button></div>
        </form>
      </Modal>
      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Quiz">
        <p className="text-gray-600 mb-4">Are you sure you want to delete quiz <strong>{confirmDelete?.title}</strong>?</p>
        <div className="flex gap-3"><button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button><button onClick={() => handleDelete(confirmDelete?._id)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">Delete</button></div>
      </Modal>
    </div>
  );
}

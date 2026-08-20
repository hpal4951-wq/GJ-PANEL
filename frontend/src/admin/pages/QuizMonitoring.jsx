import { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../components/DataTable';

export default function QuizMonitoring() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, [pagination.page, search]);

  const fetchData = async () => {
    setLoading(true);
    try { const res = await api.get('/quizzes/attempts', { params: { page: pagination.page, limit: 20, search } }); setItems(res.data.attempts); setPagination(res.data.pagination); } catch (e) { console.error(e); }
    setLoading(false);
  };

  const columns = [
    { header: 'User', render: (r) => r.userId ? (<div><p className="font-medium text-gray-900">{r.userId.firstName} {r.userId.lastName}</p><p className="text-xs text-gray-500">{r.userId.email}</p></div>) : 'N/A' },
    { header: 'Quiz', render: (r) => r.quizId?.title || 'N/A' },
    { header: 'Score', render: (r) => <span className={`font-medium ${r.passed ? 'text-green-600' : 'text-red-600'}`}>{r.score}/{r.totalMarks} ({r.percentage}%)</span> },
    { header: 'Result', render: (r) => <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{r.passed ? 'Passed' : 'Failed'}</span> },
    { header: 'Status', render: (r) => <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.status === 'completed' ? 'bg-green-100 text-green-700' : r.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{r.status}</span> },
    { header: 'Suspicious', render: (r) => r.suspiciousActivity ? <span className="text-red-600 font-medium">⚠ Yes</span> : 'No' },
    { header: 'Date', render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold text-gray-900">Quiz Monitoring</h1><p className="text-gray-500 text-sm mt-1">Monitor quiz attempts and suspicious activity</p></div>
      <DataTable columns={columns} data={items} searchValue={search} onSearchChange={(v) => { setSearch(v); setPagination(p => ({ ...p, page: 1 })); }} pagination={pagination} onPageChange={(p) => setPagination(prev => ({ ...prev, page: p }))} loading={loading} />
    </div>
  );
}

import { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../components/DataTable';
import { CreditCard, CheckCircle2, XCircle, Clock, RotateCcw } from 'lucide-react';

const STATUS_STYLES = {
  success: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  failed: 'bg-red-100 text-red-700',
  refunded: 'bg-purple-100 text-purple-700',
};

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchPayments(); }, [pagination.page, search, statusFilter]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: 20 };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/payments', { params });
      setPayments(res.data.payments);
      setPagination(res.data.pagination);
    } catch (error) { console.error(error); }
    setLoading(false);
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/payments/${id}/status`, { status });
      fetchPayments();
    } catch (error) { alert(error.response?.data?.message || 'Error updating status'); }
  };

  const columns = [
    { header: 'Transaction', render: (row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
          <CreditCard className="w-4 h-4 text-primary-700" />
        </div>
        <div>
          <p className="font-medium text-gray-900">{row.transactionId || '—'}</p>
          <p className="text-xs text-gray-500">{row.paymentMethod || 'Unknown'}</p>
        </div>
      </div>
    )},
    { header: 'User', render: (row) => (
      <div>
        <p className="font-medium text-gray-900">{row.userName || '—'}</p>
        <p className="text-xs text-gray-500">{row.userEmail}</p>
      </div>
    )},
    { header: 'Amount', render: (row) => (
      <span className="font-semibold text-gray-900">₹{Number(row.amount || 0).toLocaleString('en-IN')}</span>
    )},
    { header: 'Status', render: (row) => (
      <select
        value={row.status}
        onChange={(e) => updateStatus(row.id, e.target.value)}
        className={`px-2 py-1 rounded-full text-xs font-medium border-none outline-none cursor-pointer ${STATUS_STYLES[row.status] || 'bg-gray-100 text-gray-700'}`}
      >
        <option value="success">success</option>
        <option value="pending">pending</option>
        <option value="failed">failed</option>
        <option value="refunded">refunded</option>
      </select>
    )},
    { header: 'Date', render: (row) => new Date(row.createdAt).toLocaleDateString('en-IN') },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
        <p className="text-gray-500 text-sm mt-1">Manage all payment transactions</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-green-50 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
          <div>
            <p className="text-xs text-gray-500">Successful</p>
            <p className="text-xl font-bold text-gray-900">{payments.filter(p => p.status === 'success').length}</p>
          </div>
        </div>
        <div className="bg-yellow-50 rounded-xl p-4 flex items-center gap-3">
          <Clock className="w-8 h-8 text-yellow-600" />
          <div>
            <p className="text-xs text-gray-500">Pending</p>
            <p className="text-xl font-bold text-gray-900">{payments.filter(p => p.status === 'pending').length}</p>
          </div>
        </div>
        <div className="bg-red-50 rounded-xl p-4 flex items-center gap-3">
          <XCircle className="w-8 h-8 text-red-600" />
          <div>
            <p className="text-xs text-gray-500">Failed</p>
            <p className="text-xl font-bold text-gray-900">{payments.filter(p => p.status === 'failed').length}</p>
          </div>
        </div>
        <div className="bg-purple-50 rounded-xl p-4 flex items-center gap-3">
          <RotateCcw className="w-8 h-8 text-purple-600" />
          <div>
            <p className="text-xs text-gray-500">Refunded</p>
            <p className="text-xl font-bold text-gray-900">{payments.filter(p => p.status === 'refunded').length}</p>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={payments}
        searchValue={search}
        onSearchChange={(v) => { setSearch(v); setPagination(p => ({ ...p, page: 1 })); }}
        pagination={pagination}
        onPageChange={(p) => setPagination(prev => ({ ...prev, page: p }))}
        loading={loading}
        filters={[{
          key: 'status', label: 'All Statuses', value: statusFilter,
          options: [
            { value: 'success', label: 'Success' },
            { value: 'pending', label: 'Pending' },
            { value: 'failed', label: 'Failed' },
            { value: 'refunded', label: 'Refunded' },
          ]
        }]}
        onFilterChange={(key, val) => { setStatusFilter(val); setPagination(p => ({ ...p, page: 1 })); }}
      />
    </div>
  );
}

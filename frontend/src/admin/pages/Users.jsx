import { useState, useEffect } from 'react';
import api from '../../services/api';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Plus, Edit2, Trash2, Shield, UserCheck, UserX, Eye } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', role: 'student' });
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => { fetchUsers(); }, [pagination.page, search, roleFilter]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: 20 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const res = await api.get('/users', { params });
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch (error) { console.error(error); }
    setLoading(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', form);
      setModalOpen(false);
      setForm({ firstName: '', lastName: '', email: '', password: '', role: 'student' });
      fetchUsers();
    } catch (error) { alert(error.response?.data?.message || 'Error creating user'); }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      setConfirmDelete(null);
      fetchUsers();
    } catch (error) { alert(error.response?.data?.message || 'Error deleting user'); }
  };

  const toggleActive = async (id) => {
    try { await api.patch(`/users/${id}/toggle-active`); fetchUsers(); } catch (error) { console.error(error); }
  };

  const toggleBlocked = async (id) => {
    try { await api.patch(`/users/${id}/toggle-blocked`); fetchUsers(); } catch (error) { console.error(error); }
  };

  const columns = [
    { header: 'User', render: (row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
          <span className="text-primary-700 text-xs font-medium">{row.firstName?.[0]}{row.lastName?.[0]}</span>
        </div>
        <div>
          <p className="font-medium text-gray-900">{row.firstName} {row.lastName}</p>
          <p className="text-xs text-gray-500">{row.email}</p>
        </div>
      </div>
    )},
    { header: 'Role', render: (row) => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        row.role === 'admin' ? 'bg-red-100 text-red-700' :
        row.role === 'student' ? 'bg-blue-100 text-blue-700' :
        row.role === 'intern' ? 'bg-purple-100 text-purple-700' :
        row.role === 'developer' ? 'bg-green-100 text-green-700' :
        'bg-gray-100 text-gray-700'
      }`}>{row.role}</span>
    )},
    { header: 'Status', render: (row) => (
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${row.isActive && !row.isBlocked ? 'bg-green-500' : 'bg-red-500'}`}></span>
        <span className="text-xs">{row.isActive && !row.isBlocked ? 'Active' : row.isBlocked ? 'Blocked' : 'Inactive'}</span>
      </div>
    )},
    { header: 'Joined', render: (row) => new Date(row.createdAt).toLocaleDateString() },
    { header: 'Actions', render: (row) => (
      <div className="flex items-center gap-1">
        <button onClick={() => { setSelectedUser(row); setViewModal(true); }} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="View">
          <Eye className="w-4 h-4" />
        </button>
        <button onClick={() => toggleActive(row._id)} className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg" title="Toggle Active">
          <UserCheck className="w-4 h-4" />
        </button>
        <button onClick={() => toggleBlocked(row._id)} className="p-1.5 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg" title="Toggle Block">
          <UserX className="w-4 h-4" />
        </button>
        <button onClick={() => setConfirmDelete(row)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    )},
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all platform users</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm font-medium">
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      <DataTable
        columns={columns}
        data={users}
        searchValue={search}
        onSearchChange={(v) => { setSearch(v); setPagination(p => ({ ...p, page: 1 })); }}
        pagination={pagination}
        onPageChange={(p) => setPagination(prev => ({ ...prev, page: p }))}
        loading={loading}
        filters={[{
          key: 'role', label: 'All Roles', value: roleFilter,
          options: [
            { value: 'admin', label: 'Admin' }, { value: 'student', label: 'Student' },
            { value: 'intern', label: 'Intern' }, { value: 'developer', label: 'Developer' },
            { value: 'client', label: 'Client' },
          ]
        }]}
        onFilterChange={(key, val) => { setRoleFilter(val); setPagination(p => ({ ...p, page: 1 })); }}
      />

      {/* Create Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create User">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input type="text" required value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input type="text" required value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" required minLength={6} value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                <option value="student">Student</option>
                <option value="intern">Intern</option>
                <option value="developer">Developer</option>
                <option value="admin">Admin</option>
                <option value="client">Client</option>
              </select>
            </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">Cancel</button>
            <button type="submit" className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium">Create</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={viewModal} onClose={() => setViewModal(false)} title="User Details">
        {selectedUser && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 pb-3 border-b">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-700 text-lg font-medium">{selectedUser.firstName?.[0]}{selectedUser.lastName?.[0]}</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">{selectedUser.firstName} {selectedUser.lastName}</p>
                <p className="text-sm text-gray-500">{selectedUser.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-gray-500">Role</p><p className="font-medium capitalize">{selectedUser.role}</p></div>
              <div><p className="text-gray-500">Phone</p><p className="font-medium">{selectedUser.phone || '—'}</p></div>
              <div><p className="text-gray-500">Status</p><p className="font-medium">{selectedUser.isActive && !selectedUser.isBlocked ? 'Active' : selectedUser.isBlocked ? 'Blocked' : 'Inactive'}</p></div>
              <div><p className="text-gray-500">Joined</p><p className="font-medium">{new Date(selectedUser.createdAt).toLocaleDateString()}</p></div>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete User">
        <p className="text-gray-600 mb-4">Are you sure you want to delete <strong>{confirmDelete?.firstName} {confirmDelete?.lastName}</strong>?</p>
        <div className="flex gap-3">
          <button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm">Cancel</button>
          <button onClick={() => handleDelete(confirmDelete?._id)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
      

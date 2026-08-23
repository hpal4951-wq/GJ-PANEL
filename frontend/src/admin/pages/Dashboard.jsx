import { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Users, Briefcase, GraduationCap, FileText, BookOpen, ClipboardList,
  Award, CreditCard, TrendingUp, TrendingDown, ArrowUpRight, Activity
} from 'lucide-react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [userGrowth, setUserGrowth] = useState([]);
  const [paymentStats, setPaymentStats] = useState([]);
  const [quizStats, setQuizStats] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, growthRes, payRes, quizRes, usersRes, actRes] = await Promise.allSettled([
        api.get('/dashboard/stats'),
        api.get('/dashboard/user-growth'),
        api.get('/dashboard/payments'),
        api.get('/dashboard/quizzes'),
        api.get('/dashboard/recent-users'),
        api.get('/dashboard/recent-activities'),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (growthRes.status === 'fulfilled') setUserGrowth(growthRes.value.data);
      if (payRes.status === 'fulfilled') setPaymentStats(payRes.value.data);
      if (quizRes.status === 'fulfilled') setQuizStats(quizRes.value.data);
      if (usersRes.status === 'fulfilled') setRecentUsers(usersRes.value.data);
      if (actRes.status === 'fulfilled') setRecentActivities(actRes.value.data);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'bg-blue-500' },
    { label: 'Active Users', value: stats?.activeUsers || 0, icon: Activity, color: 'bg-green-500' },
    { label: 'Students', value: stats?.students || 0, icon: GraduationCap, color: 'bg-purple-500' },
    { label: 'Interns', value: stats?.interns || 0, icon: Users, color: 'bg-indigo-500' },
    { label: 'Developers', value: stats?.developers || 0, icon: Users, color: 'bg-cyan-500' },
    { label: 'Total Jobs', value: stats?.totalJobs || 0, icon: Briefcase, color: 'bg-amber-500' },
    { label: 'Internships', value: stats?.totalInternships || 0, icon: FileText, color: 'bg-rose-500' },
    { label: 'Applications', value: stats?.totalApplications || 0, icon: FileText, color: 'bg-teal-500' },
    { label: 'Courses', value: stats?.totalCourses || 0, icon: BookOpen, color: 'bg-blue-600' },
    { label: 'Quiz Attempts', value: stats?.quizAttempts || 0, icon: ClipboardList, color: 'bg-violet-500' },
    { label: 'Certificates', value: stats?.totalCertificates || 0, icon: Award, color: 'bg-emerald-500' },
    { label: 'Successful Payments', value: stats?.successfulPayments || 0, icon: CreditCard, color: 'bg-green-600' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value.toLocaleString()}</p>
              </div>
              <div className={`w-10 h-10 ${card.color} rounded-lg flex items-center justify-center`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Growth</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={userGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#3b82f6" fill="#dbeafe" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Payments */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={paymentStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" fill="#3b82f6" name="Revenue" radius={[4, 4, 0, 0]} />
              <Bar dataKey="count" fill="#10b981" name="Transactions" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quiz Performance */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quiz Performance</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={quizStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" name="Attempts" strokeWidth={2} />
              <Line type="monotone" dataKey="avgScore" stroke="#10b981" name="Avg Score" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Role Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Roles</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Students', value: stats?.students || 0 },
                  { name: 'Interns', value: stats?.interns || 0 },
                  { name: 'Developers', value: stats?.developers || 0 },
                  { name: 'Admins', value: stats?.admins || 0 },
                ]}
                cx="50%"
                cy="50%"
                outerRadius={90}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {[0, 1, 2, 3].map((i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Users</h3>
          <div className="space-y-3">
            {recentUsers.map((user, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-700 text-xs font-medium">{user.firstName?.[0]}{user.lastName?.[0]}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">{new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activities</h3>
          <div className="space-y-3">
            {recentActivities.map((act, i) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                <div className="w-2 h-2 rounded-full bg-primary-500"></div>
                <div>
                  <p className="text-sm text-gray-900">{act.description || act.action}</p>
                  <p className="text-xs text-gray-500">{new Date(act.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

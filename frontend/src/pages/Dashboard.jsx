import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ projects: 0, tasks: 0, completed: 0, pending: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const [projectsRes, tasksRes] = await Promise.all([
          api.get('/projects?limit=100'),
          api.get('/tasks?limit=100'),
        ]);

        const projects = projectsRes.data.data;
        const tasks = tasksRes.data.data;

        setStats({
          projects: projectsRes.data.pagination.total,
          tasks: tasksRes.data.pagination.total,
          completed: tasks.filter((t) => t.status === 'completed').length,
          pending: tasks.filter((t) => t.status === 'pending').length,
        });

        setRecentTasks(tasks.slice(0, 5));
      } catch (err) {
        setError(err.response?.data?.message || 'Ma\'lumotlarni yuklashda xatolik.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statusLabels = {
    pending: 'Kutilmoqda',
    in_progress: 'Jarayonda',
    completed: 'Bajarildi',
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    in_progress: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Salom, {user?.name}! 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Bugungi vazifalaringizni boshqaring
        </p>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorAlert message={error} onClose={() => setError('')} />
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Loyihalar', value: stats.projects, valueClass: 'text-indigo-600 dark:text-indigo-400', link: '/projects' },
          { label: 'Vazifalar', value: stats.tasks, valueClass: 'text-purple-600 dark:text-purple-400', link: '/tasks' },
          { label: 'Bajarildi', value: stats.completed, valueClass: 'text-green-600 dark:text-green-400', link: '/tasks' },
          { label: 'Kutilmoqda', value: stats.pending, valueClass: 'text-yellow-600 dark:text-yellow-400', link: '/tasks' },
        ].map((stat) => (
          <Link
            key={stat.label}
            to={stat.link}
            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:shadow-md transition-shadow"
          >
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
            <p className={`text-3xl font-bold mt-1 ${stat.valueClass}`}>
              {stat.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">So'nggi vazifalar</h2>
          <Link
            to="/tasks"
            className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Barchasini ko'rish
          </Link>
        </div>

        {recentTasks.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">Hali vazifalar yo'q</p>
            <Link
              to="/tasks"
              className="inline-block mt-3 text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Birinchi vazifani yarating
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {recentTasks.map((task) => (
              <li key={task._id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white truncate">{task.title}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {task.project?.title || 'Loyihasiz'}
                  </p>
                </div>
                <span
                  className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[task.status]}`}
                >
                  {statusLabels[task.status]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

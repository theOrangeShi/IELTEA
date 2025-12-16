'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, Trash2, CheckCircle } from 'lucide-react';

interface LibraryItem {
  id: number;
  wrong_type: 'spelling' | 'expression' | 'paraphrase';
  meaning?: string;
  vocabulary?: string;
  expression?: string;
  synonym_expression?: string;
  created_at: string;
  reviewed: boolean;
  review_count: number;
}

interface Stats {
  total: number;
  spelling_count: number;
  expression_count: number;
  paraphrase_count: number;
  reviewed_count: number;
}

export default function PersonalLibraryPage() {
  const router = useRouter();
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'spelling' | 'expression' | 'paraphrase'>('all');

  useEffect(() => {
    fetchLibrary();
    fetchStats();
  }, [filterType]);

  const fetchLibrary = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filterType !== 'all') params.append('wrongType', filterType);

      const response = await fetch(`/api/personal-library?${params}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      if (!response.ok) throw new Error('Failed to fetch library');
      const data = await response.json();
      setItems(data.items || []);
    } catch (error) {
      console.error('Error fetching library:', error);
      alert('Failed to fetch personal library');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/personal-library/stats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      if (!response.ok) throw new Error('Failed to fetch stats');
      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      const response = await fetch(`/api/personal-library/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      if (!response.ok) throw new Error('Failed to delete');
      fetchLibrary();
      fetchStats();
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item');
    }
  };

  const handleMarkReviewed = async (id: number) => {
    try {
      const response = await fetch(`/api/personal-library/${id}/review`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      if (!response.ok) throw new Error('Failed to mark reviewed');
      fetchLibrary();
      fetchStats();
    } catch (error) {
      console.error('Error marking reviewed:', error);
      alert('Failed to mark as reviewed');
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'spelling': return 'Spelling Error';
      case 'expression': return 'Expression Error';
      case 'paraphrase': return 'Paraphrase';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'spelling': return 'bg-red-100 text-red-800 border-red-300';
      case 'expression': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'paraphrase': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b-2 border-gold-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gold-800">Personal Library</h1>
            <p className="text-bronze-600 text-sm">Manage your learning materials</p>
          </div>
          <button
            onClick={() => router.push('/')}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto max-w-6xl px-4 py-8">
        {/* Statistics */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8"
          >
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-gray-600 text-sm">Total Items</p>
              <p className="text-3xl font-bold text-gold-600">{stats.total}</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-gray-600 text-sm">Spelling</p>
              <p className="text-3xl font-bold text-red-600">{stats.spelling_count || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-gray-600 text-sm">Expression</p>
              <p className="text-3xl font-bold text-blue-600">{stats.expression_count || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-gray-600 text-sm">Paraphrase</p>
              <p className="text-3xl font-bold text-green-600">{stats.paraphrase_count || 0}</p>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <p className="text-gray-600 text-sm">Reviewed</p>
              <p className="text-3xl font-bold text-purple-600">{stats.reviewed_count || 0}</p>
            </div>
          </motion.div>
        )}

        {/* Filter */}
        <div className="flex space-x-2 mb-6">
          {(['all', 'spelling', 'expression', 'paraphrase'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filterType === type
                  ? 'bg-gold-500 text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-gold-300'
              }`}
            >
              {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>

        {/* Items List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-gold-200 border-t-gold-500 rounded-full animate-spin"></div>
            <p className="text-gray-600 mt-4">Loading items...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-600 text-lg">No items found</p>
            <p className="text-gray-500 text-sm mt-2">Items you save from learning will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getTypeColor(item.wrong_type)}`}>
                        {getTypeLabel(item.wrong_type)}
                      </span>
                      {item.reviewed && (
                        <span className="flex items-center space-x-1 px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                          <CheckCircle className="w-3 h-3" />
                          <span>Reviewed</span>
                        </span>
                      )}
                    </div>

                    {item.vocabulary && (
                      <div className="mb-2">
                        <p className="text-sm text-gray-600">Vocabulary:</p>
                        <p className="text-lg font-semibold text-gray-800">{item.vocabulary}</p>
                      </div>
                    )}

                    {item.expression && (
                      <div className="mb-2">
                        <p className="text-sm text-gray-600">Expression:</p>
                        <p className="text-lg font-semibold text-gray-800">{item.expression}</p>
                      </div>
                    )}

                    {item.synonym_expression && (
                      <div className="mb-2">
                        <p className="text-sm text-gray-600">Alternative:</p>
                        <p className="text-gray-700">{item.synonym_expression}</p>
                      </div>
                    )}

                    {item.meaning && (
                      <div>
                        <p className="text-sm text-gray-600">Meaning:</p>
                        <p className="text-gray-700">{item.meaning}</p>
                      </div>
                    )}

                    <p className="text-xs text-gray-500 mt-3">
                      Added {new Date(item.created_at).toLocaleDateString()} • Reviewed {item.review_count} times
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    {!item.reviewed && (
                      <button
                        onClick={() => handleMarkReviewed(item.id)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Mark as reviewed"
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete item"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

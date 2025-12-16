'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/providers';
import { motion } from 'framer-motion';
import { Coffee, LogOut, BookOpen } from 'lucide-react';

const categories = [
  {
    id: 'listening',
    name: 'Listening',
  },
  {
    id: 'reading',
    name: 'Reading',
  },
  {
    id: 'writing',
    name: 'Writing',
  },
  {
    id: 'speaking',
    name: 'Speaking',
  },
];

export default function Home() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleCategoryClick = (categoryId: string) => {
    router.push(`/learning/${categoryId}/1`);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen relative">
      {/* Watermark Background */}
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none overflow-hidden z-0">
        <h2 
          className="text-[3rem] md:text-[6rem] lg:text-[9rem] font-light text-bronze-300/25 select-none leading-tight text-center px-8"
          style={{ fontFamily: 'Palatino, "Palatino Linotype", serif' }}
        >
          Choose Learning Module
        </h2>
      </div>

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b-2 border-gold-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <Coffee className="w-7 h-7 text-amber-600" />
            <h1 className="text-2xl font-bold text-gray-800" style={{ fontFamily: '"Iowan Old Style", Palatino, "Palatino Linotype", serif' }}>IELTEA</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-700">Welcome, {user?.username}</span>
            <button
              onClick={() => router.push('/personal-library')}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Personal Library</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 bg-bronze-100 text-bronze-700 rounded-lg hover:bg-bronze-200 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-1 h-[calc(100vh-73px)] p-4 md:p-8">
        <div className="grid grid-cols-2 grid-rows-2 gap-4 md:gap-8 h-full">
          {categories.map((category, index) => {
            return (
              <motion.button
                key={category.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCategoryClick(category.id)}
                className="bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-lg transition-all duration-200 flex items-center justify-center"
              >
                <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-light text-gray-800" style={{ fontFamily: '"Iowan Old Style", Palatino, "Palatino Linotype", serif' }}>{category.name}</h3>
              </motion.button>
            );
          })}
        </div>
      </main>
    </div>
  );
}

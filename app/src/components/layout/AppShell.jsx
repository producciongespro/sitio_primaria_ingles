import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import CalificameButton from './CalificameButton';

export default function AppShell({ currentPage, onNavigate, children, modal }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#E5EFEA] text-[#212529]">
      {/* Persistent Top Navbar */}
      <Navbar currentPage={currentPage} onNavigate={onNavigate} />

      {/* Dynamic Main Content Area */}
      <main className="flex-1 max-w-[1140px] w-full mx-auto px-4 pt-[70px] pb-24 sm:pb-28">
        {children}
      </main>

      {/* Persistent Floating Rating Button */}
      <CalificameButton />

      {/* On-demand Media Modal */}
      {modal}

      {/* Persistent Institutional Footer */}
      <Footer />
    </div>
  );
}

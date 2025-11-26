import React, { useState, useMemo, useEffect } from 'react';
import { LayoutDashboard, BedDouble, CalendarDays, Users, LogOut, Menu, Plus, Check, X, Search, Sparkles, Moon, Sun, Trash2, AlertTriangle, Eye, Shield, CreditCard, ArrowRight, Lock, User as UserIcon, Star, CheckCircle, ShieldCheck, Globe, Smartphone, Coffee, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { INITIAL_ROOMS, INITIAL_BOOKINGS, INITIAL_CUSTOMERS, INITIAL_USERS, HERO_IMAGE } from './constants';
import { Room, Booking, Customer, RoomType, RoomStatus, BookingStatus, User, Role } from './types';
import { generateRoomDetails, generateDailyInsight } from './geminiService';

// --- Components ---

// 1. Sidebar Component
const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen, theme, setTheme, currentUser, onLogout }: any) => {
  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: [Role.ADMIN, Role.STAFF] },
    { id: 'rooms', icon: BedDouble, label: 'Rooms', roles: [Role.ADMIN, Role.STAFF] },
    { id: 'bookings', icon: CalendarDays, label: 'Bookings', roles: [Role.ADMIN, Role.STAFF] },
    { id: 'customers', icon: Users, label: 'Customers', roles: [Role.ADMIN, Role.STAFF] },
    { id: 'users', icon: Shield, label: 'System Users', roles: [Role.ADMIN] },
  ];

  const allowedItems = menuItems.filter(item => item.roles.includes(currentUser?.role));

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm" 
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:inset-0 shadow-xl flex flex-col border-r border-slate-800`}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <span className="font-bold text-lg">N</span>
            </div>
            <span className="text-xl font-bold tracking-tight">Nexus</span>
          </div>
          
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <div className="px-6 py-4">
             <div className="flex items-center gap-3 px-2 py-2 bg-slate-800 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-sm">
                    {currentUser?.username.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col overflow-hidden">
                    <span className="text-sm font-medium truncate">{currentUser?.name}</span>
                    <span className="text-xs text-slate-400 capitalize">{currentUser?.role.toLowerCase()}</span>
                </div>
             </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {allowedItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={onLogout} className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white transition-colors w-full rounded-lg hover:bg-slate-800">
            <LogOut size={20} />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    </>
  );
};

// 2. Modal Component
const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className={`relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full ${maxWidth} overflow-hidden animate-fade-in-up border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]`}>
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

// 3. Confirmation Modal
const ConfirmationModal = ({ isOpen, onClose, title, message, onConfirm }: any) => {
  if (!isOpen) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4">
        <div className="flex items-start gap-4 p-4 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-xl">
          <AlertTriangle className="flex-shrink-0 mt-1" size={24} />
          <p className="font-medium">{message}</p>
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-md transition"
          >
            Confirm
          </button>
        </div>
      </div>
    </Modal>
  );
};

// 4. Stats Card
const StatsCard = ({ title, value, icon: Icon, trend, color }: any) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${color} shadow-lg shadow-current/20`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
    {trend && (
      <div className="mt-4 flex items-center text-sm">
        <span className="text-emerald-500 font-medium flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
          {trend}
        </span>
        <span className="text-slate-400 dark:text-slate-500 ml-2">vs last month</span>
      </div>
    )}
  </div>
);

// --- Public Views ---

const PublicBookingWizard = ({ room, onClose, onSubmit }: { room: Room; onClose: () => void; onSubmit: (data: any) => void }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        checkIn: '',
        checkOut: '',
        cardName: '',
        cardNumber: '',
        expiry: '',
        cvv: ''
    });

    const calculateTotal = () => {
        if (!formData.checkIn || !formData.checkOut) return room.price;
        const start = new Date(formData.checkIn);
        const end = new Date(formData.checkOut);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
        return diffDays * room.price;
    };

    const handleNext = (e: React.FormEvent) => {
        e.preventDefault();
        setStep(step + 1);
    };

    const handleFinalSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({
            ...formData,
            totalPrice: calculateTotal()
        });
        setStep(3); // Success step
    };

    if (step === 3) {
        return (
            <div className="text-center py-12 px-6">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle size={40} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Booking Confirmed!</h3>
                <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-sm mx-auto">
                    Thank you, {formData.name}. Your reservation for Room {room.number} has been confirmed. A confirmation email has been sent to {formData.email}.
                </p>
                <button 
                    onClick={onClose}
                    className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-3 rounded-xl font-medium"
                >
                    Close
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={step === 1 ? handleNext : handleFinalSubmit} className="space-y-6">
            <div className="flex items-center gap-4 mb-6">
                 <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step === 1 ? 'bg-indigo-600 text-white' : 'bg-green-500 text-white'}`}>1</div>
                 <div className="h-1 flex-1 bg-slate-100 dark:bg-slate-800 rounded">
                     <div className={`h-full bg-indigo-600 rounded transition-all duration-300 ${step === 2 ? 'w-full' : 'w-0'}`}></div>
                 </div>
                 <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step === 2 ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>2</div>
            </div>

            {step === 1 && (
                <div className="space-y-4 animate-fade-in">
                    <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                        <h4 className="font-semibold text-slate-900 dark:text-white flex justify-between items-center">
                            <span>Room {room.number}</span>
                            <span className="text-indigo-600 dark:text-indigo-400">${room.price}/night</span>
                        </h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{room.type}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                             <label className="block text-xs font-medium uppercase text-slate-500 dark:text-slate-400 mb-1">Full Name</label>
                             <input required className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="John Doe" />
                        </div>
                        <div>
                             <label className="block text-xs font-medium uppercase text-slate-500 dark:text-slate-400 mb-1">Email</label>
                             <input required type="email" className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                                value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="john@example.com" />
                        </div>
                        <div>
                             <label className="block text-xs font-medium uppercase text-slate-500 dark:text-slate-400 mb-1">Phone</label>
                             <input required className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                                value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+1 555 000 0000" />
                        </div>
                        <div>
                             <label className="block text-xs font-medium uppercase text-slate-500 dark:text-slate-400 mb-1">Check In</label>
                             <input required type="date" className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                                value={formData.checkIn} onChange={e => setFormData({...formData, checkIn: e.target.value})} />
                        </div>
                        <div>
                             <label className="block text-xs font-medium uppercase text-slate-500 dark:text-slate-400 mb-1">Check Out</label>
                             <input required type="date" className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                                value={formData.checkOut} onChange={e => setFormData({...formData, checkOut: e.target.value})} />
                        </div>
                    </div>
                    
                    <div className="flex justify-between items-center pt-2">
                        <span className="text-sm text-slate-500">Total Estimate:</span>
                        <span className="text-xl font-bold text-slate-900 dark:text-white">${calculateTotal()}</span>
                    </div>

                    <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-indigo-500/25 transition">
                        Proceed to Payment
                    </button>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-4 animate-fade-in">
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800 flex justify-between items-center mb-4">
                        <span className="font-semibold text-indigo-900 dark:text-indigo-200">Total to Pay</span>
                        <span className="text-xl font-bold text-indigo-700 dark:text-indigo-300">${calculateTotal()}</span>
                    </div>

                    <div>
                        <label className="block text-xs font-medium uppercase text-slate-500 dark:text-slate-400 mb-1">Cardholder Name</label>
                        <input required className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                            value={formData.cardName} onChange={e => setFormData({...formData, cardName: e.target.value})} placeholder="Name on Card" />
                    </div>
                    <div>
                        <label className="block text-xs font-medium uppercase text-slate-500 dark:text-slate-400 mb-1">Card Number</label>
                        <div className="relative">
                            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input required className="w-full pl-10 p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                                value={formData.cardNumber} onChange={e => setFormData({...formData, cardNumber: e.target.value})} placeholder="0000 0000 0000 0000" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium uppercase text-slate-500 dark:text-slate-400 mb-1">Expiry</label>
                            <input required className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                                value={formData.expiry} onChange={e => setFormData({...formData, expiry: e.target.value})} placeholder="MM/YY" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium uppercase text-slate-500 dark:text-slate-400 mb-1">CVV</label>
                            <input required className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" 
                                value={formData.cvv} onChange={e => setFormData({...formData, cvv: e.target.value})} placeholder="123" />
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                         <button type="button" onClick={() => setStep(1)} className="flex-1 py-3.5 text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition">Back</button>
                         <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-indigo-500/25 transition">Complete Booking</button>
                    </div>
                </div>
            )}
        </form>
    );
};

const LandingPage = ({ onNavigateLogin, rooms, onPublicBooking }: { onNavigateLogin: () => void; rooms: Room[]; onPublicBooking: (data: any, room: Room) => void }) => {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [bookingRoom, setBookingRoom] = useState<Room | null>(null);

  return (
  <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col">
    {/* Header */}
    <header className="px-6 py-4 flex justify-between items-center max-w-7xl mx-auto w-full sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-transparent dark:border-slate-800">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg">N</div>
        <span className="text-xl font-bold">Nexus</span>
      </div>
      <button 
        onClick={onNavigateLogin}
        className="px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium rounded-xl hover:opacity-90 transition shadow-lg"
      >
        Sign In
      </button>
    </header>

    {/* Hero */}
    <main className="flex-1">
        <section className="relative overflow-hidden min-h-[85vh] flex items-center">
            <div className="absolute inset-0 z-0">
                <img src={HERO_IMAGE} className="w-full h-full object-cover opacity-20 dark:opacity-10" alt="Hotel Interior" />
                <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-slate-950 via-transparent to-transparent"></div>
            </div>
            
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
                <div className="space-y-8 animate-fade-in-up">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-sm font-medium border border-indigo-100 dark:border-indigo-800">
                        <Sparkles size={16} />
                        <span>AI-Powered Management System</span>
                    </div>
                    <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                        The Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-violet-500">Hospitality</span>
                    </h1>
                    <p className="text-lg text-slate-600 dark:text-slate-400 max-w-lg leading-relaxed">
                        Experience luxury and comfort. Book your perfect stay with us today and enjoy world-class amenities and service.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <a href="#rooms"
                            className="px-8 py-4 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 group"
                        >
                            Book a Stay <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                        </a>
                        <button onClick={onNavigateLogin} className="px-8 py-4 bg-white dark:bg-slate-800 text-slate-700 dark:text-white font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-md">
                            Admin Login
                        </button>
                    </div>
                </div>
                <div className="hidden lg:block relative animate-fade-in">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-2 rotate-2 hover:rotate-0 transition duration-500">
                        <img src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80" className="rounded-xl w-full" alt="Dashboard Preview" />
                    </div>
                </div>
            </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-slate-50 dark:bg-slate-900">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">World Class Amenities</h2>
                    <p className="text-slate-600 dark:text-slate-400">Everything you need for a perfect vacation, curated just for you.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[
                        { icon: Globe, title: 'Prime Locations', desc: 'Located in the heart of the city with easy access to all major attractions.' },
                        { icon: ShieldCheck, title: 'Safe & Secure', desc: '24/7 security and contactless check-in for your peace of mind.' },
                        { icon: Sparkles, title: 'Luxury Rooms', desc: 'Spacious rooms with modern interiors and premium bedding.' },
                        { icon: Smartphone, title: 'Smart Controls', desc: 'Control room temperature and lighting directly from your phone.' },
                        { icon: Users, title: 'Concierge Service', desc: 'Dedicated staff available round the clock to assist you.' },
                        { icon: Coffee, title: 'Fine Dining', desc: 'Exquisite culinary experiences with our award-winning chefs.' }
                    ].map((feature, idx) => (
                        <div key={idx} className="bg-white dark:bg-slate-950 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-lg transition">
                            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center mb-6">
                                <feature.icon size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{feature.title}</h3>
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* ROOMS SECTION */}
        <section id="rooms" className="py-24 bg-white dark:bg-slate-950">
             <div className="max-w-7xl mx-auto px-6">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-indigo-600 dark:text-indigo-400 font-semibold tracking-wider uppercase text-sm">Stay with us</span>
                    <h2 className="text-4xl font-bold text-slate-900 dark:text-white mt-2 mb-4">Our Luxurious Rooms</h2>
                    <p className="text-slate-600 dark:text-slate-400 text-lg">Choose from our wide range of premium rooms designed for your comfort.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {rooms.map(room => (
                        <div key={room.id} className="group rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 bg-slate-50 dark:bg-slate-900 flex flex-col">
                            <div className="relative h-64 overflow-hidden">
                                <img src={room.imageUrl} alt={room.type} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                <div className="absolute top-4 right-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur text-slate-900 dark:text-white px-3 py-1 rounded-full text-sm font-bold shadow-sm">
                                    ${room.price} <span className="text-xs font-normal text-slate-500">/ night</span>
                                </div>
                                {room.status !== RoomStatus.AVAILABLE && (
                                     <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                         <span className="text-white font-bold text-xl uppercase tracking-widest border-2 border-white px-4 py-2 rounded-lg transform -rotate-12">{room.status}</span>
                                     </div>
                                )}
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white capitalize">{room.type} Room</h3>
                                    <div className="flex text-amber-400">
                                        <Star size={14} fill="currentColor" />
                                        <Star size={14} fill="currentColor" />
                                        <Star size={14} fill="currentColor" />
                                        <Star size={14} fill="currentColor" />
                                        <Star size={14} fill="currentColor" />
                                    </div>
                                </div>
                                <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 line-clamp-2">{room.description}</p>
                                <div className="mt-auto">
                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {room.amenities.slice(0, 3).map((a, i) => (
                                            <span key={i} className="text-xs px-2 py-1 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded">{a}</span>
                                        ))}
                                        {room.amenities.length > 3 && <span className="text-xs px-2 py-1 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded">+{room.amenities.length - 3}</span>}
                                    </div>
                                    <button 
                                        onClick={() => setSelectedRoom(room)}
                                        className="w-full py-3 border border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400 font-semibold rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition"
                                    >
                                        View Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
             </div>
        </section>

        {/* Testimonials */}
        <section className="py-24 bg-slate-50 dark:bg-slate-900">
            <div className="max-w-7xl mx-auto px-6">
                 <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-12 text-center">Guest Experiences</h2>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                     {[
                         { name: "Sarah Johnson", role: "Business Traveler", text: "The booking process was seamless, and the room was exactly as described. The AI recommendations were a nice touch!" },
                         { name: "David Chen", role: "Family Vacation", text: "We loved the suite. Very spacious and clean. The location is perfect for exploring the city." },
                         { name: "Emily Davis", role: "Solo Traveler", text: "Safe, secure, and luxurious. The staff went above and beyond to make my stay comfortable." }
                     ].map((t, i) => (
                         <div key={i} className="bg-white dark:bg-slate-950 p-8 rounded-2xl relative shadow-sm">
                             <div className="flex gap-1 text-amber-400 mb-4">
                                 {[1,2,3,4,5].map(s => <Star key={s} size={16} fill="currentColor" />)}
                             </div>
                             <p className="text-slate-700 dark:text-slate-300 mb-6 italic">"{t.text}"</p>
                             <div>
                                 <p className="font-bold text-slate-900 dark:text-white">{t.name}</p>
                                 <p className="text-xs text-slate-500 uppercase tracking-wide">{t.role}</p>
                             </div>
                         </div>
                     ))}
                 </div>
            </div>
        </section>
    </main>

    <footer className="py-8 text-center text-slate-500 text-sm border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 bg-slate-200 dark:bg-slate-800 rounded flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-400">N</div>
            <span className="font-semibold text-slate-900 dark:text-white">Nexus</span>
        </div>
        © 2024 Nexus Hotel Manager. All rights reserved.
    </footer>

    {/* Public Room Details Modal */}
    <Modal isOpen={!!selectedRoom} onClose={() => setSelectedRoom(null)} title="Room Details" maxWidth="max-w-3xl">
        {selectedRoom && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                     <div className="rounded-xl overflow-hidden h-64 md:h-full">
                         <img src={selectedRoom.imageUrl} alt="Room" className="w-full h-full object-cover" />
                     </div>
                </div>
                <div className="space-y-4 flex flex-col">
                    <div>
                        <div className="flex justify-between items-start">
                             <h3 className="text-2xl font-bold text-slate-900 dark:text-white capitalize">{selectedRoom.type} Room</h3>
                             <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">${selectedRoom.price}</p>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">Room {selectedRoom.number}</p>
                    </div>
                    
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selectedRoom.description}</p>
                    
                    <div>
                        <h4 className="font-semibold text-slate-900 dark:text-white mb-2">Amenities</h4>
                        <div className="flex flex-wrap gap-2">
                            {selectedRoom.amenities.map((a, i) => (
                                <span key={i} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-sm">{a}</span>
                            ))}
                        </div>
                    </div>

                    <div className="mt-auto pt-4">
                        {selectedRoom.status === RoomStatus.AVAILABLE ? (
                            <button 
                                onClick={() => { setSelectedRoom(null); setBookingRoom(selectedRoom); }}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-indigo-500/30 transition flex items-center justify-center gap-2"
                            >
                                Book This Room <ArrowRight size={18} />
                            </button>
                        ) : (
                            <button disabled className="w-full bg-slate-200 dark:bg-slate-800 text-slate-500 py-3.5 rounded-xl font-bold cursor-not-allowed">
                                Currently Unavailable
                            </button>
                        )}
                    </div>
                </div>
            </div>
        )}
    </Modal>

    {/* Public Booking Wizard Modal */}
    <Modal isOpen={!!bookingRoom} onClose={() => setBookingRoom(null)} title="Secure Booking">
        {bookingRoom && (
            <PublicBookingWizard 
                room={bookingRoom} 
                onClose={() => setBookingRoom(null)}
                onSubmit={(data) => onPublicBooking(data, bookingRoom)}
            />
        )}
    </Modal>
  </div>
);
};

const LoginPage = ({ onLogin, onBack }: { onLogin: (u: User) => void, onBack: () => void }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate API call
        setTimeout(() => {
            const user = INITIAL_USERS.find(u => u.username === username && u.password === password);
            if (user) {
                onLogin(user);
            } else {
                setError('Invalid credentials');
                setIsLoading(false);
            }
        }, 800);
    };

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 flex overflow-hidden">
            {/* Left Side - Visual */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 text-white items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=80" className="w-full h-full object-cover opacity-40" alt="Login Background" />
                </div>
                <div className="relative z-10 p-12 max-w-lg">
                    <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-xl mb-8">N</div>
                    <h2 className="text-4xl font-bold mb-6">Welcome to Nexus</h2>
                    <p className="text-lg text-slate-300 leading-relaxed mb-8">
                        Securely access your hotel management dashboard. Monitor real-time analytics, manage bookings, and deliver exceptional guest experiences.
                    </p>
                    <div className="flex items-center gap-4 text-sm font-medium text-slate-400">
                        <div className="flex items-center gap-2">
                            <ShieldCheck size={18} className="text-emerald-400" />
                            <span>Enterprise Security</span>
                        </div>
                        <div className="w-1 h-1 bg-slate-600 rounded-full"></div>
                        <div>SSO Enabled</div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
                <div className="max-w-md w-full">
                    <div className="mb-10">
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Sign In</h2>
                        <p className="text-slate-500 dark:text-slate-400">Please enter your credentials to continue.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 text-red-600 dark:text-red-400 text-sm rounded-xl flex items-center gap-3">
                             <AlertTriangle size={18} /> {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Username</label>
                            <div className="relative">
                                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    type="text" 
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full pl-10 p-3.5 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-shadow"
                                    placeholder="Enter username"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    type="password" 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 p-3.5 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-shadow"
                                    placeholder="Enter password"
                                    required
                                />
                            </div>
                        </div>
                        
                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400 cursor-pointer">
                                <input type="checkbox" className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                                <span>Remember me</span>
                            </label>
                            <button type="button" className="text-indigo-600 dark:text-indigo-400 hover:underline">Forgot password?</button>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-medium transition shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2"
                        >
                            {isLoading ? 'Signing In...' : 'Sign In'} <ArrowRight size={18} />
                        </button>
                    </form>
                    
                    <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 text-center">
                         <button onClick={onBack} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 text-sm font-medium">Back to Home</button>
                    </div>

                    <div className="mt-8 bg-slate-100 dark:bg-slate-900 p-4 rounded-xl text-xs text-slate-500 border border-slate-200 dark:border-slate-800">
                        <p className="font-semibold mb-1">Demo Credentials:</p>
                        <div className="grid grid-cols-2 gap-2">
                            <div>Admin: <code className="bg-slate-200 dark:bg-slate-800 px-1 rounded">admin</code> / <code className="bg-slate-200 dark:bg-slate-800 px-1 rounded">password</code></div>
                            <div>Staff: <code className="bg-slate-200 dark:bg-slate-800 px-1 rounded">staff</code> / <code className="bg-slate-200 dark:bg-slate-800 px-1 rounded">password</code></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Main App Logic ---

function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'app'>('landing');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState('light');
  
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [insight, setInsight] = useState<string>('');

  // Modals
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [isAddBookingOpen, setIsAddBookingOpen] = useState(false);
  const [preSelectedRoom, setPreSelectedRoom] = useState<Room | null>(null);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [viewRoom, setViewRoom] = useState<Room | null>(null);
  
  // Confirmation State
  const [confirmAction, setConfirmAction] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  // Theme Effect
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Computed Stats
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return {
      totalRooms: rooms.length,
      availableRooms: rooms.filter(r => r.status === RoomStatus.AVAILABLE).length,
      bookedRooms: rooms.filter(r => r.status === RoomStatus.BOOKED).length,
      todayCheckIns: bookings.filter(b => b.checkIn === today).length,
      todayCheckOuts: bookings.filter(b => b.checkOut === today).length,
      revenue: bookings.reduce((acc, curr) => acc + curr.totalPrice, 0),
    };
  }, [rooms, bookings]);

  // AI Insight Effect
  useEffect(() => {
    if (activeTab === 'dashboard' && currentView === 'app') {
      const statsStr = `Total Rooms: ${stats.totalRooms}, Available: ${stats.availableRooms}, Today Check-ins: ${stats.todayCheckIns}, Revenue: $${stats.revenue}`;
      generateDailyInsight(statsStr).then(setInsight);
    }
  }, [activeTab, stats, currentView]);

  // --- Handlers ---
  const handleLogin = (user: User) => {
      setCurrentUser(user);
      setCurrentView('app');
      setActiveTab('dashboard');
  };

  const handleLogout = () => {
      setCurrentUser(null);
      setCurrentView('landing');
  };

  const handleAddRoom = (newRoom: Room) => {
    setRooms([...rooms, newRoom]);
    setIsAddRoomOpen(false);
  };

  const handleUpdateRoomStatus = (roomId: string, status: RoomStatus) => {
    setRooms(rooms.map(r => r.id === roomId ? { ...r, status } : r));
  };

  const requestUpdateRoomStatus = (roomId: string, newStatus: RoomStatus) => {
    if (newStatus === RoomStatus.MAINTENANCE) {
       setConfirmAction({
         isOpen: true,
         title: 'Set to Maintenance',
         message: 'Are you sure you want to set this room to Maintenance? This will make it unavailable for bookings.',
         onConfirm: () => {
           handleUpdateRoomStatus(roomId, newStatus);
           setConfirmAction(prev => ({ ...prev, isOpen: false }));
         }
       });
    } else {
      handleUpdateRoomStatus(roomId, newStatus);
    }
  };

  const handleAddCustomer = (newCustomer: Customer) => {
    setCustomers([...customers, newCustomer]);
    setIsAddCustomerOpen(false);
  };

  const handleAddUser = (newUser: User) => {
      setUsers([...users, newUser]);
      setIsAddUserOpen(false);
  };

  const handleAddBooking = (newBooking: Booking, newCustomer?: Customer) => {
    if (newCustomer) {
        setCustomers(prev => [...prev, newCustomer]);
    }
    setBookings([...bookings, newBooking]);
    handleUpdateRoomStatus(newBooking.roomId, RoomStatus.BOOKED);
    setIsAddBookingOpen(false);
    setPreSelectedRoom(null);
  };

  const handlePublicBooking = (bookingData: any, room: Room) => {
      // 1. Create Customer
      const customerId = Math.random().toString(36).substr(2, 9);
      const newCustomer: Customer = {
          id: customerId,
          name: bookingData.name,
          email: bookingData.email,
          phone: bookingData.phone,
          loyaltyPoints: 0,
          joinedDate: new Date().toISOString().split('T')[0]
      };
      setCustomers(prev => [...prev, newCustomer]);

      // 2. Create Booking
      const newBooking: Booking = {
          id: Math.random().toString(36).substr(2, 9),
          roomId: room.id,
          customerId: customerId,
          customerName: bookingData.name,
          roomNumber: room.number,
          roomType: room.type,
          checkIn: bookingData.checkIn,
          checkOut: bookingData.checkOut,
          status: BookingStatus.CONFIRMED,
          totalPrice: bookingData.totalPrice
      };
      setBookings(prev => [...prev, newBooking]);

      // 3. Update Room Status
      handleUpdateRoomStatus(room.id, RoomStatus.BOOKED);
  };

  const requestDeleteBooking = (bookingId: string) => {
    setConfirmAction({
      isOpen: true,
      title: 'Delete Booking',
      message: 'Are you sure you want to delete this booking? This action cannot be undone and will not automatically free up the room.',
      onConfirm: () => {
        setBookings(bookings.filter(b => b.id !== bookingId));
        setConfirmAction(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const handleBookFromRoom = (room: Room) => {
      setViewRoom(null); // Close view modal
      setPreSelectedRoom(room);
      setIsAddBookingOpen(true);
  };

  // --- Views ---

  const UsersView = () => (
      <div className="space-y-6 animate-fade-in">
           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">System Users (RBAC)</h1>
            <button 
                onClick={() => setIsAddUserOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-indigo-500/30"
            >
                <Plus size={18} /> Add User
            </button>
           </div>
           
           <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
             <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold border-b border-slate-200 dark:border-slate-700">
                        <tr>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Username</th>
                            <th className="px-6 py-4">Role</th>
                            <th className="px-6 py-4">ID</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {users.map(u => (
                            <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{u.name}</td>
                                <td className="px-6 py-4">{u.username}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-md text-xs font-bold ${u.role === Role.ADMIN ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'}`}>
                                        {u.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 font-mono text-xs">{u.id}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
           </div>
      </div>
  );

  const DashboardView = () => {
    const chartData = [
      { name: 'Single', value: rooms.filter(r => r.type === RoomType.SINGLE).length },
      { name: 'Double', value: rooms.filter(r => r.type === RoomType.DOUBLE).length },
      { name: 'Suite', value: rooms.filter(r => r.type === RoomType.SUITE).length },
      { name: 'Deluxe', value: rooms.filter(r => r.type === RoomType.DELUXE).length },
    ];

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400">Welcome back, {currentUser?.name}.</p>
          </div>
          {insight && (
             <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 px-4 py-3 rounded-xl flex items-start gap-3 text-sm max-w-xl">
               <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5 text-indigo-500 dark:text-indigo-400" />
               <p><span className="font-semibold">AI Insight:</span> {insight}</p>
             </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard title="Total Rooms" value={stats.totalRooms} icon={BedDouble} color="bg-blue-500" trend="+2%" />
          <StatsCard title="Available Now" value={stats.availableRooms} icon={Check} color="bg-emerald-500" />
          <StatsCard title="Today's Check-ins" value={stats.todayCheckIns} icon={Users} color="bg-violet-500" />
          <StatsCard title="Total Revenue" value={`$${stats.revenue}`} icon={CalendarDays} color="bg-amber-500" trend="+12%" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Room Distribution</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }} 
                    contentStyle={{ 
                      borderRadius: '8px', 
                      border: 'none', 
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      backgroundColor: theme === 'dark' ? '#1e293b' : '#fff',
                      color: theme === 'dark' ? '#fff' : '#000'
                    }} 
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'][index % 4]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Upcoming Bookings</h3>
            <div className="space-y-4">
              {bookings.slice(0, 4).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
                      {booking.customerName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{booking.customerName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Room {booking.roomNumber} • {booking.roomType}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{booking.checkIn}</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      booking.status === BookingStatus.CONFIRMED ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 
                      booking.status === BookingStatus.CHECKED_IN ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const RoomsView = () => {
    const [filterType, setFilterType] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');

    const filteredRooms = rooms.filter(room => {
      const matchType = filterType === 'All' || room.type === filterType;
      const matchStatus = filterStatus === 'All' || room.status === filterStatus;
      return matchType && matchStatus;
    });

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Rooms Management</h1>
          <button 
            onClick={() => setIsAddRoomOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium flex items-center gap-2 transition shadow-lg shadow-indigo-500/30"
          >
            <Plus size={18} /> Add Room
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
           <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
             <Search size={18} />
             <span className="text-sm font-medium">Filters:</span>
           </div>
           <select 
             className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 outline-none"
             value={filterType}
             onChange={(e) => setFilterType(e.target.value)}
           >
             <option value="All">All Types</option>
             {Object.values(RoomType).map(t => <option key={t} value={t}>{t}</option>)}
           </select>
           <select 
             className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 outline-none"
             value={filterStatus}
             onChange={(e) => setFilterStatus(e.target.value)}
           >
             <option value="All">All Statuses</option>
             {Object.values(RoomStatus).map(s => <option key={s} value={s}>{s}</option>)}
           </select>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRooms.map((room) => (
            <div 
              key={room.id} 
              className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl dark:hover:shadow-slate-900/50 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
              onClick={() => setViewRoom(room)}
            >
              <div className="relative h-48 overflow-hidden">
                <img src={room.imageUrl} alt={room.type} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 right-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur-md ${
                    room.status === RoomStatus.AVAILABLE ? 'bg-emerald-500/90 text-white' :
                    room.status === RoomStatus.BOOKED ? 'bg-rose-500/90 text-white' :
                    'bg-amber-500/90 text-white'
                  }`}>
                    {room.status}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-lg text-sm font-medium">
                  ${room.price}/night
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Room {room.number}</h3>
                  <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-md">{room.type}</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2 flex-1">{room.description}</p>
                
                <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                   <select 
                    className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    value={room.status}
                    onChange={(e) => requestUpdateRoomStatus(room.id, e.target.value as RoomStatus)}
                   >
                     {Object.values(RoomStatus).map(s => <option key={s} value={s}>{s}</option>)}
                   </select>
                   <button 
                     onClick={(e) => { e.stopPropagation(); setViewRoom(room); }}
                     className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition"
                     title="View Details"
                    >
                     <Eye size={18} />
                   </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const CustomersView = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Customers</h1>
        <button 
          onClick={() => setIsAddCustomerOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-indigo-500/30"
        >
          <Plus size={18} /> Add Customer
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Loyalty Points</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900 dark:text-white flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 text-xs font-bold">
                      {c.name.charAt(0)}
                    </div>
                    {c.name}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span>{c.email}</span>
                      <span className="text-xs text-slate-400">{c.phone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 px-2 py-1 rounded-md font-bold text-xs">{c.loyaltyPoints} pts</span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-500">{c.joinedDate}</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-medium text-xs">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const BookingsView = () => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredBookings = bookings.filter(b => 
      b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.roomNumber.includes(searchTerm)
    );

    return (
      <div className="space-y-6 animate-fade-in">
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Bookings</h1>
          <button 
            onClick={() => setIsAddBookingOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-indigo-500/30"
          >
            <Plus size={18} /> New Booking
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={18} className="text-slate-400" />
            </div>
            <input
                type="text"
                className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl leading-5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Search guest or room number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-4">Guest</th>
                  <th className="px-6 py-4">Room</th>
                  <th className="px-6 py-4">Check In</th>
                  <th className="px-6 py-4">Check Out</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredBookings.length > 0 ? filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{b.customerName}</td>
                    <td className="px-6 py-4">
                      <span className="block text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wide">{b.roomType}</span>
                      <span className="font-mono text-slate-700 dark:text-slate-300">#{b.roomNumber}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-500">{b.checkIn}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-500">{b.checkOut}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold border ${
                         b.status === BookingStatus.CONFIRMED ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400' : 
                         b.status === BookingStatus.CHECKED_IN ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400' : 
                         b.status === BookingStatus.CANCELLED ? 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400' :
                         'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900 dark:text-white">${b.totalPrice}</td>
                    <td className="px-6 py-4 text-center">
                        <button 
                            onClick={() => requestDeleteBooking(b.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition"
                            title="Delete Booking"
                        >
                            <Trash2 size={16} />
                        </button>
                    </td>
                  </tr>
                )) : (
                    <tr>
                        <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                            No bookings found matching "{searchTerm}"
                        </td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };
  
  // Render Logic
  if (currentView === 'landing') {
      return (
        <LandingPage 
            onNavigateLogin={() => setCurrentView('login')} 
            rooms={rooms}
            onPublicBooking={handlePublicBooking}
        />
      );
  }

  if (currentView === 'login') {
      return <LoginPage onLogin={handleLogin} onBack={() => setCurrentView('landing')} />;
  }

  return (
    <div className={`flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden transition-colors duration-200`}>
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen}
        theme={theme}
        setTheme={setTheme}
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <div className="md:hidden bg-white dark:bg-slate-900 p-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold">N</div>
            <span className="font-bold text-lg text-slate-900 dark:text-white">Nexus</span>
          </div>
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
            <Menu size={24} />
          </button>
        </div>

        {/* Main Content Scroll Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto pb-10">
            {activeTab === 'dashboard' && <DashboardView />}
            {activeTab === 'rooms' && <RoomsView />}
            {activeTab === 'bookings' && <BookingsView />}
            {activeTab === 'customers' && <CustomersView />}
            {activeTab === 'users' && currentUser?.role === Role.ADMIN && <UsersView />}
          </div>
        </main>
      </div>

      {/* --- MODALS --- */}

      {/* Add Room Modal */}
      <Modal isOpen={isAddRoomOpen} onClose={() => setIsAddRoomOpen(false)} title="Add New Room">
        <AddRoomForm onAdd={handleAddRoom} />
      </Modal>

      {/* Add Customer Modal */}
      <Modal isOpen={isAddCustomerOpen} onClose={() => setIsAddCustomerOpen(false)} title="Add New Customer">
        <AddCustomerForm onAdd={handleAddCustomer} />
      </Modal>

      {/* Add User Modal */}
      <Modal isOpen={isAddUserOpen} onClose={() => setIsAddUserOpen(false)} title="Create System User">
        <AddUserForm onAdd={handleAddUser} />
      </Modal>

      {/* Add Booking Modal */}
      <Modal isOpen={isAddBookingOpen} onClose={() => { setIsAddBookingOpen(false); setPreSelectedRoom(null); }} title={preSelectedRoom ? `Book Room ${preSelectedRoom.number}` : "New Booking"}>
        <AddBookingForm 
          rooms={rooms} 
          customers={customers} 
          onAdd={handleAddBooking}
          preSelectedRoom={preSelectedRoom}
        />
      </Modal>
      
      {/* View Room Details Modal */}
      <Modal isOpen={!!viewRoom} onClose={() => setViewRoom(null)} title={viewRoom ? `Room ${viewRoom.number} Details` : ''} maxWidth="max-w-2xl">
        {viewRoom && (
            <div className="space-y-6">
                <div className="h-64 rounded-xl overflow-hidden">
                    <img src={viewRoom.imageUrl} alt={viewRoom.type} className="w-full h-full object-cover" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                     <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Type</p>
                        <p className="font-semibold text-slate-900 dark:text-white">{viewRoom.type}</p>
                     </div>
                     <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Status</p>
                        <p className={`font-semibold ${
                            viewRoom.status === RoomStatus.AVAILABLE ? 'text-emerald-600 dark:text-emerald-400' :
                            viewRoom.status === RoomStatus.BOOKED ? 'text-rose-600 dark:text-rose-400' :
                            'text-amber-600 dark:text-amber-400'
                        }`}>{viewRoom.status}</p>
                     </div>
                     <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Price</p>
                        <p className="font-semibold text-slate-900 dark:text-white">${viewRoom.price} / night</p>
                     </div>
                     <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">ID</p>
                        <p className="font-mono text-slate-900 dark:text-white truncate">{viewRoom.id}</p>
                     </div>
                </div>
                <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white mb-2">Description</h4>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{viewRoom.description}</p>
                </div>
                <div>
                    <h4 className="font-semibold text-slate-900 dark:text-white mb-2">Amenities</h4>
                    <div className="flex flex-wrap gap-2">
                        {viewRoom.amenities.map((item, idx) => (
                            <span key={idx} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm font-medium">
                                {item}
                            </span>
                        ))}
                    </div>
                </div>
                
                {/* Book Now Button */}
                {viewRoom.status === RoomStatus.AVAILABLE && (
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                        <button 
                            onClick={() => handleBookFromRoom(viewRoom)}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition shadow-lg shadow-indigo-500/25"
                        >
                            Book This Room Now
                        </button>
                    </div>
                )}
            </div>
        )}
      </Modal>
      
      {/* Confirmation Modal */}
      <ConfirmationModal 
        isOpen={confirmAction.isOpen}
        onClose={() => setConfirmAction(prev => ({ ...prev, isOpen: false }))}
        title={confirmAction.title}
        message={confirmAction.message}
        onConfirm={confirmAction.onConfirm}
      />
    </div>
  );
}

// --- Form Components ---

const AddUserForm = ({ onAdd }: { onAdd: (u: User) => void }) => {
    const [formData, setFormData] = useState<Partial<User>>({
        username: '',
        name: '',
        password: '',
        role: Role.STAFF
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAdd({
            id: Math.random().toString(36).substr(2, 9),
            username: formData.username!,
            name: formData.name!,
            password: formData.password!,
            role: formData.role as Role
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                <input 
                    type="text" required
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username</label>
                <input 
                    type="text" required
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    value={formData.username}
                    onChange={e => setFormData({ ...formData, username: e.target.value })}
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <input 
                    type="password" required
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Role</label>
                <select 
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    value={formData.role}
                    onChange={e => setFormData({ ...formData, role: e.target.value as Role })}
                >
                    <option value={Role.ADMIN}>Admin</option>
                    <option value={Role.STAFF}>Staff</option>
                </select>
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition">Create User</button>
        </form>
    );
};

const AddRoomForm = ({ onAdd }: { onAdd: (r: Room) => void }) => {
  const [formData, setFormData] = useState<Partial<Room>>({
    type: RoomType.SINGLE,
    status: RoomStatus.AVAILABLE,
    price: 100,
    number: '',
    description: '',
    amenities: [],
  });
  const [loadingAi, setLoadingAi] = useState(false);

  const handleAiGenerate = async () => {
    setLoadingAi(true);
    const details = await generateRoomDetails(formData.type as RoomType);
    setFormData(prev => ({ 
        ...prev, 
        description: details.description,
        amenities: details.amenities 
    }));
    setLoadingAi(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.number || !formData.price) return;
    
    onAdd({
      id: Math.random().toString(36).substr(2, 9),
      number: formData.number,
      type: formData.type as RoomType,
      status: formData.status as RoomStatus,
      price: Number(formData.price),
      description: formData.description || 'Standard room.',
      amenities: formData.amenities?.length ? formData.amenities : ['Wi-Fi', 'TV'],
      imageUrl: `https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=600&q=80`, // Fallback reliable image
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Room Number</label>
        <input 
          type="text" 
          required
          className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          value={formData.number}
          onChange={e => setFormData({ ...formData, number: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Type</label>
          <select 
            className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            value={formData.type}
            onChange={e => setFormData({ ...formData, type: e.target.value as RoomType })}
          >
            {Object.values(RoomType).map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Price ($)</label>
          <input 
            type="number" 
            required
            className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            value={formData.price}
            onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
          />
        </div>
      </div>
      <div>
        <div className="flex justify-between items-end mb-1">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description & Amenities</label>
          <button 
            type="button" 
            onClick={handleAiGenerate}
            disabled={loadingAi}
            className="text-xs flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-semibold"
          >
            <Sparkles size={12} />
            {loadingAi ? 'Generating...' : 'Auto-Fill with AI'}
          </button>
        </div>
        <textarea 
          rows={3}
          className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
          value={formData.description}
          onChange={e => setFormData({ ...formData, description: e.target.value })}
          placeholder="Description will appear here..."
        />
        {formData.amenities && formData.amenities.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
                {formData.amenities.map((a, i) => (
                    <span key={i} className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-full">{a}</span>
                ))}
            </div>
        )}
      </div>
      <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition">Create Room</button>
    </form>
  );
};

const AddCustomerForm = ({ onAdd }: { onAdd: (c: Customer) => void }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      loyaltyPoints: 0,
      joinedDate: new Date().toISOString().split('T')[0],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input 
        placeholder="Full Name" required 
        className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400"
        value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
      />
      <input 
        type="email" placeholder="Email" required 
        className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400"
        value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} 
      />
      <input 
        placeholder="Phone" required 
        className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400"
        value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} 
      />
      <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition">Add Customer</button>
    </form>
  );
};

const AddBookingForm = ({ rooms, customers, onAdd, preSelectedRoom }: { rooms: Room[], customers: Customer[], onAdd: (b: Booking, c?: Customer) => void, preSelectedRoom?: Room | null }) => {
  const [step, setStep] = useState(1);
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  
  // Existing Customer ID
  const [customerId, setCustomerId] = useState('');
  
  // New Customer Details
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  const [roomType, setRoomType] = useState<RoomType>(preSelectedRoom ? preSelectedRoom.type : RoomType.SINGLE);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  
  // Payment State
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // Filtering Logic
  const availableRooms = rooms.filter(
    r => r.type === roomType && r.status === RoomStatus.AVAILABLE
  );
  
  const selectedRoom = preSelectedRoom && availableRooms.find(r => r.id === preSelectedRoom.id) 
      ? preSelectedRoom 
      : (availableRooms.length > 0 ? availableRooms[0] : null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
        setStep(2);
        return;
    }
    
    if (!selectedRoom) return;

    // Handle user
    let finalCustomerId = customerId;
    let finalCustomerName = '';
    let newCustomerObj: Customer | undefined = undefined;

    if (isNewCustomer) {
        finalCustomerId = Math.random().toString(36).substr(2, 9);
        finalCustomerName = newCustomerName;
        newCustomerObj = {
            id: finalCustomerId,
            name: newCustomerName,
            email: newCustomerEmail,
            phone: newCustomerPhone,
            loyaltyPoints: 0,
            joinedDate: new Date().toISOString().split('T')[0]
        };
    } else {
        const cust = customers.find(c => c.id === customerId);
        if (!cust) return;
        finalCustomerName = cust.name;
    }
    
    onAdd({
      id: Math.random().toString(36).substr(2, 9),
      roomId: selectedRoom.id,
      customerId: finalCustomerId,
      customerName: finalCustomerName,
      roomNumber: selectedRoom.number,
      roomType: selectedRoom.type,
      checkIn,
      checkOut,
      status: BookingStatus.CONFIRMED,
      totalPrice: selectedRoom.price * 2, // Dummy duration calc (2 days fixed for demo)
    }, newCustomerObj);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {step === 1 && (
          <>
             {/* Guest Details Section */}
             <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Guest Details</label>
                    <button 
                        type="button"
                        onClick={() => setIsNewCustomer(!isNewCustomer)}
                        className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
                    >
                        {isNewCustomer ? 'Select Existing Guest' : 'Enter New Guest'}
                    </button>
                </div>

                {isNewCustomer ? (
                    <div className="space-y-3 animate-fade-in">
                        <input 
                            placeholder="Full Name" required 
                            className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                            value={newCustomerName} onChange={e => setNewCustomerName(e.target.value)} 
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <input 
                                type="email" placeholder="Email" required 
                                className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                value={newCustomerEmail} onChange={e => setNewCustomerEmail(e.target.value)} 
                            />
                            <input 
                                placeholder="Phone" required 
                                className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                                value={newCustomerPhone} onChange={e => setNewCustomerPhone(e.target.value)} 
                            />
                        </div>
                    </div>
                ) : (
                    <select 
                        required
                        className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        value={customerId}
                        onChange={e => setCustomerId(e.target.value)}
                    >
                        <option value="">Select Registered Guest</option>
                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                )}
             </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Check In</label>
                <input type="date" required className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white" value={checkIn} onChange={e => setCheckIn(e.target.value)} />
                </div>
                <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Check Out</label>
                <input type="date" required className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white" value={checkOut} onChange={e => setCheckOut(e.target.value)} />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Room Type</label>
                <select 
                className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white disabled:opacity-60"
                value={roomType}
                onChange={e => setRoomType(e.target.value as RoomType)}
                disabled={!!preSelectedRoom} // Lock type if room pre-selected
                >
                {Object.values(RoomType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
            </div>

            <div className={`p-3 rounded-lg border text-sm ${selectedRoom ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-400'}`}>
                {selectedRoom 
                ? `✓ Available: Room ${selectedRoom.number} ($${selectedRoom.price}/night)` 
                : '✗ No available rooms of this type'}
            </div>

            <button 
                type="submit" 
                disabled={!selectedRoom || (!customerId && !newCustomerName) || !checkIn || !checkOut}
                className="w-full bg-indigo-600 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
            >
                Proceed to Payment
            </button>
          </>
      )}

      {step === 2 && (
          <div className="space-y-4 animate-fade-in">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 mb-4">
                  <h4 className="font-semibold text-slate-900 dark:text-white mb-2">Booking Summary</h4>
                  <div className="text-sm text-slate-600 dark:text-slate-400 flex justify-between">
                      <span>Room {selectedRoom?.number} ({selectedRoom?.type})</span>
                      <span className="font-medium text-slate-900 dark:text-white">${selectedRoom?.price}/night</span>
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {checkIn} to {checkOut}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">
                      Guest: {isNewCustomer ? newCustomerName : customers.find(c => c.id === customerId)?.name}
                  </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Cardholder Name</label>
                <input 
                    type="text" required
                    placeholder="John Doe"
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    value={cardName}
                    onChange={e => setCardName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Card Number</label>
                <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" required
                        placeholder="0000 0000 0000 0000"
                        className="w-full pl-10 p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        value={cardNumber}
                        onChange={e => setCardNumber(e.target.value)}
                    />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Expiry</label>
                    <input 
                        type="text" required
                        placeholder="MM/YY"
                        className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        value={expiry}
                        onChange={e => setExpiry(e.target.value)}
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">CVV</label>
                    <input 
                        type="text" required
                        placeholder="123"
                        className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                        value={cvv}
                        onChange={e => setCvv(e.target.value)}
                    />
                 </div>
              </div>

              <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg font-medium transition"
                  >
                    Back
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
                  >
                    Pay & Confirm
                  </button>
              </div>
          </div>
      )}
    </form>
  );
};

export default App;
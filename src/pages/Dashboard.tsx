import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    DumbbellIcon,
    User,
    Mail,
    Phone,
    Crown,
    LogOut,
    ChevronRight,
    Calendar,
    Dumbbell,
    Trophy,
    Flame,
    Settings,
    Bell,
    Users,
    Clock,
    CheckCircle2,
    XCircle,
    MapPin,
    CreditCard,
    Loader2,
    Star,
    X,
    Video,
    UploadCloud,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchTourBookings, fetchMemberships, updateBookingStatus, fetchPricingPlans, submitTourBooking, uploadSiteMedia } from '../services/api';

export const Dashboard = () => {
    const { user, profile, signOut, updateProfile } = useAuth();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(profile?.full_name || '');
    const [editPhone, setEditPhone] = useState(profile?.phone || '');
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'members'>('overview');
    const [activePanel, setActivePanel] = useState<'classes' | 'plans' | 'tour' | 'media' | null>(null);

    // Bookings, Members & Plans data
    const [bookings, setBookings] = useState<any[]>([]);
    const [members, setMembers] = useState<any[]>([]);
    const [plans, setPlans] = useState<any[]>([]);
    const [loadingData, setLoadingData] = useState(false);

    // Tour form
    const [tourForm, setTourForm] = useState({ name: '', email: '', phone: '', preferred_date: '', preferred_time: '' });
    const [tourSubmitting, setTourSubmitting] = useState(false);
    const [tourSuccess, setTourSuccess] = useState(false);

    // Media upload form
    const [mediaForm, setMediaForm] = useState({ section_key: '', title: '' });
    const [mediaFile, setMediaFile] = useState<File | null>(null);
    const [mediaSubmitting, setMediaSubmitting] = useState(false);
    const [mediaSuccess, setMediaSuccess] = useState(false);
    const [mediaError, setMediaError] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoadingData(true);
        try {
            const [bookingsRes, membersRes, plansRes]: any[] = await Promise.all([
                fetchTourBookings().catch(() => ({ data: [] })),
                fetchMemberships().catch(() => ({ data: [] })),
                fetchPricingPlans().catch(() => ({ data: [] })),
            ]);
            setBookings(bookingsRes?.data || []);
            setMembers(membersRes?.data || []);
            setPlans(plansRes?.data || []);
        } catch (err) {
            console.error('Error loading dashboard data:', err);
        } finally {
            setLoadingData(false);
        }
    };

    const handleSignOut = async () => {
        await signOut();
        navigate('/');
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        await updateProfile({
            full_name: editName,
            phone: editPhone,
        });
        setSaving(false);
        setIsEditing(false);
    };

    const handleUpdateBookingStatus = async (id: number, status: string) => {
        try {
            await updateBookingStatus(id, status);
            setBookings((prev) =>
                prev.map((b) => (b.id === id ? { ...b, status } : b))
            );
        } catch (err) {
            console.error('Error updating booking:', err);
        }
    };

    const handleTourSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setTourSubmitting(true);
        try {
            await submitTourBooking(tourForm);
            setTourSuccess(true);
            setTourForm({ name: '', email: '', phone: '', preferred_date: '', preferred_time: '' });
            loadData();
        } catch (err) {
            console.error('Tour booking error:', err);
        } finally {
            setTourSubmitting(false);
        }
    };

    const handleMediaSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!mediaFile || !mediaForm.section_key) return;

        setMediaSubmitting(true);
        setMediaError('');
        try {
            const formData = new FormData();
            formData.append('section_key', mediaForm.section_key);
            formData.append('title', mediaForm.title);
            formData.append('video', mediaFile);

            await uploadSiteMedia(formData);
            setMediaSuccess(true);
            setMediaForm({ section_key: '', title: '' });
            setMediaFile(null);

            // Reload page or trigger a context update to fetch new media
            // window.location.reload(); 
        } catch (err: any) {
            console.error('Media upload error:', err);
            // Use the enhanced error message from the API interceptor
            const errorMessage = err?.apiMessage || err?.response?.data?.message || err?.message || 'Failed to upload video. Please try again.';
            setMediaError(errorMessage);
        } finally {
            setMediaSubmitting(false);
        }
    };

    const togglePanel = (panel: 'classes' | 'plans' | 'tour' | 'media') => {
        setActivePanel(prev => prev === panel ? null : panel);
        setTourSuccess(false);
        setMediaSuccess(false);
    };

    const getPlanBadge = (plan: string) => {
        switch (plan) {
            case 'elite':
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-600 text-white">
                        <Crown size={12} className="mr-1" /> ELITE
                    </span>
                );
            case 'performance':
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-500 border border-amber-500/30">
                        <Trophy size={12} className="mr-1" /> PERFORMANCE
                    </span>
                );
            case 'fitness':
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gray-700 text-gray-300">
                        <Dumbbell size={12} className="mr-1" /> FITNESS
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gray-800 text-gray-500 border border-gray-700">
                        NO PLAN
                    </span>
                );
        }
    };

    const getStatusBadge = (status: string) => {
        const styles: Record<string, string> = {
            active: 'text-green-400',
            confirmed: 'text-green-400',
            completed: 'text-blue-400',
            pending: 'text-yellow-400',
            cancelled: 'text-red-400',
        };
        return (
            <span className={`${styles[status] || 'text-gray-500'} text-sm font-medium capitalize`}>
                ● {status}
            </span>
        );
    };

    const quickActions = [
        {
            id: 'classes' as const,
            icon: <Calendar className="h-6 w-6 text-amber-500" />,
            title: 'Book a Class',
            description: 'Reserve your spot in group classes',
        },
        {
            id: 'plans' as const,
            icon: <Dumbbell className="h-6 w-6 text-amber-500" />,
            title: 'View Plans',
            description: 'Explore membership options',
        },
        {
            id: 'tour' as const,
            icon: <Flame className="h-6 w-6 text-amber-500" />,
            title: 'Schedule Tour',
            description: 'Visit our world-class facility',
        },
        {
            id: 'media' as const,
            icon: <Video className="h-6 w-6 text-amber-500" />,
            title: 'Manage Media',
            description: 'Update site videos',
        },
    ];

    const classSchedule = [
        { day: 'Monday', time: '6:00 AM', name: 'HIIT Blast', instructor: 'Coach Marcus', spots: 8, total: 20, intensity: 'High' },
        { day: 'Monday', time: '7:30 PM', name: 'Strength & Tone', instructor: 'Coach Zara', spots: 14, total: 20, intensity: 'Medium' },
        { day: 'Tuesday', time: '6:00 AM', name: 'Boxing Fundamentals', instructor: 'Coach Ray', spots: 5, total: 15, intensity: 'High' },
        { day: 'Wednesday', time: '12:00 PM', name: 'Core & Flex', instructor: 'Coach Lena', spots: 10, total: 20, intensity: 'Low' },
        { day: 'Wednesday', time: '6:30 PM', name: 'MBX Power Hour', instructor: 'Coach Marcus', spots: 3, total: 20, intensity: 'High' },
        { day: 'Thursday', time: '7:00 AM', name: 'Cardio Endurance', instructor: 'Coach Ray', spots: 12, total: 20, intensity: 'Medium' },
        { day: 'Friday', time: '6:00 AM', name: 'Full Body Burn', instructor: 'Coach Zara', spots: 0, total: 20, intensity: 'High' },
        { day: 'Saturday', time: '9:00 AM', name: 'Weekend Warrior', instructor: 'Coach Lena', spots: 6, total: 25, intensity: 'Medium' },
        { day: 'Sunday', time: '10:00 AM', name: 'Recovery & Yoga', instructor: 'Coach Zara', spots: 15, total: 20, intensity: 'Low' },
    ];

    const intensityColor = (level: string) => ({
        High: 'text-red-400 bg-red-500/10 border-red-500/20',
        Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
        Low: 'text-green-400 bg-green-500/10 border-green-500/20',
    }[level] || 'text-gray-400');

    const tabs = [
        { id: 'overview' as const, label: 'Overview', icon: <Dumbbell size={16} /> },
        { id: 'bookings' as const, label: `Tour Bookings (${bookings.length})`, icon: <Calendar size={16} /> },
        { id: 'members' as const, label: `Members (${members.length})`, icon: <Users size={16} /> },
    ];

    return (
        <div className="min-h-screen bg-black text-white">
            {/* Dashboard Header */}
            <header className="bg-gray-950 border-b border-gray-800 sticky top-0 z-50">
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                    <Link to="/" className="flex items-center group">
                        <DumbbellIcon className="h-8 w-8 text-amber-500 group-hover:rotate-12 transition-transform" />
                        <span className="ml-2 text-xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
                            MBX FITNESS
                        </span>
                    </Link>
                    <div className="flex items-center space-x-4">
                        <button className="text-gray-400 hover:text-amber-500 transition-colors relative">
                            <Bell size={20} />
                            {bookings.filter((b) => b.status === 'pending').length > 0 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 rounded-full text-[10px] font-bold flex items-center justify-center text-black">
                                    {bookings.filter((b) => b.status === 'pending').length}
                                </span>
                            )}
                        </button>
                        <button
                            onClick={handleSignOut}
                            className="flex items-center text-gray-400 hover:text-red-400 transition-colors text-sm"
                        >
                            <LogOut size={18} className="mr-1" />
                            <span className="hidden sm:inline">Sign Out</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8">
                {/* Welcome Section */}
                <div className="mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold mb-2">
                        Welcome back,{' '}
                        <span className="bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
                            {profile?.full_name || user?.email?.split('@')[0] || 'Member'}
                        </span>
                        ! 💪
                    </h1>
                    <p className="text-gray-400">Here's your fitness journey overview</p>
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap ${activeTab === tab.id
                                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/20'
                                : 'bg-gray-900 text-gray-400 border border-gray-800 hover:border-amber-500/30 hover:text-gray-200'
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Profile Card */}
                        <div className="lg:col-span-1">
                            <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
                                <div className="bg-gradient-to-r from-amber-500/20 to-orange-600/20 p-6 text-center border-b border-gray-800">
                                    <div className="w-20 h-20 bg-gradient-to-r from-amber-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                                        {(profile?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
                                    </div>
                                    <h2 className="text-lg font-bold text-white">
                                        {profile?.full_name || 'Member'}
                                    </h2>
                                    <p className="text-gray-400 text-sm mb-3">{user?.email}</p>
                                    <div className="flex items-center justify-center gap-3">
                                        {getPlanBadge(profile?.membership_plan || 'none')}
                                        {getStatusBadge(profile?.membership_status || 'inactive')}
                                    </div>
                                </div>
                                <div className="p-6">
                                    {isEditing ? (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-gray-400 text-sm mb-1">Full Name</label>
                                                <input
                                                    type="text"
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-gray-400 text-sm mb-1">Phone</label>
                                                <input
                                                    type="tel"
                                                    value={editPhone}
                                                    onChange={(e) => setEditPhone(e.target.value)}
                                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500"
                                                    placeholder="0784230641"
                                                />
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={handleSaveProfile}
                                                    disabled={saving}
                                                    className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 text-white py-2 rounded-lg text-sm font-bold uppercase hover:from-amber-600 hover:to-orange-700 transition-all disabled:opacity-50"
                                                >
                                                    {saving ? 'Saving...' : 'Save'}
                                                </button>
                                                <button
                                                    onClick={() => setIsEditing(false)}
                                                    className="flex-1 bg-gray-800 text-gray-300 py-2 rounded-lg text-sm font-bold uppercase hover:bg-gray-700 transition-all"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            <div className="flex items-center text-gray-300">
                                                <Mail size={16} className="text-gray-500 mr-3" />
                                                <span className="text-sm truncate">{user?.email}</span>
                                            </div>
                                            {profile?.phone && (
                                                <div className="flex items-center text-gray-300">
                                                    <Phone size={16} className="text-gray-500 mr-3" />
                                                    <span className="text-sm">{profile.phone}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center text-gray-300">
                                                <Calendar size={16} className="text-gray-500 mr-3" />
                                                <span className="text-sm">
                                                    Member since{' '}
                                                    {new Date(user?.created_at || '').toLocaleDateString('en-US', {
                                                        month: 'long',
                                                        year: 'numeric',
                                                    })}
                                                </span>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    setEditName(profile?.full_name || '');
                                                    setEditPhone(profile?.phone || '');
                                                    setIsEditing(true);
                                                }}
                                                className="w-full mt-4 flex items-center justify-center bg-gray-800 text-gray-300 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-700 hover:text-white transition-all"
                                            >
                                                <Settings size={16} className="mr-2" />
                                                Edit Profile
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Stats Summary */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {[
                                    { label: 'Tour Bookings', value: bookings.length.toString(), sublabel: 'Total', color: 'from-amber-500 to-orange-600', tab: 'bookings' },
                                    { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length.toString(), sublabel: 'Awaiting', color: 'from-yellow-400 to-yellow-600', tab: 'bookings' },
                                    { label: 'Members', value: members.length.toString(), sublabel: 'Registered', color: 'from-green-400 to-emerald-600', tab: 'members' },
                                    { label: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length.toString(), sublabel: 'Bookings', color: 'from-blue-400 to-blue-600', tab: 'bookings' },
                                ].map((stat, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setActiveTab(stat.tab as any)}
                                        className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center hover:border-amber-500/30 transition-colors w-full focus:outline-none"
                                    >
                                        <p className={`text-2xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                                            {loadingData ? '...' : stat.value}
                                        </p>
                                        <p className="text-white text-sm font-medium mt-1">{stat.label}</p>
                                        <p className="text-gray-500 text-xs">{stat.sublabel}</p>
                                    </button>
                                ))}
                            </div>

                            {/* Quick Actions */}
                            <div>
                                <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                    {quickActions.map((action) => (
                                        <button
                                            key={action.id}
                                            onClick={() => togglePanel(action.id)}
                                            className={`bg-gray-900 border rounded-xl p-5 text-left transition-all group ${activePanel === action.id
                                                ? 'border-amber-500 shadow-lg shadow-amber-500/10'
                                                : 'border-gray-800 hover:border-amber-500/30'
                                                }`}
                                        >
                                            <div className="mb-3">{action.icon}</div>
                                            <h4 className="text-white font-bold text-sm mb-1 group-hover:text-amber-500 transition-colors">
                                                {action.title}
                                            </h4>
                                            <p className="text-gray-500 text-xs">{action.description}</p>
                                            <ChevronRight
                                                size={16}
                                                className={`mt-2 transition-all ${activePanel === action.id
                                                    ? 'text-amber-500 rotate-90'
                                                    : 'text-gray-600 group-hover:text-amber-500 group-hover:translate-x-1'
                                                    }`}
                                            />
                                        </button>
                                    ))}
                                </div>

                                {/* ── Book a Class Panel ── */}
                                {activePanel === 'classes' && (
                                    <div className="mt-4 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                                            <div>
                                                <h4 className="text-white font-bold text-base">Weekly Class Schedule</h4>
                                                <p className="text-gray-500 text-xs mt-0.5">Contact the front desk to reserve your spot</p>
                                            </div>
                                            <button onClick={() => setActivePanel(null)} className="text-gray-500 hover:text-white transition-colors"><X size={18} /></button>
                                        </div>
                                        <div className="divide-y divide-gray-800">
                                            {classSchedule.map((cls, i) => (
                                                <div key={i} className="flex items-center justify-between px-6 py-4 hover:bg-gray-800/40 transition-colors">
                                                    <div className="flex items-center gap-4">
                                                        <div className="text-center w-20 flex-shrink-0">
                                                            <p className="text-amber-500 text-xs font-bold uppercase">{cls.day}</p>
                                                            <p className="text-white text-sm font-medium">{cls.time}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-white font-bold text-sm">{cls.name}</p>
                                                            <p className="text-gray-500 text-xs flex items-center gap-1"><User size={11} /> {cls.instructor}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3 flex-shrink-0">
                                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${intensityColor(cls.intensity)}`}>{cls.intensity}</span>
                                                        <div className="text-right">
                                                            <p className={`text-sm font-bold ${cls.spots === 0 ? 'text-red-400' : 'text-green-400'}`}>
                                                                {cls.spots === 0 ? 'Full' : `${cls.spots} left`}
                                                            </p>
                                                            <p className="text-gray-600 text-xs">{cls.total} spots</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="px-6 py-4 border-t border-gray-800 bg-gray-950">
                                            <p className="text-gray-500 text-xs text-center">📞 Call <span className="text-amber-500 font-medium">0784230641</span> or visit the front desk to book your spot</p>
                                        </div>
                                    </div>
                                )}

                                {/* ── View Plans Panel ── */}
                                {activePanel === 'plans' && (
                                    <div className="mt-4 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                                            <div>
                                                <h4 className="text-white font-bold text-base">Membership Plans</h4>
                                                <p className="text-gray-500 text-xs mt-0.5">Choose the plan that fits your goals</p>
                                            </div>
                                            <button onClick={() => setActivePanel(null)} className="text-gray-500 hover:text-white transition-colors"><X size={18} /></button>
                                        </div>
                                        {loadingData ? (
                                            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 text-amber-500 animate-spin" /></div>
                                        ) : plans.length === 0 ? (
                                            <div className="py-12 text-center text-gray-500">No plans available right now.</div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6">
                                                {plans.map((plan: any) => (
                                                    <div key={plan.id} className={`relative rounded-xl border p-5 flex flex-col ${plan.is_popular
                                                        ? 'border-amber-500 bg-gradient-to-b from-amber-500/10 to-transparent'
                                                        : 'border-gray-700 bg-gray-800/50'
                                                        }`}>
                                                        {plan.is_popular && (
                                                            <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-orange-600 text-black text-xs font-black px-3 py-1 rounded-full flex items-center gap-1">
                                                                <Star size={10} fill="black" /> POPULAR
                                                            </span>
                                                        )}
                                                        <h5 className="text-white font-black text-base uppercase tracking-wide">{plan.name}</h5>
                                                        <p className="text-gray-400 text-xs mt-1 mb-4">{plan.description}</p>
                                                        <div className="mb-4">
                                                            <span className="text-3xl font-black text-white">${plan.price}</span>
                                                            <span className="text-gray-500 text-sm">/{plan.period}</span>
                                                        </div>
                                                        <ul className="space-y-2 mb-5 flex-1">
                                                            {(plan.features || []).map((f: string, fi: number) => (
                                                                <li key={fi} className="flex items-start gap-2 text-gray-300 text-xs">
                                                                    <CheckCircle2 size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />{f}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                        <a href="/#pricing" className={`block text-center py-2 rounded-lg text-sm font-bold uppercase transition-all ${plan.is_popular
                                                            ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:from-amber-600 hover:to-orange-700'
                                                            : 'bg-gray-700 text-white hover:bg-gray-600'
                                                            }`}>{plan.button_text || 'Get Started'}</a>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* ── Schedule Tour Panel ── */}
                                {activePanel === 'tour' && (
                                    <div className="mt-4 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                                            <div>
                                                <h4 className="text-white font-bold text-base">Schedule a Facility Tour</h4>
                                                <p className="text-gray-500 text-xs mt-0.5">We'll confirm your appointment within 24 hours</p>
                                            </div>
                                            <button onClick={() => setActivePanel(null)} className="text-gray-500 hover:text-white transition-colors"><X size={18} /></button>
                                        </div>
                                        <div className="p-6">
                                            {tourSuccess ? (
                                                <div className="text-center py-8">
                                                    <CheckCircle2 className="h-14 w-14 text-green-400 mx-auto mb-4" />
                                                    <h5 className="text-white font-bold text-lg mb-2">Tour Booked!</h5>
                                                    <p className="text-gray-400 text-sm mb-5">We'll reach out shortly to confirm your visit.</p>
                                                    <button onClick={() => setTourSuccess(false)} className="text-amber-500 text-sm hover:text-amber-400 transition-colors">Book another →</button>
                                                </div>
                                            ) : (
                                                <form onSubmit={handleTourSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    {[
                                                        { label: 'Full Name', field: 'name', type: 'text', placeholder: 'John Smith', required: true, span: false },
                                                        { label: 'Email Address', field: 'email', type: 'email', placeholder: 'john@example.com', required: true, span: false },
                                                        { label: 'Phone (optional)', field: 'phone', type: 'tel', placeholder: '0784230641', required: false, span: false },
                                                        { label: 'Preferred Date', field: 'preferred_date', type: 'date', placeholder: '', required: false, span: false },
                                                    ].map(({ label, field, type, placeholder, required }) => (
                                                        <div key={field}>
                                                            <label className="block text-gray-400 text-xs mb-1">{label}</label>
                                                            <input
                                                                type={type}
                                                                required={required}
                                                                placeholder={placeholder}
                                                                value={(tourForm as any)[field]}
                                                                onChange={e => setTourForm(prev => ({ ...prev, [field]: e.target.value }))}
                                                                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500 transition-colors"
                                                            />
                                                        </div>
                                                    ))}
                                                    <div>
                                                        <label className="block text-gray-400 text-xs mb-1">Preferred Time</label>
                                                        <select
                                                            value={tourForm.preferred_time}
                                                            onChange={e => setTourForm(prev => ({ ...prev, preferred_time: e.target.value }))}
                                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500 transition-colors"
                                                        >
                                                            <option value="">Select a time</option>
                                                            {['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'].map(t => (
                                                                <option key={t} value={t}>{t}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="sm:col-span-2">
                                                        <button
                                                            type="submit"
                                                            disabled={tourSubmitting}
                                                            className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white py-3 rounded-lg text-sm font-bold uppercase tracking-wider hover:from-amber-600 hover:to-orange-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                                        >
                                                            {tourSubmitting ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : <><MapPin size={16} /> Book My Tour</>}
                                                        </button>
                                                    </div>
                                                </form>
                                            )}
                                        </div>
                                        <div className="px-6 py-3 border-t border-gray-800 bg-gray-950 flex items-center gap-2">
                                            <Clock size={13} className="text-gray-500" />
                                            <p className="text-gray-500 text-xs">Tours available Mon–Sat, 9 AM – 5 PM</p>
                                        </div>
                                    </div>
                                )}

                                {/* ── Manage Media Panel ── */}
                                {activePanel === 'media' && (
                                    <div className="mt-4 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                                            <div>
                                                <h4 className="text-white font-bold text-base">Manage Site Media</h4>
                                                <p className="text-gray-500 text-xs mt-0.5">Upload and assign videos to the single-page application</p>
                                            </div>
                                            <button onClick={() => setActivePanel(null)} className="text-gray-500 hover:text-white transition-colors"><X size={18} /></button>
                                        </div>
                                        <div className="p-6">
                                            {mediaSuccess ? (
                                                <div className="text-center py-8">
                                                    <CheckCircle2 className="h-14 w-14 text-green-400 mx-auto mb-4" />
                                                    <h5 className="text-white font-bold text-lg mb-2">Video Uploaded!</h5>
                                                    <p className="text-gray-400 text-sm mb-5">The video is now live on the selected section.</p>
                                                    <button onClick={() => setMediaSuccess(false)} className="text-amber-500 text-sm hover:text-amber-400 transition-colors">Upload another →</button>
                                                </div>
                                            ) : (
                                                <form onSubmit={handleMediaSubmit} className="space-y-4">
                                                    <div>
                                                        <label className="block text-gray-400 text-xs mb-1">Section Assignment</label>
                                                        <select
                                                            required
                                                            value={mediaForm.section_key}
                                                            onChange={e => setMediaForm(prev => ({ ...prev, section_key: e.target.value }))}
                                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500 transition-colors"
                                                        >
                                                            <option value="" disabled>Select where this video plays</option>
                                                            <option value="hero_cinematic">Hero Cinematic Tour</option>
                                                            <option value="premium">Premium</option>
                                                            <option value="discover_excellence">Discover Excellence</option>
                                                            <option value="view_details">View Details</option>
                                                            <option value="book_classic_tour">Book Your Classic Tour</option>
                                                            <option value="watch_cinematic_tour">Watch Cinematic Tour</option>
                                                            <option value="service_1">Service 1: Personal Training</option>
                                                            <option value="service_2">Service 2: Bodybuilding</option>
                                                            <option value="service_3">Service 3: Competition Prep</option>
                                                            <option value="service_4">Service 4: Nutrition Plans</option>
                                                            <option value="service_5">Service 5: 24/7 Access</option>
                                                            <option value="service_6">Service 6: Recovery Zone</option>
                                                        </select>
                                                    </div>

                                                    <div>
                                                        <label className="block text-gray-400 text-xs mb-1">Video Title (Internal)</label>
                                                        <input
                                                            type="text"
                                                            placeholder="e.g. Spring Cinematic Cut"
                                                            value={mediaForm.title}
                                                            onChange={e => setMediaForm(prev => ({ ...prev, title: e.target.value }))}
                                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500 transition-colors"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="block text-gray-400 text-xs mb-1">Video File (MP4/WebM)</label>
                                                        <div className="relative">
                                                            <input
                                                                type="file"
                                                                required
                                                                accept="video/*"
                                                                onChange={e => setMediaFile(e.target.files ? e.target.files[0] : null)}
                                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                            />
                                                            <div className="w-full bg-gray-800 border border-gray-700 border-dashed rounded-lg px-3 py-6 text-center text-sm transition-colors hover:border-amber-500 flex flex-col items-center">
                                                                <UploadCloud className="h-6 w-6 text-gray-500 mb-2" />
                                                                {mediaFile ? (
                                                                    <span className="text-amber-500 font-medium">{mediaFile.name} ({(mediaFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                                                                ) : (
                                                                    <span className="text-gray-400">Click or drag video file here</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <button
                                                        type="submit"
                                                        disabled={mediaSubmitting || !mediaFile || !mediaForm.section_key}
                                                        className="w-full mt-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white py-3 rounded-lg text-sm font-bold uppercase tracking-wider hover:from-amber-600 hover:to-orange-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                                    >
                                                        {mediaSubmitting ? <><Loader2 size={16} className="animate-spin" /> Uploading...</> : <><UploadCloud size={16} /> Upload Video</>}
                                                    </button>
                                                    {mediaError && (
                                                        <p className="text-red-400 text-sm mt-2 text-center">{mediaError}</p>
                                                    )}
                                                </form>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Recent Bookings Preview */}
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-bold text-white">Recent Bookings</h3>
                                    <button
                                        onClick={() => setActiveTab('bookings')}
                                        className="text-amber-500 hover:text-amber-400 text-sm font-medium transition-colors"
                                    >
                                        View All →
                                    </button>
                                </div>
                                {loadingData ? (
                                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center">
                                        <Loader2 className="h-8 w-8 text-amber-500 mx-auto animate-spin" />
                                    </div>
                                ) : bookings.length === 0 ? (
                                    <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center">
                                        <Calendar className="h-12 w-12 text-gray-700 mx-auto mb-3" />
                                        <p className="text-gray-500">No tour bookings yet.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {bookings.slice(0, 3).map((booking) => (
                                            <div
                                                key={booking.id}
                                                className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between hover:border-gray-700 transition-colors"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 bg-amber-500/10 rounded-full flex items-center justify-center">
                                                        <User size={18} className="text-amber-500" />
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-medium text-sm">{booking.name}</p>
                                                        <p className="text-gray-500 text-xs">{booking.email}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    {getStatusBadge(booking.status)}
                                                    <p className="text-gray-600 text-xs mt-1">
                                                        {new Date(booking.created_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Bookings Tab */}
                {activeTab === 'bookings' && (
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold">
                                Tour Bookings
                                <span className="ml-2 text-sm font-normal text-gray-500">
                                    ({bookings.length} total)
                                </span>
                            </h2>
                            <button
                                onClick={loadData}
                                className="text-amber-500 hover:text-amber-400 text-sm font-medium transition-colors"
                            >
                                Refresh
                            </button>
                        </div>

                        {loadingData ? (
                            <div className="flex justify-center py-12">
                                <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
                            </div>
                        ) : bookings.length === 0 ? (
                            <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
                                <Calendar className="h-16 w-16 text-gray-700 mx-auto mb-4" />
                                <h3 className="text-white font-bold text-lg mb-2">No Bookings Yet</h3>
                                <p className="text-gray-500">Tour bookings will appear here when users request a tour.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {bookings.map((booking) => (
                                    <div
                                        key={booking.id}
                                        className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-colors"
                                    >
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div className="flex items-start gap-4">
                                                <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-600 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0">
                                                    {booking.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <h4 className="text-white font-bold text-lg">{booking.name}</h4>
                                                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                                                        <span className="flex items-center text-gray-400 text-sm">
                                                            <Mail size={14} className="mr-1.5 text-gray-500" />
                                                            {booking.email}
                                                        </span>
                                                        {booking.phone && (
                                                            <span className="flex items-center text-gray-400 text-sm">
                                                                <Phone size={14} className="mr-1.5 text-gray-500" />
                                                                {booking.phone}
                                                            </span>
                                                        )}
                                                        {booking.preferred_date && (
                                                            <span className="flex items-center text-gray-400 text-sm">
                                                                <Calendar size={14} className="mr-1.5 text-gray-500" />
                                                                {new Date(booking.preferred_date).toLocaleDateString()}
                                                            </span>
                                                        )}
                                                        {booking.preferred_time && (
                                                            <span className="flex items-center text-gray-400 text-sm">
                                                                <Clock size={14} className="mr-1.5 text-gray-500" />
                                                                {booking.preferred_time}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 ml-16 md:ml-0">
                                                {getStatusBadge(booking.status)}
                                                {booking.status === 'pending' && (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => handleUpdateBookingStatus(booking.id, 'confirmed')}
                                                            className="p-2 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 hover:bg-green-500/20 transition-all"
                                                            title="Confirm"
                                                        >
                                                            <CheckCircle2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateBookingStatus(booking.id, 'cancelled')}
                                                            className="p-2 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 hover:bg-red-500/20 transition-all"
                                                            title="Cancel"
                                                        >
                                                            <XCircle size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-gray-800 flex items-center justify-between">
                                            <span className="text-gray-600 text-xs">
                                                Booking #{booking.id}
                                            </span>
                                            <span className="text-gray-600 text-xs">
                                                {new Date(booking.created_at).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Members Tab */}
                {activeTab === 'members' && (
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold">
                                Registered Members
                                <span className="ml-2 text-sm font-normal text-gray-500">
                                    ({members.length} total)
                                </span>
                            </h2>
                            <button
                                onClick={loadData}
                                className="text-amber-500 hover:text-amber-400 text-sm font-medium transition-colors"
                            >
                                Refresh
                            </button>
                        </div>

                        {loadingData ? (
                            <div className="flex justify-center py-12">
                                <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
                            </div>
                        ) : members.length === 0 ? (
                            <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
                                <Users className="h-16 w-16 text-gray-700 mx-auto mb-4" />
                                <h3 className="text-white font-bold text-lg mb-2">No Members Yet</h3>
                                <p className="text-gray-500">Members will appear here when users sign up for a plan.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-gray-800">
                                            <th className="text-left py-3 px-4 text-gray-400 text-xs font-bold uppercase tracking-wider">Member</th>
                                            <th className="text-left py-3 px-4 text-gray-400 text-xs font-bold uppercase tracking-wider">Contact</th>
                                            <th className="text-left py-3 px-4 text-gray-400 text-xs font-bold uppercase tracking-wider">Plan</th>
                                            <th className="text-left py-3 px-4 text-gray-400 text-xs font-bold uppercase tracking-wider">Status</th>
                                            <th className="text-left py-3 px-4 text-gray-400 text-xs font-bold uppercase tracking-wider">Joined</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-800">
                                        {members.map((member) => (
                                            <tr key={member.id} className="hover:bg-gray-900/50 transition-colors">
                                                <td className="py-4 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 bg-gradient-to-r from-amber-500 to-orange-600 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                                                            {member.full_name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <span className="text-white font-medium text-sm">{member.full_name}</span>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4">
                                                    <p className="text-gray-400 text-sm">{member.email}</p>
                                                    {member.phone && <p className="text-gray-600 text-xs">{member.phone}</p>}
                                                </td>
                                                <td className="py-4 px-4">
                                                    <div className="flex items-center gap-2">
                                                        <CreditCard size={14} className="text-amber-500" />
                                                        <span className="text-white text-sm font-medium">
                                                            {member.plan_name || 'N/A'}
                                                        </span>
                                                        {member.plan_price && (
                                                            <span className="text-gray-500 text-xs">${member.plan_price}/mo</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="py-4 px-4">{getStatusBadge(member.status)}</td>
                                                <td className="py-4 px-4 text-gray-500 text-sm">
                                                    {new Date(member.created_at).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

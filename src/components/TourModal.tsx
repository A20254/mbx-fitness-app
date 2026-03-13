import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Play, Check, Loader2 } from 'lucide-react';
import { submitTourBooking } from '../services/api';

interface TourModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const galleryItems = [
    {
        type: 'image',
        url: '/classic_gym_1_1772834891013.png',
        title: 'The Iron Sanctuary',
        description: 'Precision engineered equipment meeting classic bodybuilding heritage.'
    },
    {
        type: 'image',
        url: '/classic_gym_2_1772834911199.png',
        title: 'Precision Craftsmanship',
        description: 'Every detail designed for those who demand the absolute best.'
    },
    {
        type: 'image',
        url: '/classic_gym_3_1772834930625.png',
        title: 'Skyline Performance',
        description: 'Elite training environment with unparalleled views and atmosphere.'
    }
];

export const TourModal = ({ isOpen, onClose }: TourModalProps) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showBooking, setShowBooking] = useState(false);
    const [showCinematicVideo, setShowCinematicVideo] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        preferred_date: '',
        preferred_time: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
            setShowBooking(false);
            setShowCinematicVideo(false);
            setIsSuccess(false);
        }
    }, [isOpen]);

    const nextSlide = () => {
        setCurrentIndex((prev) => (prev + 1) % galleryItems.length);
    };

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + galleryItems.length) % galleryItems.length);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await submitTourBooking(formData);
            setIsSuccess(true);
            setTimeout(() => {
                onClose();
            }, 3000);
        } catch (err) {
            console.error('Tour booking error:', err);
            alert('Failed to book tour. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300"
                onClick={onClose}
            />

            <div className="relative w-full max-w-6xl aspect-[16/10] md:aspect-[21/9] bg-gray-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10 animate-in zoom-in-95 duration-300">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 z-50 p-2 bg-black/50 backdrop-blur-md rounded-full text-white hover:bg-white hover:text-black transition-all"
                >
                    <X className="h-6 w-6" />
                </button>

                {!showBooking ? (
                    <div className="relative h-full flex flex-col items-center justify-center">
                        {/* Gallery Image */}
                        <div className="absolute inset-0 overflow-hidden">
                            {galleryItems.map((item, index) => (
                                <div
                                    key={index}
                                    className={`absolute inset-0 transition-all duration-1000 ease-in-out ${index === currentIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-110 pointer-events-none'
                                        }`}
                                >
                                    <img
                                        src={item.url}
                                        alt={item.title}
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                                </div>
                            ))}
                        </div>

                        {/* Content Overlay */}
                        <div className="relative z-10 w-full px-12 pb-12 mt-auto text-center md:text-left transition-all duration-500">
                            <div className="max-w-2xl bg-black/40 backdrop-blur-lg p-8 rounded-2xl border border-white/5">
                                <p className="text-amber-500 font-bold uppercase tracking-widest text-sm mb-2 animate-in slide-in-from-bottom-2 duration-500">
                                    Experience Excellence
                                </p>
                                <h2 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tighter uppercase italic">
                                    {galleryItems[currentIndex].title}
                                </h2>
                                <p className="text-gray-300 text-lg md:text-xl mb-8 leading-relaxed max-w-xl">
                                    {galleryItems[currentIndex].description}
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <button
                                        onClick={() => setShowBooking(true)}
                                        className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-8 py-4 rounded-xl font-bold uppercase tracking-wider hover:from-amber-600 hover:to-orange-700 transition-all transform hover:scale-105 shadow-xl shadow-amber-500/20 flex items-center justify-center"
                                    >
                                        Book Your Classic Tour
                                    </button>
                                    <button
                                        onClick={() => setShowCinematicVideo(true)}
                                        className="bg-white/10 backdrop-blur-md border border-white/10 text-white px-8 py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-white/20 transition-all flex items-center justify-center group"
                                    >
                                        <Play className="h-5 w-5 mr-2 fill-white group-hover:scale-110 transition-transform" />
                                        Watch Cinematic Tour
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Cinematic Video Overlay */}
                        {showCinematicVideo && (
                            <div className="absolute inset-0 z-50 bg-black animate-in fade-in duration-500">
                                <button
                                    onClick={() => setShowCinematicVideo(false)}
                                    className="absolute top-6 right-6 z-[60] p-2 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white hover:text-black transition-all"
                                >
                                    <X className="h-6 w-6" />
                                </button>
                                <div className="w-full h-full flex items-center justify-center p-4">
                                    <div className="w-full h-full rounded-2xl overflow-hidden bg-black shadow-2xl relative">
                                        <video
                                            src="https://player.vimeo.com/progressive_redirect/playback/702758229/rendition/720p/file.mp4?loc=external&oauth2_token_id=57447761&signature=633f677b63f6a27e025816913c19b2826e7ee0443bd8e5f6e86488a03f4ead6b"
                                            className="w-full h-full object-cover"
                                            autoPlay
                                            controls
                                            playsInline
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Controls */}
                        <button
                            onClick={prevSlide}
                            className="absolute left-6 top-1/2 -translate-y-1/2 p-4 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-amber-500 hover:text-black transition-all border border-white/5"
                        >
                            <ChevronLeft className="h-8 w-8" />
                        </button>
                        <button
                            onClick={nextSlide}
                            className="absolute right-6 top-1/2 -translate-y-1/2 p-4 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-amber-500 hover:text-black transition-all border border-white/5"
                        >
                            <ChevronRight className="h-8 w-8" />
                        </button>

                        {/* Dots */}
                        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                            {galleryItems.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setCurrentIndex(index)}
                                    className={`h-1.5 transition-all duration-300 rounded-full ${index === currentIndex ? 'w-12 bg-amber-500' : 'w-4 bg-white/20 hover:bg-white/40'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center p-8 md:p-12">
                        <div className="w-full max-w-lg bg-gray-900/50 backdrop-blur-2xl p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
                            {isSuccess ? (
                                <div className="text-center py-12 animate-in zoom-in-95 duration-500">
                                    <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/50">
                                        <Check className="h-10 w-10 text-green-500" />
                                    </div>
                                    <h3 className="text-3xl font-black text-white mb-2 uppercase italic">Booking Confirmed!</h3>
                                    <p className="text-gray-400">Our team will contact you shortly to confirm your classic tour experience.</p>
                                </div>
                            ) : (
                                <>
                                    <button
                                        onClick={() => setShowBooking(false)}
                                        className="absolute top-6 left-6 text-gray-400 hover:text-white transition-colors flex items-center text-sm font-bold uppercase tracking-widest"
                                    >
                                        <ChevronLeft className="h-4 w-4 mr-1" /> Back
                                    </button>
                                    <div className="text-center mb-8 pt-4">
                                        <h3 className="text-2xl md:text-3xl font-black text-white uppercase italic mb-2 tracking-tighter">Your Private Tour</h3>
                                        <p className="text-gray-400 text-sm">Schedule a walkthrough of our world-class facility.</p>
                                    </div>
                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <input
                                                type="text"
                                                placeholder="Full Name"
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 focus:border-amber-500 focus:outline-none transition-all"
                                            />
                                            <input
                                                type="email"
                                                placeholder="Email Address"
                                                required
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 focus:border-amber-500 focus:outline-none transition-all"
                                            />
                                        </div>
                                        <input
                                            type="tel"
                                            placeholder="Phone Number"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 focus:border-amber-500 focus:outline-none transition-all"
                                        />
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="relative">
                                                <input
                                                    type="date"
                                                    required
                                                    value={formData.preferred_date}
                                                    onChange={(e) => setFormData({ ...formData, preferred_date: e.target.value })}
                                                    className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 focus:border-amber-500 focus:outline-none transition-all"
                                                />
                                            </div>
                                            <select
                                                required
                                                value={formData.preferred_time}
                                                onChange={(e) => setFormData({ ...formData, preferred_time: e.target.value })}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white focus:border-amber-500 focus:outline-none transition-all"
                                            >
                                                <option value="" disabled className="bg-gray-900">Preferred Time</option>
                                                <option value="Morning (5am - 10am)" className="bg-gray-900">Morning (5am - 10am)</option>
                                                <option value="Midday (10am - 3pm)" className="bg-gray-900">Midday (10am - 3pm)</option>
                                                <option value="Evening (3pm - 11pm)" className="bg-gray-900">Evening (3pm - 11pm)</option>
                                            </select>
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:from-amber-600 hover:to-orange-700 transition-all flex items-center justify-center group disabled:opacity-50"
                                        >
                                            {isSubmitting ? (
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                            ) : (
                                                'Request My Classic Tour'
                                            )}
                                        </button>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

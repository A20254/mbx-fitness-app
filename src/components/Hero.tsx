import { ChevronDown, Play, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { fetchSiteMedia } from '../services/api';

interface HeroProps {
  onOpenTour: () => void;
}

export const Hero = ({ onOpenTour }: HeroProps) => {
  const [showCinematic, setShowCinematic] = useState(false);
  const [heroVideo, setHeroVideo] = useState('');

  useEffect(() => {
    const loadMedia = async () => {
      try {
        const response: any = await fetchSiteMedia();
        const data = response?.data || response;
        // Use dynamic base URL for both production and development
        const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
        if (Array.isArray(data)) {
          // Try hero_cinematic first, then fall back to watch_cinematic_tour
          const heroMedia = data.find((m: any) => m.section_key === 'hero_cinematic' || m.section_key === 'watch_cinematic_tour');
          if (heroMedia?.video_url) {
            setHeroVideo(heroMedia.video_url.startsWith('http') ? heroMedia.video_url : `${baseUrl}${heroMedia.video_url}`);
          }
        }
      } catch (err) {
        console.error('Error fetching hero media:', err);
      }
    };
    loadMedia();
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth'
      });
    }
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-16"
      style={{
        backgroundImage:
          "linear-gradient(to bottom, rgba(0,0,0,0.7), rgba(0,0,0,0.9)), url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80')",
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}>

      <div className="container mx-auto px-4 py-20 text-center relative z-10">
        <h1 className="text-5xl md:text-6xl lg:text-8xl font-black mb-4 italic uppercase tracking-tighter">
          THE <span className="bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">IRON SANCTUARY</span>
        </h1>
        <div className="flex flex-wrap justify-center gap-4 text-amber-500 font-bold uppercase tracking-widest text-sm md:text-base mb-6">
          <span>Precision Craftsmanship</span>
          <span className="hidden md:inline">•</span>
          <span>Skyline Performance</span>
          <span className="hidden md:inline">•</span>
          <span>Experience Excellence</span>
        </div>
        <div className="text-xl md:text-2xl text-gray-300 mb-10 max-w-3xl mx-auto">
          <p className="font-bold text-white mb-2">The Iron Sanctuary</p>
          <p>
            Precision engineered equipment meeting classic bodybuilding heritage.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onOpenTour}
            className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-8 py-4 rounded-xl text-lg font-bold uppercase tracking-wider hover:from-amber-600 hover:to-orange-700 transition-all shadow-xl shadow-amber-500/20 active:scale-95">
            Book Your Classic Tour
          </button>
          <button
            onClick={() => heroVideo ? setShowCinematic(true) : null}
            className={`bg-white/10 border border-white/10 text-white px-8 py-4 rounded-xl text-lg font-bold uppercase tracking-wider transition-all backdrop-blur-sm flex items-center justify-center group active:scale-95 ${!heroVideo ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/20'}`}>
            <Play className={`h-5 w-5 mr-2 ${heroVideo ? 'fill-white group-hover:scale-110 transition-transform' : 'fill-gray-400 text-gray-400'}`} />
            Watch Cinematic Tour
          </button>
        </div>
      </div>

      {/* Cinematic Video Overlay */}
      {showCinematic && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl animate-in fade-in duration-300 flex items-center justify-center p-4">
          <button
            onClick={() => setShowCinematic(false)}
            className="absolute top-8 right-8 z-[110] p-3 bg-black/50 backdrop-blur-md rounded-full text-white hover:bg-white hover:text-black transition-all"
          >
            <X className="h-8 w-8" />
          </button>
          <div className="w-full max-w-6xl aspect-video rounded-3xl overflow-hidden bg-black shadow-2xl relative border border-white/10">
            {heroVideo ? (
              heroVideo.includes('youtube.com') || heroVideo.includes('youtu.be') ? (
                <iframe
                  src={`${heroVideo}?autoplay=1&mute=0&rel=0&showinfo=0&modestbranding=1`}
                  className="w-full h-full border-0"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={heroVideo}
                  className="w-full h-full object-cover"
                  autoPlay
                  controls
                  playsInline
                />
              )
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-gray-500">
                <Play className="h-16 w-16 mb-4 opacity-50" />
                <p>Cinematic tour not available</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="absolute bottom-10 left-0 right-0 flex justify-center animate-bounce z-50">
        <button
          onClick={() => scrollToSection('facility')}
          className="text-gray-400 hover:text-amber-500 transition-colors cursor-pointer pointer-events-auto">
          <ChevronDown size={36} />
        </button>
      </div>
    </section>);
};
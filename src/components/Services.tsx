import { useEffect, useState } from 'react';
import { Dumbbell, Users, Trophy, Heart, Timer, Zap, Loader2, Play, X, CheckCircle2 } from 'lucide-react';
import { fetchServices, fetchSiteMedia } from '../services/api';

const iconMap: Record<string, any> = {
  Dumbbell,
  Users,
  Trophy,
  Heart,
  Timer,
  Zap
};

const defaultServices = [
  {
    id: '1',
    icon: 'Dumbbell',
    title: 'Personal Training',
    description: 'Work 1-on-1 with our expert coaches to create a customized plan tailored specifically to your goals and needs.',
    video: '',
    benefits: ['Personalized attention', 'Accelerated results', 'Expert technique correction']
  },
  {
    id: '2',
    icon: 'Zap',
    title: 'Bodybuilding',
    description: 'Build serious mass and craft your ideal physique with our specialized bodybuilding programming and elite equipment.',
    video: '',
    benefits: ['Muscle hypertrophy', 'Symmetry & proportions', 'Advanced split routines']
  },
  {
    id: '3',
    icon: 'Trophy',
    title: 'Competition Prep',
    description: 'Comprehensive coaching for physique competitors, from 16+ weeks out down to peak week protocols and stage presentation.',
    video: '',
    benefits: ['Peaking strategies', 'Diet manipulation', 'Mandatory posing']
  },
  {
    id: '4',
    icon: 'Heart',
    title: 'Nutrition Plans',
    description: 'Fuel your success with personalized nutrition coaching and meal planning from our certified nutritionists.',
    video: '',
    benefits: ['Dietary guidance', 'Meal planning', 'Habit tracking']
  },
  {
    id: '5',
    icon: 'Timer',
    title: '24/7 Access',
    description: 'Your fitness journey doesn’t sleep. Most membership plans include round-the-clock access to our facility.',
    video: '',
    benefits: ['Unrestricted access', 'Safe environment', 'Modern equipment']
  },
  {
    id: '6',
    icon: 'Zap',
    title: 'Recovery Zone',
    description: 'Optimize your recovery with our cryotherapy chambers, infrared saunas, and compression therapy equipment.',
    video: '',
    benefits: ['Faster recovery', 'Injury prevention', 'Muscle relaxation']
  }
];

export const Services = () => {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<any>(null);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const response: any = await fetchServices();
        let fetchedServices = [];
        if (response && response.data && response.data.length > 0) {
          fetchedServices = response.data;
        } else if (Array.isArray(response) && response.length > 0) {
          fetchedServices = response;
        } else {
          fetchedServices = defaultServices;
        }

        // Fetch any media overrides
        let mediaMap = new Map();
        try {
          const mediaResponse: any = await fetchSiteMedia();
          const mediaData = mediaResponse?.data || mediaResponse;
          // Get base URL for media
          const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
          if (Array.isArray(mediaData)) {
            mediaData.forEach((m: any) => {
              if (m.section_key && m.video_url) {
                mediaMap.set(m.section_key, m.video_url.startsWith('http') ? m.video_url : `${baseUrl}${m.video_url}`);
              }
            });
          }
        } catch (mediaErr) {
          console.error('Error fetching media for services:', mediaErr);
        }

        // Enrich with default assets if missing/overridden
        const enrichedServices = fetchedServices.map((s: any, idx: number) => {
          const sectionKey = `service_${idx + 1}`;
          const customVideo = mediaMap.get(sectionKey);

          return {
            ...s,
            video: customVideo || s.video || defaultServices[idx]?.video || defaultServices[0].video,
            benefits: s.benefits || defaultServices[idx]?.benefits || defaultServices[0].benefits
          };
        });

        setServices(enrichedServices);
      } catch (err) {
        console.error('Error fetching services:', err);
        setServices(defaultServices);
      } finally {
        setLoading(false);
      }
    };
    loadServices();
  }, []);

  if (loading && services.length === 0) {
    return (
      <section id="services" className="py-20 bg-black flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
      </section>
    );
  }

  return (
    <section id="services" className="py-20 bg-black">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            OUR{' '}
            <span className="bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
              SERVICES
            </span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            We provide a comprehensive range of services designed to help you
            achieve your peak physical condition and maintain a healthy
            lifestyle.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => {
            const IconComponent = iconMap[service.icon_name || service.icon] || Dumbbell;
            const hasVideo = !!service.video;
            const videoId = hasVideo ? service.video.split('/').pop()?.split('?')[0] : '';
            const isYouTube = hasVideo ? (service.video.includes('youtube.com') || service.video.includes('youtu.be')) : false;

            return (
              <div
                key={service.id}
                onClick={() => setSelectedService(service)}
                className="bg-gray-900/50 rounded-3xl border border-gray-800 hover:border-amber-500/50 transition-all duration-500 group hover:bg-gray-900 shadow-2xl shadow-black/40 cursor-pointer relative overflow-hidden flex flex-col h-full"
              >
                {/* Video Header Section */}
                <div className="relative w-full aspect-video overflow-hidden">
                  <div className="absolute inset-0 z-10 bg-gradient-to-t from-gray-900 via-gray-900/20 to-transparent" />

                  {service.video ? (
                    isYouTube ? (
                      <div className="absolute inset-0 pointer-events-none scale-[1.3] origin-center translate-y-[-10%] opacity-40 group-hover:opacity-100 transition-opacity duration-700">
                        <iframe
                          src={`${service.video}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1&showinfo=0&rel=0&iv_load_policy=3&disablekb=1&fs=0`}
                          className="w-full h-full border-0 pointer-events-none"
                          allow="autoplay; encrypted-media"
                        />
                      </div>
                    ) : (
                      <video
                        src={service.video}
                        className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-100 transition-opacity duration-700"
                        autoPlay
                        loop
                        muted
                        playsInline
                      />
                    )
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-800/20">
                      <IconComponent className="h-20 w-20 text-gray-800/30" />
                    </div>
                  )}

                  {/* Category Chip */}
                  <div className="absolute top-4 left-4 z-20">
                    <div className="flex items-center gap-2 bg-black/50 backdrop-blur-xl border border-white/10 px-3 py-1.5 rounded-full">
                      <IconComponent className="h-4 w-4 text-amber-500" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white italic">
                        Premium
                      </span>
                    </div>
                  </div>

                  {/* Play Indicator */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 p-4 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-500/30 opacity-0 group-hover:opacity-100 transition-all transform scale-50 group-hover:scale-100 duration-500">
                    <Play className="h-6 w-6 text-amber-500 fill-amber-500" />
                  </div>
                </div>

                <div className="p-8 flex flex-col flex-grow">
                  <h3 className="text-xl md:text-2xl font-black mb-3 text-white uppercase italic tracking-tighter transition-colors group-hover:text-amber-500">
                    {service.title}
                  </h3>
                  <p className="text-gray-400 leading-relaxed mb-6 text-sm md:text-base line-clamp-3">
                    {service.description}
                  </p>

                  <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest group-hover:text-gray-300 transition-colors">
                      Discover Excellence
                    </span>
                    <div className="flex items-center text-amber-500 font-black text-xs uppercase tracking-tighter group-hover:translate-x-1 transition-transform italic">
                      View Details <Play className="ml-1.5 h-3 w-3 fill-amber-500" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Service Detail Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/98 backdrop-blur-xl animate-in fade-in duration-300"
            onClick={() => setSelectedService(null)}
          />
          <div className="relative w-full max-w-4xl bg-gray-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <button
              onClick={() => setSelectedService(null)}
              className="absolute top-6 right-6 z-20 p-2 bg-black/50 backdrop-blur-md rounded-full text-white hover:bg-white hover:text-black transition-all"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="flex flex-col md:flex-row h-full">
              {/* Video Section */}
              <div className="w-full md:w-3/5 bg-black aspect-video md:aspect-auto relative flex items-center justify-center">
                {selectedService.video ? (
                  selectedService.video.includes('youtube.com') || selectedService.video.includes('youtu.be') ? (
                    <iframe
                      src={`${selectedService.video}?autoplay=1&mute=1&loop=1&playlist=${selectedService.video.split('/').pop()?.split('?')[0]}&controls=0&modestbranding=1`}
                      className="w-full h-full border-0"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={selectedService.video}
                      className="w-full h-full object-cover"
                      autoPlay
                      loop
                      controls
                      playsInline
                    />
                  )
                ) : (
                  <div className="text-gray-600 flex flex-col items-center">
                    <Play className="h-16 w-16 mb-4 opacity-30" />
                    <p>No video available</p>
                  </div>
                )}
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>

              {/* Info Section */}
              <div className="w-full md:w-2/5 p-8 md:p-10 flex flex-col justify-center">
                <h3 className="text-3xl font-black text-white italic uppercase mb-2">
                  {selectedService.title}
                </h3>
                <div className="h-1 w-20 bg-amber-500 mb-6 rounded-full" />

                <p className="text-gray-300 mb-8">
                  {selectedService.description}
                </p>

                <div className="space-y-4">
                  <h4 className="text-amber-500 font-bold uppercase tracking-widest text-sm">Key Benefits</h4>
                  {selectedService.benefits?.map((benefit: string, idx: number) => (
                    <div key={idx} className="flex items-center text-gray-400">
                      <CheckCircle2 className="h-4 w-4 text-green-500 mr-3" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setSelectedService(null)}
                  className="mt-10 w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:from-amber-600 hover:to-orange-700 transition-all"
                >
                  Back to Services
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
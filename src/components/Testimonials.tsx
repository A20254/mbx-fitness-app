import { useEffect, useState } from 'react';
import { Star, Loader2 } from 'lucide-react';
import { fetchTestimonials } from '../services/api';

const defaultTestimonials = [
  {
    name: 'Kie Turbs',
    role: 'Bodybuilding Competitor',
    image_url:
      '/kie_turbs_profile.jpeg',
    quote:
      "Training at MBX Fitness completely transformed my physique. The coaches here know exactly how to prepare athletes for competition. I've won two pro cards since joining!",
    stars: 5
  },
  {
    name: 'Sarah Williams',
    role: 'Fitness Enthusiast',
    image_url:
      'https://images.unsplash.com/photo-1499952127939-9bbf5af6c51c?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    quote:
      'After trying multiple gyms, MBX Fitness is on another level. The personal training program helped me lose 45 pounds in 6 months. The atmosphere is motivating and the results speak for themselves.',
    stars: 5
  },
  {
    name: 'Amber Isaac',
    role: 'Performance Athlete',
    image_url:
      '/amber_isaac.jpeg',
    quote:
      'The specialized training zones and performance coaching at MBX Fitness have taken my athletic abilities to new heights. My strength, speed, and endurance have all improved dramatically.',
    stars: 5
  }
];

export const Testimonials = () => {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTestimonials = async () => {
      try {
        const response: any = await fetchTestimonials();
        if (response && response.data && response.data.length > 0) {
          setTestimonials(response.data);
        } else if (Array.isArray(response) && response.length > 0) {
          setTestimonials(response);
        } else {
          setTestimonials(defaultTestimonials);
        }
      } catch (err) {
        console.error('Error fetching testimonials:', err);
        setTestimonials(defaultTestimonials);
      } finally {
        setLoading(false);
      }
    };
    loadTestimonials();
  }, []);

  if (loading && testimonials.length === 0) {
    return (
      <section id="testimonials" className="py-20 bg-black flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
      </section>
    );
  }

  return (
    <section id="testimonials" className="py-20 bg-black">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            MEMBER{' '}
            <span className="bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
              SUCCESS
            </span>{' '}
            STORIES
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Don't take our word for it. Hear from our members who have
            transformed their bodies and lives with MBX Fitness.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-gradient-to-b from-gray-900 to-gray-950 rounded-lg p-8 border border-gray-800 hover:border-amber-500/30 transition-all group"
            >
              <div className="flex items-center mb-6">
                <div className="h-16 w-16 rounded-full overflow-hidden mr-4 ring-2 ring-gray-800 group-hover:ring-amber-500/50 transition-all">
                  <img
                    src={testimonial.image_url || testimonial.image}
                    alt={testimonial.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {testimonial.name}
                  </h3>
                  <p className="text-amber-500 text-sm font-medium">{testimonial.role}</p>
                  <div className="flex mt-1">
                    {[...Array(testimonial.stars || 5)].map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-amber-500 text-amber-500"
                      />
                    ))}
                  </div>
                </div>
              </div>
              <blockquote className="text-gray-300 italic leading-relaxed">
                "{testimonial.quote}"
              </blockquote>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
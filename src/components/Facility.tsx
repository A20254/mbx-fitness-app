import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { fetchFacilities } from '../services/api';

const defaultFacilities = [
  {
    id: '1',
    title: 'Strength Zone',
    features: [
      'Hammer Strength certified',
      '8 lifting platforms',
      'Dumbbells up to 150lbs',
      'Custom selectorized machines'
    ]
  },
  {
    id: '2',
    title: 'Cardiovascular Suite',
    features: [
      'Echo & Assault bikes',
      'Concept2 Rowers & Skis',
      'Curved treadmills',
      'Stairmasters & Ellipticals'
    ]
  },
  {
    id: '3',
    title: 'Functional Turf',
    features: [
      '40-yard sprint track',
      'Sleds & prowlers',
      'Battle ropes & tires',
      'Medicine balls & sandbags'
    ]
  },
  {
    id: '4',
    title: 'Recovery Lab',
    features: [
      'Cryotherapy chamber',
      'Infrared saunas',
      'Compression boots',
      'Percussion therapy'
    ]
  }
];

export const Facility = () => {
  const [facilities, setFacilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFacilities = async () => {
      try {
        const response: any = await fetchFacilities();
        if (response && response.data && response.data.length > 0) {
          setFacilities(response.data);
        } else if (Array.isArray(response) && response.length > 0) {
          setFacilities(response);
        } else {
          setFacilities(defaultFacilities);
        }
      } catch (err) {
        console.error('Error fetching facilities:', err);
        setFacilities(defaultFacilities);
      } finally {
        setLoading(false);
      }
    };
    loadFacilities();
  }, []);

  if (loading && facilities.length === 0) {
    return (
      <section id="facility" className="py-20 bg-gray-950 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
      </section>
    );
  }

  return (
    <section id="facility" className="py-20 bg-gray-950">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <div className="lg:w-1/2">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1540497077202-7c8a3999166f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                alt="Gym Facility"
                className="rounded-2xl shadow-2xl grayscale hover:grayscale-0 transition-all duration-700 w-full object-cover h-[500px]"
              />
              <div className="absolute -bottom-6 -right-6 bg-gradient-to-r from-amber-500 to-orange-600 p-8 rounded-2xl hidden md:block shadow-2xl">
                <p className="text-white text-4xl font-black mb-1">15k+</p>
                <p className="text-white/80 text-sm font-bold uppercase tracking-widest">
                  SQ FT SPACE
                </p>
              </div>
            </div>
          </div>
          <div className="lg:w-1/2">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-8 leading-tight">
              WORLD-CLASS{' '}
              <span className="bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
                FACILITY
              </span>
            </h2>
            <p className="text-gray-400 mb-10 text-lg leading-relaxed">
              Step into an environment where elite-level training meets
              cutting-edge equipment. Our facility is designed to push you to
              your limits and beyond, providing everything you need to build the
              strongest version of yourself.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {facilities.map((item) => (
                <div key={item.id} className="group">
                  <h3 className="text-xl font-bold mb-4 text-white group-hover:text-amber-500 transition-colors">
                    {item.title}
                  </h3>
                  <ul className="space-y-3">
                    {item.features?.map((feature: string, featureIndex: number) => (
                      <li
                        key={featureIndex}
                        className="flex items-center text-gray-400 group-hover:text-gray-300 transition-colors"
                      >
                        <div className="w-5 h-5 rounded-full bg-amber-500/10 flex items-center justify-center mr-3 flex-shrink-0">
                          <Check className="h-3 w-3 text-amber-500" />
                        </div>
                        <span className="text-sm font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
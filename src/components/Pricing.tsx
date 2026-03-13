import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { fetchPricingPlans, submitMembership } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const defaultPlans = [
  {
    id: '1',
    name: 'Fitness',
    price: 49,
    period: 'month',
    description: 'Perfect for those starting their journey with full equipment access.',
    button_text: 'Get Started',
    features: ['24/7 Gym Access', 'Locker Room & Showers', 'Free Fitness Assessment', 'Basic App Access']
  },
  {
    id: '2',
    name: 'Performance',
    price: 99,
    period: 'month',
    description: 'Advanced features for serious athletes looking for extra edge.',
    button_text: 'Join Performance',
    is_popular: true,
    features: ['All Fitness Features', 'Unlimited Group Classes', 'Performance Tracking', '1 Guest Pass/Month', 'Nutrition Consultation']
  },
  {
    id: '3',
    name: 'Elite',
    price: 199,
    period: 'month',
    description: 'The ultimate fitness experience with personalized coaching.',
    button_text: 'Go Elite',
    features: ['All Performance Features', 'Personal Training Session/Wk', 'Recovery Lab Access', 'Priority Booking', 'Custom Meal Plans']
  }
];

export const Pricing = () => {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<number | string | null>(null);
  const { user, profile, updateProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const response: any = await fetchPricingPlans();
        if (response && response.data && response.data.length > 0) {
          setPlans(response.data);
        } else if (Array.isArray(response) && response.length > 0) {
          setPlans(response);
        } else {
          setPlans(defaultPlans);
        }
        // No error logic needed if not used
      } catch (err) {
        console.error('Error fetching plans:', err);
        setPlans(defaultPlans); // Fallback even on error
      } finally {
        setLoading(false);
      }
    };

    loadPlans();
  }, []);

  const handleJoin = async (plan: any) => {
    if (!user) {
      navigate('/login', { state: { from: 'pricing', plan: plan.name.toLowerCase() } });
      return;
    }

    setSubmitting(plan.id);
    try {
      await submitMembership({
        full_name: profile?.full_name || user.email?.split('@')[0] || 'Member',
        email: user.email!,
        plan_id: plan.id
      });

      await updateProfile({
        membership_plan: plan.name.toLowerCase() as any,
        membership_status: 'active'
      });

      navigate('/dashboard');
    } catch (err) {
      console.error('Membership submission error:', err);
      alert('Failed to process membership. Please try again.');
    } finally {
      setSubmitting(null);
    }
  };

  if (loading && plans.length === 0) {
    return (
      <section id="pricing" className="py-20 bg-gray-950 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-10 w-10 text-amber-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading membership plans...</p>
        </div>
      </section>
    );
  }

  return (
    <section id="pricing" className="py-20 bg-gray-950">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            MEMBERSHIP{' '}
            <span className="bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
              PLANS
            </span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Choose the perfect membership plan to match your fitness goals and
            lifestyle. All plans include access to our world-class facility.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 ${plan.is_popular ? 'border-2 border-amber-500 transform lg:scale-105 z-10 shadow-xl' : 'border border-gray-800'}`}
            >
              {plan.is_popular && (
                <div className="absolute top-0 inset-x-0 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold py-1.5 uppercase tracking-widest text-center">
                  Most Popular
                </div>
              )}

              <div className="bg-gray-900 p-8 pt-10">
                <h3 className="text-xl font-bold mb-2 text-white">
                  {plan.name}
                </h3>
                <div className="flex items-baseline mb-4">
                  <span className="text-5xl font-extrabold text-white">${Math.floor(Number(plan.price))}</span>
                  <span className="text-gray-400 text-lg ml-1">/{plan.period}</span>
                </div>
                <p className="text-gray-400 text-sm mb-8 h-10">{plan.description}</p>

                <button
                  onClick={() => handleJoin(plan)}
                  disabled={submitting === plan.id}
                  className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center transition-all ${profile?.membership_plan === plan.name.toLowerCase()
                    ? 'bg-green-500/20 text-green-500 border border-green-500/50 cursor-default'
                    : plan.is_popular
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:from-amber-600 hover:to-orange-700 shadow-lg shadow-amber-500/20'
                      : 'bg-white text-black hover:bg-gray-200'
                    }`}
                >
                  {submitting === plan.id ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : profile?.membership_plan === plan.name.toLowerCase() ? (
                    'Current Plan'
                  ) : plan.button_text}
                </button>
              </div>

              <div className="bg-gray-950 p-8 flex-grow border-t border-gray-900">
                <ul className="space-y-4">
                  {plan.features?.map((feature: string, featureIndex: number) => (
                    <li key={featureIndex} className="flex items-start">
                      <div className="w-5 h-5 rounded-full bg-amber-500/10 flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                        <Check className="h-3 w-3 text-amber-500" />
                      </div>
                      <span className="text-gray-300 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
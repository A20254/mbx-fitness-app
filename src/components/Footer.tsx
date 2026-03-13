import {
  DumbbellIcon,
  Facebook,
  Instagram,
  Twitter,
  Youtube
} from
  'lucide-react';
export const Footer = () => {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth'
      });
    }
  };
  return (
    <footer className="bg-gray-950 border-t border-gray-900">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center mb-6">
              <DumbbellIcon className="h-8 w-8 text-amber-500" />
              <span className="ml-2 text-xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
                MBX FITNESS
              </span>
            </div>
            <p className="text-gray-400 mb-6">
              Premium bodybuilding and fitness facility dedicated to
              transforming bodies and lives through expert coaching and
              world-class equipment.
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-gray-400 hover:text-amber-500 transition-colors">

                <Facebook size={20} />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-amber-500 transition-colors">

                <Instagram size={20} />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-amber-500 transition-colors">

                <Twitter size={20} />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-amber-500 transition-colors">

                <Youtube size={20} />
              </a>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold mb-6 text-white">Quick Links</h3>
            <ul className="space-y-3">
              {[
                'home',
                'facility',
                'services',
                'pricing',
                'testimonials',
                'contact'].
                map((item) =>
                  <li key={item}>
                    <button
                      onClick={() => scrollToSection(item)}
                      className="text-gray-400 hover:text-amber-500 transition-colors">

                      {item.charAt(0).toUpperCase() + item.slice(1)}
                    </button>
                  </li>
                )}
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-bold mb-6 text-white">Services</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-amber-500 transition-colors">

                  Bodybuilding
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-amber-500 transition-colors">

                  Personal Training
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-amber-500 transition-colors">

                  Group Classes
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-amber-500 transition-colors">

                  Nutrition Coaching
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-gray-400 hover:text-amber-500 transition-colors">

                  Competition Prep
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-bold mb-6 text-white">Opening Hours</h3>
            <ul className="space-y-3">
              <li className="flex justify-between">
                <span className="text-gray-400">Monday - Friday:</span>
                <span className="text-white">5am - 11pm</span>
              </li>
              <li className="flex justify-between">
                <span className="text-gray-400">Saturday:</span>
                <span className="text-white">7am - 9pm</span>
              </li>
              <li className="flex justify-between">
                <span className="text-gray-400">Sunday:</span>
                <span className="text-white">7am - 9pm</span>
              </li>
              <li className="mt-6">
                <a
                  href="tel:+256784230641"
                  className="text-amber-500 hover:text-amber-400 font-bold transition-colors">

                  0784230641
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-500 text-sm mb-4 md:mb-0">
            © {new Date().getFullYear()} MBX Fitness. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <a
              href="#"
              className="text-gray-500 hover:text-amber-500 text-sm transition-colors">

              Privacy Policy
            </a>
            <a
              href="#"
              className="text-gray-500 hover:text-amber-500 text-sm transition-colors">

              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>);

};
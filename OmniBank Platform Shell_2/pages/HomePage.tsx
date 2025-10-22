
import React from 'react';
import { 
    BankIcon, 
    CodeBracketIcon, 
    ShieldCheckIcon, 
    ScaleIcon, 
    ArrowRightIcon,
    ChartPieIcon,
    TrophyIcon,
    ChartBarSquareIcon,
    FireIcon,
    ReceiptPercentIcon,
    BanknotesIcon,
    ScissorsIcon,
    HeartIcon,
    ChatBubbleLeftRightIcon,
    LightBulbIcon
} from '../components/icons';

interface HomePageProps {
  navigateTo: (path: 'home' | 'login' | 'signup' | 'dashboard') => void;
}

const aiFeatures = [
    {
        icon: ChartPieIcon,
        title: "Predictive Cash Flow AI",
        description: "Forecast account balances based on spending patterns, bills, and income with daily confidence scores."
    },
    {
        icon: TrophyIcon,
        title: "Goal Auto-Funding AI",
        description: "Moves small amounts into savings goals when AI predicts a “safe surplus.”"
    },
    {
        icon: ChartBarSquareIcon,
        title: "Real-Time Creditworthiness Monitor",
        description: "Tracks your credit score and bank-internal trust score with actionable tips."
    },
    {
        icon: FireIcon,
        title: "Fraud “Heat Map” Visualization",
        description: "AI-generated map of where fraudulent activity is rising."
    },
    {
        icon: ReceiptPercentIcon,
        title: "Personalized Interest Rate Engine",
        description: "Real-time interest adjustments based on loyalty, deposits, and behavior."
    },
    {
        icon: BanknotesIcon,
        title: "Micro-Investment Round-Up with AI Portfolio",
        description: "Every purchase rounded up into an AI-managed micro-investment plan."
    },
    {
        icon: ScissorsIcon,
        title: "Subscription Cancellation AI",
        description: "Detects recurring payments and offers one-click cancellations."
    },
    {
        icon: HeartIcon,
        title: "Financial Wellness Index",
        description: "Dynamic score showing how financially healthy you are, factoring in spending, saving, debt."
    },
    {
        icon: ChatBubbleLeftRightIcon,
        title: "Bill Negotiator AI",
        description: "Automatically contacts vendors to lower bills on your behalf."
    },
    {
        icon: LightBulbIcon,
        title: "Future Lifestyle Impact Estimator",
        description: "Predicts long-term impact of today’s financial choices."
    }
];

const HomePage: React.FC<HomePageProps> = ({ navigateTo }) => {
  return (
    <div className="bg-background text-text-main">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 bg-background/80 backdrop-blur-sm border-b border-border z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <BankIcon className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold">OmniBank</span>
          </div>
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-text-secondary hover:text-primary transition-colors">Features</a>
            <a href="#testimonials" className="text-text-secondary hover:text-primary transition-colors">Testimonials</a>
            <button onClick={() => navigateTo('dashboard')} className="text-text-secondary hover:text-primary transition-colors">Developer Portal</button>
          </nav>
          <div className="flex items-center space-x-4">
            <button onClick={() => navigateTo('login')} className="text-text-secondary hover:text-primary transition-colors">Log In</button>
            <button onClick={() => navigateTo('signup')} className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-hover transition-colors font-semibold">
              Sign Up
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="pt-32 pb-20 text-center bg-grid-pattern">
          <div className="container mx-auto px-6">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4">The Future of Banking is Here</h1>
            <p className="text-lg md:text-xl text-text-secondary max-w-3xl mx-auto mb-8">
              OmniBank provides the most powerful, compliant, and scalable financial infrastructure for businesses of all sizes.
            </p>
            <div className="flex justify-center items-center space-x-4">
              <button onClick={() => navigateTo('signup')} className="bg-primary text-white px-8 py-3 rounded-md hover:bg-primary-hover transition-colors font-semibold text-lg flex items-center">
                Get Started Now <ArrowRightIcon className="w-5 h-5 ml-2" />
              </button>
              <button onClick={() => navigateTo('dashboard')} className="border border-border px-8 py-3 rounded-md hover:bg-surface-2 transition-colors font-semibold text-lg">
                Explore the API
              </button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 bg-surface">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold">Built for Modern Finance</h2>
              <p className="text-text-secondary mt-2">Everything you need to build and scale your financial products.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-surface-2 p-8 rounded-lg">
                <CodeBracketIcon className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-2xl font-semibold mb-2">Powerful APIs</h3>
                <p className="text-text-secondary">Access a comprehensive suite of financial primitives with our clean, well-documented, and robust APIs.</p>
              </div>
              <div className="bg-surface-2 p-8 rounded-lg">
                <ShieldCheckIcon className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-2xl font-semibold mb-2">Compliance First</h3>
                <p className="text-text-secondary">Automated compliance and fraud detection built-in, so you can focus on building your business with peace of mind.</p>
              </div>
              <div className="bg-surface-2 p-8 rounded-lg">
                <ScaleIcon className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-2xl font-semibold mb-2">Infinite Scalability</h3>
                <p className="text-text-secondary">Our cloud-native infrastructure is built to handle millions of transactions, scaling with you as you grow.</p>
              </div>
            </div>
          </div>
        </section>

        {/* AI Features Section */}
        <section id="ai-features" className="py-24 bg-background">
            <div className="container mx-auto px-6">
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-bold">AI & Predictive Banking</h2>
                    <p className="text-text-secondary mt-2">Leverage our intelligent engine to build smarter, more personalized banking experiences.</p>
                </div>
                <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
                    {aiFeatures.map((feature, index) => (
                        <div key={index} className="bg-surface p-6 rounded-lg flex items-start gap-6">
                            <div className="flex-shrink-0 bg-surface-2 p-3 rounded-full">
                                <feature.icon className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold mb-1 text-text-main">{feature.title}</h3>
                                <p className="text-text-secondary text-sm">{feature.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
        
        {/* Testimonials Section */}
        <section id="testimonials" className="py-24">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold">Trusted by Industry Leaders</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                <div className="bg-surface p-8 rounded-lg border border-border">
                    <p className="text-text-secondary italic">"OmniBank's platform accelerated our time to market by 6 months. Their developer-first approach is a game-changer."</p>
                    <p className="mt-4 font-semibold">- CEO, FinTech Innovators</p>
                </div>
                <div className="bg-surface p-8 rounded-lg border border-border">
                    <p className="text-text-secondary italic">"The reliability and breadth of the OmniBank API are unmatched. We've built our entire payments stack on their infrastructure."</p>
                    <p className="mt-4 font-semibold">- CTO, Global Commerce Co.</p>
                </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-surface py-20">
             <div className="container mx-auto px-6 text-center">
                 <h2 className="text-4xl font-bold mb-4">Ready to build?</h2>
                 <p className="text-text-secondary mb-8">Create an account and start exploring the OmniBank platform today.</p>
                 <button onClick={() => navigateTo('signup')} className="bg-primary text-white px-8 py-3 rounded-md hover:bg-primary-hover transition-colors font-semibold text-lg">
                    Sign Up for Free
                </button>
             </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface-2 border-t border-border">
        <div className="container mx-auto px-6 py-8 text-center text-text-secondary">
          <p>&copy; {new Date().getFullYear()} OmniBank Platform. All Rights Reserved.</p>
        </div>
      </footer>

      <style>{`
        .bg-grid-pattern {
          background-image:
            linear-gradient(to right, rgba(55, 65, 81, 0.4) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(55, 65, 81, 0.4) 1px, transparent 1px);
          background-size: 4rem 4rem;
        }
      `}</style>
    </div>
  );
};

export default HomePage;

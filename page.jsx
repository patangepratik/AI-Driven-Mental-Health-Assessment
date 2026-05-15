'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles, Activity, Shield, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div className="page-container min-h-screen flex flex-col justify-center items-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-3xl"
      >
        <div className="flex justify-center mb-6">
          <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
            <Brain size={48} className="text-indigo-400" />
          </div>
        </div>

        <h1 className="text-5xl font-bold mb-6 tracking-tight">
          Mind<span className="text-indigo-400">Guard</span> AI
        </h1>
        
        <p className="text-xl text-slate-400 mb-10 leading-relaxed">
          The next generation of mental wellness. Predict stress, anxiety, and depression 
          using state-of-the-art Machine Learning and empathetic AI companions.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/login" className="btn btn-primary btn-lg">
            Get Started <ArrowRight size={20} />
          </Link>
          <a href="#features" className="btn btn-outline btn-lg">
            Learn More
          </a>
        </div>
      </motion.div>

      <div id="features" className="grid-3 mt-24 w-full">
        <FeatureCard 
          icon={<Activity className="text-blue-400" />} 
          title="ML Prediction" 
          desc="Advanced Random Forest models analyzing 25+ clinical symptoms." 
        />
        <FeatureCard 
          icon={<Sparkles className="text-purple-400" />} 
          title="AI Chatbot" 
          desc="Empathetic companion powered by LLMs for instant emotional support." 
        />
        <FeatureCard 
          icon={<Shield className="text-emerald-400" />} 
          title="Secure & Private" 
          desc="Production-ready encryption and anonymous data handling." 
        />
      </div>

      {/* Decorative Blur */}
      <div className="fixed top-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] pointer-events-none rounded-full" />
      <div className="fixed bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/10 blur-[120px] pointer-events-none rounded-full" />
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="glass-card flex flex-col items-center text-center p-8"
    >
      <div className="mb-4 p-3 bg-slate-800/50 rounded-xl">
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-slate-400">{desc}</p>
    </motion.div>
  );
}

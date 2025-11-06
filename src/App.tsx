import React, { useState } from 'react';
import { Youtube, Facebook, Instagram, Linkedin, Twitter, ArrowRight } from 'lucide-react';
import SentimentAnalysis from './components/SentimentAnalysis';

function App() {
  const [showYouTubeAnalysis, setShowYouTubeAnalysis] = useState(false);

  if (showYouTubeAnalysis) {
    return <SentimentAnalysis onBack={() => setShowYouTubeAnalysis(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 animate-gradient">
            Social Media Analytics
          </h1>
          <p className="text-xl text-gray-300 animate-fade-in-up">
            Analyze and understand your social media presence across platforms
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <button
            onClick={() => setShowYouTubeAnalysis(true)}
            className="group relative bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-8 shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1"
          >
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300"></div>
            <div className="flex flex-col items-center gap-4">
              <Youtube className="w-16 h-16 text-white" />
              <h2 className="text-2xl font-bold text-white">YouTube</h2>
              <p className="text-red-100 text-center">Analyze comment sentiments and engagement</p>
              <ArrowRight className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transform group-hover:translate-x-2 transition-all duration-300" />
            </div>
          </button>

          <button className="group relative bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-8 shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1">
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300"></div>
            <div className="flex flex-col items-center gap-4">
              <Facebook className="w-16 h-16 text-white" />
              <h2 className="text-2xl font-bold text-white">Facebook</h2>
              <p className="text-blue-100 text-center">Track engagement and reach metrics</p>
              <ArrowRight className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transform group-hover:translate-x-2 transition-all duration-300" />
            </div>
          </button>

          <button className="group relative bg-gradient-to-br from-pink-500 to-purple-600 rounded-2xl p-8 shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1">
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300"></div>
            <div className="flex flex-col items-center gap-4">
              <Instagram className="w-16 h-16 text-white" />
              <h2 className="text-2xl font-bold text-white">Instagram</h2>
              <p className="text-pink-100 text-center">Monitor follower growth and interactions</p>
              <ArrowRight className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transform group-hover:translate-x-2 transition-all duration-300" />
            </div>
          </button>

          <button className="group relative bg-gradient-to-br from-blue-400 to-blue-500 rounded-2xl p-8 shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1">
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300"></div>
            <div className="flex flex-col items-center gap-4">
              <Twitter className="w-16 h-16 text-white" />
              <h2 className="text-2xl font-bold text-white">Twitter</h2>
              <p className="text-blue-50 text-center">Analyze tweet performance and trends</p>
              <ArrowRight className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transform group-hover:translate-x-2 transition-all duration-300" />
            </div>
          </button>

          <button className="group relative bg-gradient-to-br from-blue-700 to-blue-800 rounded-2xl p-8 shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1">
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300"></div>
            <div className="flex flex-col items-center gap-4">
              <Linkedin className="w-16 h-16 text-white" />
              <h2 className="text-2xl font-bold text-white">LinkedIn</h2>
              <p className="text-blue-100 text-center">Track professional network growth</p>
              <ArrowRight className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transform group-hover:translate-x-2 transition-all duration-300" />
            </div>
          </button>
        </div>

        <div className="mt-16 text-center animate-fade-in">
          <p className="text-gray-400">
            Choose a platform to begin analyzing your social media presence
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
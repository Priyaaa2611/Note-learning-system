
import React from 'react';

const Documentation: React.FC = () => {
  return (
    <div className="p-8 max-w-4xl mx-auto prose dark:prose-invert">
      <h1 className="text-4xl font-serif font-bold mb-6">Zenith Learning System</h1>
      
      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Project Description</h2>
        <p>
          Zenith is a premium, student-centric web ecosystem designed to push academic performance to its peak. 
          By integrating professional-grade note-taking with goal-oriented productivity tools and cutting-edge artificial intelligence, 
          Zenith provides a focused environment for mastering complex subjects without the friction of traditional organizational methods.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Core Features</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Rich Text Editing:</strong> High-fidelity formatting including bold, italics, and lists for clear information hierarchy.</li>
          <li><strong>Intelligent Categorization:</strong> Subjects organized through color-coded folders and multi-tag indexing.</li>
          <li><strong>Focus Center:</strong> A dedicated productivity dashboard for managing critical tasks and monitoring mastery metrics.</li>
          <li><strong>Zenith AI:</strong> Powered by Gemini API for automated moderation, instant summarization, and active-recall quiz generation.</li>
          <li><strong>Edge Persistence:</strong> Data remains entirely within the user's browser via <code>localStorage</code>, offering total privacy and zero-latency offline access.</li>
          <li><strong>Adaptive UI:</strong> A responsive design language that maintains high usability across desktops, tablets, and smartphones.</li>
          <li><strong>Visual Comfort:</strong> Balanced Light and Dark appearance modes for any study environment.</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Technical Stack</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Frontend:</strong> React 19, TypeScript</li>
          <li><strong>Design:</strong> Tailwind CSS (JIT Utility Engine)</li>
          <li><strong>Iconography:</strong> Lucide React (Vector-based)</li>
          <li><strong>Intelligence:</strong> Google Gemini (@google/genai)</li>
          <li><strong>Storage Engine:</strong> HTML5 Web Storage API</li>
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Future Horizons</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Sync Node:</strong> Multi-device cloud synchronization via encrypted database layers.</li>
          <li><strong>Scholarly Export:</strong> PDF, LaTeX, and Markdown formatting for professional submissions.</li>
          <li><strong>Synergy Folders:</strong> Real-time collaboration modules for group research and peer review.</li>
          <li><strong>Zenith Cards:</strong> Integrated Spaced Repetition (SRS) engine for long-term retention.</li>
          <li><strong>Audio Lecture Logic:</strong> AI-driven transcription and automatic note generation from audio recordings.</li>
        </ul>
      </section>
    </div>
  );
};

export default Documentation;

'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import StudioHeader from '@/components/studio-header';
import GeneratorForm from '@/components/generator-form';
import OutputDisplay from '@/components/output-display';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function StudioPage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [generatedOutput, setGeneratedOutput] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [promptId, setPromptId] = useState<string | null>(null);
  const [initialValues, setInitialValues] = useState<any>(null);

  useEffect(() => {
    // Check for loaded preset or viewed prompt from sessionStorage
    const loadedPreset = sessionStorage.getItem('loadedPreset');
    const viewPrompt = sessionStorage.getItem('viewPrompt');

    if (loadedPreset) {
      const preset = JSON.parse(loadedPreset);
      setInitialValues(preset);
      sessionStorage.removeItem('loadedPreset');
      toast.info('Preset loaded! Modify and generate.');
    } else if (viewPrompt) {
      const prompt = JSON.parse(viewPrompt);
      setInitialValues(prompt);
      setGeneratedOutput({
        section0: prompt?.section0,
        section1: prompt?.section1,
        section2: prompt?.section2,
        section3: prompt?.section3,
        section4: prompt?.section4,
      });
      setPromptId(prompt?.id);
      sessionStorage.removeItem('viewPrompt');
    }
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (status === 'unauthenticated') {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <StudioHeader />
      
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Left Column - Input Form */}
          <div className="space-y-6">
            <GeneratorForm 
              onGenerate={(output, id) => {
                setGeneratedOutput(output);
                setPromptId(id);
              }}
              isGenerating={isGenerating}
              setIsGenerating={setIsGenerating}
              initialValues={initialValues}
            />
          </div>

          {/* Right Column - Output Display */}
          <div className="lg:sticky lg:top-6 h-fit">
            <OutputDisplay 
              output={generatedOutput} 
              isGenerating={isGenerating}
              promptId={promptId}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

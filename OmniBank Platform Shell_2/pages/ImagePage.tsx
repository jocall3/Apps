
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { PaintBrushIcon, PhotoIcon } from '../components/icons';

type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

const ImagePage: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [numberOfImages, setNumberOfImages] = useState<number>(1);
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);

    const handleGenerate = async () => {
        if (!prompt.trim() || !process.env.API_KEY) {
            setError('Prompt cannot be empty and API_KEY must be configured.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImages([]);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateImages({
                model: 'imagen-3.0-generate-002',
                prompt: prompt,
                config: {
                    numberOfImages: numberOfImages,
                    outputMimeType: 'image/jpeg',
                    aspectRatio: aspectRatio,
                },
            });

            const imageUrls = response.generatedImages.map(img => `data:image/jpeg;base64,${img.image.imageBytes}`);
            setGeneratedImages(imageUrls);

        } catch (err) {
            console.error("Image generation failed:", err);
            setError(err instanceof Error ? err.message : "An unknown error occurred during image generation.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const aspectRatios: AspectRatio[] = ["1:1", "16:9", "9:16", "4:3", "3:4"];

    return (
        <div className="flex-1 flex flex-col p-6 md:p-8 bg-background overflow-y-auto">
            <div className="max-w-7xl mx-auto w-full">
                 <header className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-text-main flex items-center gap-3">
                        <PaintBrushIcon className="w-10 h-10 text-primary" />
                        AI Image Studio
                    </h1>
                    <p className="text-text-secondary mt-2">
                        Craft stunning visuals from text. Describe your vision, select your options, and let the AI bring it to life.
                    </p>
                </header>

                <div className="bg-surface p-6 rounded-lg border border-border">
                    {/* Input and Controls */}
                    <div className="flex flex-col md:flex-row gap-4 items-start">
                        <textarea
                            rows={3}
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., An epic photorealistic portrait of a lone wolf in a snowy forest, cinematic lighting"
                            className="flex-grow w-full bg-surface-2 border border-border rounded-md py-2 px-3 focus:ring-2 focus:ring-primary focus:outline-none text-sm"
                            disabled={isLoading}
                        />
                         <div className="flex-shrink-0 flex items-center gap-4 w-full md:w-auto">
                            <div className="flex-1">
                                <label htmlFor="num-images" className="block text-xs font-medium text-text-secondary mb-1">Images</label>
                                <select 
                                    id="num-images" 
                                    value={numberOfImages} 
                                    onChange={e => setNumberOfImages(Number(e.target.value))}
                                    disabled={isLoading}
                                    className="w-full bg-surface-2 border border-border rounded-md py-2 px-3 focus:ring-2 focus:ring-primary focus:outline-none text-sm"
                                >
                                    {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}
                                </select>
                            </div>
                            <button
                                onClick={handleGenerate}
                                disabled={isLoading || !prompt.trim()}
                                className="self-end flex-shrink-0 bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-hover transition-colors font-semibold disabled:bg-gray-600 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Generating...' : 'Generate'}
                            </button>
                        </div>
                    </div>
                     {/* Aspect Ratio Selector */}
                    <div className="mt-4">
                        <label className="block text-xs font-medium text-text-secondary mb-2">Aspect Ratio</label>
                        <div className="flex flex-wrap gap-2">
                            {aspectRatios.map(ratio => (
                                <button
                                    key={ratio}
                                    onClick={() => setAspectRatio(ratio)}
                                    disabled={isLoading}
                                    className={`px-3 py-1.5 text-sm rounded-md border transition-colors disabled:opacity-50
                                        ${aspectRatio === ratio 
                                            ? 'bg-primary/20 border-primary text-primary' 
                                            : 'bg-surface-2 border-border text-text-secondary hover:border-text-secondary'
                                        }`
                                    }
                                >
                                    {ratio}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Results Gallery */}
                <div className="mt-8">
                    {isLoading && (
                        <div className="flex justify-center items-center flex-col p-10">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                            <p className="mt-4 text-text-secondary">Generating images, please wait...</p>
                        </div>
                    )}
                    {error && (
                        <div className="text-center text-danger p-4 bg-danger/10 rounded-md">
                            <p className="font-bold">Generation Failed</p>
                            <p className="text-sm mt-1">{error}</p>
                        </div>
                    )}
                    {!isLoading && !error && generatedImages.length === 0 && (
                        <div className="text-center text-text-secondary py-16 px-6 bg-surface border border-dashed border-border rounded-lg">
                             <PhotoIcon className="w-16 h-16 mx-auto text-gray-600"/>
                             <p className="mt-4 font-semibold">Your generated images will appear here</p>
                             <p className="text-sm">Enter a prompt above and click "Generate" to start.</p>
                        </div>
                    )}
                    {generatedImages.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {generatedImages.map((imgSrc, index) => (
                                <div key={index} className="group relative rounded-lg overflow-hidden border border-border">
                                    <img src={imgSrc} alt={`Generated image ${index + 1}`} className="w-full h-full object-cover bg-surface-2" />
                                    <a
                                        href={imgSrc}
                                        download={`omni-image-${index + 1}.jpeg`}
                                        className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-3 py-1.5 rounded-md backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        Download
                                    </a>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}

export default ImagePage;

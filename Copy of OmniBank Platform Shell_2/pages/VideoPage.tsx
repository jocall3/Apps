import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { PhotoIcon, VideoCameraIcon } from '../components/icons';

const loadingMessages = [
    "Warming up the digital director...",
    "Scouting virtual locations...",
    "Setting up the virtual cameras...",
    "Casting digital actors...",
    "Preparing the AI film crew...",
    "Action! The generative process has started.",
    "Rendering frame by frame... this can take a few minutes.",
    "Applying post-production effects...",
    "Finalizing the video master...",
    "The premiere is almost ready!"
];

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};


const VideoPage: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleGenerateVideo = async () => {
        if (!prompt.trim() || !process.env.API_KEY) {
            setError('Prompt cannot be empty and API_KEY must be configured.');
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setGeneratedVideoUrl(null);
        let messageIndex = 0;
        setLoadingMessage(loadingMessages[messageIndex]);
        const messageInterval = setInterval(() => {
            messageIndex = (messageIndex + 1) % loadingMessages.length;
            setLoadingMessage(loadingMessages[messageIndex]);
        }, 5000);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const generationPayload: any = {
                model: 'veo-2.0-generate-001',
                prompt: prompt,
                config: { numberOfVideos: 1 }
            };

            if (imageFile) {
                const base64Image = await fileToBase64(imageFile);
                generationPayload.image = {
                    imageBytes: base64Image,
                    mimeType: imageFile.type,
                };
            }

            let operation = await ai.models.generateVideos(generationPayload);
            
            while (!operation.done) {
                await new Promise(resolve => setTimeout(resolve, 10000));
                operation = await ai.operations.getVideosOperation({ operation: operation });
            }
            
            clearInterval(messageInterval);

            const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

            if (downloadLink) {
                const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
                if (!videoResponse.ok) {
                    throw new Error(`Failed to fetch video: ${videoResponse.statusText}`);
                }
                const videoBlob = await videoResponse.blob();
                const videoUrl = URL.createObjectURL(videoBlob);
                setGeneratedVideoUrl(videoUrl);
            } else {
                throw new Error('Video generation did not produce a valid link.');
            }

        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unknown error occurred during video generation.');
            clearInterval(messageInterval);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col p-6 md:p-8 bg-background overflow-y-auto">
            <div className="max-w-4xl mx-auto w-full">
                <header className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-text-main flex items-center gap-3">
                        <VideoCameraIcon className="w-10 h-10 text-primary" />
                        AI Video Generation Studio
                    </h1>
                    <p className="text-text-secondary mt-2">
                        Bring your ideas to life. Describe a scene, optionally add an image for guidance, and let our AI create a video for you.
                    </p>
                </header>

                <div className="bg-surface p-6 rounded-lg border border-border">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Left side: Inputs */}
                        <div className="space-y-6">
                            <div>
                                <label htmlFor="prompt" className="block text-sm font-medium text-text-secondary mb-2">
                                    Prompt
                                </label>
                                <textarea
                                    id="prompt"
                                    rows={5}
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    placeholder="e.g., A majestic lion roaring on a rocky cliff at sunset"
                                    className="w-full bg-surface-2 border border-border rounded-md py-2 px-3 focus:ring-2 focus:ring-primary focus:outline-none text-sm"
                                    disabled={isLoading}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-2">
                                    Guiding Image (Optional)
                                </label>
                                <div
                                    onClick={() => !isLoading && fileInputRef.current?.click()}
                                    className={`mt-2 flex justify-center rounded-lg border border-dashed border-border px-6 py-10 ${isLoading ? 'cursor-not-allowed bg-surface-2/50' : 'cursor-pointer hover:border-primary transition-colors'}`}
                                >
                                    <div className="text-center">
                                        <PhotoIcon className="mx-auto h-12 w-12 text-gray-500" aria-hidden="true" />
                                        <div className="mt-4 flex text-sm leading-6 text-gray-400">
                                            <p className="pl-1">
                                                {imageFile ? 'Click to change image' : 'Click to upload an image'}
                                            </p>
                                        </div>
                                        <p className="text-xs leading-5 text-gray-400">PNG, JPG, GIF up to 10MB</p>
                                    </div>
                                    <input ref={fileInputRef} id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" disabled={isLoading} />
                                </div>
                            </div>
                             <button
                                onClick={handleGenerateVideo}
                                disabled={isLoading || !prompt.trim()}
                                className="w-full flex justify-center items-center bg-primary text-white px-4 py-3 rounded-md hover:bg-primary-hover transition-colors font-semibold text-base disabled:bg-gray-600 disabled:cursor-not-allowed"
                            >
                                {isLoading ? 'Generating...' : 'Generate Video'}
                            </button>
                        </div>
                        
                        {/* Right side: Preview/Result */}
                        <div className="flex flex-col items-center justify-center bg-surface-2 rounded-lg border border-border min-h-[300px] p-4">
                            {isLoading ? (
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                                    <p className="mt-4 text-text-main font-semibold">Generating Video</p>
                                    <p className="text-text-secondary text-sm mt-1">{loadingMessage}</p>
                                </div>
                            ) : error ? (
                                <div className="text-center text-danger p-4">
                                    <p className="font-bold">Generation Failed</p>
                                    <p className="text-sm mt-2">{error}</p>
                                </div>
                            ) : generatedVideoUrl ? (
                                <div className="w-full">
                                     <video src={generatedVideoUrl} controls autoPlay loop className="w-full rounded-md aspect-video bg-black"></video>
                                     <a
                                        href={generatedVideoUrl}
                                        download={`omni-video-${Date.now()}.mp4`}
                                        className="mt-4 w-full block text-center bg-green-600/20 text-green-300 px-4 py-2 rounded-md hover:bg-green-600/40 transition-colors font-semibold text-sm"
                                     >
                                        Download Video
                                     </a>
                                </div>
                            ) : imagePreview ? (
                                <img src={imagePreview} alt="Image preview" className="max-h-full max-w-full object-contain rounded-md" />
                            ) : (
                                <div className="text-center text-text-secondary">
                                    <VideoCameraIcon className="w-16 h-16 mx-auto text-gray-600"/>
                                    <p className="mt-4">Your generated video will appear here.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VideoPage;

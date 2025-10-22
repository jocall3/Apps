import React, { useContext, useEffect, useState } from 'react';
import { DataContext } from '../context/DataContext';
import Card from './Card';
import { MarketplaceProduct } from '../types';
import { GoogleGenAI, Modality } from "@google/genai";

const ProductCard: React.FC<{ product: MarketplaceProduct; onBuy: (product: MarketplaceProduct) => void; onSimulateImpact: (product: MarketplaceProduct) => void; isRecommended: boolean }> = ({ product, onBuy, onSimulateImpact, isRecommended }) => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const generateImage = async () => {
            setIsLoading(true);
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
                const prompt = `A professional, photorealistic product shot of: ${product.name}, a ${product.category} that is described as: ${product.aiJustification}`;
                const response = await ai.models.generateContent({
                    model: 'gemini-2.0-flash-preview-image-generation',
                    contents: prompt,
                    config: {
                        responseModalities: [Modality.IMAGE],
                    },
                });
                const imagePart = response.candidates?.[0]?.content?.parts.find(part => part.inlineData);
                if (imagePart?.inlineData) {
                    const base64 = imagePart.inlineData.data;
                    const mimeType = imagePart.inlineData.mimeType;
                    setImageUrl(`data:${mimeType};base64,${base64}`);
                }
            } catch (error) {
                console.error("Failed to generate product image:", error);
                // Fallback image
                setImageUrl(`https://source.unsplash.com/random/400x300?${product.category},tech`);
            } finally {
                setIsLoading(false);
            }
        };

        generateImage();
    }, [product]);

    return (
        <div className="relative">
             {isRecommended && <div className="heat-effect absolute inset-0 rounded-xl"></div>}
            <div className="relative bg-gray-800/60 backdrop-blur-sm border border-gray-700/60 rounded-xl shadow-lg overflow-hidden flex flex-col h-full">
                {isRecommended && <div className="absolute top-2 right-2 text-xs bg-cyan-500/80 text-white font-bold px-2 py-0.5 rounded-full z-10">Recommended</div>}
                <div className="w-full h-48 bg-gray-700 flex items-center justify-center">
                    {isLoading ? (
                        <div className="h-5 w-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <img src={imageUrl || ''} alt={product.name} className="w-full h-full object-cover" />
                    )}
                </div>
                <div className="p-4 flex flex-col flex-grow">
                    <h4 className="text-lg font-semibold text-white truncate">{product.name}</h4>
                    <p className="text-sm text-gray-400 mb-2">{product.category}</p>
                    <p className="text-xs text-cyan-300/80 italic flex-grow mb-4">"{product.aiJustification}"</p>
                    
                    <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-700/50">
                        <p className="text-xl font-bold text-white">${product.price.toLocaleString()}</p>
                        <div className="flex items-center gap-2">
                            <button onClick={() => onSimulateImpact(product)} className="px-3 py-2 text-xs font-semibold rounded-lg bg-gray-600/50 hover:bg-gray-600 text-white transition-colors">Simulate</button>
                            <button 
                                onClick={() => onBuy(product)}
                                className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors bg-cyan-600 hover:bg-cyan-700 text-white`}
                            >
                                Buy
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


const MarketplaceView: React.FC = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error("MarketplaceView must be within a DataProvider.");

    const { marketplaceProducts, fetchMarketplaceProducts, isMarketplaceLoading, addProductToTransactions } = context;

    useEffect(() => {
        if (marketplaceProducts.length === 0) {
            fetchMarketplaceProducts();
        }
    }, []);

    const handlePurchase = (product: MarketplaceProduct) => {
        addProductToTransactions(product);
        alert(`Purchased ${product.name}!`);
    };

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-white tracking-wider">Plato's Marketplace</h2>

            {isMarketplaceLoading ? (
                 <p className="text-center text-gray-400">Plato AI is curating recommendations for you...</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {marketplaceProducts.map((p, i) => (
                        <ProductCard 
                            key={p.id} 
                            product={p} 
                            isRecommended={i === 0} 
                            onSimulateImpact={(p) => alert(`Simulating impact for ${p.name}`)} 
                            onBuy={handlePurchase} 
                        />
                    ))}
                </div>
            )}
             <style>{`
                .heat-effect {
                    background: radial-gradient(circle, rgba(6, 182, 212, 0.2) 0%, rgba(6, 182, 212, 0) 70%);
                    animation: pulse 3s infinite;
                    pointer-events: none;
                }
                @keyframes pulse {
                    0% { transform: scale(1); opacity: 0.5; }
                    50% { transform: scale(1.05); opacity: 0.7; }
                    100% { transform: scale(1); opacity: 0.5; }
                }
            `}</style>
        </div>
    );
};

export default MarketplaceView;

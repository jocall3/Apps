
import React, { useRef, useCallback } from 'react';

interface ImageUploaderProps {
  onImageUpload: (imageSrc: string) => void;
  uploadedImage: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, uploadedImage }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        onImageUpload(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div 
        className="w-full aspect-square bg-slate-700 rounded-lg flex items-center justify-center cursor-pointer border-2 border-dashed border-slate-500 hover:border-cyan-400 transition duration-300"
        onClick={handleClick}
      >
        {uploadedImage ? (
          <img src={uploadedImage} alt="Uploaded target" className="w-full h-full object-cover rounded-lg" />
        ) : (
          <div className="text-center text-slate-400 p-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="mt-2">Click to upload an image</p>
          </div>
        )}
      </div>
       <input
        type="file"
        ref={inputRef}
        onChange={handleFileChange}
        accept="image/png, image/jpeg"
        className="hidden"
      />
      <button onClick={handleClick} className="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300">
          {uploadedImage ? 'Change Image' : 'Select Image'}
      </button>
    </div>
  );
};

export default ImageUploader;

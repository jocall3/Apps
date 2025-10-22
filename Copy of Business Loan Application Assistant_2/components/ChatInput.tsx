
import React, { useState, useRef } from 'react';
import { SendIcon, UploadIcon } from './Icons';

interface ChatInputProps {
  onSendMessage: (message: string, image?: { mimeType: string; data: string }) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [message, setMessage] = useState('');
  const [image, setImage] = useState<{ file: File; preview: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImage({
        file,
        preview: URL.createObjectURL(file),
      });
    }
  };

  const handleSend = () => {
    if (isLoading || (!message.trim() && !image)) return;

    if (image) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Data = (reader.result as string).split(',')[1];
        onSendMessage(message, { mimeType: image.file.type, data: base64Data });
        setImage(null);
        setMessage('');
        if(fileInputRef.current) fileInputRef.current.value = "";
      };
      reader.readAsDataURL(image.file);
    } else {
      onSendMessage(message);
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="p-4 bg-white border-t border-gray-200">
      {image && (
        <div className="relative w-24 h-24 mb-2 rounded-md overflow-hidden">
          <img src={image.preview} alt="Upload preview" className="w-full h-full object-cover" />
          <button
            onClick={() => {
                setImage(null);
                if(fileInputRef.current) fileInputRef.current.value = "";
            }}
            className="absolute top-1 right-1 bg-gray-800 bg-opacity-50 text-white rounded-full p-1 text-xs"
          >
            &#x2715;
          </button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100 transition-colors"
          aria-label="Upload file"
        >
          <UploadIcon className="w-6 h-6" />
        </button>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message or upload a document..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
          disabled={isLoading || (!message.trim() && !image)}
          aria-label="Send message"
        >
          <SendIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ChatInput;

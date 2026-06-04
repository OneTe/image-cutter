import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { Translations } from '../types';

interface ImageUploaderProps {
  onImagesSelected: (files: File[]) => void;
  texts: Translations;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImagesSelected, texts }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | File[]) => {
    const images = Array.from(files).filter((file) => file.type.startsWith('image/'));
    if (images.length > 0) {
      onImagesSelected(images);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative group cursor-pointer flex flex-col items-center justify-center w-full h-80 
        rounded-2xl border-2 border-dashed transition-all duration-300
        ${isDragging 
          ? 'border-emerald-500 bg-emerald-50 scale-[1.01]' 
          : 'border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400'
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleChange}
      />
      
      <div className="flex flex-col items-center gap-4 text-center p-6 transition-transform duration-300 group-hover:-translate-y-1">
        <div className={`
          p-4 rounded-full transition-colors duration-300
          ${isDragging ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-500 group-hover:bg-emerald-50 group-hover:text-emerald-600'}
        `}>
          {isDragging ? <Upload size={32} /> : <ImageIcon size={32} />}
        </div>
        <div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            {texts.uploadTitle}
          </h3>
          <p className="text-sm text-gray-500">
            {texts.uploadDesc}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;

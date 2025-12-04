
import React, { useRef } from 'react';
import { TreeMorphState } from '../types';
import CameraIcon from './icons/CameraIcon';
import ScatterIcon from './icons/ScatterIcon';
import TreeIcon from './icons/TreeIcon';

interface UIProps {
  treeState: TreeMorphState;
  setTreeState: React.Dispatch<React.SetStateAction<TreeMorphState>>;
  onImageUpload: (imageBase64: string) => void;
}

const UI: React.FC<UIProps> = ({ treeState, setTreeState, onImageUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 500;
        canvas.height = 600;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // White background for Polaroid effect
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 500, 600);
        
        // Calculate image dimensions to fit 500x500 area, preserving aspect ratio
        const photoAreaHeight = 500;
        const scale = Math.min(500 / img.width, photoAreaHeight / img.height);
        const newWidth = img.width * scale;
        const newHeight = img.height * scale;
        const dx = (500 - newWidth) / 2;
        const dy = (photoAreaHeight - newHeight) / 2;

        ctx.drawImage(img, dx, dy, newWidth, newHeight);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        onImageUpload(dataUrl);
      };
      img.src = loadEvent.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const commonButtonClasses = "p-3 rounded-full bg-black bg-opacity-40 text-yellow-300 hover:bg-opacity-60 hover:text-white transition-all duration-300 backdrop-blur-sm shadow-lg shadow-black/50";

  return (
    <div className="absolute top-0 left-0 w-full p-4 flex justify-center z-10">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setTreeState(TreeMorphState.SCATTERED)}
          className={`${commonButtonClasses} ${treeState === TreeMorphState.SCATTERED ? 'text-white bg-yellow-600/50' : ''}`}
          aria-label="Scatter Elements"
        >
          <ScatterIcon />
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className={commonButtonClasses}
          aria-label="Upload Photo"
        >
          <CameraIcon />
        </button>
        <button
          onClick={() => setTreeState(TreeMorphState.TREE_SHAPE)}
          className={`${commonButtonClasses} ${treeState === TreeMorphState.TREE_SHAPE ? 'text-white bg-yellow-600/50' : ''}`}
          aria-label="Form Tree"
        >
          <TreeIcon />
        </button>
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageUpload}
        accept="image/*"
        className="hidden"
      />
    </div>
  );
};

export default UI;

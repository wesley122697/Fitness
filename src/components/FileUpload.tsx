import React, { useState } from 'react';
import type { WorkoutSession } from '../types';
import { FileParser } from '../utils/fileParser';

interface FileUploadProps {
  onDataLoaded: (sessions: WorkoutSession[]) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFile = async (file: File) => {
    setLoading(true);
    setError(null);

    try {
      const content = await file.text();
      let sessions: WorkoutSession[] = [];

      if (file.name.endsWith('.csv')) {
        sessions = FileParser.parseCSV(content);
      } else if (file.name.endsWith('.json')) {
        sessions = FileParser.parseJSON(content);
      } else {
        throw new Error('Unsupported file type. Please upload a CSV or JSON file.');
      }

      if (sessions.length === 0) {
        throw new Error('No workout data found in the file.');
      }

      onDataLoaded(sessions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse file');
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 transition-colors ${
          dragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-white hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".csv,.json"
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={loading}
        />

        <div className="text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="mt-4">
            <p className="text-lg font-medium text-gray-700">
              {loading ? 'Processing...' : 'Drop your workout data here'}
            </p>
            <p className="mt-1 text-sm text-gray-500">or click to browse</p>
            <p className="mt-2 text-xs text-gray-400">Supports CSV and JSON files</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      <div className="mt-6 flex gap-4">
        <button
          onClick={() => FileParser.downloadTemplate()}
          className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
        >
          Download CSV Template
        </button>
        <button
          onClick={() => {
            const example = [
              {
                id: 'example-1',
                date: '2026-01-01',
                exercises: [
                  { name: 'Bench Press', sets: 3, reps: 8, weight: 135, date: '2026-01-01' },
                  { name: 'Squat', sets: 4, reps: 10, weight: 185, date: '2026-01-01' },
                ],
              },
            ];
            const blob = new Blob([JSON.stringify(example, null, 2)], {
              type: 'application/json',
            });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'workout_example.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
          }}
          className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
        >
          Download JSON Example
        </button>
      </div>
    </div>
  );
};

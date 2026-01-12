import React, { useState } from 'react';
import type { WorkoutSession, ExcelData, ValidationResult } from '../types';
import { FileParser } from '../utils/fileParser';
import { parseExcelFile } from '../utils/excelParser';
import { downloadTemplate } from '../utils/excelExporter';
import { ValidationErrors } from './ValidationErrors';

interface FileUploadProps {
  onDataLoaded: (sessions: WorkoutSession[]) => void;
  onExcelDataLoaded?: (data: ExcelData) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded, onExcelDataLoaded }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [validation, setValidation] = useState<ValidationResult | null>(null);

  const handleFile = async (file: File) => {
    setLoading(true);
    setError(null);
    setValidation(null);

    try {
      const fileName = file.name.toLowerCase();

      // Handle Excel files
      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        const result = await parseExcelFile(file);

        if (!result.validation.valid) {
          setValidation(result.validation);
          return;
        }

        // Show warnings but continue
        if (result.validation.warnings.length > 0) {
          setValidation(result.validation);
        }

        if (result.data) {
          // If we have Excel-specific handler, use it
          if (onExcelDataLoaded) {
            onExcelDataLoaded(result.data);
          } else {
            // Fallback to sessions-only handler
            onDataLoaded(result.data.sessions);
          }
        }
        return;
      }

      // Handle CSV/JSON files (legacy support)
      const content = await file.text();
      let sessions: WorkoutSession[] = [];

      if (fileName.endsWith('.csv')) {
        sessions = FileParser.parseCSV(content);
      } else if (fileName.endsWith('.json')) {
        sessions = FileParser.parseJSON(content);
      } else {
        throw new Error('Unsupported file type. Please upload an Excel (.xlsx), CSV, or JSON file.');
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

  const handleDownloadTemplate = () => {
    downloadTemplate();
  };

  const handleDismissValidation = () => {
    setValidation(null);
    setError(null);
  };

  // Show validation errors/warnings
  if (validation && (!validation.valid || validation.warnings.length > 0)) {
    return (
      <div className="w-full max-w-2xl mx-auto p-6">
        <ValidationErrors
          validation={validation}
          onDismiss={handleDismissValidation}
          onDownloadTemplate={handleDownloadTemplate}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      {/* Excel file upload banner */}
      <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-green-800">Excel Support</h3>
            <p className="text-sm text-green-700 mt-1">
              Upload your workout data as an Excel file (.xlsx) for the best experience.
              Your data will be saved back to Excel after each session.
            </p>
          </div>
        </div>
      </div>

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
          accept=".xlsx,.xls,.csv,.json"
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
            <p className="mt-2 text-xs text-gray-400">
              Supports Excel (.xlsx), CSV, and JSON files
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start gap-2">
            <span className="text-red-500 font-bold">X</span>
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Template download buttons */}
      <div className="mt-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Need a template?</h4>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleDownloadTemplate}
            className="flex-1 bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 transition-colors text-sm font-medium flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download Excel Template
          </button>
          <button
            onClick={() => FileParser.downloadTemplate()}
            className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-md hover:bg-gray-200 transition-colors text-sm font-medium"
          >
            Download CSV Template
          </button>
        </div>
      </div>

      {/* Expected format info */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Expected Excel Format</h4>
        <div className="text-xs text-gray-600 space-y-1">
          <p><strong>Required sheet:</strong> Sessions</p>
          <p><strong>Required columns:</strong> Date, Machine, Exercise, Sets, Reps, Weight</p>
          <p><strong>Optional columns:</strong> MuscleGroup, Notes, Completed, SessionID</p>
          <p><strong>Optional sheets:</strong> Machines (equipment list), UserProfile (your settings)</p>
        </div>
      </div>
    </div>
  );
};

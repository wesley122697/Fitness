import React from 'react';
import type { ValidationResult, ValidationError, ValidationWarning } from '../types';

interface ValidationErrorsProps {
  validation: ValidationResult;
  onDismiss?: () => void;
  onDownloadTemplate?: () => void;
}

export const ValidationErrors: React.FC<ValidationErrorsProps> = ({
  validation,
  onDismiss,
  onDownloadTemplate
}) => {
  const fatalErrors = validation.errors.filter(e => e.fatal);
  const nonFatalErrors = validation.errors.filter(e => !e.fatal);

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
          <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800">Import Errors</h3>
          <p className="text-sm text-gray-500">
            {fatalErrors.length > 0
              ? 'Please fix the following issues before importing'
              : 'Some issues were found but data was imported'}
          </p>
        </div>
      </div>

      {/* Fatal Errors */}
      {fatalErrors.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-red-800 mb-2 flex items-center gap-1">
            <span className="text-red-500">X</span> Critical Errors ({fatalErrors.length})
          </h4>
          <div className="space-y-2">
            {fatalErrors.map((error, index) => (
              <ErrorItem key={index} error={error} />
            ))}
          </div>
        </div>
      )}

      {/* Non-Fatal Errors */}
      {nonFatalErrors.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-orange-800 mb-2 flex items-center gap-1">
            <span className="text-orange-500">!</span> Errors ({nonFatalErrors.length})
          </h4>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {nonFatalErrors.slice(0, 10).map((error, index) => (
              <ErrorItem key={index} error={error} />
            ))}
            {nonFatalErrors.length > 10 && (
              <p className="text-xs text-gray-500 italic">
                ...and {nonFatalErrors.length - 10} more errors
              </p>
            )}
          </div>
        </div>
      )}

      {/* Warnings */}
      {validation.warnings.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-yellow-800 mb-2 flex items-center gap-1">
            <span className="text-yellow-500">i</span> Warnings ({validation.warnings.length})
          </h4>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {validation.warnings.slice(0, 5).map((warning, index) => (
              <WarningItem key={index} warning={warning} />
            ))}
            {validation.warnings.length > 5 && (
              <p className="text-xs text-gray-500 italic">
                ...and {validation.warnings.length - 5} more warnings
              </p>
            )}
          </div>
        </div>
      )}

      {/* Help text for common errors */}
      {fatalErrors.some(e => e.type === 'MISSING_SHEET') && (
        <div className="p-3 bg-blue-50 rounded-lg mb-4">
          <p className="text-sm text-blue-800">
            <strong>Tip:</strong> Your Excel file must have a sheet named "Sessions".
            Download the template below for the correct format.
          </p>
        </div>
      )}

      {fatalErrors.some(e => e.type === 'MISSING_COLUMN') && (
        <div className="p-3 bg-blue-50 rounded-lg mb-4">
          <p className="text-sm text-blue-800">
            <strong>Required columns:</strong> Date, Machine, Exercise, Sets, Reps, Weight
          </p>
          <p className="text-xs text-blue-600 mt-1">
            Optional columns: MuscleGroup, Notes, Completed, SessionID
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 mt-4">
        {onDownloadTemplate && (
          <button
            onClick={onDownloadTemplate}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium text-sm"
          >
            Download Template
          </button>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors font-medium text-sm"
          >
            {fatalErrors.length > 0 ? 'Try Again' : 'Continue Anyway'}
          </button>
        )}
      </div>
    </div>
  );
};

const ErrorItem: React.FC<{ error: ValidationError }> = ({ error }) => (
  <div className="p-2 bg-red-50 border border-red-100 rounded text-sm">
    <div className="flex items-start gap-2">
      <span className="text-red-500 font-bold">X</span>
      <div className="flex-1">
        <p className="text-red-800">{error.message}</p>
        {error.sheet && (
          <p className="text-xs text-red-600 mt-0.5">
            Sheet: {error.sheet}
            {error.column && ` | Column: ${error.column}`}
            {error.row && ` | Row: ${error.row}`}
          </p>
        )}
      </div>
    </div>
  </div>
);

const WarningItem: React.FC<{ warning: ValidationWarning }> = ({ warning }) => (
  <div className="p-2 bg-yellow-50 border border-yellow-100 rounded text-sm">
    <div className="flex items-start gap-2">
      <span className="text-yellow-500">!</span>
      <div className="flex-1">
        <p className="text-yellow-800">{warning.message}</p>
        {warning.sheet && (
          <p className="text-xs text-yellow-600 mt-0.5">
            Sheet: {warning.sheet}
            {warning.row && ` | Row: ${warning.row}`}
          </p>
        )}
      </div>
    </div>
  </div>
);

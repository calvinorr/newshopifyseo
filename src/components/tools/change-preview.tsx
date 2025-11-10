'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X, Edit2, ArrowRight, AlertCircle, TrendingUp } from 'lucide-react';

export interface ChangePreview {
  productId: string;
  productTitle: string;
  changeType: 'meta_description' | 'title';
  current: {
    value: string;
    score: number;
    issues: string[];
  };
  proposed: {
    value: string;
    score: number;
    improvements: string[];
  };
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  characterCount?: {
    current: number;
    proposed: number;
    optimal: string;
  };
}

interface ChangePreviewProps {
  preview: ChangePreview;
  onApprove: (productId: string) => void;
  onSkip: (productId: string) => void;
  onEdit?: (productId: string, newValue: string) => void;
  approved: boolean;
  skipped: boolean;
}

export function ChangePreviewCard({
  preview,
  onApprove,
  onSkip,
  onEdit,
  approved,
  skipped,
}: ChangePreviewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(preview.proposed.value);

  const impactColors = {
    high: 'bg-green-100 text-green-800 border-green-300',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    low: 'bg-blue-100 text-blue-800 border-blue-300',
  };

  const impactLabels = {
    high: 'High Impact',
    medium: 'Medium Impact',
    low: 'Low Impact',
  };

  const handleSaveEdit = () => {
    if (onEdit) {
      onEdit(preview.productId, editValue);
    }
    setIsEditing(false);
  };

  return (
    <Card className={`mb-4 ${approved ? 'border-green-500 bg-green-50' : skipped ? 'border-gray-300 bg-gray-50 opacity-50' : ''}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{preview.productTitle}</CardTitle>
            <CardDescription className="mt-1">
              {preview.changeType === 'meta_description' ? 'Meta Description' : 'Product Title'} Optimization
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Badge className={impactColors[preview.impact]}>
              <TrendingUp className="w-3 h-3 mr-1" />
              {impactLabels[preview.impact]}
            </Badge>
            <Badge variant="outline">
              Confidence: {preview.confidence}%
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Score Improvement */}
        <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium text-blue-900">SEO Score</div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-blue-900">{preview.current.score}</span>
              <ArrowRight className="w-4 h-4 text-blue-600" />
              <span className="text-xl font-bold text-green-600">{preview.proposed.score}</span>
              <span className="text-sm text-green-600 font-medium">
                (+{preview.proposed.score - preview.current.score})
              </span>
            </div>
          </div>
        </div>

        {/* Character Count (for meta descriptions) */}
        {preview.characterCount && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Character Count</span>
              <div className="flex items-center gap-2">
                <span className={preview.characterCount.current < 120 || preview.characterCount.current > 160 ? 'text-red-600' : 'text-gray-900'}>
                  {preview.characterCount.current}
                </span>
                <ArrowRight className="w-3 h-3 text-gray-400" />
                <span className="text-green-600 font-medium">{preview.characterCount.proposed}</span>
                <span className="text-xs text-gray-500">
                  (optimal: {preview.characterCount.optimal})
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Side-by-side comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Current Value */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-semibold text-gray-700">Current</span>
              {preview.current.value === '[Missing]' && (
                <AlertCircle className="w-4 h-4 text-red-500" />
              )}
            </div>
            <p className={`text-sm mb-3 ${preview.current.value === '[Missing]' ? 'text-red-500 italic' : 'text-gray-900'}`}>
              {preview.current.value}
            </p>
            {preview.current.issues.length > 0 && (
              <div className="space-y-1">
                <div className="text-xs font-medium text-red-600">Issues:</div>
                {preview.current.issues.map((issue, idx) => (
                  <div key={idx} className="text-xs text-red-600 flex items-start gap-1">
                    <X className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span>{issue}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Proposed Value */}
          <div className="border rounded-lg p-4 bg-green-50 border-green-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-green-700">Proposed</span>
              {onEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                  className="h-6 px-2"
                >
                  <Edit2 className="w-3 h-3 mr-1" />
                  Edit
                </Button>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-full p-2 text-sm border rounded resize-none"
                  rows={4}
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveEdit}>
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditValue(preview.proposed.value);
                      setIsEditing(false);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-gray-900 mb-3">{preview.proposed.value}</p>
                {preview.proposed.improvements.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-green-700">Improvements:</div>
                    {preview.proposed.improvements.map((improvement, idx) => (
                      <div key={idx} className="text-xs text-green-700 flex items-start gap-1">
                        <Check className="w-3 h-3 mt-0.5 flex-shrink-0" />
                        <span>{improvement}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {!approved && !skipped && (
          <div className="flex gap-3 justify-end">
            <Button
              variant="outline"
              onClick={() => onSkip(preview.productId)}
              className="flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Skip
            </Button>
            <Button
              onClick={() => onApprove(preview.productId)}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
            >
              <Check className="w-4 h-4" />
              Approve Change
            </Button>
          </div>
        )}

        {/* Status Badges */}
        {approved && (
          <div className="flex items-center gap-2 p-3 bg-green-100 rounded-lg border border-green-300">
            <Check className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-700">Approved - Will be applied</span>
          </div>
        )}

        {skipped && (
          <div className="flex items-center gap-2 p-3 bg-gray-100 rounded-lg border border-gray-300">
            <X className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Skipped</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default ChangePreviewCard;

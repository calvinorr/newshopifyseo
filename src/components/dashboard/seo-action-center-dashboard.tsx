'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Zap,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Loader2,
} from 'lucide-react';
import { ChangePreviewCard, ChangePreview } from '../tools/change-preview';
import { useAnalyticsStore } from '@/lib/store';
import {
  getChangeHistory,
  getRollbackableChanges,
  getChangeStats,
  getChangeSummary,
} from '@/lib/change-management';

export function SEOActionCenterDashboard() {
  const { shopifyConfig: config } = useAnalyticsStore();
  const [previews, setPreviews] = useState<ChangePreview[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [approvedIds, setApprovedIds] = useState<Set<string>>(new Set());
  const [skippedIds, setSkippedIds] = useState<Set<string>>(new Set());
  const [isLoadingPreviews, setIsLoadingPreviews] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [applyProgress, setApplyProgress] = useState(0);
  const [appliedChangeId, setAppliedChangeId] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'meta_description' | 'title' | 'history'>('meta_description');

  // Fetch previews on mount
  useEffect(() => {
    if (config?.shop && config?.accessToken) {
      loadPreviews('meta_description');
    }
  }, [config]);

  const loadPreviews = async (changeType: 'meta_description' | 'title') => {
    if (!config) return;

    setIsLoadingPreviews(true);
    try {
      const response = await fetch('/api/seo/preview-changes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shop: config.shop,
          accessToken: config.accessToken,
          changeType,
          limit: 250,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setPreviews(data.previews);
        setCurrentIndex(0);
        setApprovedIds(new Set());
        setSkippedIds(new Set());
        setShowResults(false);
      } else {
        console.error('Failed to load previews:', data.error);
      }
    } catch (error) {
      console.error('Error loading previews:', error);
    } finally {
      setIsLoadingPreviews(false);
    }
  };

  const handleApprove = (productId: string) => {
    setApprovedIds(prev => new Set([...prev, productId]));
    setSkippedIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(productId);
      return newSet;
    });
  };

  const handleSkip = (productId: string) => {
    setSkippedIds(prev => new Set([...prev, productId]));
    setApprovedIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(productId);
      return newSet;
    });
  };

  const handleNext = () => {
    if (currentIndex < previews.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleApproveAll = () => {
    const allIds = new Set(previews.map(p => p.productId));
    setApprovedIds(allIds);
    setSkippedIds(new Set());
  };

  const handleApplyChanges = async () => {
    if (!config || approvedIds.size === 0) return;

    setIsApplying(true);
    setApplyProgress(0);

    try {
      const approvedPreviews = previews.filter(p => approvedIds.has(p.productId));

      const changes = approvedPreviews.map(preview => ({
        productId: preview.productId,
        updates: {
          metaDescription: preview.changeType === 'meta_description' ? preview.proposed.value : undefined,
          title: preview.changeType === 'title' ? preview.proposed.value : undefined,
        },
      }));

      // Simulate progress
      const progressInterval = setInterval(() => {
        setApplyProgress(prev => Math.min(prev + 100 / changes.length, 90));
      }, 500);

      const response = await fetch('/api/seo/apply-changes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shop: config.shop,
          accessToken: config.accessToken,
          changes,
          changeType: activeTab,
        }),
      });

      clearInterval(progressInterval);
      setApplyProgress(100);

      const data = await response.json();

      if (data.success) {
        setAppliedChangeId(data.changeId);
        setResults(data.results);
        setShowResults(true);
      } else {
        console.error('Failed to apply changes:', data.error);
        alert(`Failed to apply changes: ${data.error}`);
      }
    } catch (error) {
      console.error('Error applying changes:', error);
      alert('An error occurred while applying changes');
    } finally {
      setIsApplying(false);
    }
  };

  const handleRollback = async (changeId: string) => {
    if (!config) return;

    const confirmed = confirm('Are you sure you want to undo these changes? This will restore all products to their previous values.');
    if (!confirmed) return;

    try {
      const response = await fetch('/api/seo/rollback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shop: config.shop,
          accessToken: config.accessToken,
          changeId,
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert(`Successfully rolled back ${data.results.successful} products!`);
        // Reload previews to show current state
        loadPreviews(activeTab === 'meta_description' || activeTab === 'title' ? activeTab : 'meta_description');
      } else {
        alert(`Rollback failed: ${data.error}`);
      }
    } catch (error) {
      console.error('Error rolling back:', error);
      alert('An error occurred during rollback');
    }
  };

  const currentPreview = previews[currentIndex];
  const approvedCount = approvedIds.size;
  const skippedCount = skippedIds.size;
  const remainingCount = previews.length - approvedCount - skippedCount;

  const summary = previews.length > 0 ? {
    highImpact: previews.filter(p => p.impact === 'high').length,
    mediumImpact: previews.filter(p => p.impact === 'medium').length,
    lowImpact: previews.filter(p => p.impact === 'low').length,
  } : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">SEO Action Center</h2>
        <p className="text-muted-foreground mt-2">
          Preview and apply SEO improvements to your products safely
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={(val) => {
        setActiveTab(val as any);
        if (val === 'meta_description' || val === 'title') {
          loadPreviews(val as 'meta_description' | 'title');
        }
      }}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="meta_description">
            Meta Descriptions
            {summary && summary.highImpact + summary.mediumImpact > 0 && (
              <Badge variant="destructive" className="ml-2">
                {summary.highImpact + summary.mediumImpact}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="title">
            Product Titles
            {summary && summary.highImpact + summary.mediumImpact > 0 && (
              <Badge variant="destructive" className="ml-2">
                {summary.highImpact + summary.mediumImpact}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history">Change History</TabsTrigger>
        </TabsList>

        {/* Meta Description Tab */}
        <TabsContent value="meta_description" className="space-y-6">
          {isLoadingPreviews ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <span className="ml-3 text-lg">Loading opportunities...</span>
              </CardContent>
            </Card>
          ) : showResults ? (
            <ResultsView
              results={results}
              changeId={appliedChangeId}
              onRollback={handleRollback}
              onClose={() => {
                setShowResults(false);
                loadPreviews('meta_description');
              }}
            />
          ) : previews.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
                <h3 className="text-xl font-semibold mb-2">All Caught Up!</h3>
                <p className="text-muted-foreground text-center">
                  All your products have optimized meta descriptions. Great job!
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Summary Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Opportunities Found</CardTitle>
                  <CardDescription>
                    {previews.length} products can be improved
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-2xl font-bold text-green-700">{summary?.highImpact || 0}</div>
                      <div className="text-sm text-green-600">High Impact</div>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="text-2xl font-bold text-yellow-700">{summary?.mediumImpact || 0}</div>
                      <div className="text-sm text-yellow-600">Medium Impact</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="text-2xl font-bold text-blue-700">{summary?.lowImpact || 0}</div>
                      <div className="text-sm text-blue-600">Low Impact</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Progress Card */}
              {!isApplying && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Review Progress</p>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          <span className="text-green-600 font-medium">✓ {approvedCount} Approved</span>
                          <span>⊘ {skippedCount} Skipped</span>
                          <span>{remainingCount} Pending</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">{currentIndex + 1} / {previews.length}</div>
                      </div>
                    </div>
                    <Progress value={((approvedCount + skippedCount) / previews.length) * 100} />
                  </CardContent>
                </Card>
              )}

              {/* Current Preview */}
              {currentPreview && !isApplying && (
                <div>
                  <ChangePreviewCard
                    preview={currentPreview}
                    onApprove={handleApprove}
                    onSkip={handleSkip}
                    approved={approvedIds.has(currentPreview.productId)}
                    skipped={skippedIds.has(currentPreview.productId)}
                  />

                  {/* Navigation */}
                  <div className="flex items-center justify-between mt-4">
                    <Button
                      variant="outline"
                      onClick={handlePrevious}
                      disabled={currentIndex === 0}
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>

                    <Button
                      variant="outline"
                      onClick={handleApproveAll}
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      Approve All Remaining ({remainingCount})
                    </Button>

                    <Button
                      variant="outline"
                      onClick={handleNext}
                      disabled={currentIndex === previews.length - 1}
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>

                  {/* Apply Button */}
                  {approvedCount > 0 && (
                    <div className="mt-6">
                      <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-semibold text-blue-900">
                                Ready to Apply Changes
                              </h3>
                              <p className="text-sm text-blue-700 mt-1">
                                {approvedCount} product{approvedCount !== 1 ? 's' : ''} will be updated. You can undo within 24 hours.
                              </p>
                            </div>
                            <Button
                              size="lg"
                              onClick={handleApplyChanges}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <Zap className="w-5 h-5 mr-2" />
                              Apply {approvedCount} Change{approvedCount !== 1 ? 's' : ''}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              )}

              {/* Applying Progress */}
              {isApplying && (
                <Card>
                  <CardContent className="py-12">
                    <div className="flex flex-col items-center justify-center">
                      <Loader2 className="w-16 h-16 animate-spin text-blue-600 mb-4" />
                      <h3 className="text-xl font-semibold mb-2">Applying Changes...</h3>
                      <p className="text-muted-foreground text-center mb-6">
                        Updating {approvedCount} product{approvedCount !== 1 ? 's' : ''} in your Shopify store
                      </p>
                      <div className="w-full max-w-md">
                        <Progress value={applyProgress} className="h-2" />
                        <p className="text-sm text-center mt-2 text-muted-foreground">
                          {Math.round(applyProgress)}% complete
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        {/* Title Tab */}
        <TabsContent value="title" className="space-y-6">
          {isLoadingPreviews ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                <span className="ml-3 text-lg">Loading title optimization opportunities...</span>
              </CardContent>
            </Card>
          ) : showResults ? (
            <ResultsView
              results={results}
              changeId={appliedChangeId}
              onRollback={handleRollback}
              onClose={() => {
                setShowResults(false);
                loadPreviews('title');
              }}
            />
          ) : previews.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
                <h3 className="text-xl font-semibold mb-2">All Caught Up!</h3>
                <p className="text-muted-foreground text-center">
                  All your product titles are optimized. Great job!
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Summary Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Title Optimization Opportunities</CardTitle>
                  <CardDescription>
                    {previews.length} products can be improved
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-2xl font-bold text-green-700">{summary?.highImpact || 0}</div>
                      <div className="text-sm text-green-600">High Impact</div>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="text-2xl font-bold text-yellow-700">{summary?.mediumImpact || 0}</div>
                      <div className="text-sm text-yellow-600">Medium Impact</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="text-2xl font-bold text-blue-700">{summary?.lowImpact || 0}</div>
                      <div className="text-sm text-blue-600">Low Impact</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Progress Card */}
              {!isApplying && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Review Progress</p>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          <span className="text-green-600 font-medium">✓ {approvedCount} Approved</span>
                          <span>⊘ {skippedCount} Skipped</span>
                          <span>{remainingCount} Pending</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">{currentIndex + 1} / {previews.length}</div>
                      </div>
                    </div>
                    <Progress value={((approvedCount + skippedCount) / previews.length) * 100} />
                  </CardContent>
                </Card>
              )}

              {/* Current Preview */}
              {currentPreview && !isApplying && (
                <div>
                  <ChangePreviewCard
                    preview={currentPreview}
                    onApprove={handleApprove}
                    onSkip={handleSkip}
                    approved={approvedIds.has(currentPreview.productId)}
                    skipped={skippedIds.has(currentPreview.productId)}
                  />

                  {/* Navigation */}
                  <div className="flex items-center justify-between mt-4">
                    <Button
                      variant="outline"
                      onClick={handlePrevious}
                      disabled={currentIndex === 0}
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" />
                      Previous
                    </Button>

                    <Button
                      variant="outline"
                      onClick={handleApproveAll}
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      Approve All Remaining ({remainingCount})
                    </Button>

                    <Button
                      variant="outline"
                      onClick={handleNext}
                      disabled={currentIndex === previews.length - 1}
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>

                  {/* Apply Button */}
                  {approvedCount > 0 && (
                    <div className="mt-6">
                      <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-semibold text-blue-900">
                                Ready to Apply Changes
                              </h3>
                              <p className="text-sm text-blue-700 mt-1">
                                {approvedCount} product title{approvedCount !== 1 ? 's' : ''} will be updated. You can undo within 24 hours.
                              </p>
                            </div>
                            <Button
                              size="lg"
                              onClick={handleApplyChanges}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <Zap className="w-5 h-5 mr-2" />
                              Apply {approvedCount} Change{approvedCount !== 1 ? 's' : ''}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              )}

              {/* Applying Progress */}
              {isApplying && (
                <Card>
                  <CardContent className="py-12">
                    <div className="flex flex-col items-center justify-center">
                      <Loader2 className="w-16 h-16 animate-spin text-blue-600 mb-4" />
                      <h3 className="text-xl font-semibold mb-2">Applying Changes...</h3>
                      <p className="text-muted-foreground text-center mb-6">
                        Updating {approvedCount} product title{approvedCount !== 1 ? 's' : ''} in your Shopify store
                      </p>
                      <div className="w-full max-w-md">
                        <Progress value={applyProgress} className="h-2" />
                        <p className="text-sm text-center mt-2 text-muted-foreground">
                          {Math.round(applyProgress)}% complete
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <ChangeHistoryView onRollback={handleRollback} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Results View Component
function ResultsView({
  results,
  changeId,
  onRollback,
  onClose,
}: {
  results: any;
  changeId: string | null;
  onRollback: (changeId: string) => void;
  onClose: () => void;
}) {
  return (
    <Card className="bg-green-50 border-green-300">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl text-green-900 flex items-center gap-2">
              <CheckCircle2 className="w-8 h-8" />
              Changes Applied Successfully!
            </CardTitle>
            <CardDescription className="mt-2 text-green-700">
              Your products have been updated with improved SEO
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-white rounded-lg">
            <div className="text-3xl font-bold text-green-600">{results.successful}</div>
            <div className="text-sm text-muted-foreground">Successfully Updated</div>
          </div>
          <div className="p-4 bg-white rounded-lg">
            <div className="text-3xl font-bold text-gray-600">{results.totalAttempted}</div>
            <div className="text-sm text-muted-foreground">Total Attempted</div>
          </div>
          {results.failed > 0 && (
            <div className="p-4 bg-white rounded-lg">
              <div className="text-3xl font-bold text-red-600">{results.failed}</div>
              <div className="text-sm text-muted-foreground">Failed</div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button onClick={onClose} size="lg" className="flex-1">
            Done
          </Button>
          {changeId && (
            <Button
              variant="outline"
              onClick={() => onRollback(changeId)}
              size="lg"
              className="flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Undo Changes
            </Button>
          )}
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start gap-2 text-sm text-blue-900">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div>
              <strong>You can undo these changes within 24 hours.</strong> After that, the rollback option will expire.
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Change History View Component
function ChangeHistoryView({ onRollback }: { onRollback: (changeId: string) => void }) {
  const [history, setHistory] = useState(getChangeHistory());
  const [stats, setStats] = useState(getChangeStats());

  useEffect(() => {
    // Refresh history when tab is opened
    setHistory(getChangeHistory());
    setStats(getChangeStats());
  }, []);

  const rollbackableChanges = getRollbackableChanges();

  return (
    <div className="space-y-6">
      {/* Stats Card */}
      <Card>
        <CardHeader>
          <CardTitle>Change Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-700">{stats.totalChanges}</div>
              <div className="text-sm text-blue-600">Total Changes</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-700">{stats.last24Hours}</div>
              <div className="text-sm text-green-600">Last 24 Hours</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-700">{stats.productsModified}</div>
              <div className="text-sm text-purple-600">Products Modified</div>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-700">{stats.rollbackable}</div>
              <div className="text-sm text-orange-600">Can Rollback</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History List */}
      <div className="space-y-3">
        {history.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Clock className="w-16 h-16 text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Change History</h3>
              <p className="text-muted-foreground text-center">
                Changes you make will appear here
              </p>
            </CardContent>
          </Card>
        ) : (
          history.map((change) => {
            const canRollback = rollbackableChanges.some(rc => rc.id === change.id);
            const summary = getChangeSummary(change.id);

            return (
              <Card key={change.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{summary}</h3>
                      <div className="flex gap-3 mt-2 text-sm text-muted-foreground">
                        <span>Status: {change.status}</span>
                        <span>•</span>
                        <span>{change.productsAffected} products</span>
                      </div>
                    </div>
                    {canRollback && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onRollback(change.id)}
                        className="flex items-center gap-2"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Undo
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

export default SEOActionCenterDashboard;

'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Loader2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  monthlyCoins: number;
  billingPeriod: string;
  stripePriceId: string | null;
  isActive: boolean;
  displayOrder: number;
  isMostPopular: boolean;
  features: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function PlansTab() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    monthlyCoins: '',
    billingPeriod: 'Monthly',
    stripePriceId: '',
    isActive: true,
    displayOrder: '0',
    isMostPopular: false,
    features: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await fetch('/api/admin/plans');
      if (!res.ok) throw new Error('Failed to fetch plans');
      const data = await res.json();
      setPlans(data.plans);
    } catch (error) {
      console.error('Error fetching plans:', error);
      toast.error('Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Process features: convert newline-separated string to JSON array
      const featuresArray = formData.features
        ? formData.features.split('\n').filter(f => f.trim() !== '')
        : [];
      const featuresJson = featuresArray.length > 0 ? JSON.stringify(featuresArray) : null;

      const res = await fetch('/api/admin/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          features: featuresJson,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to create plan');
      }

      const data = await res.json();
      setPlans([...plans, data.plan]);
      toast.success('Plan created successfully!', {
        description: 'Changes take effect immediately on the next checkout.',
        duration: 5000,
      });
      resetForm();
      setShowCreateForm(false);
    } catch (error: any) {
      console.error('Error creating plan:', error);
      toast.error(error.message || 'Failed to create plan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;

    setSubmitting(true);

    try {
      // Process features: convert newline-separated string to JSON array
      const featuresArray = formData.features
        ? formData.features.split('\n').filter(f => f.trim() !== '')
        : [];
      const featuresJson = featuresArray.length > 0 ? JSON.stringify(featuresArray) : null;

      const res = await fetch(`/api/admin/plans/${editingPlan.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          features: featuresJson,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to update plan');
      }

      const data = await res.json();
      setPlans(plans.map((p) => (p.id === editingPlan.id ? data.plan : p)));
      toast.success('Plan updated successfully!', {
        description: 'Changes take effect immediately. Users will see updated pricing and Stripe Price ID on the next checkout.',
        duration: 6000,
      });
      resetForm();
      setEditingPlan(null);
    } catch (error: any) {
      console.error('Error updating plan:', error);
      toast.error(error.message || 'Failed to update plan');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePlan = async (planId: string) => {
    if (!confirm('Are you sure you want to delete this plan? This action cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/plans/${planId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to delete plan');
      }

      setPlans(plans.filter((p) => p.id !== planId));
      toast.success('Plan deleted successfully');
    } catch (error: any) {
      console.error('Error deleting plan:', error);
      toast.error(error.message || 'Failed to delete plan');
    }
  };

  const startEdit = (plan: Plan) => {
    setEditingPlan(plan);
    
    // Parse features from JSON array to newline-separated string
    let featuresText = '';
    if (plan.features) {
      try {
        const featuresArray = JSON.parse(plan.features);
        featuresText = featuresArray.join('\n');
      } catch (e) {
        featuresText = '';
      }
    }
    
    setFormData({
      name: plan.name,
      description: plan.description,
      price: plan.price.toString(),
      monthlyCoins: plan.monthlyCoins.toString(),
      billingPeriod: plan.billingPeriod || 'Monthly',
      stripePriceId: plan.stripePriceId || '',
      isActive: plan.isActive,
      displayOrder: plan.displayOrder.toString(),
      isMostPopular: plan.isMostPopular,
      features: featuresText,
    });
    setShowCreateForm(false);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      monthlyCoins: '',
      billingPeriod: 'Monthly',
      stripePriceId: '',
      isActive: true,
      displayOrder: '0',
      isMostPopular: false,
      features: '',
    });
  };

  const cancelEdit = () => {
    setEditingPlan(null);
    setShowCreateForm(false);
    resetForm();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Subscription Plans</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage pricing plans and monthly coin allocations
          </p>
        </div>
        <Button
          onClick={() => {
            setShowCreateForm(true);
            setEditingPlan(null);
            resetForm();
          }}
          disabled={showCreateForm || editingPlan !== null}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Plan
        </Button>
      </div>

      {/* Create/Edit Form */}
      {(showCreateForm || editingPlan) && (
        <div className="bg-muted/30 p-6 rounded-lg border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            {editingPlan ? 'Edit Plan' : 'Create New Plan'}
          </h3>
          <form onSubmit={editingPlan ? handleUpdatePlan : handleCreatePlan} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Plan Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Pro"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price (USD) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="29.99"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="billingPeriod">Billing Period *</Label>
              <Select
                value={formData.billingPeriod}
                onValueChange={(value) => setFormData({ ...formData, billingPeriod: value })}
              >
                <SelectTrigger id="billingPeriod">
                  <SelectValue placeholder="Select billing period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Monthly">Monthly</SelectItem>
                  <SelectItem value="Yearly">Yearly</SelectItem>
                  <SelectItem value="One-time">One-time</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Monthly/Yearly plans auto-renew, One-time plans are purchased once
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of the plan"
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="features">Features (Optional)</Label>
              <Textarea
                id="features"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                placeholder="Enter one feature per line, e.g.&#10;120 coins per month&#10;All generation features&#10;Priority support&#10;Email support"
                rows={5}
              />
              <p className="text-xs text-muted-foreground">
                Enter one feature per line. Leave empty to use default features. The coin allocation will be automatically included.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="monthlyCoins">Monthly Coins *</Label>
                <Input
                  id="monthlyCoins"
                  type="number"
                  min="0"
                  value={formData.monthlyCoins}
                  onChange={(e) => setFormData({ ...formData, monthlyCoins: e.target.value })}
                  placeholder="200"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input
                  id="displayOrder"
                  type="number"
                  min="0"
                  value={formData.displayOrder}
                  onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stripePriceId">Stripe Price ID</Label>
              <Input
                id="stripePriceId"
                value={formData.stripePriceId}
                onChange={(e) => setFormData({ ...formData, stripePriceId: e.target.value })}
                placeholder="price_xxxxxxxxxxxxx"
              />
              <p className="text-xs text-muted-foreground">
                Optional. Link this plan to a Stripe Price ID for billing integration. Changes take effect immediately - no restart required.
              </p>
            </div>

            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label htmlFor="isActive" className="cursor-pointer">
                  Active
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="isMostPopular"
                  checked={formData.isMostPopular}
                  onCheckedChange={(checked) => setFormData({ ...formData, isMostPopular: checked })}
                />
                <Label htmlFor="isMostPopular" className="cursor-pointer">
                  Most Popular
                </Label>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {editingPlan ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    {editingPlan ? 'Update Plan' : 'Create Plan'}
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" onClick={cancelEdit}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Plans List */}
      <div className="space-y-4">
        {plans.length === 0 ? (
          <div className="text-center py-12 bg-muted/30 rounded-lg border border-border">
            <p className="text-muted-foreground">No plans found. Create your first plan to get started.</p>
          </div>
        ) : (
          plans.map((plan) => (
            <div
              key={plan.id}
              className="bg-card rounded-lg border border-border p-6 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                    {plan.isMostPopular && (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-primary/20 text-primary">
                        Most Popular
                      </span>
                    )}
                    {!plan.isActive && (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-muted text-muted-foreground">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm mb-4">
                    <div>
                      <span className="text-muted-foreground">Price:</span>
                      <p className="font-semibold text-foreground">${plan.price.toFixed(2)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Billing:</span>
                      <p className="font-semibold text-foreground">{plan.billingPeriod}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Coins:</span>
                      <p className="font-semibold text-foreground">{plan.monthlyCoins}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Order:</span>
                      <p className="font-semibold text-foreground">{plan.displayOrder}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Stripe ID:</span>
                      <p className="font-mono text-xs text-foreground truncate">
                        {plan.stripePriceId || 'Not set'}
                      </p>
                    </div>
                  </div>
                  {plan.features && (() => {
                    try {
                      const features = JSON.parse(plan.features);
                      return (
                        <div className="mt-2">
                          <span className="text-xs text-muted-foreground block mb-1">Custom Features:</span>
                          <ul className="list-disc list-inside text-xs text-muted-foreground space-y-1">
                            {features.map((feature: string, idx: number) => (
                              <li key={idx}>{feature}</li>
                            ))}
                          </ul>
                        </div>
                      );
                    } catch (e) {
                      return null;
                    }
                  })()}
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => startEdit(plan)}
                    disabled={editingPlan !== null || showCreateForm}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeletePlan(plan.id)}
                    disabled={editingPlan !== null || showCreateForm}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

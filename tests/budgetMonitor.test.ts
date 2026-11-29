import { describe, expect, it } from 'vitest';
import { monitorProjectBudget } from '../src/utils/budget';

describe('monitorProjectBudget', () => {
  it('marks projects at or below the 80% threshold as normal', () => {
    const at75 = monitorProjectBudget({
      name: 'Alpha',
      currency: '$',
      project_value: 10000,
      cost_to_date: 7500,
    });
    expect(at75.exceedsThreshold).toBe(false);
    expect(at75.isOverBudget).toBe(false);
    expect(at75.severity).toBe('normal');
    expect(at75.utilizationPercentage).toBe(75);
    expect(at75.remainingBudget).toBe(2500);

    const exact80 = monitorProjectBudget({
      name: 'Alpha',
      currency: '$',
      project_value: 10000,
      cost_to_date: 8000,
    });
    expect(exact80.exceedsThreshold).toBe(false);
    expect(exact80.severity).toBe('normal');
  });

  it('triggers warning severity when cost exceeds 80% up to 100%', () => {
    const slightlyOver80 = monitorProjectBudget({
      name: 'Beta',
      currency: '$',
      project_value: 10000,
      cost_to_date: 8030,
    });
    expect(slightlyOver80.exceedsThreshold).toBe(true);
    expect(slightlyOver80.isOverBudget).toBe(false);
    expect(slightlyOver80.severity).toBe('warning');
    expect(slightlyOver80.utilizationPercentage).toBe(80.3);
    expect(slightlyOver80.label).toBe('>80% Budget');

    const exact100 = monitorProjectBudget({
      name: 'Beta',
      currency: '$',
      project_value: 10000,
      cost_to_date: 10000,
    });
    expect(exact100.exceedsThreshold).toBe(true);
    expect(exact100.isOverBudget).toBe(false);
    expect(exact100.severity).toBe('warning');
    expect(exact100.utilizationPercentage).toBe(100);
    expect(exact100.remainingBudget).toBe(0);
  });

  it('triggers critical severity when cost exceeds 100% of project value', () => {
    const overBudget = monitorProjectBudget({
      name: 'Gamma',
      currency: '$',
      project_value: 10000,
      cost_to_date: 12500,
    });
    expect(overBudget.exceedsThreshold).toBe(true);
    expect(overBudget.isOverBudget).toBe(true);
    expect(overBudget.severity).toBe('critical');
    expect(overBudget.label).toBe('Over Budget');
    expect(overBudget.utilizationPercentage).toBe(125);
    expect(overBudget.remainingBudget).toBe(-2500);
    expect(overBudget.reason).toContain('125%');
  });

  it('handles zero-budget projects with and without spend', () => {
    const noSpend = monitorProjectBudget({
      name: 'Zero Free',
      currency: '$',
      project_value: 0,
      cost_to_date: 0,
    });
    expect(noSpend.exceedsThreshold).toBe(false);
    expect(noSpend.isOverBudget).toBe(false);
    expect(noSpend.severity).toBe('normal');
    expect(noSpend.label).toBe('No Budget Set');

    const withSpend = monitorProjectBudget({
      name: 'Zero Overrun',
      currency: '$',
      project_value: 0,
      cost_to_date: 500,
    });
    expect(withSpend.exceedsThreshold).toBe(true);
    expect(withSpend.isOverBudget).toBe(true);
    expect(withSpend.severity).toBe('critical');
    expect(withSpend.label).toBe('Over Budget');
  });
});

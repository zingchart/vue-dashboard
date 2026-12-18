import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import TransactionBreakdown from '../src/components/TransactionBreakdown.vue';
import TotalSalesPerMonth from '../src/components/TotalSalesPerMonth.vue';
import TotalSalesSpark from '../src/components/TotalSalesSpark.vue';
import TotalYTDSpark from '../src/components/TotalYTDSpark.vue';
import ChangeCustomersSpark from '../src/components/ChangeCustomersSpark.vue';
import { mountOpts, tx, ZingChartStub } from './helpers.js';

const chart = (w) => w.findComponent(ZingChartStub);

describe('TransactionBreakdown', () => {
  it('exposes its id', () => {
    const w = mount(TransactionBreakdown, mountOpts({ data: [] }));
    expect(w.vm.id).toBe('transactionBreakdown');
  });
  it('renders a pie chart', () => {
    const w = mount(TransactionBreakdown, mountOpts({ data: [tx(2019, 0, 1, 5), tx(2019, 0, 2, 5, 'upgrade')] }));
    expect(chart(w).props('data').type).toBe('pie');
  });
});

describe('TotalSalesPerMonth', () => {
  it('sums sales per month for 2019, ignoring cancellations and other years', () => {
    const data = [
      tx(2019, 0, 5, '10.50'),
      tx(2019, 0, 20, '4.50'),
      tx(2019, 2, 1, 100),
      tx(2019, 2, 2, 999, 'cancellation'),
      tx(2018, 0, 1, 1000)
    ];
    const w = mount(TotalSalesPerMonth, mountOpts({ data }));
    const values = chart(w).props('data').series[0].values;
    expect(values[0]).toBeCloseTo(15);
    expect(values[2]).toBe(100);
    expect(values[1]).toBeUndefined();
  });
});

describe('TotalSalesSpark', () => {
  const end = new Date(2019, 5, 15);
  const data = [
    tx(2019, 4, 31, 500), // previous month
    tx(2019, 5, 1, 1000),
    tx(2019, 5, 10, 234.5),
    tx(2019, 6, 1, 700) // next month
  ];
  it('accumulates only the end month and formats the total', () => {
    const w = mount(TotalSalesSpark, mountOpts({ values: data, start: new Date(2019, 0, 1), end }));
    expect(chart(w).props('values')).toEqual([1000, 1234.5]);
  });
});

describe('TotalYTDSpark', () => {
  it('accumulates transactions from Jan 1 up to end', () => {
    const end = new Date(2019, 5, 15);
    const data = [tx(2018, 11, 31, 50), tx(2019, 0, 2, 100), tx(2019, 4, 1, 25), tx(2019, 6, 1, 999)];
    const w = mount(TotalYTDSpark, mountOpts({ values: data, start: new Date(2019, 0, 1), end }));
    expect(chart(w).props('values')).toEqual([100, 125]);
  });
});

describe('ChangeCustomersSpark', () => {
  const data = [
    tx(2019, 0, 1, 1, 'new'),
    tx(2019, 0, 2, 1, 'new'),
    tx(2019, 0, 3, 1, 'cancellation'),
    tx(2019, 1, 1, 1, 'cancellation'),
    tx(2019, 1, 2, 1, 'cancellation'),
    tx(2019, 1, 3, 1, 'upgrade')
  ];
  it('computes net customer change per month', () => {
    const w = mount(ChangeCustomersSpark, mountOpts({ values: data }));
    expect(chart(w).props('values')).toEqual([1, -2]);
  });
  it('initially shows the latest monthly change', () => {
    const w = mount(ChangeCustomersSpark, mountOpts({ values: data }));
    expect(w.find('.scorecard__value').classes()).toContain('change--negative');
    expect(w.find('.chevron').classes()).toContain('bottom');
    expect(w.find('.scorecard__value').text()).toBe('2');
  });
  it('shows the change reported by the chart guide, styled as negative', async () => {
    const w = mount(ChangeCustomersSpark, mountOpts({ values: data }));
    await chart(w).vm.$emit('guideMousemove', { items: [{ value: -2 }] });
    expect(w.find('.scorecard__value').classes()).toContain('change--negative');
    expect(w.find('.chevron').classes()).toContain('bottom');
    expect(w.text()).toContain('2');
  });
});

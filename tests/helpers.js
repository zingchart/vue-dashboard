import { defineComponent, h } from 'vue';

// Stand-in for zingchart-vue that exposes its props for assertions.
export const ZingChartStub = defineComponent({
  name: 'ZingChart',
  props: ['data', 'values', 'id', 'theme', 'width', 'height'],
  setup: (_, { expose }) => {
    expose({ setguide: () => {} });
    return () => h('div', { class: 'zingchart-stub' });
  }
});

export const mountOpts = (props) => ({
  props,
  global: { stubs: { ZingChart: ZingChartStub } }
});

const ts = (y, m, d) => new Date(y, m, d, 12).getTime();
export const tx = (y, m, d, amount, purchase_type = 'new') => ({
  timestamp: ts(y, m, d), amount: String(amount), purchase_type
});

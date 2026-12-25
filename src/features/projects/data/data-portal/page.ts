import type { PageFacts } from '../../model/page';

/** Facts of the page, the same in every language. */
export default {
  stack: ['React', 'TypeScript', 'TanStack Query', 'Vercel AI SDK', 'Shoreline', 'OIDC', 'Vitest'],
  gallery: [{ name: 'table', width: 2560, height: 1600 }],
  vault: {
    table: 'fact_sales_daily',
    columns: ['sale_date', 'total_revenue', 'units_sold', 'transaction_count'],
    group: 'sales_readers',
    opens: [
      'fact_sales_hourly',
      'fact_orders_daily',
      'fact_orders_items',
      'fact_refunds_daily',
      'dim_stores',
      'dim_products',
      'dim_sellers',
      'dim_channels',
      'vw_revenue_monthly',
      'vw_sales_by_region',
      'stg_orders_raw',
      'stg_payments_raw',
      'fact_payments_daily',
    ],
    team: ['Ana', 'Bruno', 'Carla'],
    people: 1109,
    groups: 250,
    minutes: 20,
  },
} satisfies PageFacts;

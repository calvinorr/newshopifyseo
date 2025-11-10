import Bull from 'bull'
import { redis } from './redis'

export const analyticsQueue = new Bull('analytics-jobs', {
  redis: {
    host: process.env.REDIS_URL?.split('://')[1]?.split(':')[0] || 'localhost',
    port: parseInt(process.env.REDIS_URL?.split(':')[2] || '6379'),
  },
  defaultJobOptions: {
    removeOnComplete: 50,
    removeOnFail: 100,
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  },
})

export interface WebhookJobData {
  type: 'webhook_processing'
  payload: any
  shop: string
  topic: string
}

export interface DataAggregationJobData {
  type: 'data_aggregation'
  storeId: string
  dateRange: {
    start: Date
    end: Date
  }
}

export interface ReportJobData {
  type: 'report_generation'
  storeId: string
  reportType: string
  config: Record<string, any>
}

export type JobData = WebhookJobData | DataAggregationJobData | ReportJobData

analyticsQueue.process('webhook_processing', async (job) => {
  const { payload, shop, topic } = job.data
  console.log(`Processing webhook for ${shop}: ${topic}`)
  
  // TODO: Implement webhook processing logic
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  job.progress(100)
  return { processed: true }
})

analyticsQueue.process('data_aggregation', async (job) => {
  const { storeId, dateRange } = job.data
  console.log(`Aggregating data for store ${storeId}`)
  
  // TODO: Implement data aggregation logic
  job.progress(50)
  await new Promise(resolve => setTimeout(resolve, 2000))
  job.progress(100)
  
  return { aggregated: true }
})

analyticsQueue.process('report_generation', async (job) => {
  const { storeId, reportType } = job.data
  console.log(`Generating ${reportType} report for store ${storeId}`)
  
  // TODO: Implement report generation logic
  job.progress(50)
  await new Promise(resolve => setTimeout(resolve, 3000))
  job.progress(100)
  
  return { generated: true }
})

export async function addJob(jobType: string, data: JobData, options?: Bull.JobOptions) {
  return analyticsQueue.add(jobType, data, options)
}
import axios from 'axios';
import axiosRetry from 'axios-retry';
import Bottleneck from 'bottleneck';
import { config } from '../config';

const gitlabClient = axios.create({
  baseURL: config.gitlab.apiUrl,
  headers: {
    'PRIVATE-TOKEN': config.gitlab.token,
  },
});

// Retry logic: retry 3 times with exponential delay
axiosRetry(gitlabClient, {
    retries: 3,
    retryDelay: axiosRetry.exponentialDelay,
    retryCondition: (error) => {
        return axiosRetry.isNetworkOrIdempotentRequestError(error) || (error.response?.status === 429);
    }
});

// Rate limiting: max 5 requests per second
const limiter = new Bottleneck({
  minTime: 200,
});

export const getMergeRequestChanges = limiter.wrap(async (projectId: number, mrIid: number) => {
  const response = await gitlabClient.get(`/projects/${projectId}/merge_requests/${mrIid}/changes`);
  return response.data;
});

export const postMergeRequestDiscussion = limiter.wrap(async (projectId: number, mrIid: number, discussion: any) => {
  const response = await gitlabClient.post(`/projects/${projectId}/merge_requests/${mrIid}/discussions`, discussion);
  return response.data;
});

export const postMergeRequestNote = limiter.wrap(async (projectId: number, mrIid: number, body: string) => {
  const response = await gitlabClient.post(`/projects/${projectId}/merge_requests/${mrIid}/notes`, { body });
  return response.data;
});

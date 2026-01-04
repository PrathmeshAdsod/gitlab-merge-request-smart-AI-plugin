import { analyzeMergeRequest } from './analyzer';

// Simple in-memory queue for demonstration
const queue: Array<{ projectId: number; mrIid: number }> = [];
let processing = false;

export const enqueueAnalysis = (projectId: number, mrIid: number) => {
    queue.push({ projectId, mrIid });
    processQueue();
};

const processQueue = async () => {
    if (processing) return;
    processing = true;

    while (queue.length > 0) {
        const job = queue.shift();
        if (job) {
            await analyzeMergeRequest(job.projectId, job.mrIid);
        }
    }

    processing = false;
};

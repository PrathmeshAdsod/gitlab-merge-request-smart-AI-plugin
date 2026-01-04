import { Router } from 'express';
import { enqueueAnalysis } from '../services/queue';

const router = Router();

router.post('/', (req, res) => {
    const event = req.body;

    // Check if it's a Merge Request event
    if (event.object_kind === 'merge_request' && event.object_attributes.action === 'open') {
        const projectId = event.project.id;
        const mrIid = event.object_attributes.iid;

        console.log(`Received webhook for MR ${mrIid}`);
        enqueueAnalysis(projectId, mrIid);
    } else if (event.object_kind === 'merge_request' && event.object_attributes.action === 'update') {
         // Also handle updates if needed
         const projectId = event.project.id;
         const mrIid = event.object_attributes.iid;
         console.log(`Received webhook for MR update ${mrIid}`);
         enqueueAnalysis(projectId, mrIid);
    }

    res.status(200).send('Event received');
});

export default router;

import { getMergeRequestChanges, postMergeRequestDiscussion, postMergeRequestNote } from '../utils/gitlab';
import { callGemini } from '../utils/ai';

export const analyzeMergeRequest = async (projectId: number, mrIid: number) => {
  try {
    console.log(`Starting analysis for Project: ${projectId}, MR: ${mrIid}`);
    const changesData = await getMergeRequestChanges(projectId, mrIid);
    const changes = changesData.changes;
    const description = changesData.description || "";

    // Filter changes (e.g. only code files)
    const diffs = changes
        .filter((c: any) => /\.(ts|js|py|go|rb|java|c|cpp)$/.test(c.new_path))
        .map((c: any) => ({ file: c.new_path, diff: c.diff }));

    if (diffs.length === 0) {
        console.log("No code changes to review.");
        return;
    }

    const prompt = {
        instruction: "You are a code reviewer. Review the diffs. Return JSON array of suggestions. Each suggestion should have: file, line, message (the suggestion), and confidence (low/medium/high).",
        diffs,
        description
    };

    const suggestions = await callGemini(prompt);

    if (!Array.isArray(suggestions)) {
        console.error("AI returned invalid format");
        return;
    }

    let suggestionCount = 0;
    for (const suggestion of suggestions) {
        if (!suggestion.file || !suggestion.line) continue;

        // Find the diff to get positions if needed, or rely on GitLab finding it by line.
        // Note: GitLab API usually requires careful position handling (base_sha, head_sha, start_sha).
        // For simplicity in this demo, we assume the AI returns valid lines matching the new file.

        const body = `**AI Suggestion**\n\n${suggestion.message}\n\n*confidence: ${suggestion.confidence}*`;

        try {
            await postMergeRequestDiscussion(projectId, mrIid, {
                body,
                position: {
                    position_type: "text",
                    base_sha: changesData.diff_refs.base_sha,
                    head_sha: changesData.diff_refs.head_sha,
                    start_sha: changesData.diff_refs.start_sha,
                    new_path: suggestion.file,
                    new_line: suggestion.line
                }
            });
            suggestionCount++;
        } catch (err: any) {
            console.error(`Failed to post suggestion for ${suggestion.file}:${suggestion.line}`, err.response?.data || err.message);
        }
    }

    await postMergeRequestNote(projectId, mrIid, `AI Review Completed. Posted ${suggestionCount} suggestions.`);
    console.log(`Analysis complete for Project: ${projectId}, MR: ${mrIid}`);
  } catch (error) {
    console.error(`Error analyzing MR ${mrIid}:`, error);
  }
};

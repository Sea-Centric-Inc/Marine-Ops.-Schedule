/**
 * Cloudflare Worker: triggers the "Update Gantt Data" GitHub workflow every
 * 5 minutes, because GitHub's own cron schedule is heavily throttled.
 *
 * Deployed by pasting this file into the Cloudflare dashboard editor (no
 * build step). Setup:
 *   - Settings -> Variables and Secrets -> add Secret GITHUB_TOKEN:
 *     a fine-grained GitHub token, repo Sea-Centric-Inc/Marine-Ops.-Schedule
 *     only, permission "Actions: Read and write", nothing else.
 *   - Settings -> Trigger Events -> Cron Triggers -> add "every 5 minutes"
 *
 * It has no web endpoint (fetch returns 404), so nobody can trigger it from
 * the internet - only Cloudflare's scheduler runs it.
 */

const REPO = "Sea-Centric-Inc/Marine-Ops.-Schedule";
const WORKFLOW = "update-data.yml";

export default {
  async scheduled(event, env, ctx) {
    const res = await fetch(
      `https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW}/dispatches`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.GITHUB_TOKEN}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "ops-schedule-sync-trigger",
        },
        body: JSON.stringify({ ref: "main" }),
      }
    );
    // GitHub returns 204 No Content on success.
    if (res.status !== 204) {
      throw new Error(`GitHub dispatch failed: ${res.status} ${await res.text()}`);
    }
  },

  async fetch() {
    return new Response("Not found", { status: 404 });
  },
};

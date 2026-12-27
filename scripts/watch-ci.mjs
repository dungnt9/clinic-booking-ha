// Waits for the CI run of a commit and prints each job, with the reason when one failed.
//   node scripts/watch-ci.mjs $(git rev-parse HEAD)
// Polls sparingly: GitHub allows 60 anonymous requests per hour.
const api = 'https://api.github.com/repos/dungnt9/clinic-booking-ha';
const sha = process.argv[2];

const minutes = (count) => new Promise((resolve) => setTimeout(resolve, count * 60_000));

async function get(path) {
  for (;;) {
    const response = await fetch(api + path).catch(() => null);
    if (response?.ok) return response.json();
    await minutes(4);
  }
}

async function finishedRun() {
  for (let attempt = 0; attempt < 20; attempt++) {
    const { workflow_runs: runs } = await get(`/actions/runs?head_sha=${sha}&per_page=1`);
    if (runs[0]?.status === 'completed') return runs[0];
    await minutes(3);
  }
  throw new Error(`No finished CI run for ${sha} after an hour`);
}

const run = await finishedRun();
console.log(run.html_url, run.conclusion);

const { jobs } = await get(`/actions/runs/${run.id}/jobs`);
for (const job of jobs) {
  console.log(job.conclusion, job.name);
  if (job.conclusion !== 'failure') continue;
  for (const annotation of await get(`/check-runs/${job.id}/annotations`)) {
    if (annotation.annotation_level === 'failure') console.log(annotation.message);
  }
}

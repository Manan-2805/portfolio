export const pipeline = {
  repository: 'Manan-2805/TodoSphere',
  revision: '6d9c4e188341b6be9ee4c767ecfc29d390b2af22',
  groups: [
    ['Hosted GitHub Actions', ['source', 'quality', 'build', 'registry']],
    ['Disposable KinD release lab', ['lab', 'switch', 'verify', 'rollback']],
    ['Protected release', ['gate']],
  ],
  nodes: [
    { id: 'source', name: 'Source change', tech: 'GitHub pull request', path: 'CI_CD.md', description: 'An update targets development. Read-only PR checks run before the trusted development tip can become a candidate.' },
    { id: 'quality', name: 'Quality gate', tech: 'Lint, builds and tests', path: '.github/workflows/pr-check.yml', description: 'Hosted jobs run frontend and backend checks and PostgreSQL/Redis integration tests. The trusted candidate workflow repeats quality checks on the exact development commit.' },
    { id: 'build', name: 'Build and scan', tech: 'Buildx and Trivy', path: '.github/workflows/release-candidate.yml', description: 'Backend and frontend images are built and scanned before the trusted workflow can publish candidate digests.' },
    { id: 'registry', name: 'Publish candidate', tech: 'GHCR and attestation', path: 'scripts/publish-candidate.sh', description: 'The workflow publishes the scanned digest pair and attests a record tied to its commit and run attempt.' },
    { id: 'lab', name: 'Provision and migrate', tech: 'KinD and PostgreSQL', path: 'scripts/check-kind-candidate.sh', description: 'A fresh GitHub-hosted cluster checks the signed candidate, restores a backup, and runs the migration for the image pair.' },
    { id: 'switch', name: 'Switch lab route', tech: 'Blue-green Kubernetes', path: 'scripts/apply-release.sh', description: 'The rollout script waits for the candidate slot to be healthy before directing the lab route to it.' },
    { id: 'verify', name: 'Verify candidate', tech: 'Playwright, load and HPA', path: '.github/workflows/release-lab.yml', description: 'The lab exercises browser flows, bounded workloads, autoscaling, and metrics. A separate job signs the successful lab result.' },
    { id: 'rollback', name: 'Restore prior route', tech: 'Fixture-tested routing', path: 'scripts/tests/release-rollout.sh', description: 'If verification fails after the switch, the rollout restores healthy prior routing when it exists. A fresh cluster removes the candidate route. Database schema remains forward.' },
    { id: 'gate', name: 'Main evidence gate', tech: 'Attestation verification', path: '.github/workflows/protect-main.yml', description: 'The main PR check reads the signed candidate and lab records for the exact development head. Main promotion also requires that GitHub associate the successful evidence check with the pull request. Release tagging remains a manual action.' },
  ],
  edges: [['source', 'quality'], ['quality', 'build'], ['build', 'registry'], ['registry', 'lab'], ['lab', 'switch'], ['switch', 'verify'], ['verify', 'gate'], ['verify', 'rollback']],
  flows: [
    { name: 'Successful candidate', steps: ['source', 'quality', 'build', 'registry', 'lab', 'switch', 'verify', 'gate'] },
    { name: 'Quality gate failure', steps: ['source', 'quality'], failure: 'quality' },
    { name: 'Post-switch failure and rollback', steps: ['source', 'quality', 'build', 'registry', 'lab', 'switch', 'verify', 'rollback'], failure: 'verify' },
  ],
};

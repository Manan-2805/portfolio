# TodoSphere pipeline visualization

This is a browser simulation of the workflow at TodoSphere `development` commit `2b8885a39b21845596dd1fc383ec49cdad91d3ed`. The UI does not query GitHub, a registry or a cluster. It shows no live statuses, dates, coverage or durations.

| Stage | Implementation evidence |
| --- | --- |
| Source, review and integration | `CI_CD.md`, `.github/workflows/pr-check.yml` |
| Build and scan | `.github/workflows/release-candidate.yml` |
| Digest publication and attested candidate | `scripts/publish-candidate.sh`, `.github/workflows/release-candidate.yml` |
| Disposable hosted cluster and migration | `scripts/provision-release-lab.sh`, `scripts/check-kind-candidate.sh`, `k8s/` |
| Blue-green route switch and restore | `scripts/apply-release.sh`, `scripts/tests/release-rollout.sh` |
| Browser checks, load, metrics and attested lab results | `.github/workflows/release-lab.yml`, `scripts/check-kind-candidate.sh` |
| Main PR evidence gate | `.github/workflows/protect-main.yml`, `scripts/verify-main-release.sh` |

The success scenario ends at the main evidence gate. The quality failure ends before a build or publication. The rollback scenario shows previous routing restored after a post-switch failure when a healthy prior route exists. The migrated database schema remains in place. A fresh cluster removes the candidate route on failure.

Hosted lab runs passed. They exercised a disposable cluster, and the fixtures exercised restoring routing on failure. A two-release lab rehearsal would be required to measure cutover continuity. This portfolio advertises neither a public cloud deployment nor ongoing uptime. [Release lab workflow](https://github.com/Manan-2805/TodoSphere/actions/workflows/release-lab.yml) · [First verified release PR](https://github.com/Manan-2805/TodoSphere/pull/55)

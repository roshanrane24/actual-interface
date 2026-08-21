### 2. Release Workflow (`on-merge-release.yml`)

Runs automatically on push to `main`, or **manually on-demand** via GitHub Actions UI (`workflow_dispatch`).

- **Triggers**:
  - `push` to `main` branch.
  - `workflow_dispatch` manual trigger (with optional input `release_version` to explicitly set release version).
- **Execution Flow**:
  1. **Version Calculation**: Reads current version from `package.json` (or uses manual input), computes release tag (`vX.Y.Z`), and calculates next iteration (`X.Y.(Z+1)-SNAPSHOT`).
  2. **Version Update**: Sets `package.json` to absolute release version.
  3. **Build**: Compiles production assets.
  4. **Git Tagging & Commit**: Commits release version, tags `vX.Y.Z`, and pushes tag to remote.
  5. **GitHub Release**: Publishes a GitHub Release with changelog via `softprops/action-gh-release@v3`.
  6. **Docker Multi-Arch Build & Push**: Builds and pushes Docker images to Docker Hub (`roshanrane24/actual-interface`):
     - `roshanrane24/actual-interface:latest`
     - `roshanrane24/actual-interface:X.Y.Z`
     - `roshanrane24/actual-interface:vX.Y.Z`
     - `roshanrane24/actual-interface:<commit-sha>`
  7. **Snapshot Increment**: Bumps `package.json` to next iteration (`X.Y.(Z+1)-SNAPSHOT`) and commits back to `main`.

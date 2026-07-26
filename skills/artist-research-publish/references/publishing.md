# GitHub and production publishing

## Separate repositories

Keep the reusable Skill repository separate from artist research repositories. Never bundle copyrighted artist media, credentials, or private research fixtures into the Skill repository.

## Preflight

Before GitHub or production writes:

- run the project build and tests;
- run `preflight-publish.mjs`;
- inspect untracked and ignored files;
- scan for secrets and private snapshots;
- audit files near GitHub and provider size limits;
- review image rights and repository visibility;
- confirm the target account, repository, team, project, and domain.

Ask explicitly before making a repository public or replacing Production.

## Preferred release sequence

1. Initialize the local repository with a focused `.gitignore`.
2. Commit only verified source, project data approved for publishing, and necessary assets.
3. Create the GitHub repository with the confirmed visibility.
4. Push the default branch.
5. Create or reuse the correct hosting project.
6. Connect that project to the GitHub repository.
7. Configure install, build, and output settings.
8. Trigger one Git-sourced production deployment from a release commit.
9. Wait for a terminal deployment state.
10. Verify the stable production URL without authenticated cookies.

Use a direct CLI production deployment only when Git integration is unavailable or the user specifically requests it. Avoid deploying once by CLI and again merely to prove Git integration.

## GitHub access

Public visibility allows reading and cloning; it does not grant push access. Add collaborators only when the user requests write access. Scope GitHub App access to the target repository when possible.

## Production verification

Check:

- HTTP success and redirects;
- correct commit SHA and production alias;
- HTML, JavaScript, CSS, images, and fonts;
- primary interactions and language state;
- console and runtime errors;
- source links and external-link behavior;
- desktop and mobile readability.

Save repository URL, production URL, commit SHA, deployment ID, build result, and remaining risks in the project publishing record.

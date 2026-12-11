# GIT_WORKFLOW: GitHub automation

The owner has already connected their GitHub account. The AI creates the repository, commits as it works, and pushes at every milestone, without asking each time.

## 1. One-time setup (Phase 0)
1. Check Git and GitHub access (`git --version`, and `gh auth status` if the GitHub CLI exists). If anything is missing or not logged in, **ask the owner**; never try to work around authentication.
2. **Ask the owner once:** repository name (suggest `8086-visual-simulator`) and visibility (suggest **private** until submission, then public if they want it for a portfolio).
3. Create the repository on GitHub, run `git init`, set the branch to `main`, add the remote.
4. Create `.gitignore` (below) and a first `README.md` (title, one-line description, "work in progress").
5. First commit and push: `chore: initial project structure`.

### `.gitignore`
```
node_modules/
dist/
.env
*.key
*.pem
.DS_Store
Thumbs.db
.vscode/
.opencode/
```

## 2. Branch
Use **only `main`**. One owner, one agent: no branches or pull requests, to keep it simple. (Phase 7's `.exe` work also stays on `main`, inside `desktop/`.)

## 3. When to commit (small and often)
Commit after **every logged change** (one `CHANGELOG.md` entry = one commit). Never leave working code uncommitted at the end of a task.

### Message format
```
<type>: <short summary, present tense>

Refs: C-014, FR-6
```
Types: `feat` new feature, `fix` bug fix, `refactor` simplify without behavior change, `test` tests, `docs` documents/comments, `chore` setup and housekeeping.

Examples: `feat: parse hex and binary numbers`, `fix: INC must not change carry flag`, `refactor: replace if-chain with lookup table`.

Put the changelog ID in every commit message so commits and `CHANGELOG.md` match.

## 4. When to push
| Moment | Action |
|---|---|
| End of **each phase** (milestone) | Push, then create a tag: `phase-0` ... `phase-6` |
| After the test table passes for the first time | Push |
| After the code audit simplifications | Push |
| Before asking the owner a blocking question | Push (so nothing is lost) |
| Before a risky change or a model switch | Push |
| End of each working session | Push |

Push also at least every few commits, so a crash or rate limit never loses much work.

## 5. Safety rules
1. **Never commit secrets:** API keys, tokens, passwords, `.env` files. If one is committed by mistake, tell the owner **immediately** so the key can be deleted and replaced (rewriting history alone does not make a leaked key safe).
2. **Never force-push**, delete the repository, change visibility, or rewrite history without the owner's approval.
3. Only run Git commands inside this project folder.
4. If a push fails (authentication, network, conflict), do not improvise: record it in `HANDOFF.md`, tell the owner, and keep committing locally.
5. Run the tests **before** pushing a milestone. Do not push a broken build as a milestone; if the build is broken, say so in the commit message.

## 6. Reporting
Every progress update (`8_PROGRESS.md` format) includes a **GIT line**: last commit message, number of commits, last push time, and the repository link.

## 7. Final delivery additions
- `README.md` completed: what it is, how to run it, how to run the tests, screenshots or description, supported instructions, limitations.
- Tag `v1.0` on the final commit and push.
- Give the owner the repository link.

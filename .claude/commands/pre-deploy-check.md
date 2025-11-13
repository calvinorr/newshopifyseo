---
description: Run comprehensive pre-deployment checks to catch errors before Vercel
---

# Pre-Deployment Check

Run a comprehensive suite of checks to catch errors that would fail in production:

1. **TypeScript Type Check**: Run `npm run type-check` to verify all types are correct
2. **Build Verification**: Run `npm run build` to ensure production build succeeds
3. **Git Status**: Check for uncommitted changes that might be missing
4. **Dependency Check**: Verify all dependencies are installed and up to date

**Instructions for Claude**:
- Run each check sequentially
- Stop at first failure and report clearly what failed
- If all checks pass, provide a summary and confirm ready for deployment
- Suggest fixes for any failures found
- Do NOT use Puppeteer for testing - this is build validation only

**Success Criteria**:
- ✅ Type check passes with no errors
- ✅ Production build completes successfully
- ✅ All changes committed to git (or user confirms working directory is intentional)
- ✅ No missing dependencies

Report the results in a clear, actionable format.

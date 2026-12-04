const { defineConfig } = require("cypress");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { beforeRunHook, afterRunHook } = require("cypress-mochawesome-reporter/lib");

// Turn Cypress's long load error into: the error line + the bad code line
function shortError(text) {
  const lines = text.split("\n");
  const msg = lines.find(l => /(Syntax|Reference|Type)Error:/.test(l))
           || lines.find(l => /Error:/.test(l))
           || lines[0];
  const code = lines.find(l => /^\s*>\s*\d+\s*\|/.test(l));
  return [msg.trim(), code && code.trim()].filter(Boolean).join("\n");
}

// A mochawesome result file for a spec that failed to load
function loadErrorReport(specPath, message, fullError) {
  const now = new Date().toISOString();
  const suiteId = crypto.randomUUID();
  const testId = crypto.randomUUID();
  return {
    stats: {
      suites: 1, tests: 1, passes: 0, pending: 0, failures: 1,
      start: now, end: now, duration: 0, testsRegistered: 1,
      passPercent: 0, pendingPercent: 0, other: 0, hasOther: false,
      skipped: 0, hasSkipped: false,
    },
    results: [{
      uuid: crypto.randomUUID(), title: "", fullFile: specPath, file: specPath,
      beforeHooks: [], afterHooks: [], tests: [],
      suites: [{
        uuid: suiteId, title: `${path.basename(specPath)} (failed to load)`,
        fullFile: specPath, file: specPath, beforeHooks: [], afterHooks: [],
        tests: [{
          title: "Spec file failed to load",
          fullTitle: `${path.basename(specPath)} Spec file failed to load`,
          timedOut: false, duration: 0, state: "failed", speed: null,
          pass: false, fail: true, pending: false, context: null, code: "",
          err: { message: message, estack: fullError, diff: null },
          uuid: testId, parentUUID: suiteId, isHook: false, skipped: false,
        }],
        suites: [], passes: [], failures: [testId], pending: [], skipped: [],
        duration: 0, root: false, rootEmpty: false, _timeout: 2000,
      }],
      passes: [], failures: [], pending: [], skipped: [],
      duration: 0, root: true, rootEmpty: true, _timeout: 2000,
    }],
    meta: {
      mocha: { version: "10.0.0" },
      mochawesome: { options: {}, version: "7.0.0" },
      marge: { options: {}, version: "6.0.0" },
    },
  };
}

module.exports = defineConfig({
  reporter: "cypress-mochawesome-reporter",
  reporterOptions: {
    saveJson: true,
    charts: true,
    reportPageTitle: "nitv-api API tests",
  },
  e2e: {
    baseUrl: "https://nitv-api.truestreamz.com",

    setupNodeEvents(on, config) {
      on("before:run", async (details) => { await beforeRunHook(details); });

      on("after:run", async (results) => {
        const reportDir = path.join(config.projectRoot, "cypress/reports/html");
        const jsonDir = path.join(reportDir, ".jsons");
        const tests = [];

        if (results && results.runs) {
          for (const run of results.runs) {
            const spec = run.spec.relative.split("/").pop();

            if (run.error) {
              const msg = shortError(run.error);
              // 1) add it to the HTML report
              fs.mkdirSync(jsonDir, { recursive: true });
              fs.writeFileSync(
                path.join(jsonDir, `zz-load-error-${spec}.json`),
                JSON.stringify(loadErrorReport(run.spec.relative, msg, run.error), null, 2)
              );
              // 2) add it to results.json
              tests.push({ spec, test: "Spec file failed to load", status: "failed", error: msg });
            }

            for (const t of run.tests || []) {
              tests.push({
                spec,
                test: t.title.join(" "),
                status: t.state,
                duration_ms: t.duration ?? null,
                error: t.displayError ? t.displayError.split("\n")[0] : null,
              });
            }
          }
        }

        // Build the HTML report (now includes the load-error files)
        await afterRunHook();

        if (!results || !results.runs) return;
        fs.mkdirSync(reportDir, { recursive: true });
        fs.writeFileSync(path.join(reportDir, "results.json"), JSON.stringify({
          summary: {
            total: results.totalTests,
            passed: results.totalPassed,
            failed: results.totalFailed,
            duration_ms: results.totalDuration,
          },
          tests,
        }, null, 2));
      });
    },
  },
});

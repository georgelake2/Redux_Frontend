// tests/e2e/helpers.js
//
// T30 (#39). Shared DOM helpers for the Home/detail specs. Kept out of
// tests/e2e/fixtures.js on purpose -- that file's only job is the `test`/
// `expect` wrapper itself (see its own header comment); this file is
// ordinary test-support code that happens to be reused across specs, no
// different in kind from a page-object module.
//
// Every helper here locates elements by the real ids/attributes the app
// itself renders (never a hardcoded problem name or count -- this issue's
// own done-when), matching this project's ground rule 4 that every
// interactive element gets a unique id.

/**
 * Stops the Home page's startup animation from playing, before any page
 * script runs.
 *
 * Every spec other than the splash's own wants this. The overlay is a real
 * full-screen element while it plays, so a click aimed at a card or a
 * checkbox underneath it would either be intercepted or silently skip the
 * animation instead, and every one of those specs would pay the animation's
 * running time for no coverage. tests/e2e/splash.spec.js deliberately does
 * NOT call this.
 *
 * Asks for reduced motion rather than pre-seeding storage. Since T43 (#65)
 * gained its per-server-boot gate, suppressing the splash through storage
 * would mean writing the current server's boot id, and a spec has no way to
 * know that id before the first page load -- it only arrives with the HTML.
 * `prefers-reduced-motion` is the app's own first-class way of never showing
 * the overlay (StartupSplash.js checks it before the first paint), so this
 * uses real behaviour instead of a test-only hook in production code.
 *
 * The trade-off: these specs now run with reduced motion on, so MUI's own
 * transitions are shortened or dropped under them too. That makes them
 * faster and less timing-dependent, and nothing outside splash.spec.js
 * asserts on animation, but it does mean they exercise the reduced-motion
 * presentation rather than the default one.
 */
export async function skipStartupSplash(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
}

/**
 * Navigates to Home and waits for the initial catalog fetch to settle
 * (loading text gone from #home-result-count -- see pages/index.js's own
 * T30 comment on that id). Doesn't assert anything about the *result* --
 * callers check for cards, an empty state, or the error banner themselves.
 *
 * T43 (#65): also skips the startup animation, see skipStartupSplash.
 */
export async function gotoHomeAndWaitForLoad(page, { expect }) {
  await skipStartupSplash(page);
  await page.goto("/");
  await expect(page.locator("#home-result-count")).not.toContainText("Loading", {
    timeout: 20_000,
  });
}

/**
 * @returns the integer result count Home's own text currently reports
 *   (`"N problems"` / `"N problems match your filters"`), read fresh off
 *   the page rather than assumed -- this is how every test avoids
 *   hardcoding a catalog size.
 */
export async function readResultCount(page) {
  const text = (await page.locator("#home-result-count").textContent()) ?? "";
  const match = text.match(/^(\d+)/);
  if (!match) {
    throw new Error(`Couldn't parse a result count out of "${text}"`);
  }
  return Number(match[1]);
}

/**
 * Navigates Home -> the first complete problem's detail page by actually
 * clicking its card (only a complete problem's card renders as a real link
 * -- components/ProblemCatalogCard.js's own `isProblemComplete` gate), and
 * waits for the detail page's H1 to show that same name. Never assumes a
 * specific problem exists; whichever one the live catalog puts first is
 * used.
 * @returns {Promise<{name: string}>}
 */
export async function gotoFirstProblemDetail(page, { expect }) {
  await gotoHomeAndWaitForLoad(page, { expect });

  const firstCard = page.locator('a[id^="problem-card-"]').first();
  const name = await firstCard.getAttribute("aria-label");
  if (!name) {
    throw new Error(
      "No complete (linkable) problem card found on Home to open a detail page from.",
    );
  }

  // Clicks the card's own title text (its `<h3>`), not the card element's
  // default bounding-box center: a card also carries several tag chips
  // (Complexity Class/Problem Type, plus the labeled Solvers/Visualizations
  // rows), each independently clickable and each calling stopPropagation
  // (T57/#132) so a chip click toggles a filter instead of also navigating
  // the card. Depending on how many chips a given problem happens to carry,
  // the card's geometric center can land on one of those chips rather than
  // on blank card space, which would swallow the click this helper needs to
  // actually navigate. The title is never a chip and is always present,
  // so it's a reliable click target regardless of a problem's own tag count.
  await firstCard.locator("h3").click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  return { name };
}

/**
 * Expands a sidebar facet group by its facet key, if it isn't already
 * expanded. Facet groups default to collapsed (components/FacetSidebar.js),
 * so any test that needs to click one of a group's checkboxes must open the
 * group first -- exactly what a real visitor would do.
 */
export async function expandFacetGroup(page, facetKey) {
  const toggle = page.locator(`#facet-${facetKey}-toggle`);
  if ((await toggle.getAttribute("aria-expanded")) !== "true") {
    await toggle.click();
  }
}

/**
 * Every sidebar facet checkbox currently on the page, with its real
 * server-computed count (components/FacetSidebar.js's own `data-count`,
 * T30's addition -- read as a DOM attribute, not parsed back out of the
 * "(N)" label text).
 * @returns {Promise<Array<{id: string, facetKey: string, optionKey: string, count: number}>>}
 */
export async function readFacetOptions(page) {
  const checkboxes = page.locator('nav[aria-label="Filter problems"] input[type="checkbox"]');
  const ids = await checkboxes.evaluateAll((elements) =>
    elements.map((el) => ({ id: el.id, count: Number(el.dataset.count) })),
  );
  return ids.map(({ id, count }) => {
    const match = id.match(/^facet-(.+)-option-(.+)$/);
    if (!match) {
      throw new Error(
        `Facet checkbox id "${id}" didn't match the expected facet-<key>-option-<key> shape`,
      );
    }
    const [, facetKey, optionKey] = match;
    return { id, facetKey, optionKey, count };
  });
}

/**
 * Picks a facet option whose real count is strictly between 0 and
 * `catalogSize` -- guarantees selecting it will actually narrow the result
 * set (some problems match, but not every problem does) rather than being a
 * no-op or a filter nothing matches, without ever naming a specific facet
 * or problem.
 * @param {Array} options From readFacetOptions.
 * @param {number} catalogSize The unfiltered total (readResultCount()
 *   before any filter is applied).
 * @param {Object} [constraints]
 * @param {string} [constraints.excludeFacetKey] Skip options from this
 *   facet -- used to guarantee two picks come from different categories.
 */
export function pickNarrowingOption(options, catalogSize, { excludeFacetKey } = {}) {
  const candidate = options.find(
    (option) =>
      option.count > 0 && option.count < catalogSize && option.facetKey !== excludeFacetKey,
  );
  if (!candidate) {
    throw new Error(
      "No facet option currently has a count strictly between 0 and the catalog size -- " +
        "can't pick a narrowing filter to test with.",
    );
  }
  return candidate;
}

// --- T39 (#97): helpers for the live Run and Verify specs ----------------

/**
 * Opens one named problem's detail page directly by URL and waits for its
 * H1 to appear (which only happens once useProblemDetail's fetch has
 * settled -- pages/[problem].js renders bare chrome until then).
 *
 * Deliberately different from `gotoFirstProblemDetail` above: the live
 * compute specs are pinned to one named problem on purpose (see
 * tests/e2e/live-compute.spec.js's header for why), so they cannot use the
 * "whichever problem comes first" navigation the rest of the suite does.
 */
export async function gotoProblemDetail(page, problemName, { expect }) {
  await page.goto(`/${encodeURIComponent(problemName)}`);
  await expect(page.getByRole("heading", { level: 1, name: problemName })).toBeVisible({
    timeout: 20_000,
  });
}

/**
 * #229: opens one workbench panel ("details", "instance" or "result") from the rail, if it
 * isn't already open, and confirms the rail button reports it open.
 */
export async function openPanel(page, panelKey, { expect }) {
  const button = page.locator(`#workbench-rail-${panelKey}`);
  if ((await button.getAttribute("aria-expanded")) !== "true") {
    await button.click();
  }
  await expect(button).toHaveAttribute("aria-expanded", "true");
}

/**
 * Selects a solver in the command bar's Solver dropdown by its displayed name rather than by
 * its position, and confirms it really is the selected one.
 *
 * The by-name part is T39's own done-when ("no test depends on which solver the catalog
 * happens to return first"). The dropdown starts on the first solver, so a test that just
 * pressed Run would silently be testing whatever solver the backend happened to list first,
 * which for many problems is an exponential brute force.
 */
export async function selectSolverByName(page, solverName, { expect }) {
  const button = page.locator("#workbench-solver-button");
  await button.click();
  await page
    .locator("#workbench-solver-listbox")
    .getByRole("option", { name: solverName, exact: true })
    .click();
  // #229 stage 2: the box also shows the solver's tags, so read the name on its own.
  await expect(page.locator("#workbench-solver-value")).toHaveText(solverName);
}

export const SOLVE_AND_VISUALIZE_REQUEST = /\/api\/redux\/ProblemProvider\/solveAndVisualize/;

/**
 * Fakes ProblemProvider/solveAndVisualize, the one request Workbench's Run makes: the answer
 * `answer`, and for each visualization the page asks for, `picture(className)` as the old
 * /visualize fake would have answered it (a list, or a format=frames body). A list becomes a
 * frames body with no type, which the page turns back into the same list. `picture` returning
 * null leaves that visualization out. `onRequest(classNames)` sees each request.
 */
export function answerSolveAndVisualize(page, { answer, picture, onRequest }) {
  return page.route(SOLVE_AND_VISUALIZE_REQUEST, (route) => {
    const url = new URL(route.request().url());
    const names = (url.searchParams.get("visualizations") ?? "").split(",").filter(Boolean);
    onRequest?.(names);
    const visualizations = {};
    for (const name of names) {
      const body = picture(name);
      if (body == null) continue;
      visualizations[name] = Array.isArray(body)
        ? { type: null, payload: body[0] ?? null, frames: body.slice(1) }
        : body;
    }
    return route.fulfill({ json: { solution: answer, visualizations, refused: {} } });
  });
}

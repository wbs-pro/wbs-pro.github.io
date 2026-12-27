// repo-status/src/index.tsx
import fs from "node:fs/promises";
import path from "node:path";

// ../node_modules/unist-util-is/lib/index.js
var convert = (
  // Note: overloads in JSDoc can’t yet use different `@template`s.
  /**
   * @type {(
   *   (<Condition extends string>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & {type: Condition}) &
   *   (<Condition extends Props>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Condition) &
   *   (<Condition extends TestFunction>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Predicate<Condition, Node>) &
   *   ((test?: null | undefined) => (node?: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node) &
   *   ((test?: Test) => Check)
   * )}
   */
  /**
   * @param {Test} [test]
   * @returns {Check}
   */
  (function(test) {
    if (test === null || test === void 0) {
      return ok;
    }
    if (typeof test === "function") {
      return castFactory(test);
    }
    if (typeof test === "object") {
      return Array.isArray(test) ? anyFactory(test) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        propertiesFactory(
          /** @type {Props} */
          test
        )
      );
    }
    if (typeof test === "string") {
      return typeFactory(test);
    }
    throw new Error("Expected function, string, or object as test");
  })
);
function anyFactory(tests) {
  const checks = [];
  let index = -1;
  while (++index < tests.length) {
    checks[index] = convert(tests[index]);
  }
  return castFactory(any);
  function any(...parameters) {
    let index2 = -1;
    while (++index2 < checks.length) {
      if (checks[index2].apply(this, parameters)) return true;
    }
    return false;
  }
}
function propertiesFactory(check) {
  const checkAsRecord = (
    /** @type {Record<string, unknown>} */
    check
  );
  return castFactory(all);
  function all(node) {
    const nodeAsRecord = (
      /** @type {Record<string, unknown>} */
      /** @type {unknown} */
      node
    );
    let key;
    for (key in check) {
      if (nodeAsRecord[key] !== checkAsRecord[key]) return false;
    }
    return true;
  }
}
function typeFactory(check) {
  return castFactory(type);
  function type(node) {
    return node && node.type === check;
  }
}
function castFactory(testFunction) {
  return check;
  function check(value, index, parent) {
    return Boolean(
      looksLikeANode(value) && testFunction.call(
        this,
        value,
        typeof index === "number" ? index : void 0,
        parent || void 0
      )
    );
  }
}
function ok() {
  return true;
}
function looksLikeANode(value) {
  return value !== null && typeof value === "object" && "type" in value;
}

// ../node_modules/unist-util-visit-parents/lib/color.js
function color(d) {
  return d;
}

// ../node_modules/unist-util-visit-parents/lib/index.js
var empty = [];
var CONTINUE = true;
var EXIT = false;
var SKIP = "skip";
function visitParents(tree, testOrEnterOrVisitors, enterOrVisitorsOrReverse, reverse) {
  if (!tree || typeof tree !== "object") {
    throw new Error("Unexpected value `" + tree + "` for `tree`, expected node");
  }
  let preorder = true;
  let check;
  let visitors;
  let enter;
  let exit;
  if (typeof enterOrVisitorsOrReverse === "function" || enterOrVisitorsOrReverse && typeof enterOrVisitorsOrReverse === "object") {
    check = /** @type {Test} */
    testOrEnterOrVisitors;
    visitors = enterOrVisitorsOrReverse;
    if (reverse) preorder = false;
  } else {
    visitors = /** @type {Visitors | Visitor} */
    testOrEnterOrVisitors;
    if (enterOrVisitorsOrReverse) preorder = false;
  }
  if (typeof visitors === "function") {
    enter = visitors;
  } else if (visitors && typeof visitors === "object") {
    if (visitors.enter === null || visitors.enter === void 0) {
    } else if (typeof visitors.enter === "function") {
      enter = visitors.enter;
    } else {
      throw new Error(
        "Unexpected value `" + visitors.enter + "` for `visitors.enter`, expected optional visitor"
      );
    }
    if (typeof visitors.exit === "function") {
      exit = visitors.exit;
    } else {
      throw new Error(
        "Unexpected value `" + visitors.exit + "` for `visitors.exit`, expected visitor (pass a visitor directly if you only want an enter visitor)"
      );
    }
  } else {
    throw new Error(
      "Unexpected value `" + visitors + "` for `enter` or `visitors`, expected visitor or object with visitors"
    );
  }
  const is2 = convert(check);
  const step = preorder ? 1 : -1;
  factory(tree, void 0, [])();
  function factory(node, index, parents) {
    const value = (
      /** @type {Record<string, unknown>} */
      node && typeof node === "object" ? node : {}
    );
    if (typeof value.type === "string") {
      const name = (
        // `hast`
        typeof value.tagName === "string" ? value.tagName : (
          // `xast`
          typeof value.name === "string" ? value.name : void 0
        )
      );
      Object.defineProperty(visit2, "name", {
        value: "node (" + color(node.type + (name ? "<" + name + ">" : "")) + ")"
      });
    }
    return visit2;
    function visit2() {
      const matches = !check || is2(node, index, parents[parents.length - 1] || void 0);
      let result = empty;
      if (enter && matches) {
        result = toResult(enter(node, parents, index));
        if (result[0] === EXIT) {
          return result;
        }
      }
      if ("children" in node && node.children) {
        const nodeAsParent = (
          /** @type {UnistParent} */
          node
        );
        if (nodeAsParent.children && result[0] !== SKIP) {
          let offset = (preorder ? -1 : nodeAsParent.children.length) + step;
          const grandparents = [...parents, nodeAsParent];
          while (offset > -1 && offset < nodeAsParent.children.length) {
            const child = nodeAsParent.children[offset];
            const subresult = factory(child, offset, grandparents)();
            if (subresult[0] === EXIT) {
              return subresult;
            }
            offset = typeof subresult[1] === "number" ? subresult[1] : offset + step;
          }
        }
      }
      if (exit && matches) {
        const exitResult = toResult(exit(node, parents, index));
        if (exitResult[0] === SKIP) {
          throw new Error(
            "Unexpected value `" + exitResult[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        }
        if (exitResult[0] === EXIT || typeof exitResult[1] === "number") {
          return exitResult;
        }
      }
      return result;
    }
  }
}
function toResult(value) {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === "number") {
    return [CONTINUE, value];
  }
  return value === null || value === void 0 ? empty : [value];
}

// ../node_modules/unist-util-visit/lib/index.js
function visit(tree, testOrEnterOrVisitors, enterOrVisitorsOrReverse, maybeReverse) {
  let check;
  let visitors;
  let reverse;
  if (typeof enterOrVisitorsOrReverse === "function" || enterOrVisitorsOrReverse && typeof enterOrVisitorsOrReverse === "object") {
    check = /** @type {Test} */
    testOrEnterOrVisitors;
    visitors = enterOrVisitorsOrReverse;
    reverse = maybeReverse;
  } else {
    visitors = /** @type {Visitor | Visitors} */
    testOrEnterOrVisitors;
    reverse = enterOrVisitorsOrReverse;
  }
  if (typeof visitors === "function") {
    visitParents(tree, check, wrap(visitors), reverse);
  } else {
    visitParents(tree, check, wrapVisitors(visitors), reverse);
  }
}
function wrapVisitors(visitors) {
  if (!visitors || typeof visitors !== "object") return visitors;
  return {
    enter: typeof visitors.enter === "function" ? wrap(visitors.enter) : visitors.enter,
    exit: typeof visitors.exit === "function" ? wrap(visitors.exit) : visitors.exit
  };
}
function wrap(visitor) {
  return overload;
  function overload(node, parents, index) {
    return visitor(node, index, parents[parents.length - 1]);
  }
}

// repo-status/src/index.tsx
var CACHE = path.join("node_modules", ".cache", "repo-status.json");
var CACHE_HOURS = 12;
var REPO_LINK = /^https?:\/\/(?:www\.)?github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?\/?(?:[?#].*)?$/i;
async function ask(address) {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(`https://api.github.com/repos/${address}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...token ? { Authorization: `Bearer ${token}` } : {}
    },
    signal: AbortSignal.timeout(15e3)
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return response.json();
}
async function fetchRepo(name) {
  const checked = Date.now();
  const [repo, release, commits] = await Promise.all([
    ask(name),
    ask(`${name}/releases/latest`),
    ask(`${name}/commits?per_page=1`)
  ]);
  if (!repo) return { checked, gone: true };
  return {
    checked,
    archived: repo.archived,
    commit: commits?.[0]?.commit.committer.date,
    ...release && {
      release: {
        // "v1.2.0", "some-package-1.2.0" -> "1.2.0"
        version: /\d+(?:\.\d+)+\S*$/.exec(release.tag_name)?.[0] ?? release.tag_name,
        date: release.published_at
      }
    }
  };
}
var cache;
var loadCache = () => cache ??= fs.readFile(CACHE, "utf8").then(JSON.parse).catch(() => ({}));
async function getRepo(name) {
  const known = await loadCache();
  const key = name.toLowerCase();
  if (known[key] && Date.now() - known[key].checked < CACHE_HOURS * 36e5) return known[key];
  try {
    known[key] = await fetchRepo(name);
  } catch (error) {
    const fallback = known[key] ? "using the last known status" : "its row has no status";
    console.warn(`repo-status: ${name}: ${error.message}; ${fallback}`);
  }
  return known[key];
}
async function saveCache() {
  try {
    await fs.mkdir(path.dirname(CACHE), { recursive: true });
    await fs.writeFile(CACHE, JSON.stringify(await loadCache(), null, 2));
  } catch {
  }
}
function monthsAgo(months) {
  const date = /* @__PURE__ */ new Date();
  date.setMonth(date.getMonth() - months);
  return date.getTime();
}
var format = (date, options) => new Date(date).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
function judge(name, repo, options) {
  if (repo.gone) return { state: "inactive", label: "No longer on GitHub" };
  if (repo.archived) return { state: "inactive", label: "Archived" };
  if (options.deprecated.some((other) => other.toLowerCase() === name.toLowerCase()))
    return { state: "inactive", label: "Deprecated" };
  const dates = [repo.release?.date, repo.commit].filter((date) => date !== void 0);
  const latest = dates.sort((a, b) => Date.parse(b) - Date.parse(a))[0];
  if (!latest) return { state: "quiet", label: "No updates yet" };
  const since = format(latest, { month: "short", year: "numeric" });
  if (Date.parse(latest) < monthsAgo(options.inactiveAfterMonths))
    return { state: "inactive", label: `Inactive since ${since}` };
  if (Date.parse(latest) < monthsAgo(options.quietAfterMonths))
    return { state: "quiet", label: `Quiet since ${since}` };
  return { state: "maintained", label: "Maintained" };
}
var el = (tagName, properties, ...children) => ({
  type: "element",
  tagName,
  properties,
  children: children.map(
    (child) => typeof child === "string" ? { type: "text", value: child } : child
  )
});
var day = (date) => el(
  "time",
  { dateTime: date.slice(0, 10) },
  format(date, { day: "numeric", month: "short", year: "numeric" })
);
function statusLine(name, repo, options) {
  const { state, label } = judge(name, repo, options);
  const details = [];
  if (repo.release) details.push(`Release ${repo.release.version} \xB7 `, day(repo.release.date));
  else if (!repo.gone) details.push("No releases");
  const oldRelease = !repo.release || Date.parse(repo.release.date) < monthsAgo(options.quietAfterMonths);
  if (repo.commit && oldRelease) details.push(" \xB7 last commit ", day(repo.commit));
  return el(
    "p",
    { className: ["repo-status"], dataState: state },
    el("span", { className: ["repo-state"] }, label),
    ...details.length ? [" ", el("span", { className: ["repo-details"] }, ...details)] : []
  );
}
function projectRows(tree) {
  const rows = [];
  visit(tree, "element", (callout) => {
    if ((callout.properties["data-callout"] ?? callout.properties.dataCallout) !== "projects")
      return;
    visit(callout, "element", (item) => {
      if (item.tagName !== "li") return;
      let name;
      visit(item, "element", (link) => {
        if (link.tagName === "a") name ??= REPO_LINK.exec(String(link.properties.href))?.[1];
      });
      if (name) rows.push({ row: item, name });
      return "skip";
    });
    return "skip";
  });
  return rows;
}
var RepoStatus = (userOptions) => {
  const options = {
    quietAfterMonths: 6,
    inactiveAfterMonths: 12,
    deprecated: [],
    ...userOptions
  };
  return {
    name: "RepoStatus",
    htmlPlugins: () => [
      () => async (tree) => {
        const rows = projectRows(tree);
        if (rows.length === 0) return;
        await Promise.all(
          rows.map(async ({ row, name }) => {
            const repo = await getRepo(name);
            if (repo) row.children.push(statusLine(name, repo, options));
          })
        );
        await saveCache();
      }
    ]
  };
};
var index_default = RepoStatus;
export {
  index_default as default,
  judge
};

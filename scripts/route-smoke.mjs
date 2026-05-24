const baseUrl = process.env.MEMORYBOX_BASE_URL ?? "http://localhost:3000";

const routes = [
  {
    path: "/",
    mustContain: ["Today", "开始 3 分钟复习"],
  },
  {
    path: "/capture",
    mustContain: ["Capture", "放进 MemoryBox", "保存之后立刻反馈"],
  },
  {
    path: "/review",
    mustContain: ["Review", "今天该替记忆", "加入「"],
  },
  {
    path: "/memory",
    mustContain: ["Memory", "搜索你的记忆", "AI 工作流"],
  },
  {
    path: "/tasks",
    mustContain: ["Tasks", "把记忆变成", "还没有任务"],
  },
  {
    path: "/cards",
    mustContain: ["Cards", "把值得记住的资料", "还没有记忆卡片"],
  },
  {
    path: "/spaces",
    mustContain: ["Spaces", "AI 建议"],
  },
  {
    path: "/memory/m-agent-trends",
    mustContain: [
      "原始内容",
      "AI Agent 产品设计趋势",
      "操作历史",
      "重新安排复习",
      "加入 / 更换 Space",
      "转为任务",
      "生成记忆卡片",
    ],
  },
  {
    path: "/spaces/product-research",
    mustContain: ["产品研究", "Space Stats", "推荐下一步"],
  },
  {
    path: "/settings",
    mustContain: ["Settings", "Data Foundation", "Export", "Import"],
  },
  {
    path: "/settings/archived",
    mustContain: ["Archived", "Archive Count"],
  },
];

function formatUrl(path) {
  return new URL(path, baseUrl).toString();
}

async function fetchRoute(path) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(formatUrl(path), {
      signal: controller.signal,
      headers: {
        "User-Agent": "memorybox-route-smoke",
      },
    });
    const text = await response.text();

    return {
      ok: response.ok,
      status: response.status,
      text,
    };
  } finally {
    clearTimeout(timeout);
  }
}

const failures = [];

for (const route of routes) {
  try {
    const result = await fetchRoute(route.path);

    if (!result.ok) {
      failures.push(`${route.path} returned HTTP ${result.status}`);
      continue;
    }

    for (const expected of route.mustContain) {
      if (!result.text.includes(expected)) {
        failures.push(`${route.path} missing "${expected}"`);
      }
    }
  } catch (error) {
    failures.push(`${route.path} failed: ${error.message}`);
  }
}

if (failures.length > 0) {
  console.error("Route smoke failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  console.error(`Base URL: ${baseUrl}`);
  process.exit(1);
}

console.log(`Route smoke passed for ${routes.length} routes at ${baseUrl}`);

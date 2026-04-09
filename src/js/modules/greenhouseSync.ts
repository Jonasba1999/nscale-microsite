const GREENHOUSE_BOARD_TOKEN = 'nscaleoperationsukltd';
const WEBFLOW_DEPARTMENTS_COLLECTION_ID = '69d7487cc8dfdc598139ae48';
const WEBFLOW_CAREERS_COLLECTION_ID = '69d7485d3410bdbf6ac611cb';
const WEBFLOW_BASE_URL = 'https://api.webflow.com/v2';

// ─── Types ────────────────────────────────────────────────────────────────────

interface GreenhouseJob {
  id: number;
  title: string;
  absolute_url: string;
  location: { name: string };
}

interface GreenhouseDepartment {
  id: number;
  name: string;
  jobs: GreenhouseJob[];
}

interface WebflowItem {
  id: string;
  fieldData: {
    name: string;
    slug: string;
    greenhouseid: number;
    [key: string]: unknown;
  };
}

// ─── Webflow Fetch Helpers ────────────────────────────────────────────────────

function makeWebflowHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

async function webflowGet<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`${WEBFLOW_BASE_URL}${path}`, {
    method: 'GET',
    headers: makeWebflowHeaders(token),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(`Webflow GET ${path} failed (${response.status}): ${JSON.stringify(err)}`);
  }
  return response.json();
}

async function webflowPostLive<T>(path: string, fieldData: object, token: string): Promise<T> {
  const now = new Date().toISOString();
  const body = {
    items: [
      {
        id: '',
        lastPublished: now,
        lastUpdated: now,
        createdOn: now,
        isArchived: false,
        isDraft: false,
        fieldData,
      },
    ],
  };
  const response = await fetch(`${WEBFLOW_BASE_URL}${path}`, {
    method: 'POST',
    headers: makeWebflowHeaders(token),
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(`Webflow POST ${path} failed (${response.status}): ${JSON.stringify(err)}`);
  }
  return response.json();
}

async function webflowPatchLive<T>(
  path: string,
  id: string,
  fieldData: object,
  token: string
): Promise<T> {
  const now = new Date().toISOString();
  const body = {
    items: [
      {
        id,
        lastPublished: now,
        lastUpdated: now,
        createdOn: now,
        isArchived: false,
        isDraft: false,
        fieldData,
      },
    ],
  };
  const response = await fetch(`${WEBFLOW_BASE_URL}${path}`, {
    method: 'PATCH',
    headers: makeWebflowHeaders(token),
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(`Webflow PATCH ${path} failed (${response.status}): ${JSON.stringify(err)}`);
  }
  return response.json();
}

async function webflowDelete(path: string, token: string): Promise<void> {
  const response = await fetch(`${WEBFLOW_BASE_URL}${path}`, {
    method: 'DELETE',
    headers: makeWebflowHeaders(token),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(`Webflow DELETE ${path} failed (${response.status}): ${JSON.stringify(err)}`);
  }
}

// ─── Greenhouse ───────────────────────────────────────────────────────────────

async function getGreenhouseData(): Promise<GreenhouseDepartment[]> {
  console.log('📡 Fetching Greenhouse departments...');

  const response = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${GREENHOUSE_BOARD_TOKEN}/departments`
  );

  if (!response.ok) {
    throw new Error(`Greenhouse API error: ${response.status}`);
  }

  const result = await response.json();

  const departments = (result.departments as GreenhouseDepartment[]).filter(
    (d) => d.id !== 0 && d.jobs.length > 0
  );

  console.log(
    `✅ Found ${departments.length} departments with ${departments.reduce((acc, d) => acc + d.jobs.length, 0)} jobs`
  );

  return departments;
}

// ─── Webflow CMS Fetching ─────────────────────────────────────────────────────

async function getAllWebflowItems(collectionId: string, token: string): Promise<WebflowItem[]> {
  const allItems: WebflowItem[] = [];
  let offset = 0;
  const limit = 100;

  while (true) {
    const response = await webflowGet<{ items: WebflowItem[] }>(
      `/collections/${collectionId}/items?limit=${limit}&offset=${offset}`,
      token
    );

    const items = response.items ?? [];
    allItems.push(...items);

    if (items.length < limit) break;

    offset += limit;
  }

  return allItems;
}

// ─── Departments Sync ─────────────────────────────────────────────────────────

async function syncDepartments(
  greenhouseDepartments: GreenhouseDepartment[],
  webflowDepartments: WebflowItem[],
  token: string
): Promise<Record<number, string>> {
  console.log('\n🏢 Syncing departments...');

  const departmentMap: Record<number, string> = {};

  for (const dept of greenhouseDepartments) {
    const existing = webflowDepartments.find((w) => w.fieldData.greenhouseid === dept.id);

    const createFieldData = { name: dept.name, slug: `dept-${dept.id}`, greenhouseid: dept.id };
    const updateFieldData = { name: dept.name, greenhouseid: dept.id };

    if (existing) {
      await webflowPatchLive(
        `/collections/${WEBFLOW_DEPARTMENTS_COLLECTION_ID}/items/live`,
        existing.id,
        updateFieldData,
        token
      );
      departmentMap[dept.id] = existing.id;
      console.log(`  ✏️  Updated department: ${dept.name}`);
    } else {
      const result = await webflowPostLive<{ items: WebflowItem[] }>(
        `/collections/${WEBFLOW_DEPARTMENTS_COLLECTION_ID}/items/live`,
        createFieldData,
        token
      );
      const createdId = result.items[0].id;
      departmentMap[dept.id] = createdId;
      console.log(`  ➕ Created department: ${dept.name}`);
    }
  }

  return departmentMap;
}

// ─── Jobs Sync ────────────────────────────────────────────────────────────────

async function syncJobs(
  greenhouseDepartments: GreenhouseDepartment[],
  webflowCareers: WebflowItem[],
  departmentMap: Record<number, string>,
  token: string
): Promise<void> {
  console.log('\n💼 Syncing jobs...');

  for (const dept of greenhouseDepartments) {
    for (const job of dept.jobs) {
      const existing = webflowCareers.find((w) => w.fieldData.greenhouseid === job.id);

      const createFieldData = {
        name: job.title,
        slug: `job-${job.id}`,
        greenhouseid: job.id,
        location: job.location.name,
        url: job.absolute_url,
        department: departmentMap[dept.id],
      };
      const updateFieldData = {
        name: job.title,
        greenhouseid: job.id,
        location: job.location.name,
        url: job.absolute_url,
        department: departmentMap[dept.id],
      };

      if (existing) {
        await webflowPatchLive(
          `/collections/${WEBFLOW_CAREERS_COLLECTION_ID}/items/live`,
          existing.id,
          updateFieldData,
          token
        );
        console.log(`  ✏️  Updated job: ${job.title}`);
      } else {
        await webflowPostLive(
          `/collections/${WEBFLOW_CAREERS_COLLECTION_ID}/items/live`,
          createFieldData,
          token
        );
        console.log(`  ➕ Created job: ${job.title}`);
      }
    }
  }
}

// ─── Cleanup ──────────────────────────────────────────────────────────────────

async function cleanup(
  greenhouseDepartments: GreenhouseDepartment[],
  webflowDepartments: WebflowItem[],
  webflowCareers: WebflowItem[],
  token: string
): Promise<void> {
  console.log('\n🧹 Running cleanup...');

  const greenhouseJobIds = new Set(greenhouseDepartments.flatMap((d) => d.jobs.map((j) => j.id)));
  const greenhouseDeptIds = new Set(greenhouseDepartments.map((d) => d.id));

  for (const item of webflowCareers) {
    if (!greenhouseJobIds.has(item.fieldData.greenhouseid)) {
      await webflowDelete(`/collections/${WEBFLOW_CAREERS_COLLECTION_ID}/items/${item.id}`, token);
      console.log(`  🗑️  Deleted job: ${item.fieldData.name}`);
    }
  }

  for (const item of webflowDepartments) {
    if (!greenhouseDeptIds.has(item.fieldData.greenhouseid)) {
      await webflowDelete(
        `/collections/${WEBFLOW_DEPARTMENTS_COLLECTION_ID}/items/${item.id}`,
        token
      );
      console.log(`  🗑️  Deleted department: ${item.fieldData.name}`);
    }
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export async function syncGreenhouseToWebflow(token: string): Promise<void> {
  console.log('🔄 Starting Greenhouse → Webflow sync...\n');

  const [greenhouseDepartments, webflowDepartments, webflowCareers] = await Promise.all([
    getGreenhouseData(),
    getAllWebflowItems(WEBFLOW_DEPARTMENTS_COLLECTION_ID, token),
    getAllWebflowItems(WEBFLOW_CAREERS_COLLECTION_ID, token),
  ]);

  console.log(
    `📦 Webflow currently has ${webflowDepartments.length} departments and ${webflowCareers.length} jobs`
  );

  const departmentMap = await syncDepartments(greenhouseDepartments, webflowDepartments, token);
  await syncJobs(greenhouseDepartments, webflowCareers, departmentMap, token);
  await cleanup(greenhouseDepartments, webflowDepartments, webflowCareers, token);

  console.log('\n✅ Sync complete!');
}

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
  first_published: string;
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

// ─── Helpers ──────────────────────────────────────────────────────────────────

function chunk<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
  return chunks;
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

async function webflowBulkPost<T>(
  path: string,
  items: { fieldData: object }[],
  token: string
): Promise<T> {
  const now = new Date().toISOString();
  const body = {
    items: items.map((item) => ({
      id: '',
      lastPublished: now,
      lastUpdated: now,
      createdOn: now,
      isArchived: false,
      isDraft: false,
      fieldData: item.fieldData,
    })),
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

async function webflowBulkPatch<T>(
  path: string,
  items: { id: string; fieldData: object }[],
  token: string
): Promise<T> {
  const now = new Date().toISOString();
  const body = {
    items: items.map((item) => ({
      id: item.id,
      lastPublished: now,
      lastUpdated: now,
      createdOn: now,
      isArchived: false,
      isDraft: false,
      fieldData: item.fieldData,
    })),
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
  const toCreate: { dept: GreenhouseDepartment; fieldData: object }[] = [];
  const toUpdate: { dept: GreenhouseDepartment; id: string; fieldData: object }[] = [];

  for (const dept of greenhouseDepartments) {
    const existing = webflowDepartments.find((w) => w.fieldData.greenhouseid === dept.id);

    if (existing) {
      departmentMap[dept.id] = existing.id;
      toUpdate.push({
        dept,
        id: existing.id,
        fieldData: { name: dept.name, greenhouseid: dept.id },
      });
    } else {
      toCreate.push({
        dept,
        fieldData: { name: dept.name, slug: `dept-${dept.id}`, greenhouseid: dept.id },
      });
    }
  }

  if (toUpdate.length > 0) {
    await webflowBulkPatch(
      `/collections/${WEBFLOW_DEPARTMENTS_COLLECTION_ID}/items/live`,
      toUpdate.map((i) => ({ id: i.id, fieldData: i.fieldData })),
      token
    );
    toUpdate.forEach((i) => console.log(`  ✏️  Updated department: ${i.dept.name}`));
  }

  if (toCreate.length > 0) {
    const result = await webflowBulkPost<{ items: WebflowItem[] }>(
      `/collections/${WEBFLOW_DEPARTMENTS_COLLECTION_ID}/items/live`,
      toCreate.map((i) => ({ fieldData: i.fieldData })),
      token
    );
    result.items.forEach((item, idx) => {
      departmentMap[toCreate[idx].dept.id] = item.id;
      console.log(`  ➕ Created department: ${toCreate[idx].dept.name}`);
    });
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

  const toCreate: { job: GreenhouseJob; fieldData: object }[] = [];
  const toUpdate: { job: GreenhouseJob; id: string; fieldData: object }[] = [];

  for (const dept of greenhouseDepartments) {
    for (const job of dept.jobs) {
      const existing = webflowCareers.find((w) => w.fieldData.greenhouseid === job.id);
      const baseFieldData = {
        name: job.title,
        greenhouseid: job.id,
        location: job.location.name,
        url: job.absolute_url,
        department: departmentMap[dept.id],
        date: job.first_published,
      };

      if (existing) {
        toUpdate.push({ job, id: existing.id, fieldData: baseFieldData });
      } else {
        toCreate.push({
          job,
          fieldData: { ...baseFieldData, slug: `job-${job.id}` },
        });
      }
    }
  }

  if (toUpdate.length > 0) {
    for (const batch of chunk(toUpdate, 100)) {
      await webflowBulkPatch(
        `/collections/${WEBFLOW_CAREERS_COLLECTION_ID}/items/live`,
        batch.map((i) => ({ id: i.id, fieldData: i.fieldData })),
        token
      );
    }
    toUpdate.forEach((i) => console.log(`  ✏️  Updated job: ${i.job.title}`));
  }

  if (toCreate.length > 0) {
    for (const batch of chunk(toCreate, 100)) {
      await webflowBulkPost(
        `/collections/${WEBFLOW_CAREERS_COLLECTION_ID}/items/live`,
        batch.map((i) => ({ fieldData: i.fieldData })),
        token
      );
    }
    toCreate.forEach((i) => console.log(`  ➕ Created job: ${i.job.title}`));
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

  const jobsToDelete = webflowCareers.filter(
    (item) => !greenhouseJobIds.has(item.fieldData.greenhouseid)
  );
  const deptsToDelete = webflowDepartments.filter(
    (item) => !greenhouseDeptIds.has(item.fieldData.greenhouseid)
  );

  await Promise.all([
    ...jobsToDelete.map(async (item) => {
      await webflowDelete(`/collections/${WEBFLOW_CAREERS_COLLECTION_ID}/items/${item.id}`, token);
      console.log(`  🗑️  Deleted job: ${item.fieldData.name}`);
    }),
    ...deptsToDelete.map(async (item) => {
      await webflowDelete(
        `/collections/${WEBFLOW_DEPARTMENTS_COLLECTION_ID}/items/${item.id}`,
        token
      );
      console.log(`  🗑️  Deleted department: ${item.fieldData.name}`);
    }),
  ]);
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

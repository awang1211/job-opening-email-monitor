const DEFAULT_SETTINGS = {
  useRenderedPage: true,
  appLanguage: "zh",
  emailWebhookUrl: "",
  emailTo: "",
  emailSecret: "",
  geminiApiKey: "",
  braveApiKey: "",
  hunterApiKey: ""
};

const EMAIL_TEXT = {
  zh: {
    changeSubject: (count) => `Job page changes: ${count}`,
    changeIntro: (count) => `发现 ${count} 个页面可能有更新：`,
    link: "链接：",
    changedAt: "变化时间：",
    changeFooter: "建议打开页面确认是否有新的 job opening。",
    failureSubject: (count) => `Job monitor needs attention: ${count}`,
    failureIntro: (count) => `有 ${count} 个保存页面这次读不到，所以插件无法判断它们有没有 job opening 更新：`,
    checkedAt: "检查时间：",
    reason: "原因：",
    failureFooter: "建议手动打开这些链接确认：页面是否过期、需要重新登录、公司网站是否改版，或网络/VPN 是否正常。"
  },
  en: {
    changeSubject: (count) => `Job page changes: ${count}`,
    changeIntro: (count) => `${count} saved page(s) may have changed:`,
    link: "Link: ",
    changedAt: "Changed at: ",
    changeFooter: "Open the page to confirm whether there are new job openings.",
    failureSubject: (count) => `Job monitor needs attention: ${count}`,
    failureIntro: (count) => `${count} saved page(s) could not be read, so the extension could not tell whether job openings changed:`,
    checkedAt: "Checked at: ",
    reason: "Reason: ",
    failureFooter: "Please open these links manually to confirm whether the page expired, requires login, changed location, or is affected by network/VPN issues."
  }
};

chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.local.get(["jobs", "settings"]);
  if (!data.jobs) {
    await chrome.storage.local.set({ jobs: [] });
  }
  if (!data.settings) {
    await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
  }
  await scheduleDailyCheck();
});

chrome.runtime.onStartup.addListener(scheduleDailyCheck);

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "job-page-check-morning" || alarm.name === "job-page-check-evening") {
    checkAllPages("daily");
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "scheduleDailyCheck") {
    scheduleDailyCheck().then(sendResponse);
    return true;
  }

  if (message.type === "checkAllPages") {
    checkAllPages("manual").then(sendResponse);
    return true;
  }

  if (message.type === "checkOnePage") {
    checkOnePage(message.jobId, "manual").then(sendResponse);
    return true;
  }

  if (message.type === "detectPostingAgeForUrl") {
    detectPostingAgeForUrl(message.url).then(sendResponse);
    return true;
  }

  if (message.type === "researchJobUrl") {
    researchJobUrl(message.url).then(sendResponse);
    return true;
  }

  if (message.type === "findProfileEmail") {
    findProfileEmail(message).then(sendResponse);
    return true;
  }

  if (message.type === "sendTestEmail") {
    sendChangeEmail([{
      title: "Job monitor test email",
      url: "https://example.com",
      previousCheckedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      checkedAt: new Date().toISOString(),
      oldSnippet: "This is only a test.",
      newSnippet: "If you got this email, Gmail alerts are connected."
    }])
      .then(sendResponse)
      .catch((error) => sendResponse({ ok: false, error: error.message || String(error) }));
    return true;
  }

  return false;
});

async function scheduleDailyCheck() {
  await chrome.alarms.clear("daily-job-page-check");
  await chrome.alarms.clear("job-page-check-morning");
  await chrome.alarms.clear("job-page-check-evening");

  const morningRun = nextRunAt(9, 0);
  const eveningRun = nextRunAt(21, 0);

  await chrome.alarms.create("job-page-check-morning", {
    when: morningRun.getTime(),
    periodInMinutes: 24 * 60
  });
  await chrome.alarms.create("job-page-check-evening", {
    when: eveningRun.getTime(),
    periodInMinutes: 24 * 60
  });

  return {
    ok: true,
    nextRunAt: [morningRun.toISOString(), eveningRun.toISOString()]
  };
}

function nextRunAt(hour, minute) {
  const nextRun = new Date();
  nextRun.setHours(hour, minute, 0, 0);
  if (nextRun.getTime() <= Date.now()) {
    nextRun.setDate(nextRun.getDate() + 1);
  }
  return nextRun;
}

async function checkAllPages(source) {
  const jobs = await getJobs();
  const results = [];
  for (const job of jobs) {
    results.push(await checkAndSave(job, source));
  }
  const changedPages = results.filter((result) => result.changed);
  const failedPages = results.filter((result) => !result.ok);
  let emailError = "";
  try {
    const emailResult = await deliverChangeEmail(changedPages);
    if (!emailResult?.ok) {
      throw new Error(emailResult?.error || "邮件服务没有确认发送成功。");
    }
  } catch (error) {
    emailError = error.message || String(error);
  }
  let failureEmailError = "";
  try {
    const failureEmailResult = await deliverFailureEmail(failedPages);
    if (!failureEmailResult?.ok) {
      throw new Error(failureEmailResult?.error || "失败提醒邮件没有确认发送成功。");
    }
  } catch (error) {
    failureEmailError = error.message || String(error);
  }
  return {
    ok: !emailError && !failureEmailError,
    checked: results.length,
    changed: changedPages.length,
    failed: failedPages.length,
    emailError: emailError || failureEmailError,
    results
  };
}

async function checkOnePage(jobId, source) {
  const job = (await getJobs()).find((item) => item.id === jobId);
  if (!job) {
    return { ok: false, error: "找不到这个页面。" };
  }
  const result = await checkAndSave(job, source);
  try {
    const emailResult = result.ok
      ? await deliverChangeEmail(result.changed ? [result] : [])
      : await deliverFailureEmail([result]);
    if (!emailResult?.ok) {
      throw new Error(emailResult?.error || "邮件服务没有确认发送成功。");
    }
  } catch (error) {
    return { ...result, ok: false, emailError: error.message || String(error) };
  }
  return result;
}

async function checkAndSave(job, source) {
  const settings = await getSettings();
  const checkedAt = new Date().toISOString();

  try {
    const page = settings.useRenderedPage
      ? await readPageInHiddenTab(job.url)
      : await fetchPageText(job.url);
    const cleanedText = cleanText(page.text, job.keywords);
    const newHash = await sha256(cleanedText);
    const changed = Boolean(job.lastHash && job.lastHash !== newHash);

    const updatedJob = {
      ...job,
      title: job.title || page.title || job.url,
      lastHash: newHash,
      lastCheckedAt: checkedAt,
      lastStatus: changed ? "changed" : "unchanged",
      lastError: "",
      lastSnippet: cleanedText.slice(0, 800)
    };

    await replaceJob(updatedJob);

    return {
      ok: true,
      id: job.id,
      changed,
      firstCheck: !job.lastHash,
      title: updatedJob.title,
      url: updatedJob.url,
      previousCheckedAt: job.lastCheckedAt || "",
      checkedAt,
      oldSnippet: job.lastSnippet || "",
      newSnippet: updatedJob.lastSnippet || "",
      source
    };
  } catch (error) {
    const readableError = readablePageError(error, job.url);
    await replaceJob({
      ...job,
      lastCheckedAt: checkedAt,
      lastStatus: "error",
      lastError: readableError
    });
    return {
      ok: false,
      id: job.id,
      title: job.title || job.url,
      url: job.url,
      checkedAt,
      error: readableError,
      source
    };
  }
}

async function detectPostingAgeForUrl(url) {
  if (!String(url || "").startsWith("http://") && !String(url || "").startsWith("https://")) {
    return { ok: false, error: "请先填一个完整网址。" };
  }

  const settings = await getSettings();
  const checkedAt = new Date().toISOString();

  try {
    const page = settings.useRenderedPage
      ? await readPageInHiddenTab(url)
      : await fetchPageText(url);
    const postingAge = detectPostingAge(page, checkedAt);
    return {
      ok: true,
      title: page.title || "",
      url: page.finalUrl || url,
      checkedAt,
      postingDate: postingAge.postingDate,
      postingAgeDays: postingAge.ageDays,
      postingAgeBucket: postingAge.bucket,
      postingDateSource: postingAge.source,
      postingDateConfidence: postingAge.confidence
    };
  } catch (error) {
    return {
      ok: false,
      error: error.message || String(error)
    };
  }
}

async function researchJobUrl(url) {
  if (!isHttpUrl(url)) {
    return { ok: false, error: "请先填一个完整的 JD 网址。" };
  }

  const settings = await getSettings();
  if (!settings.geminiApiKey || !settings.braveApiKey) {
    return {
      ok: false,
      needsSettings: true,
      error: "请先在研究设置中填写 Gemini 和 Brave API Key。"
    };
  }

  try {
    const page = settings.useRenderedPage
      ? await readPageInHiddenTab(url)
      : await fetchPageText(url);
    const jdText = String(page.text || "").replace(/\s+/g, " ").trim().slice(0, 30000);
    if (jdText.length < 100) {
      throw new Error("这个 JD 页面读取到的文字太少，可能需要登录或网页阻止了读取。");
    }

    const role = await extractResearchRole(jdText, page.finalUrl || url, settings.geminiApiKey);
    const queries = buildResearchQueries(role);
    const searches = [];
    for (const query of queries) {
      searches.push(await braveWebSearch(query, settings.braveApiKey));
    }

    const report = await createResearchReport({
      url: page.finalUrl || url,
      jdText,
      role,
      searches
    }, settings.geminiApiKey);

    if (settings.hunterApiKey && report.companyDomain) {
      report.likelyContacts = await enrichContactsWithHunter(
        report.likelyContacts,
        report.companyDomain,
        settings.hunterApiKey
      );
    }

    return {
      ok: true,
      report,
      checkedAt: new Date().toISOString(),
      hunterEnabled: Boolean(settings.hunterApiKey)
    };
  } catch (error) {
    return { ok: false, error: readableApiError(error) };
  }
}

async function findProfileEmail(message) {
  const settings = await getSettings();
  if (!settings.geminiApiKey || !settings.braveApiKey) {
    return {
      ok: false,
      needsSettings: true,
      error: "请先在设置里填写 Gemini 和 Brave API Key。Hunter Key 可选，但有它会更容易找到公开工作邮箱。"
    };
  }

  if (!/linkedin\.com\/in\//i.test(String(message.url || ""))) {
    return { ok: false, error: "请先打开一个 LinkedIn 个人主页。" };
  }

  try {
    const profileText = await readCurrentTabText(message.tabId);
    const identity = await extractProfileIdentity({
      title: message.title || "",
      url: message.url || "",
      text: profileText
    }, settings.geminiApiKey);
    const queries = buildProfileEmailQueries(identity, message.url);
    const searches = [];
    for (const query of queries) {
      searches.push(await braveWebSearch(query, settings.braveApiKey));
    }
    const report = await createProfileEmailReport({
      identity,
      linkedinUrl: message.url,
      searches
    }, settings.geminiApiKey);

    if (settings.hunterApiKey && report.identity?.name && report.identity?.companyDomain) {
      const hunter = await findHunterEmail(
        report.identity.name,
        report.identity.companyDomain,
        settings.hunterApiKey
      );
      report.hunterEmail = hunter.email;
      report.hunterScore = hunter.score;
      report.hunterVerification = hunter.verification;
      report.sourceLinks = [
        ...(report.sourceLinks || []),
        ...(hunter.sources || [])
      ].filter(Boolean);
    }

    report.searchLinks = buildProfileSearchLinks(report.identity || identity, message.url);
    report.likelyPatterns = buildLikelyEmailPatterns(report.identity || identity);

    return {
      ok: true,
      report,
      checkedAt: new Date().toISOString(),
      hunterEnabled: Boolean(settings.hunterApiKey)
    };
  } catch (error) {
    return { ok: false, error: readableApiError(error) };
  }
}

async function extractResearchRole(jdText, url, apiKey) {
  const prompt = [
    "Read this job description and return only valid JSON.",
    "Do not add Markdown fences. Use empty strings when unknown.",
    'Schema: {"company":"","companyDomain":"","jobTitle":"","location":"","department":"","roleSummary":"","managerTitleHints":[]}',
    "companyDomain must be the employer's official root domain when reasonably known, not an ATS domain.",
    "managerTitleHints should contain up to 4 likely manager titles implied by the reporting line, department, and seniority.",
    `JD URL: ${url}`,
    `JD text: ${jdText}`
  ].join("\n\n");
  return callGeminiJson(prompt, apiKey);
}

async function extractProfileIdentity(context, apiKey) {
  const prompt = [
    "Read this LinkedIn profile context and return only valid JSON.",
    "Use empty strings when unknown. Do not invent missing employer or domain.",
    "Prefer the current employer and current title. companyDomain must be the official company root domain if clear.",
    'Schema: {"name":"","title":"","company":"","companyDomain":"","location":""}',
    `Browser title: ${context.title}`,
    `Profile URL: ${context.url}`,
    `Visible profile text: ${String(context.text || "").slice(0, 20000)}`
  ].join("\n\n");
  const identity = await callGeminiJson(prompt, apiKey);
  identity.name = cleanPersonName(identity.name || fallbackNameFromTitle(context.title));
  identity.title = String(identity.title || "").trim();
  identity.company = String(identity.company || "").trim();
  identity.companyDomain = normalizeDomain(identity.companyDomain || "");
  identity.location = String(identity.location || "").trim();
  return identity;
}

function buildResearchQueries(role) {
  const company = String(role.company || "").trim();
  const title = String(role.jobTitle || "").trim();
  const department = String(role.department || "").trim();
  const domain = String(role.companyDomain || "").trim();
  const managerTitles = Array.isArray(role.managerTitleHints) ? role.managerTitleHints.slice(0, 3) : [];
  const scope = domain ? `site:${domain}` : company;

  return [
    `${company} organization what it does mission programs`,
    `${scope} strategy priorities annual report current priorities`,
    `${company} latest news challenges urgent issues 2026`,
    `${company} leadership team ${department || title}`,
    `${company} "${title}" manager director LinkedIn`,
    `${company} ${managerTitles.join(" OR ")} LinkedIn`
  ].filter((query, index, all) => company && query.trim() && all.indexOf(query) === index);
}

function buildProfileEmailQueries(identity, linkedinUrl) {
  const name = quoteSearch(identity.name);
  const company = quoteSearch(identity.company);
  const domain = String(identity.companyDomain || "").trim();
  const scope = domain ? `site:${domain}` : company;
  return [
    `${name} ${company} email`,
    `${name} ${company} contact`,
    `${name} ${company} RocketReach`,
    `${name} ${company} "@"`,
    scope && `${scope} ${name} email`,
    scope && `${scope} ${name} contact`,
    linkedinUrl && `${name} ${company} ${linkedinUrl}`
  ].filter((query, index, all) => identity.name && query && all.indexOf(query) === index);
}

async function braveWebSearch(query, apiKey) {
  const params = new URLSearchParams({
    q: query,
    count: "8",
    country: "us",
    search_lang: "en",
    safesearch: "moderate",
    extra_snippets: "true"
  });
  const response = await fetch(`https://api.search.brave.com/res/v1/web/search?${params}`, {
    headers: {
      Accept: "application/json",
      "X-Subscription-Token": apiKey
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`Brave Search 失败：${data?.message || data?.error?.message || response.status}`);
  }

  return {
    query,
    results: (data.web?.results || []).slice(0, 8).map((item) => ({
      title: item.title || "",
      url: item.url || "",
      description: item.description || "",
      extraSnippets: Array.isArray(item.extra_snippets) ? item.extra_snippets.slice(0, 2) : []
    }))
  };
}

async function createResearchReport(context, apiKey) {
  const compactSearches = context.searches.map((search) => ({
    query: search.query,
    results: search.results.map((result) => ({
      title: result.title,
      url: result.url,
      description: result.description,
      extraSnippets: result.extraSnippets
    }))
  }));
  const prompt = [
    "You are a careful job-search research analyst.",
    "Use only the JD and supplied web search evidence. Never invent people, titles, URLs, news, or email addresses.",
    "A likely contact is a hypothesis unless a source explicitly connects the person to this role or department.",
    "Prefer the closest plausible functional manager over famous executives.",
    "Return only valid JSON without Markdown fences.",
    "Write the explanatory text in Simplified Chinese. Keep official names and titles in their original language.",
    `Required schema:
{
  "company": "",
  "companyDomain": "",
  "jobTitle": "",
  "location": "",
  "roleSummary": "",
  "companyOverview": "",
  "priorities": [{"text":"","evidenceUrl":""}],
  "recentDevelopments": [{"title":"","summary":"","date":"","url":""}],
  "likelyContacts": [{
    "name":"",
    "title":"",
    "why":"",
    "confidence":"高|中|低",
    "linkedinUrl":"",
    "evidenceUrls":[]
  }],
  "interviewAngles": [],
  "caveats": []
}`,
    "Return at most 5 priorities, 5 developments, 4 contacts, 6 interview angles, and 4 caveats.",
    "If no named person is supported by evidence, return an empty likelyContacts array and explain the best manager title to search for in caveats.",
    `Extracted role: ${JSON.stringify(context.role)}`,
    `JD URL: ${context.url}`,
    `JD text: ${context.jdText}`,
    `Search evidence: ${JSON.stringify(compactSearches)}`
  ].join("\n\n");

  const report = await callGeminiJson(prompt, apiKey);
  report.company = report.company || context.role.company || "";
  report.companyDomain = normalizeDomain(report.companyDomain || context.role.companyDomain || "");
  report.jobTitle = report.jobTitle || context.role.jobTitle || "";
  report.location = report.location || context.role.location || "";
  report.likelyContacts = Array.isArray(report.likelyContacts) ? report.likelyContacts : [];
  report.priorities = Array.isArray(report.priorities) ? report.priorities : [];
  report.recentDevelopments = Array.isArray(report.recentDevelopments) ? report.recentDevelopments : [];
  report.interviewAngles = Array.isArray(report.interviewAngles) ? report.interviewAngles : [];
  report.caveats = Array.isArray(report.caveats) ? report.caveats : [];
  return report;
}

async function createProfileEmailReport(context, apiKey) {
  const compactSearches = context.searches.map((search) => ({
    query: search.query,
    results: search.results.map((result) => ({
      title: result.title,
      url: result.url,
      description: result.description,
      extraSnippets: result.extraSnippets
    }))
  }));
  const prompt = [
    "You are a careful professional contact research assistant.",
    "Use only the supplied profile identity and web search evidence.",
    "Only report publicly listed professional/work email addresses. Do not report personal Gmail/Yahoo/Hotmail/iCloud-style addresses unless the evidence clearly says it is a public professional contact address.",
    "Never invent an email address. If an email is only guessed from a pattern, put it in likelyPatterns, not publicEmails.",
    "Return only valid JSON without Markdown fences. Write notes in Simplified Chinese.",
    `Required schema:
{
  "identity": {"name":"","title":"","company":"","companyDomain":"","location":""},
  "publicEmails": [{"email":"","confidence":"高|中|低","sourceUrl":"","note":""}],
  "sourceLinks": [],
  "caveats": []
}`,
    `LinkedIn URL: ${context.linkedinUrl}`,
    `Profile identity: ${JSON.stringify(context.identity)}`,
    `Search evidence: ${JSON.stringify(compactSearches)}`
  ].join("\n\n");

  const report = await callGeminiJson(prompt, apiKey);
  report.identity = {
    ...context.identity,
    ...(report.identity || {}),
    companyDomain: normalizeDomain(report.identity?.companyDomain || context.identity.companyDomain || "")
  };
  report.publicEmails = Array.isArray(report.publicEmails) ? report.publicEmails : [];
  report.sourceLinks = Array.isArray(report.sourceLinks) ? report.sourceLinks : [];
  report.caveats = Array.isArray(report.caveats) ? report.caveats : [];
  return report;
}

async function callGeminiJson(prompt, apiKey) {
  const model = await chooseGeminiModel(apiKey);
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json"
        }
      })
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`Gemini 失败：${data?.error?.message || response.status}`);
  }
  const text = (data.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || "")
    .join("")
    .trim();
  if (!text) {
    throw new Error("Gemini 没有返回可读取的研究结果。");
  }
  return parseJsonResponse(text);
}

let cachedGeminiModel = "";

async function chooseGeminiModel(apiKey) {
  if (cachedGeminiModel) return cachedGeminiModel;
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`Gemini Key 无法使用：${data?.error?.message || response.status}`);
  }
  const names = (data.models || [])
    .filter((model) => (model.supportedGenerationMethods || []).includes("generateContent"))
    .map((model) => String(model.name || "").replace(/^models\//, ""));
  cachedGeminiModel = [
    "gemini-2.5-flash",
    "gemini-3-flash-preview",
    "gemini-3.1-flash-lite"
  ].find((name) => names.includes(name))
    || names.find((name) => /flash/i.test(name) && !/image|tts|live/i.test(name))
    || "";
  if (!cachedGeminiModel) {
    throw new Error("这个 Gemini Key 暂时没有可用的文字模型。");
  }
  return cachedGeminiModel;
}

async function enrichContactsWithHunter(contacts, domain, apiKey) {
  const enriched = [];
  for (const contact of (contacts || []).slice(0, 4)) {
    if (!contact.name) {
      enriched.push(contact);
      continue;
    }
    try {
      const params = new URLSearchParams({
        domain,
        full_name: contact.name,
        api_key: apiKey
      });
      const response = await fetch(`https://api.hunter.io/v2/email-finder?${params}`);
      const data = await response.json().catch(() => ({}));
      const found = response.ok ? data.data || {} : {};
      enriched.push({
        ...contact,
        email: found.email || "",
        emailScore: Number.isFinite(found.score) ? found.score : null,
        emailVerification: found.verification?.status || "",
        linkedinUrl: contact.linkedinUrl || found.linkedin_url || "",
        emailSources: (found.sources || []).slice(0, 3).map((source) => source.uri).filter(Boolean)
      });
    } catch {
      enriched.push(contact);
    }
  }
  return enriched;
}

async function findHunterEmail(name, domain, apiKey) {
  const params = new URLSearchParams({
    domain,
    full_name: name,
    api_key: apiKey
  });
  const response = await fetch(`https://api.hunter.io/v2/email-finder?${params}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return { email: "", score: null, verification: "", sources: [] };
  }
  const found = data.data || {};
  return {
    email: found.email || "",
    score: Number.isFinite(found.score) ? found.score : null,
    verification: found.verification?.status || "",
    sources: (found.sources || []).slice(0, 3).map((source) => source.uri).filter(Boolean)
  };
}

function parseJsonResponse(text) {
  const cleaned = String(text || "")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("AI 返回的数据格式不完整，请再试一次。");
  }
}

async function readCurrentTabText(tabId) {
  if (!tabId) {
    throw new Error("找不到当前标签页。");
  }
  const [result] = await chrome.scripting.executeScript({
    target: { tabId },
    func: () => document.body ? document.body.innerText : ""
  });
  const text = String(result?.result || "").replace(/\s+/g, " ").trim();
  if (text.length < 50) {
    throw new Error("当前 LinkedIn 页面读取到的文字太少。请确认页面已加载完成，并且你已经登录 LinkedIn。");
  }
  return text;
}

function normalizeDomain(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    return new URL(raw.includes("://") ? raw : `https://${raw}`).hostname.replace(/^www\./, "");
  } catch {
    return raw.replace(/^https?:\/\//, "").split("/")[0].replace(/^www\./, "");
  }
}

function quoteSearch(value) {
  const text = String(value || "").trim();
  return text ? `"${text.replace(/"/g, "")}"` : "";
}

function fallbackNameFromTitle(title) {
  return String(title || "")
    .replace(/\s*\|\s*LinkedIn.*$/i, "")
    .replace(/\s*-\s*.*$/i, "")
    .trim();
}

function cleanPersonName(name) {
  return String(name || "")
    .replace(/\s+/g, " ")
    .replace(/\s*\|\s*LinkedIn.*$/i, "")
    .trim();
}

function buildLikelyEmailPatterns(identity) {
  const nameParts = String(identity.name || "")
    .toLowerCase()
    .replace(/[^a-z\s-]/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean);
  const domain = normalizeDomain(identity.companyDomain || "");
  if (nameParts.length < 2 || !domain) {
    return [];
  }
  const first = nameParts[0];
  const last = nameParts[nameParts.length - 1];
  return [
    `${first}.${last}@${domain}`,
    `${first}${last}@${domain}`,
    `${first[0]}${last}@${domain}`,
    `${first}@${domain}`
  ];
}

function buildProfileSearchLinks(identity, linkedinUrl) {
  const name = String(identity.name || "").trim();
  const company = String(identity.company || "").trim();
  const domain = String(identity.companyDomain || "").trim();
  const query = [name, company, "email"].filter(Boolean).join(" ");
  const rocketReachQuery = [name, company, "RocketReach"].filter(Boolean).join(" ");
  const companyQuery = [name, domain || company, "contact"].filter(Boolean).join(" ");
  return [
    query && { label: "Google 搜索公开邮箱", url: `https://www.google.com/search?q=${encodeURIComponent(query)}` },
    rocketReachQuery && { label: "RocketReach 搜索", url: `https://www.google.com/search?q=${encodeURIComponent(rocketReachQuery)}` },
    companyQuery && { label: "公司官网范围搜索", url: `https://www.google.com/search?q=${encodeURIComponent(companyQuery)}` },
    linkedinUrl && { label: "回到 LinkedIn Profile", url: linkedinUrl }
  ].filter(Boolean);
}

function isHttpUrl(url) {
  return String(url || "").startsWith("http://") || String(url || "").startsWith("https://");
}

function readableApiError(error) {
  const message = error?.message || String(error);
  if (/Failed to fetch/i.test(message)) {
    return "网络请求失败，请检查网络和 API Key 后再试。";
  }
  return message;
}

function readablePageError(error, url) {
  const message = error?.message || String(error);
  if (/showing error page|Chrome 打开的是错误页|chrome-error:\/\//i.test(message)) {
    return [
      "这个网址现在打不开，Chrome 显示的是错误页，所以插件读不到页面内容。",
      "常见原因：链接过期、网站临时挂了、公司页面改版、需要重新登录、网络/VPN 问题，或网站拦截后台打开。",
      `请手动打开这个网址确认：${url}`
    ].join(" ");
  }
  if (/Cannot access|extensions gallery|chrome:\/\/|edge:\/\//i.test(message)) {
    return "这个页面 Chrome 插件没有权限读取。请换成普通的 http/https 招聘网页。";
  }
  if (/loading|timeout|超时|加载太久/i.test(message)) {
    return "这个网页加载太久，插件这次读不到。请手动打开确认页面是否正常，或稍后再检查。";
  }
  return message;
}

async function fetchPageText(url) {
  const response = await fetch(url, {
    cache: "no-store",
    credentials: "include",
    redirect: "follow"
  });
  if (!response.ok) {
    throw new Error(`网页返回了 ${response.status}，暂时读不到内容。`);
  }
  const html = await response.text();
  return {
    title: getHtmlTitle(html),
    html,
    finalUrl: response.url || url,
    lastModified: response.headers.get("Last-Modified") || "",
    text: html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  };
}

async function readPageInHiddenTab(url) {
  const tab = await chrome.tabs.create({ url, active: false });
  try {
    await waitForTabLoad(tab.id);
    const loadedTab = await chrome.tabs.get(tab.id);
    if (isChromeErrorUrl(loadedTab.url)) {
      throw new Error(`Chrome 打开的是错误页，不是真实网页。原网址：${url}`);
    }
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({
        title: document.title,
        html: document.documentElement ? document.documentElement.outerHTML : "",
        finalUrl: location.href,
        lastModified: "",
        text: document.body ? document.body.innerText : ""
      })
    });
    if (isChromeErrorUrl(result?.result?.finalUrl)) {
      throw new Error(`Chrome 打开的是错误页，不是真实网页。原网址：${url}`);
    }
    return result.result;
  } catch (error) {
    if (/showing error page/i.test(error?.message || "")) {
      throw new Error(`Chrome 打开的是错误页，不是真实网页。原网址：${url}`);
    }
    throw error;
  } finally {
    await chrome.tabs.remove(tab.id);
  }
}

function waitForTabLoad(tabId) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      chrome.tabs.onUpdated.removeListener(listener);
      reject(new Error("网页加载太久，检查超时。"));
    }, 45000);

    function listener(updatedTabId, changeInfo) {
      if (updatedTabId === tabId && changeInfo.status === "complete") {
        clearTimeout(timeout);
        chrome.tabs.onUpdated.removeListener(listener);
        setTimeout(resolve, 3000);
      }
    }

    chrome.tabs.onUpdated.addListener(listener);
  });
}

function isChromeErrorUrl(url) {
  return String(url || "").startsWith("chrome-error://");
}

async function deliverChangeEmail(changedPages) {
  const data = await chrome.storage.local.get("pendingEmailPages");
  const pendingPages = Array.isArray(data.pendingEmailPages) ? data.pendingEmailPages : [];
  const pagesByUrl = new Map();

  for (const page of [...pendingPages, ...changedPages]) {
    pagesByUrl.set(page.url, page);
  }

  const pages = [...pagesByUrl.values()];
  if (!pages.length) {
    return { ok: true, sent: false };
  }

  await chrome.storage.local.set({ pendingEmailPages: pages });
  const result = await sendChangeEmail(pages);
  if (result?.ok) {
    await chrome.storage.local.remove("pendingEmailPages");
  }
  return { ...result, sent: true };
}

async function deliverFailureEmail(failedPages) {
  const pages = Array.isArray(failedPages) ? failedPages.filter((page) => page?.url) : [];
  if (!pages.length) {
    return { ok: true, sent: false };
  }

  const data = await chrome.storage.local.get("lastFailureEmailByUrl");
  const lastFailureEmailByUrl = data.lastFailureEmailByUrl || {};
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  const pagesToSend = pages.filter((page) => {
    const lastSent = new Date(lastFailureEmailByUrl[page.url] || 0).getTime();
    return !lastSent || now - lastSent >= oneDay;
  });

  if (!pagesToSend.length) {
    return { ok: true, sent: false, skipped: true };
  }

  const result = await sendFailureEmail(pagesToSend);
  if (result?.ok) {
    const nextSentTimes = { ...lastFailureEmailByUrl };
    for (const page of pagesToSend) {
      nextSentTimes[page.url] = new Date().toISOString();
    }
    await chrome.storage.local.set({ lastFailureEmailByUrl: nextSentTimes });
  }
  return { ...result, sent: true };
}

async function sendChangeEmail(changedPages) {
  const settings = await getSettings();
  if (!settings.emailWebhookUrl) {
    throw new Error("还没有填写 Google Apps Script 发信链接。请打开设置重新填写。");
  }
  if (!settings.emailSecret) {
    throw new Error("还没有填写邮件密钥。请打开设置重新填写。");
  }
  if (!settings.emailTo || !settings.emailTo.includes("@")) {
    throw new Error("还没有填写完整的收件 Gmail 地址。请打开设置重新填写。");
  }

  const pages = Array.isArray(changedPages) ? changedPages : [changedPages];
  const copy = emailText(settings);
  const subject = copy.changeSubject(pages.length);
  const body = [
    copy.changeIntro(pages.length),
    "",
    ...pages.map((page) => {
      const checkedAt = page.checkedAt
        ? new Date(page.checkedAt).toLocaleString()
        : new Date().toLocaleString();
      return [
        `• ${page.title || page.url}`,
        `  ${copy.link}${page.url}`,
        `  ${copy.changedAt}${checkedAt}`
      ].join("\n");
    }).flatMap((item, index) => index < pages.length - 1 ? [item, ""] : [item]),
    "",
    copy.changeFooter
  ].join("\n");

  const response = await fetch(settings.emailWebhookUrl, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      to: settings.emailTo,
      secret: settings.emailSecret,
      subject,
      body,
      pages
    })
  });

  const text = await response.text();
  if (!response.ok || text.trim() !== "ok") {
    throw new Error(`邮件发送失败：${text || response.status}`);
  }
  return { ok: true };
}

async function sendFailureEmail(failedPages) {
  const settings = await getSettings();
  if (!settings.emailWebhookUrl) {
    throw new Error("还没有填写 Google Apps Script 发信链接。请打开设置重新填写。");
  }
  if (!settings.emailSecret) {
    throw new Error("还没有填写邮件密钥。请打开设置重新填写。");
  }
  if (!settings.emailTo || !settings.emailTo.includes("@")) {
    throw new Error("还没有填写完整的收件 Gmail 地址。请打开设置重新填写。");
  }

  const pages = Array.isArray(failedPages) ? failedPages : [failedPages];
  const copy = emailText(settings);
  const subject = copy.failureSubject(pages.length);
  const body = [
    copy.failureIntro(pages.length),
    "",
    ...pages.map((page) => {
      const checkedAt = page.checkedAt
        ? new Date(page.checkedAt).toLocaleString()
        : new Date().toLocaleString();
      return [
        `• ${page.title || page.url}`,
        `  ${copy.link}${page.url}`,
        `  ${copy.checkedAt}${checkedAt}`,
        `  ${copy.reason}${page.error || "Page read failed"}`
      ].join("\n");
    }).flatMap((item, index) => index < pages.length - 1 ? [item, ""] : [item]),
    "",
    copy.failureFooter
  ].join("\n");

  const response = await fetch(settings.emailWebhookUrl, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      to: settings.emailTo,
      secret: settings.emailSecret,
      subject,
      body,
      pages
    })
  });

  const text = await response.text();
  if (!response.ok || text.trim() !== "ok") {
    throw new Error(`邮件发送失败：${text || response.status}`);
  }
  return { ok: true };
}

function emailText(settings) {
  return EMAIL_TEXT[settings?.appLanguage === "en" ? "en" : "zh"];
}

function cleanText(text, keywords) {
  const normalized = String(text || "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  const terms = String(keywords || "")
    .split(",")
    .map((term) => term.trim().toLowerCase())
    .filter(Boolean);

  if (!terms.length) {
    return normalized;
  }

  return normalized
    .split(/[.!?。！？|]/)
    .filter((part) => terms.some((term) => part.includes(term)))
    .join(" ");
}

function getHtmlTitle(html) {
  const match = String(html || "").match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? match[1].replace(/\s+/g, " ").trim() : "";
}

function detectPostingAge(page, checkedAt) {
  const checkedDate = new Date(checkedAt || Date.now());
  const html = String(page?.html || "");
  const text = String(page?.text || "");
  const candidates = [
    ...findStructuredPostingDates(html),
    ...findMetaPostingDates(html),
    ...findInlinePostingDates(html),
    ...findRelativePostingDates(text, checkedDate),
    ...findAbsolutePostingDatesNearLabels(text)
  ];

  if (page?.lastModified) {
    candidates.push({
      date: page.lastModified,
      source: "HTTP Last-Modified",
      confidence: "低"
    });
  }

  const best = candidates
    .map((candidate) => ({
      ...candidate,
      parsedDate: parsePostingDate(candidate.date, checkedDate)
    }))
    .filter((candidate) => candidate.parsedDate && candidate.parsedDate.getTime() <= checkedDate.getTime() + 24 * 60 * 60 * 1000)
    .sort((a, b) => confidenceRank(b.confidence) - confidenceRank(a.confidence))[0];

  if (!best) {
    return {
      postingDate: "",
      ageDays: null,
      bucket: "unknown",
      source: "",
      confidence: ""
    };
  }

  const ageHours = Math.max(0, Math.floor((checkedDate - best.parsedDate) / (60 * 60 * 1000)));
  const ageDays = Math.max(0, Math.floor(ageHours / 24));
  return {
    postingDate: best.parsedDate.toISOString(),
    ageDays,
    bucket: bucketForAge(ageHours),
    source: best.source,
    confidence: best.confidence
  };
}

function findStructuredPostingDates(html) {
  const candidates = [];
  const scriptRegex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRegex.exec(html))) {
    const jsonText = decodeHtml(match[1]).trim();
    for (const item of parsePossibleJson(jsonText)) {
      walkJson(item, (value, key, parent) => {
        const type = String(parent?.["@type"] || parent?.type || "").toLowerCase();
        if (key === "datePosted" && (!type || type.includes("jobposting"))) {
          candidates.push({
            date: value,
            source: "JobPosting datePosted",
            confidence: "高"
          });
        }
      });
    }
  }
  return candidates;
}

function findMetaPostingDates(html) {
  const candidates = [];
  const metaRegex = /<meta\b[^>]*>/gi;
  let match;
  while ((match = metaRegex.exec(html))) {
    const tag = match[0];
    const name = getAttribute(tag, "name") || getAttribute(tag, "property") || getAttribute(tag, "itemprop");
    const content = getAttribute(tag, "content");
    if (!name || !content) continue;
    if (/dateposted|datepublished|published_time|publishdate|created_time|createdat/i.test(name)) {
      candidates.push({
        date: content,
        source: `meta ${name}`,
        confidence: /dateposted/i.test(name) ? "高" : "中"
      });
    }
  }
  return candidates;
}

function findInlinePostingDates(html) {
  const candidates = [];
  const patterns = [
    /["']datePosted["']\s*:\s*["']([^"']+)["']/gi,
    /["']postedDate["']\s*:\s*["']([^"']+)["']/gi,
    /["']datePublished["']\s*:\s*["']([^"']+)["']/gi,
    /["']published_at["']\s*:\s*["']([^"']+)["']/gi,
    /["']createdAt["']\s*:\s*["']([^"']+)["']/gi,
    /["']created_at["']\s*:\s*["']([^"']+)["']/gi
  ];
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(html))) {
      candidates.push({
        date: decodeHtml(match[1]),
        source: "页面隐藏数据",
        confidence: /datePosted|postedDate/i.test(pattern.source) ? "高" : "中"
      });
    }
  }
  return candidates;
}

function findRelativePostingDates(text, checkedDate) {
  const normalized = String(text || "").replace(/\s+/g, " ");
  const candidates = [];
  const relativePatterns = [
    { regex: /\b(?:posted|listed|opened|published)\s+(?:about\s+)?(\d+)\s+hours?\s+ago\b/gi, unit: "hour" },
    { regex: /\b(?:posted|listed|opened|published)\s+(?:about\s+)?(\d+)\s+days?\s+ago\b/gi, unit: "day" },
    { regex: /\b(?:posted|listed|opened|published)\s+(?:about\s+)?(\d+)\s+weeks?\s+ago\b/gi, unit: "week" },
    { regex: /\b(\d+)\s+hours?\s+ago\s+(?:posted|listed|opened|published)\b/gi, unit: "hour" },
    { regex: /\b(\d+)\s+days?\s+ago\s+(?:posted|listed|opened|published)\b/gi, unit: "day" },
    { regex: /\b(\d+)\s+weeks?\s+ago\s+(?:posted|listed|opened|published)\b/gi, unit: "week" }
  ];

  for (const pattern of relativePatterns) {
    let match;
    while ((match = pattern.regex.exec(normalized))) {
      const amount = Number(match[1]);
      if (!Number.isFinite(amount)) continue;
      const postedAt = new Date(checkedDate);
      if (pattern.unit === "hour") postedAt.setHours(postedAt.getHours() - amount);
      if (pattern.unit === "day") postedAt.setDate(postedAt.getDate() - amount);
      if (pattern.unit === "week") postedAt.setDate(postedAt.getDate() - amount * 7);
      candidates.push({
        date: postedAt.toISOString(),
        source: "页面文字",
        confidence: "中"
      });
    }
  }

  if (/\b(?:posted|listed|opened|published)\s+(?:today|just now)\b/i.test(normalized)) {
    candidates.push({ date: checkedDate.toISOString(), source: "页面文字", confidence: "中" });
  }
  if (/\b(?:posted|listed|opened|published)\s+yesterday\b/i.test(normalized)) {
    const postedAt = new Date(checkedDate);
    postedAt.setDate(postedAt.getDate() - 1);
    candidates.push({ date: postedAt.toISOString(), source: "页面文字", confidence: "中" });
  }

  return candidates;
}

function findAbsolutePostingDatesNearLabels(text) {
  const candidates = [];
  const normalized = String(text || "").replace(/\s+/g, " ");
  const labelRegex = /\b(?:date\s+posted|posted\s+on|posted|listed\s+on|published\s+on)\b.{0,40}?((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4}|\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}\/\d{2,4})/gi;
  let match;
  while ((match = labelRegex.exec(normalized))) {
    candidates.push({
      date: match[1],
      source: "页面文字日期",
      confidence: "中"
    });
  }
  return candidates;
}

function parsePossibleJson(jsonText) {
  try {
    return [JSON.parse(jsonText)];
  } catch {
    const items = [];
    const trimmed = jsonText.replace(/^\s*<!--|-->\s*$/g, "").trim();
    if (trimmed !== jsonText) {
      try {
        items.push(JSON.parse(trimmed));
      } catch {
        // Ignore malformed structured data.
      }
    }
    return items;
  }
}

function walkJson(value, callback, key = "", parent = null) {
  if (value == null) return;
  if (Array.isArray(value)) {
    value.forEach((item) => walkJson(item, callback, key, parent));
    return;
  }
  if (typeof value === "object") {
    Object.entries(value).forEach(([childKey, childValue]) => {
      callback(childValue, childKey, value);
      walkJson(childValue, callback, childKey, value);
    });
  }
}

function parsePostingDate(value, checkedDate) {
  if (!value) return null;
  const text = String(value).trim();
  const dateOnly = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (dateOnly) {
    return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  }

  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }

  const monthMatch = text.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})\b/i);
  if (monthMatch) {
    const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const monthKey = monthMatch[1].toLowerCase().slice(0, 3);
    return new Date(Number(monthMatch[3]), months.indexOf(monthKey), Number(monthMatch[2]));
  }

  const slashMatch = text.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/);
  if (slashMatch) {
    const year = Number(slashMatch[3].length === 2 ? `20${slashMatch[3]}` : slashMatch[3]);
    return new Date(year, Number(slashMatch[1]) - 1, Number(slashMatch[2]));
  }

  return null;
}

function bucketForAge(ageHours) {
  if (ageHours <= 24) return "within_24h";
  if (ageHours <= 72) return "within_3d";
  if (ageHours <= 168) return "within_7d";
  return "older_7d";
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function confidenceRank(confidence) {
  if (confidence === "高") return 3;
  if (confidence === "中") return 2;
  if (confidence === "低") return 1;
  return 0;
}

function getAttribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i"));
  return match ? decodeHtml(match[1]) : "";
}

function decodeHtml(text) {
  return String(text || "")
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function getJobs() {
  const data = await chrome.storage.local.get("jobs");
  return data.jobs || [];
}

async function getSettings() {
  const data = await chrome.storage.local.get("settings");
  return { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
}

async function replaceJob(updatedJob) {
  const jobs = await getJobs();
  await chrome.storage.local.set({
    jobs: jobs.map((job) => (job.id === updatedJob.id ? updatedJob : job))
  });
}

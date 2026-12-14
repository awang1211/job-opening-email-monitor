const titleEl = document.querySelector("#title");
const urlEl = document.querySelector("#url");
const keywordsEl = document.querySelector("#keywords");
const statusEl = document.querySelector("#status");
const jobsEl = document.querySelector("#jobs");
const ageUrlEl = document.querySelector("#ageUrl");
const ageResultEl = document.querySelector("#ageResult");
const researchUrlEl = document.querySelector("#researchUrl");
const researchStatusEl = document.querySelector("#researchStatus");
const researchResultEl = document.querySelector("#researchResult");
const profileEmailStatusEl = document.querySelector("#profileEmailStatus");
const profileEmailResultEl = document.querySelector("#profileEmailResult");

let appLanguage = "zh";

const TEXT = {
  zh: {
    settings: "设置",
    ageTitle: "查询 JD 发布时间",
    ageUrlLabel: "JD 网址",
    useCurrent: "用当前网页",
    checkAge: "查询发布时间",
    researchSectionTitle: "AI 岗位研究",
    researchSettings: "研究设置",
    researchUrlLabel: "Specific JD 网址",
    startResearch: "开始研究",
    researchHint: "研究公司重点、近期动态、可能的直属上级与公开职业联系方式。",
    profileEmailTitle: "LinkedIn 找邮箱线索",
    keySettings: "设置 Key",
    profileEmailHint: "打开某个人的 LinkedIn 主页后点下面按钮。插件会查公开职业邮箱线索、Hunter 结果和常见公司邮箱格式。",
    findProfileEmail: "从当前 Profile 查找",
    savePageTitle: "保存监控页面",
    titleLabel: "名称",
    urlLabel: "网址",
    keywordsLabel: "关键词，可选",
    titlePlaceholder: "比如 Google SWE jobs",
    save: "保存",
    savedPagesTitle: "已保存页面",
    checkAll: "现在检查",
    normalPageNeeded: "这个页面不能查询。请打开一个普通网页。",
    normalJobPageNeeded: "这个页面不能研究。请打开一个普通的 JD 网页。",
    filledCurrentPage: "已填入当前网页。",
    fullUrlNeeded: "请先填一个完整网址。",
    fullJdUrlNeeded: "请先填一个完整的 JD 网址。",
    checkingAge: "正在查询发布时间...",
    ageFailed: "查询失败：",
    cannotReadPage: "暂时读不到页面",
    researching: "正在读取 JD、搜索公司资料并寻找可能的上级，通常需要 1–2 分钟...",
    researchFailed: "研究失败：",
    disconnectedRetry: "插件连接中断，请重新打开后再试",
    researchUnavailable: "暂时无法完成研究",
    researchDone: "研究完成",
    openLinkedIn: "请先打开一个 LinkedIn 个人主页。",
    notLinkedIn: "这个不像 LinkedIn 个人主页。请打开类似 linkedin.com/in/xxx 的页面后再试。",
    findingProfileEmail: "正在读取当前 Profile，并搜索公开职业邮箱线索...",
    findFailed: "查找失败：",
    findUnavailable: "暂时无法完成查找",
    findDone: "查找完成",
    cannotSavePage: "这个页面不能保存。请打开一个普通网页。",
    savedBaseline: "保存好了。第一次检查只是建立基准，不会发邮件。",
    checkingAll: "正在检查所有页面...",
    readFailedSuffix: " 个读不到",
    checkedEmailFailed: "检查完成：{checked} 个页面，{changed} 个有变化{failed}，但邮件发送失败：{error}",
    checkedChanged: "检查完成：{changed} 个页面有变化{failed}，提醒邮件已发送。",
    checkedFailed: "检查完成：{checked} 个页面没有发现变化，但 {failed} 个页面读不到。请看下面每个页面的红色错误原因。",
    checkedNoChange: "检查完成：{checked} 个页面都没有变化，所以这次不会发邮件。",
    empty: "还没有保存任何页面。",
    notChecked: "还没检查",
    keywords: "关键词：",
    check: "检查",
    pin: "置顶",
    unpin: "取消置顶",
    edit: "编辑",
    delete: "删除",
    cancel: "取消",
    saveEdit: "保存修改",
    changedStatus: "有变化，已尝试发邮件",
    unchangedStatus: "没有变化",
    errorStatus: "检查失败",
    newStatus: "新保存",
    checkingOne: "正在检查这个页面...",
    oneEmailFailed: "检查完成，但邮件发送失败：",
    oneChanged: "检测到页面变化，提醒邮件已发送。",
    oneNoChange: "页面没有变化，所以这次不会发邮件。",
    checkFailed: "检查失败：",
    editFailedUrl: "编辑失败：请填一个完整网址。",
    editSaved: "修改好了。网址或关键词变了的话，下次检查会重新建立基准。",
    emailSubjectTooLong: "邮件标题太长。请在 Chrome 扩展页面重新加载最新版插件，然后再试一次。",
    within24h: "24小时内",
    within3d: "3天内",
    within7d: "7天内",
    older7d: "7天以上",
    unknown: "未识别",
    noPostingDate: "未识别：这个网页里没有找到可靠发布时间。",
    today: "今天",
    daysAgo: " 天前",
    source: "来源：",
    sourcePage: "来源：页面",
    confidence: "可信度："
  },
  en: {
    settings: "Settings",
    ageTitle: "Check JD Posting Date",
    ageUrlLabel: "JD URL",
    useCurrent: "Use Current Page",
    checkAge: "Check Posting Date",
    researchSectionTitle: "AI Job Research",
    researchSettings: "Research Settings",
    researchUrlLabel: "Specific JD URL",
    startResearch: "Start Research",
    researchHint: "Research company priorities, recent updates, likely managers, and public professional contact leads.",
    profileEmailTitle: "LinkedIn Email Leads",
    keySettings: "Key Settings",
    profileEmailHint: "Open a LinkedIn profile and click the button below. The extension checks public work email leads, Hunter results, and common company email patterns.",
    findProfileEmail: "Find From Current Profile",
    savePageTitle: "Save Page to Monitor",
    titleLabel: "Name",
    urlLabel: "URL",
    keywordsLabel: "Keywords, optional",
    titlePlaceholder: "e.g. Google SWE jobs",
    save: "Save",
    savedPagesTitle: "Saved Pages",
    checkAll: "Check Now",
    normalPageNeeded: "This page cannot be checked. Please open a normal webpage.",
    normalJobPageNeeded: "This page cannot be researched. Please open a normal JD page.",
    filledCurrentPage: "Filled with the current page.",
    fullUrlNeeded: "Please enter a full URL first.",
    fullJdUrlNeeded: "Please enter a full JD URL first.",
    checkingAge: "Checking posting date...",
    ageFailed: "Check failed: ",
    cannotReadPage: "cannot read the page right now",
    researching: "Reading the JD, searching company context, and looking for possible managers. This usually takes 1-2 minutes...",
    researchFailed: "Research failed: ",
    disconnectedRetry: "extension disconnected; please reopen and try again",
    researchUnavailable: "research could not be completed right now",
    researchDone: "Research complete",
    openLinkedIn: "Please open a LinkedIn profile first.",
    notLinkedIn: "This does not look like a LinkedIn profile. Please open a page like linkedin.com/in/xxx and try again.",
    findingProfileEmail: "Reading the current profile and searching public professional email leads...",
    findFailed: "Lookup failed: ",
    findUnavailable: "lookup could not be completed right now",
    findDone: "Lookup complete",
    cannotSavePage: "This page cannot be saved. Please open a normal webpage.",
    savedBaseline: "Saved. The first check only creates a baseline and will not send email.",
    checkingAll: "Checking all pages...",
    readFailedSuffix: " unreadable",
    checkedEmailFailed: "Check complete: {checked} pages, {changed} changed{failed}, but email failed: {error}",
    checkedChanged: "Check complete: {changed} pages changed{failed}; alert email sent.",
    checkedFailed: "Check complete: no changes found across {checked} pages, but {failed} pages could not be read. See the red error messages below.",
    checkedNoChange: "Check complete: all {checked} pages had no changes, so no email was sent.",
    empty: "No saved pages yet.",
    notChecked: "Not checked yet",
    keywords: "Keywords: ",
    check: "Check",
    pin: "Pin",
    unpin: "Unpin",
    edit: "Edit",
    delete: "Delete",
    cancel: "Cancel",
    saveEdit: "Save Changes",
    changedStatus: "Changed; email attempted",
    unchangedStatus: "No changes",
    errorStatus: "Check failed",
    newStatus: "Newly saved",
    checkingOne: "Checking this page...",
    oneEmailFailed: "Check complete, but email failed: ",
    oneChanged: "Page change detected; alert email sent.",
    oneNoChange: "No page changes, so no email was sent.",
    checkFailed: "Check failed: ",
    editFailedUrl: "Edit failed: please enter a full URL.",
    editSaved: "Saved. If the URL or keywords changed, the next check will rebuild the baseline.",
    emailSubjectTooLong: "Email subject is too long. Please reload the latest extension version in Chrome Extensions and try again.",
    within24h: "within 24h",
    within3d: "within 3 days",
    within7d: "within 7 days",
    older7d: "older than 7 days",
    unknown: "unknown",
    noPostingDate: "Unknown: no reliable posting date was found on this page.",
    today: "today",
    daysAgo: " days ago",
    source: "Source: ",
    sourcePage: "Source: page",
    confidence: "Confidence: "
  }
};

document.querySelector("#openOptions").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

document.querySelector("#openResearchSettings").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

document.querySelector("#openEmailFinderSettings").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

document.querySelector("#useCurrentForAge").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.url.startsWith("http")) {
    showAgeResult(t("normalPageNeeded"));
    return;
  }
  ageUrlEl.value = tab.url;
  showAgeResult(t("filledCurrentPage"));
});

document.querySelector("#checkAge").addEventListener("click", async () => {
  const url = ageUrlEl.value.trim();
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    showAgeResult(t("fullUrlNeeded"));
    return;
  }

  showAgeResult(t("checkingAge"));
  const result = await chrome.runtime.sendMessage({
    type: "detectPostingAgeForUrl",
    url
  });

  showAgeResult(result?.ok
    ? formatPostingAgeResult(result)
    : `${t("ageFailed")}${result?.error || t("cannotReadPage")}`);
});

document.querySelector("#useCurrentForResearch").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.url.startsWith("http")) {
    showResearchStatus(t("normalJobPageNeeded"));
    return;
  }
  researchUrlEl.value = tab.url;
  showResearchStatus(t("filledCurrentPage"));
});

document.querySelector("#startResearch").addEventListener("click", async () => {
  const button = document.querySelector("#startResearch");
  const url = researchUrlEl.value.trim();
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    showResearchStatus(t("fullJdUrlNeeded"));
    return;
  }

  researchResultEl.hidden = true;
  researchResultEl.innerHTML = "";
  button.disabled = true;
  showResearchStatus(t("researching"));
  let result;
  try {
    result = await chrome.runtime.sendMessage({
      type: "researchJobUrl",
      url
    });
  } catch (error) {
    showResearchStatus(`${t("researchFailed")}${error?.message || t("disconnectedRetry")}`);
    button.disabled = false;
    return;
  }
  button.disabled = false;

  if (!result?.ok) {
    showResearchStatus(`${t("researchFailed")}${result?.error || t("researchUnavailable")}`);
    return;
  }

  showResearchStatus(`${t("researchDone")} · ${new Date(result.checkedAt).toLocaleString()}`);
  renderResearchReport(result.report, result.hunterEnabled);
});

document.querySelector("#findProfileEmail").addEventListener("click", async () => {
  const button = document.querySelector("#findProfileEmail");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.url.startsWith("http")) {
    showProfileEmailStatus(t("openLinkedIn"));
    return;
  }
  if (!/linkedin\.com\/in\//i.test(tab.url)) {
    showProfileEmailStatus(t("notLinkedIn"));
    return;
  }

  profileEmailResultEl.hidden = true;
  profileEmailResultEl.innerHTML = "";
  button.disabled = true;
  showProfileEmailStatus(t("findingProfileEmail"));
  let result;
  try {
    result = await chrome.runtime.sendMessage({
      type: "findProfileEmail",
      tabId: tab.id,
      url: tab.url,
      title: tab.title || ""
    });
  } catch (error) {
    showProfileEmailStatus(`${t("findFailed")}${error?.message || t("disconnectedRetry")}`);
    button.disabled = false;
    return;
  }
  button.disabled = false;

  if (!result?.ok) {
    showProfileEmailStatus(`${t("findFailed")}${result?.error || t("findUnavailable")}`);
    return;
  }

  showProfileEmailStatus(`${t("findDone")} · ${new Date(result.checkedAt).toLocaleString()}`);
  renderProfileEmailReport(result.report, result.hunterEnabled);
});

document.querySelector("#useCurrent").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.url.startsWith("http")) {
    showStatus(t("cannotSavePage"));
    return;
  }
  titleEl.value = tab.title || "";
  urlEl.value = tab.url;
  showStatus(t("filledCurrentPage"));
});

document.querySelector("#savePage").addEventListener("click", async () => {
  const url = urlEl.value.trim();
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    showStatus(t("fullUrlNeeded"));
    return;
  }

  const jobs = await getJobs();
  const job = {
    id: crypto.randomUUID(),
    title: titleEl.value.trim() || new URL(url).hostname,
    url,
    keywords: keywordsEl.value.trim(),
    createdAt: new Date().toISOString(),
    pinnedAt: "",
    lastHash: "",
    lastCheckedAt: "",
    lastStatus: "new",
    lastError: "",
    lastSnippet: ""
  };

  await chrome.storage.local.set({ jobs: [...jobs, job] });
  titleEl.value = "";
  urlEl.value = "";
  keywordsEl.value = "";
  showStatus(t("savedBaseline"));
  await renderJobs();
});

document.querySelector("#checkAll").addEventListener("click", async () => {
  showStatus(t("checkingAll"));
  const result = await chrome.runtime.sendMessage({ type: "checkAllPages" });
  const failedText = result.failed
    ? (appLanguage === "en" ? `, ${result.failed} ${t("readFailedSuffix")}` : `，${result.failed}${t("readFailedSuffix")}`)
    : "";
  if (result.emailError) {
    showStatus(format(t("checkedEmailFailed"), { checked: result.checked, changed: result.changed, failed: failedText, error: friendlyEmailError(result.emailError) }));
  } else if (result.changed) {
    showStatus(format(t("checkedChanged"), { changed: result.changed, failed: failedText }));
  } else if (result.failed) {
    showStatus(format(t("checkedFailed"), { checked: result.checked, failed: result.failed }));
  } else {
    showStatus(format(t("checkedNoChange"), { checked: result.checked }));
  }
  await renderJobs();
});

async function renderJobs() {
  const jobs = sortJobs(await getJobs());
  if (!jobs.length) {
    jobsEl.innerHTML = `<p class="empty">${escapeHtml(t("empty"))}</p>`;
    return;
  }

  jobsEl.innerHTML = jobs.map((job) => {
    const checked = job.lastCheckedAt ? new Date(job.lastCheckedAt).toLocaleString() : t("notChecked");
    return `
      <article class="job">
        <div class="job-main">
          <div class="job-title-row">
            <strong>${escapeHtml(job.title)}</strong>
            ${job.pinnedAt ? '<span class="pin-badge">置顶</span>' : ""}
          </div>
          <a href="${escapeHtml(job.url)}" target="_blank">${escapeHtml(job.url)}</a>
          ${job.keywords ? `<small>${escapeHtml(t("keywords"))}${escapeHtml(job.keywords)}</small>` : ""}
          <small>${statusText(job)} · ${checked}</small>
          ${job.lastError ? `<small class="error">${escapeHtml(job.lastError)}</small>` : ""}
        </div>
        <div class="job-actions">
          <button data-check="${job.id}" type="button">${escapeHtml(t("check"))}</button>
          <button data-pin="${job.id}" type="button">${job.pinnedAt ? escapeHtml(t("unpin")) : escapeHtml(t("pin"))}</button>
          <button data-edit="${job.id}" type="button">${escapeHtml(t("edit"))}</button>
          <button data-delete="${job.id}" type="button">${escapeHtml(t("delete"))}</button>
        </div>
      </article>
      <form class="edit-form" data-edit-form="${job.id}" hidden>
        <label>
          ${escapeHtml(t("titleLabel"))}
          <input data-edit-title="${job.id}" type="text" value="${escapeHtml(job.title)}">
        </label>
        <label>
          ${escapeHtml(t("urlLabel"))}
          <input data-edit-url="${job.id}" type="url" value="${escapeHtml(job.url)}">
        </label>
        <label>
          ${escapeHtml(t("keywordsLabel"))}
          <input data-edit-keywords="${job.id}" type="text" value="${escapeHtml(job.keywords || "")}">
        </label>
        <div class="button-row">
          <button data-cancel-edit="${job.id}" type="button">${escapeHtml(t("cancel"))}</button>
          <button data-save-edit="${job.id}" class="primary" type="button">${escapeHtml(t("saveEdit"))}</button>
        </div>
      </form>
    `;
  }).join("");

  jobsEl.querySelectorAll("[data-check]").forEach((button) => {
    button.addEventListener("click", async () => {
      showStatus(t("checkingOne"));
      const result = await chrome.runtime.sendMessage({
        type: "checkOnePage",
        jobId: button.dataset.check
      });
      if (result.emailError) {
        showStatus(`${t("oneEmailFailed")}${friendlyEmailError(result.emailError)}`);
      } else if (result.changed) {
        showStatus(t("oneChanged"));
      } else if (result.ok) {
        showStatus(t("oneNoChange"));
      } else {
        showStatus(`${t("checkFailed")}${result.error}`);
      }
      await renderJobs();
    });
  });

  jobsEl.querySelectorAll("[data-pin]").forEach((button) => {
    button.addEventListener("click", async () => {
      const jobs = await getJobs();
      const target = jobs.find((job) => job.id === button.dataset.pin);
      await chrome.storage.local.set({
        jobs: jobs.map((job) => (
          job.id === button.dataset.pin
            ? { ...job, pinnedAt: target?.pinnedAt ? "" : new Date().toISOString() }
            : job
        ))
      });
      await renderJobs();
    });
  });

  jobsEl.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => {
      const form = jobsEl.querySelector(`[data-edit-form="${cssEscape(button.dataset.edit)}"]`);
      if (form) {
        form.hidden = !form.hidden;
      }
    });
  });

  jobsEl.querySelectorAll("[data-cancel-edit]").forEach((button) => {
    button.addEventListener("click", () => {
      const form = jobsEl.querySelector(`[data-edit-form="${cssEscape(button.dataset.cancelEdit)}"]`);
      if (form) {
        form.hidden = true;
      }
    });
  });

  jobsEl.querySelectorAll("[data-save-edit]").forEach((button) => {
    button.addEventListener("click", async () => {
      const id = button.dataset.saveEdit;
      const nextTitle = jobsEl.querySelector(`[data-edit-title="${cssEscape(id)}"]`)?.value.trim() || "";
      const nextUrl = jobsEl.querySelector(`[data-edit-url="${cssEscape(id)}"]`)?.value.trim() || "";
      const nextKeywords = jobsEl.querySelector(`[data-edit-keywords="${cssEscape(id)}"]`)?.value.trim() || "";

      if (!nextUrl.startsWith("http://") && !nextUrl.startsWith("https://")) {
        showStatus(t("editFailedUrl"));
        return;
      }

      const jobs = await getJobs();
      await chrome.storage.local.set({
        jobs: jobs.map((job) => (
          job.id === id
            ? {
                ...job,
                title: nextTitle || new URL(nextUrl).hostname,
                url: nextUrl,
                keywords: nextKeywords,
                lastHash: job.url === nextUrl && job.keywords === nextKeywords ? job.lastHash : "",
                lastStatus: job.url === nextUrl && job.keywords === nextKeywords ? job.lastStatus : "new",
                lastError: "",
                lastSnippet: job.url === nextUrl && job.keywords === nextKeywords ? job.lastSnippet : ""
              }
            : job
        ))
      });
      showStatus(t("editSaved"));
      await renderJobs();
    });
  });

  jobsEl.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", async () => {
      const jobs = await getJobs();
      await chrome.storage.local.set({
        jobs: jobs.filter((job) => job.id !== button.dataset.delete)
      });
      await renderJobs();
    });
  });
}

async function getJobs() {
  const data = await chrome.storage.local.get("jobs");
  return data.jobs || [];
}

async function loadLanguage() {
  const data = await chrome.storage.local.get("settings");
  appLanguage = data.settings?.appLanguage === "en" ? "en" : "zh";
  applyLanguage();
}

function sortJobs(jobs) {
  return [...jobs].sort((a, b) => {
    if (a.pinnedAt && !b.pinnedAt) return -1;
    if (!a.pinnedAt && b.pinnedAt) return 1;
    const aTime = new Date(a.pinnedAt || a.createdAt || 0).getTime();
    const bTime = new Date(b.pinnedAt || b.createdAt || 0).getTime();
    return bTime - aTime;
  });
}

function statusText(job) {
  if (job.lastStatus === "changed") return t("changedStatus");
  if (job.lastStatus === "unchanged") return t("unchangedStatus");
  if (job.lastStatus === "error") return t("errorStatus");
  return t("newStatus");
}

function bucketText(bucket) {
  if (bucket === "within_24h") return t("within24h");
  if (bucket === "within_3d") return t("within3d");
  if (bucket === "within_7d") return t("within7d");
  if (bucket === "older_7d") return t("older7d");
  return t("unknown");
}

function formatPostingAgeResult(result) {
  if (!result.postingDate || result.postingAgeDays == null) {
    return t("noPostingDate");
  }

  const postedDate = new Date(result.postingDate);
  const dateText = Number.isNaN(postedDate.getTime()) ? "" : postedDate.toLocaleDateString();
  const daysText = Number(result.postingAgeDays) === 0 ? t("today") : `${Number(result.postingAgeDays)}${t("daysAgo")}`;
  const sourceText = result.postingDateSource ? `${t("source")}${result.postingDateSource}` : t("sourcePage");
  const confidenceText = result.postingDateConfidence ? `${t("confidence")}${result.postingDateConfidence}` : "";
  return `${bucketText(result.postingAgeBucket)} · ${dateText ? `${dateText} · ` : ""}${daysText} · ${sourceText}${confidenceText ? ` · ${confidenceText}` : ""}`;
}

function showStatus(message) {
  statusEl.textContent = message;
}

function showAgeResult(message) {
  ageResultEl.textContent = message;
}

function showResearchStatus(message) {
  researchStatusEl.textContent = message;
}

function showProfileEmailStatus(message) {
  profileEmailStatusEl.textContent = message;
}

function renderResearchReport(report, hunterEnabled) {
  const priorities = renderEvidenceItems(report.priorities, "text", "evidenceUrl");
  const developments = (report.recentDevelopments || []).map((item) => `
    <li>
      ${safeLink(item.url, item.title || "近期动态")}
      ${item.date ? ` <small>${escapeHtml(item.date)}</small>` : ""}
      ${item.summary ? `<div>${escapeHtml(item.summary)}</div>` : ""}
    </li>
  `).join("");
  const contacts = (report.likelyContacts || []).map((person) => {
    const evidenceLinks = (person.evidenceUrls || [])
      .filter(isSafeWebUrl)
      .map((url, index) => safeLink(url, `来源 ${index + 1}`))
      .join(" · ");
    const emailSources = (person.emailSources || [])
      .filter(isSafeWebUrl)
      .map((url, index) => safeLink(url, `邮箱来源 ${index + 1}`))
      .join(" · ");
    const emailMeta = person.email
      ? `${escapeHtml(person.email)}${person.emailScore != null ? ` · Hunter ${escapeHtml(person.emailScore)}分` : ""}${person.emailVerification ? ` · ${escapeHtml(person.emailVerification)}` : ""}`
      : hunterEnabled ? "Hunter 没有找到公开工作邮箱" : "未启用 Hunter 邮箱查找";
    return `
      <div class="research-person">
        <strong>${escapeHtml(person.name || "未确认姓名")}</strong>
        ${person.title ? ` · ${escapeHtml(person.title)}` : ""}
        <small><span class="confidence">${escapeHtml(person.confidence || "低")}可信度</span> · ${escapeHtml(person.why || "根据公开组织信息推测")}</small>
        <small>${person.linkedinUrl ? safeLink(person.linkedinUrl, "LinkedIn") : "未找到明确 LinkedIn"}${evidenceLinks ? ` · ${evidenceLinks}` : ""}</small>
        <small>${emailMeta}${emailSources ? ` · ${emailSources}` : ""}</small>
      </div>
    `;
  }).join("");

  researchResultEl.innerHTML = `
    <div>
      <h3>${escapeHtml(report.jobTitle || "岗位研究")}</h3>
      <strong>${escapeHtml(report.company || "公司未识别")}</strong>
      ${report.location ? ` · ${escapeHtml(report.location)}` : ""}
      ${report.roleSummary ? `<p>${escapeHtml(report.roleSummary)}</p>` : ""}
    </div>
    <div>
      <h3>公司是做什么的</h3>
      <p>${escapeHtml(report.companyOverview || "没有找到足够可靠的信息。")}</p>
    </div>
    <div>
      <h3>当前重点与紧迫议题</h3>
      ${priorities ? `<ul>${priorities}</ul>` : "<p>没有找到足够可靠的信息。</p>"}
    </div>
    <div>
      <h3>近期动态</h3>
      ${developments ? `<ul>${developments}</ul>` : "<p>没有找到近期动态。</p>"}
    </div>
    <div>
      <h3>可能的直属上级 / 面试官</h3>
      ${contacts || "<p>没有足够证据确认具体姓名，报告下方会说明下一步搜索方向。</p>"}
    </div>
    <div>
      <h3>面试可用切入点</h3>
      ${renderStringList(report.interviewAngles)}
    </div>
    <div>
      <h3>需要留意</h3>
      ${renderStringList(report.caveats)}
    </div>
  `;
  researchResultEl.hidden = false;
}

function renderProfileEmailReport(report, hunterEnabled) {
  const identity = report.identity || {};
  const hunter = report.hunterEmail
    ? `<p><strong>Hunter 找到：</strong>${escapeHtml(report.hunterEmail)}${report.hunterScore != null ? ` · ${escapeHtml(report.hunterScore)}分` : ""}${report.hunterVerification ? ` · ${escapeHtml(report.hunterVerification)}` : ""}</p>`
    : `<p><strong>Hunter：</strong>${hunterEnabled ? "没有找到可确认的公开工作邮箱。" : "未启用 Hunter Key。"}</p>`;
  const emails = (report.publicEmails || []).map((item) => `
    <li>
      <strong>${escapeHtml(item.email || "")}</strong>
      ${item.confidence ? ` · ${escapeHtml(item.confidence)}可信度` : ""}
      ${item.sourceUrl ? ` · ${safeLink(item.sourceUrl, "来源")}` : ""}
      ${item.note ? `<div>${escapeHtml(item.note)}</div>` : ""}
    </li>
  `).join("");
  const patterns = renderStringList(report.likelyPatterns || []);
  const searchLinks = (report.searchLinks || [])
    .filter((item) => isSafeWebUrl(item.url))
    .map((item) => `<li>${safeLink(item.url, item.label || item.url)}</li>`)
    .join("");
  const sources = (report.sourceLinks || [])
    .filter(isSafeWebUrl)
    .slice(0, 8)
    .map((url, index) => `<li>${safeLink(url, `公开来源 ${index + 1}`)}</li>`)
    .join("");

  profileEmailResultEl.innerHTML = `
    <div>
      <h3>识别到的人</h3>
      <p><strong>${escapeHtml(identity.name || "未确认姓名")}</strong>${identity.title ? ` · ${escapeHtml(identity.title)}` : ""}${identity.company ? ` · ${escapeHtml(identity.company)}` : ""}</p>
      ${identity.companyDomain ? `<p><small>公司域名：${escapeHtml(identity.companyDomain)}</small></p>` : ""}
    </div>
    <div>
      <h3>邮箱线索</h3>
      ${hunter}
      ${emails ? `<ul>${emails}</ul>` : "<p>没有在公开搜索结果里找到明确邮箱。</p>"}
    </div>
    <div>
      <h3>可能的公司邮箱格式</h3>
      ${patterns}
      <p class="hint">这些只是格式猜测，发邮件前最好用 Hunter、公司官网或对方公开页面确认。</p>
    </div>
    <div>
      <h3>继续手动确认</h3>
      ${searchLinks ? `<ul>${searchLinks}</ul>` : "<p>暂无。</p>"}
    </div>
    <div>
      <h3>公开来源</h3>
      ${sources ? `<ul>${sources}</ul>` : "<p>没有找到足够可靠的来源链接。</p>"}
    </div>
  `;
  profileEmailResultEl.hidden = false;
}

function renderEvidenceItems(items, textKey, urlKey) {
  return (items || []).map((item) => {
    const text = escapeHtml(item?.[textKey] || "");
    const source = safeLink(item?.[urlKey], "来源");
    return text ? `<li>${text}${source ? ` · ${source}` : ""}</li>` : "";
  }).join("");
}

function renderStringList(items) {
  const content = (items || [])
    .filter(Boolean)
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
  return content ? `<ul>${content}</ul>` : "<p>暂无。</p>";
}

function safeLink(url, label) {
  if (!isSafeWebUrl(url)) return "";
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(label || url)}</a>`;
}

function isSafeWebUrl(url) {
  return String(url || "").startsWith("https://") || String(url || "").startsWith("http://");
}

function cssEscape(text) {
  if (window.CSS?.escape) {
    return CSS.escape(text);
  }
  return String(text || "").replace(/"/g, '\\"');
}

function friendlyEmailError(error) {
  const message = String(error || "");
  if (message.includes("参数太大") && message.toLowerCase().includes("subject")) {
    return t("emailSubjectTooLong");
  }
  return message;
}

function t(key) {
  return TEXT[appLanguage]?.[key] || TEXT.zh[key] || key;
}

function format(template, values) {
  return String(template || "").replace(/\{(\w+)\}/g, (_, key) => values?.[key] ?? "");
}

function setText(selector, value) {
  const el = document.querySelector(selector);
  if (el) el.textContent = value;
}

function applyLanguage() {
  document.documentElement.lang = appLanguage === "en" ? "en" : "zh-CN";
  setText("#openOptions", t("settings"));
  setText("#ageTitle", t("ageTitle"));
  setText("#ageUrlLabel", t("ageUrlLabel"));
  setText("#useCurrentForAge", t("useCurrent"));
  setText("#checkAge", t("checkAge"));
  setText("#researchSectionTitle", t("researchSectionTitle"));
  setText("#openResearchSettings", t("researchSettings"));
  setText("#researchUrlLabel", t("researchUrlLabel"));
  setText("#useCurrentForResearch", t("useCurrent"));
  setText("#startResearch", t("startResearch"));
  setText("#researchHint", t("researchHint"));
  setText("#profileEmailTitle", t("profileEmailTitle"));
  setText("#openEmailFinderSettings", t("keySettings"));
  setText("#profileEmailHint", t("profileEmailHint"));
  setText("#findProfileEmail", t("findProfileEmail"));
  setText("#savePageTitle", t("savePageTitle"));
  setText("#titleLabel", t("titleLabel"));
  setText("#urlLabel", t("urlLabel"));
  setText("#keywordsLabel", t("keywordsLabel"));
  setText("#useCurrent", t("useCurrent"));
  setText("#savePage", t("save"));
  setText("#savedPagesTitle", t("savedPagesTitle"));
  setText("#checkAll", t("checkAll"));
  titleEl.placeholder = t("titlePlaceholder");
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function initPopup() {
  await loadLanguage();
  await renderJobs();
}

initPopup();

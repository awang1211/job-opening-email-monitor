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

const TEXT = {
  zh: {
    pageTitle: "Job Monitor 设置",
    languageTitle: "界面语言",
    languageLabel: "选择语言",
    languageHint: "保存后，插件弹窗、设置页和提醒邮件会使用这个语言。",
    scheduleTitle: "每天什么时候检查",
    scheduleText: "插件会固定每天检查两次：早上 9:00 和晚上 9:00。",
    renderedLabel: "像真人打开网页一样读取内容",
    renderedHint: "建议保持勾选。很多招聘页不是普通文本，需要先在浏览器里加载出来才能看到职位。",
    emailTitle: "Gmail 邮件提醒",
    webhookLabel: "Google Apps Script 链接",
    emailToLabel: "收件 Gmail（必填）",
    secretLabel: "邮件密钥",
    saveSettings: "保存设置",
    sendTestEmail: "发测试邮件",
    researchTitle: "AI 岗位研究（免费额度）",
    researchHint: "密钥只保存在这台电脑的 Chrome 插件数据里。请不要把填写过密钥的浏览器资料分享给别人。",
    geminiLabel: "Gemini API Key（必填）",
    braveLabel: "Brave Search API Key（必填）",
    hunterLabel: "Hunter API Key（可选）",
    getGeminiKey: "获取 Gemini Key",
    getBraveKey: "获取 Brave Key",
    getHunterKey: "获取 Hunter Key",
    saveResearchSettings: "保存研究设置",
    appsScriptTitle: "怎么拿到 Google Apps Script 链接",
    appsScriptSteps: [
      '打开 <a href="https://script.google.com/" target="_blank">Google Apps Script</a>。',
      "新建项目，把 README 里的 Gmail 脚本复制进去。",
      "点 Deploy，选择 Web app。",
      "Execute as 选择 Me。",
      "Who has access 选择 Anyone。",
      "复制生成的 Web app URL，粘到上面的输入框。"
    ],
    emailToPlaceholder: "你的完整 Gmail 地址",
    secretPlaceholder: "自己随便写一串，比如 job-alert-2026",
    geminiPlaceholder: "在 Google AI Studio 免费获取",
    bravePlaceholder: "在 Brave Search API 免费获取",
    hunterPlaceholder: "用于查找公开工作邮箱",
    saved: "保存好了。接下来两次自动检查：",
    updated: "已更新",
    missingWebhook: "发送失败：请先填写 Google Apps Script 链接。",
    missingSecret: "发送失败：请先填写邮件密钥。",
    missingEmail: "发送失败：请填写完整的收件 Gmail 地址。",
    sendingTest: "正在发送测试邮件...",
    testSent: "测试邮件已发送。请检查收件箱和垃圾邮件。",
    sendFailed: "发送失败：",
    checkEmailSettings: "请检查链接和邮件密钥",
    connectionLost: "插件连接中断，请重新加载插件",
    researchSavedReady: "研究设置已保存。现在可以回到插件查询 JD。",
    researchSavedMissing: "已保存，但完整自动研究仍需要 Gemini 和 Brave 两个 Key。"
  },
  en: {
    pageTitle: "Job Monitor Settings",
    languageTitle: "Language",
    languageLabel: "Choose language",
    languageHint: "After saving, the popup, settings page, and alert emails will use this language.",
    scheduleTitle: "Check Schedule",
    scheduleText: "The extension checks twice a day: 9:00 AM and 9:00 PM.",
    renderedLabel: "Read pages like a real browser tab",
    renderedHint: "Recommended. Many job pages need to load in the browser before the roles appear.",
    emailTitle: "Gmail Alerts",
    webhookLabel: "Google Apps Script URL",
    emailToLabel: "Recipient Gmail (required)",
    secretLabel: "Email secret",
    saveSettings: "Save Settings",
    sendTestEmail: "Send Test Email",
    researchTitle: "AI Job Research",
    researchHint: "Keys are stored only in this Chrome extension on this computer. Do not share a browser profile that already contains your keys.",
    geminiLabel: "Gemini API Key (required)",
    braveLabel: "Brave Search API Key (required)",
    hunterLabel: "Hunter API Key (optional)",
    getGeminiKey: "Get Gemini Key",
    getBraveKey: "Get Brave Key",
    getHunterKey: "Get Hunter Key",
    saveResearchSettings: "Save Research Settings",
    appsScriptTitle: "How to get the Google Apps Script URL",
    appsScriptSteps: [
      'Open <a href="https://script.google.com/" target="_blank">Google Apps Script</a>.',
      "Create a new project and paste the Gmail script from the README.",
      "Click Deploy and choose Web app.",
      "Set Execute as to Me.",
      "Set Who has access to Anyone.",
      "Copy the generated Web app URL and paste it above."
    ],
    emailToPlaceholder: "your full Gmail address",
    secretPlaceholder: "write any secret, for example job-alert-2026",
    geminiPlaceholder: "Get one from Google AI Studio",
    bravePlaceholder: "Get one from Brave Search API",
    hunterPlaceholder: "Used for public work email lookup",
    saved: "Saved. Next two automatic checks: ",
    updated: "Updated",
    missingWebhook: "Send failed: please fill in the Google Apps Script URL first.",
    missingSecret: "Send failed: please fill in the email secret first.",
    missingEmail: "Send failed: please fill in a complete recipient Gmail address.",
    sendingTest: "Sending test email...",
    testSent: "Test email sent. Please check inbox and spam.",
    sendFailed: "Send failed: ",
    checkEmailSettings: "please check the URL and email secret",
    connectionLost: "extension disconnected; please reload the extension",
    researchSavedReady: "Research settings saved. You can return to the popup and research a JD.",
    researchSavedMissing: "Saved, but full AI research still needs both Gemini and Brave keys."
  }
};

let appLanguage = "zh";

const useRenderedPageEl = document.querySelector("#useRenderedPage");
const appLanguageEl = document.querySelector("#appLanguage");
const emailWebhookUrlEl = document.querySelector("#emailWebhookUrl");
const emailToEl = document.querySelector("#emailTo");
const emailSecretEl = document.querySelector("#emailSecret");
const statusEl = document.querySelector("#status");
const geminiApiKeyEl = document.querySelector("#geminiApiKey");
const braveApiKeyEl = document.querySelector("#braveApiKey");
const hunterApiKeyEl = document.querySelector("#hunterApiKey");
const researchSettingsStatusEl = document.querySelector("#researchSettingsStatus");

appLanguageEl.addEventListener("change", async () => {
  appLanguage = appLanguageEl.value === "en" ? "en" : "zh";
  applyLanguage();
  await saveSettingsPatch({ appLanguage });
});

document.querySelector("#saveSettings").addEventListener("click", async () => {
  await saveSettingsPatch(collectEmailSettings());
  const result = await chrome.runtime.sendMessage({ type: "scheduleDailyCheck" });
  const nextRuns = Array.isArray(result?.nextRunAt)
    ? result.nextRunAt.map((time) => new Date(time).toLocaleString()).join("；")
    : t("updated");
  statusEl.textContent = `${t("saved")}${nextRuns}`;
});

document.querySelector("#sendTestEmail").addEventListener("click", async () => {
  const settings = await saveSettingsPatch(collectEmailSettings());
  if (!settings.emailWebhookUrl) {
    statusEl.textContent = t("missingWebhook");
    return;
  }
  if (!settings.emailSecret) {
    statusEl.textContent = t("missingSecret");
    return;
  }
  if (!settings.emailTo || !settings.emailTo.includes("@")) {
    statusEl.textContent = t("missingEmail");
    return;
  }
  statusEl.textContent = t("sendingTest");
  try {
    const result = await chrome.runtime.sendMessage({ type: "sendTestEmail" });
    statusEl.textContent = result?.ok
      ? t("testSent")
      : `${t("sendFailed")}${result?.error || t("checkEmailSettings")}`;
  } catch (error) {
    statusEl.textContent = `${t("sendFailed")}${error?.message || t("connectionLost")}`;
  }
});

document.querySelector("#saveResearchSettings").addEventListener("click", async () => {
  const settings = await saveSettingsPatch(collectResearchSettings());
  researchSettingsStatusEl.textContent = settings.geminiApiKey && settings.braveApiKey
    ? t("researchSavedReady")
    : t("researchSavedMissing");
});

async function loadSettings() {
  const data = await chrome.storage.local.get("settings");
  const settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
  appLanguage = settings.appLanguage === "en" ? "en" : "zh";
  appLanguageEl.value = appLanguage;
  useRenderedPageEl.checked = settings.useRenderedPage;
  emailWebhookUrlEl.value = settings.emailWebhookUrl;
  emailToEl.value = settings.emailTo;
  emailSecretEl.value = settings.emailSecret;
  geminiApiKeyEl.value = settings.geminiApiKey;
  braveApiKeyEl.value = settings.braveApiKey;
  hunterApiKeyEl.value = settings.hunterApiKey;
  applyLanguage();
}

function collectEmailSettings() {
  return {
    useRenderedPage: useRenderedPageEl.checked,
    appLanguage: appLanguageEl.value === "en" ? "en" : "zh",
    emailWebhookUrl: emailWebhookUrlEl.value.trim(),
    emailTo: emailToEl.value.trim(),
    emailSecret: emailSecretEl.value.trim()
  };
}

function collectResearchSettings() {
  return {
    geminiApiKey: geminiApiKeyEl.value.trim(),
    braveApiKey: braveApiKeyEl.value.trim(),
    hunterApiKey: hunterApiKeyEl.value.trim()
  };
}

async function saveSettingsPatch(patch) {
  const data = await chrome.storage.local.get("settings");
  const settings = {
    ...DEFAULT_SETTINGS,
    ...(data.settings || {}),
    ...patch
  };
  await chrome.storage.local.set({ settings });
  return settings;
}

function t(key) {
  return TEXT[appLanguage]?.[key] || TEXT.zh[key] || key;
}

function setText(id, key) {
  const el = document.querySelector(`#${id}`);
  if (el) el.textContent = t(key);
}

function applyLanguage() {
  document.documentElement.lang = appLanguage === "en" ? "en" : "zh-CN";
  document.title = t("pageTitle");
  document.querySelector("h1").textContent = t("pageTitle");
  [
    "languageTitle",
    "languageLabel",
    "languageHint",
    "scheduleTitle",
    "scheduleText",
    "renderedLabel",
    "renderedHint",
    "emailTitle",
    "webhookLabel",
    "emailToLabel",
    "secretLabel",
    "saveSettings",
    "sendTestEmail",
    "researchTitle",
    "researchHint",
    "geminiLabel",
    "braveLabel",
    "hunterLabel",
    "getGeminiKey",
    "getBraveKey",
    "getHunterKey",
    "saveResearchSettings",
    "appsScriptTitle"
  ].forEach((key) => setText(key, key));
  emailToEl.placeholder = t("emailToPlaceholder");
  emailSecretEl.placeholder = t("secretPlaceholder");
  geminiApiKeyEl.placeholder = t("geminiPlaceholder");
  braveApiKeyEl.placeholder = t("bravePlaceholder");
  hunterApiKeyEl.placeholder = t("hunterPlaceholder");
  document.querySelector("#appsScriptSteps").innerHTML = t("appsScriptSteps")
    .map((step) => `<li>${step}</li>`)
    .join("");
}

loadSettings();

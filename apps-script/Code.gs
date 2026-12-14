// Configure EMAIL_SECRET and EMAIL_TO in Project Settings > Script properties.
function doPost(e) {
  try {
    var props = PropertiesService.getScriptProperties();
    var secret = props.getProperty("EMAIL_SECRET");
    var recipient = props.getProperty("EMAIL_TO");
    var data = JSON.parse(e && e.postData ? e.postData.contents : "{}");
    if (!secret || !recipient || data.secret !== secret || data.to !== recipient) {
      return reply("unauthorized");
    }
    GmailApp.sendEmail(recipient, String(data.subject || "Job page changed"),
      String(data.body || "A saved job page may have changed."));
    return reply("ok");
  } catch (error) {
    return reply("error: " + error.message);
  }
}

function reply(text) {
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.TEXT);
}

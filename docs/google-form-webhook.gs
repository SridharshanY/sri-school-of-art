// Attach this script to the Google Form's response spreadsheet.
// In Project Settings > Script Properties add:
// WEBHOOK_URL = https://YOUR-SERVICE.onrender.com/api/enquiries/google-form/
// WEBHOOK_SECRET = the same value as GOOGLE_FORM_WEBHOOK_SECRET in Render.

function firstAnswer(namedValues, possibleTitles) {
  for (const title of possibleTitles) {
    if (namedValues[title] && namedValues[title][0]) return namedValues[title][0];
  }
  return "";
}

function onFormSubmit(event) {
  const values = event.namedValues || {};
  const payload = {
    name: firstAnswer(values, ["Student name", "Name", "Your name"]),
    phone: firstAnswer(values, ["Phone number(What's App)", "Phone number", "Phone / WhatsApp", "WhatsApp number"]),
    email: firstAnswer(values, ["Email ID", "Email address", "Email"]),
    subject: firstAnswer(values, ["Selected class", "Subject", "Area of interest"]),
    message: firstAnswer(values, ["Message", "Anything else we should know?", "Previous art experience"]) || JSON.stringify(values)
  };
  const properties = PropertiesService.getScriptProperties();
  const webhookUrl = properties.getProperty("WEBHOOK_URL");
  const webhookSecret = properties.getProperty("WEBHOOK_SECRET");
  if (!webhookUrl || !webhookSecret) throw new Error("WEBHOOK_URL and WEBHOOK_SECRET script properties are required.");

  const response = UrlFetchApp.fetch(webhookUrl, {
    method: "post",
    contentType: "application/json",
    headers: { "x-webhook-secret": webhookSecret },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
  const status = response.getResponseCode();
  if (status < 200 || status >= 300) {
    throw new Error(`Webhook returned HTTP ${status}: ${response.getContentText()}`);
  }
}

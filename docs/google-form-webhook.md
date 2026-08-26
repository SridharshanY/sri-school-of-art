# Google Form enquiry sync

1. Generate a long random value and add it to Render as `GOOGLE_FORM_WEBHOOK_SECRET`.
2. Open the spreadsheet connected to the Google Form.
3. Choose **Extensions > Apps Script** and paste `google-form-webhook.gs`.
4. Open **Project Settings > Script Properties** and add:
   - `WEBHOOK_URL`: `https://sri-school-of-art.onrender.com/api/enquiries/google-form/`
   - `WEBHOOK_SECRET`: the same secret configured in Render.
5. In Apps Script, open **Triggers**, add a trigger for `onFormSubmit`, choose **From spreadsheet** and **On form submit**, then authorize it.
6. Submit one test response and confirm it appears under **Admin > Enquiries**.

If the Google Form uses different question titles, update the title lists passed to `firstAnswer` in `google-form-webhook.gs`.

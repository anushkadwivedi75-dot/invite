# All-in-One Cloud RSVP + Aadhar Setup (Google Sheets)

Follow these 4 quick steps so every RSVP from any guest's phone goes into **one Google Sheet** with their ID, Name, Guest Count, Attendance, Song, Gift Choice, **plus a clickable Aadhar Card link & inline image preview**:

### Step 1: Create Your Google Sheet
1. Go to [sheets.new](https://sheets.new) in your Google account.
2. Rename the spreadsheet to **Vaishali & Rishabh Wedding RSVPs**.

### Step 2: Add the Script
1. In the Google Sheet menu, click **Extensions → Apps Script**.
2. Delete any placeholder code in `Code.gs`.
3. Copy the entire contents of `google-apps-script/Code.gs` from this project and paste it there.
4. Press **Save** (Ctrl+S).

### Step 3: Deploy as a Web App
1. Click **Deploy → New deployment** (top right).
2. Click the gear icon next to *Select type* and choose **Web app**.
3. Set:
   - **Description:** Wedding RSVP Store
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy**, click **Authorize access**, choose your Google account (if a warning appears, click *Advanced → Go to ... (unsafe)* since it is your own script), and allow Sheets + Drive permissions.
5. Copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).

### Step 4: Paste the URL into Your Invite Config
Open `src/config/weddingConfig.ts` and paste your copied URL into `rsvpCloudWebhookUrl`:

```ts
rsvpCloudWebhookUrl: "https://script.google.com/macros/s/YOUR_DEPLOYED_ID/exec",
```

Done! You can also export that Google Sheet to `.xlsx` anytime via **File → Download → Microsoft Excel (.xlsx)**.

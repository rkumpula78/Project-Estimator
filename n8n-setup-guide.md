# n8n Advanced Estimation Workflow Setup Guide

## 🚀 Complete Integration Guide

This guide shows you how to set up the advanced n8n workflow with your remodeling estimation tool for maximum automation and business intelligence.

## Prerequisites

1. **n8n Instance**: Either self-hosted or n8n.cloud account
2. **Google Sheets**: For historical data storage
3. **Notion**: For subcontractor database (optional)
4. **Slack**: For team notifications (optional)
5. **Email SMTP**: For client communication

## Step 1: Import the n8n Workflow

1. **Copy the workflow JSON** from the user's message
2. **Open your n8n instance**
3. **Go to Workflows → Import from JSON**
4. **Paste the workflow JSON** and import

## Step 2: Configure Credentials

### Google Sheets OAuth2
```
1. Go to n8n Credentials
2. Add "Google Sheets OAuth2 API"
3. Follow Google OAuth setup
4. Test connection
```

### Notion API (for subcontractor database)
```
1. Create Notion integration at notion.so/my-integrations
2. Add "Notion API" credential in n8n
3. Enter integration token
4. Share your subcontractor database with the integration
```

### Slack Webhook
```
1. Create Slack app at api.slack.com
2. Enable incoming webhooks
3. Add webhook URL to n8n Slack credential
```

### SMTP Email
```
1. Configure your email provider SMTP settings
2. Add SMTP credential in n8n
3. Test email sending
```

## Step 3: Set Up Google Sheets Database

### Historical Projects Sheet
Create a Google Sheet with these columns:
```
A: Project ID
B: Project Type (kitchen, bathroom, etc.)
C: Square Footage
D: Estimated Cost
E: Actual Cost
F: Estimated Timeline (weeks)
G: Actual Timeline (weeks)
H: Material Cost
I: Labor Hours
J: Client Name
K: Completion Date
L: Variance %
M: Notes
```

### Estimates Sheet
Create another sheet for storing generated estimates:
```
A: Estimation ID
B: Date Created
C: Project Type
D: Client Name
E: Square Footage
F: Total Estimate
G: Confidence Level
H: Status
I: Email Sent
J: Client Response
```

## Step 4: Configure the Workflow

### Update the Config Node
Replace these values in the "Config" node:

```javascript
{
  "historicalDataSheetId": "YOUR_GOOGLE_SHEET_ID_HERE",
  "estimationSheetId": "YOUR_ESTIMATES_SHEET_ID_HERE", 
  "subcontractorDatabaseId": "YOUR_NOTION_DATABASE_ID",
  "slackWebhook": "YOUR_SLACK_WEBHOOK_URL",
  "dashboardUrl": "http://localhost:5001"
}
```

### Update Webhook URL in Backend
In your `app.py`, update this line:
```python
n8n_webhook_url = "https://your-n8n-instance.com/webhook/estimation-request"
```

## Step 5: Test the Integration

### 1. Test Manual Trigger
```bash
curl -X POST http://localhost:5001/api/n8n/trigger-estimate \
  -H "Content-Type: application/json" \
  -d '{
    "project_type": "kitchen",
    "square_footage": 200,
    "client_name": "Test Client",
    "client_email": "test@example.com"
  }'
```

### 2. Test Webhook Reception
```bash
curl -X POST https://your-n8n-instance.com/webhook/estimation-request \
  -H "Content-Type: application/json" \
  -d '{
    "projectType": "kitchen",
    "squareFootage": 200,
    "clientName": "Test Client",
    "clientEmail": "test@example.com"
  }'
```

## Step 6: Advanced Configuration

### Supplier API Integration
Update the "Get Current Material Prices" node:
```javascript
// Replace with your supplier's API
url: "https://api.your-supplier.com/pricing"
// Add your API key in headers
headers: {
  "Authorization": "Bearer YOUR_API_KEY"
}
```

### Subcontractor Database Schema (Notion)
Create a Notion database with these properties:
```
- Trade (Select): Plumbing, Electrical, HVAC, etc.
- Company Name (Title)
- Contact Email (Email)
- Phone (Phone)
- Rate (Number)
- Rating (Number)
- Available (Checkbox)
- Specialties (Multi-select)
- Last Updated (Date)
```

### Email Templates
Customize the email template in "Email Estimate to Client":
```html
<!DOCTYPE html>
<html>
<head>
    <title>Project Estimate</title>
</head>
<body>
    <h1>Your Remodeling Estimate</h1>
    <p>Dear {{ client_name }},</p>
    <p>Thank you for considering us for your {{ project_type }} project.</p>
    
    <h2>Project Details</h2>
    <ul>
        <li>Project Type: {{ project_type }}</li>
        <li>Square Footage: {{ square_footage }}</li>
        <li>Timeline: {{ timeline }} weeks</li>
    </ul>
    
    <h2>Investment Total: ${{ final_total }}</h2>
    
    <!-- Include detailed breakdown -->
</body>
</html>
```

## Step 7: Monitoring and Analytics

### Set Up Error Handling
1. **Create error workflow** for failed estimates
2. **Set up Slack alerts** for workflow failures
3. **Monitor API rate limits** for external services

### Analytics Dashboard
Access analytics via:
```
GET http://localhost:5001/api/analytics/cost-accuracy
```

### Regular Maintenance
1. **Update material prices** weekly
2. **Review estimate accuracy** monthly  
3. **Update historical data** after project completion
4. **Backup Google Sheets** regularly

## Business Benefits

✅ **90% Faster Estimates**: Automated data gathering and calculation
✅ **Higher Accuracy**: Historical data and real-time pricing
✅ **Professional Communication**: Automatic client emails with detailed reports
✅ **Better Profit Margins**: Accurate cost predictions reduce overruns
✅ **Scalable Process**: Handle more estimates without additional staff
✅ **Data-Driven Decisions**: Analytics improve business strategy

## Troubleshooting

### Common Issues

**Workflow not triggering:**
- Check webhook URL in app.py
- Verify n8n instance is accessible
- Check API credentials

**Google Sheets errors:**
- Verify OAuth2 credentials
- Check sheet permissions
- Ensure correct sheet IDs

**Email not sending:**
- Test SMTP credentials
- Check spam folders
- Verify email templates

### Support Resources

- **n8n Documentation**: docs.n8n.io
- **Google Sheets API**: developers.google.com/sheets
- **Notion API**: developers.notion.com

## Next Steps

1. **Deploy to Production**: Move from localhost to live server
2. **Add More Suppliers**: Integrate additional material price APIs
3. **Mobile App**: Use the API to build iOS/Android apps
4. **Advanced Analytics**: Machine learning for cost prediction
5. **CRM Integration**: Connect to customer management systems

Your remodeling business now has enterprise-level estimation automation! 🏗️🚀 
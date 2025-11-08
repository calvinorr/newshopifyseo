# Shopify Access Token Setup Guide

## What is a Shopify Access Token?

A Shopify Access Token is a secure credential that allows your analytics dashboard to connect to your Shopify store and retrieve data. It's like a special key that gives read-only access to your store's information without compromising your store's security.

## Why Do You Need It?

- **Secure Access**: Provides authenticated access to your store data
- **Read-Only**: Only allows reading data, never modifying your store
- **Analytics**: Enables the dashboard to fetch sales, orders, and product data
- **Real-Time**: Allows live updates of your store metrics

## How to Get Your Shopify Access Token

### Step 1: Access Your Shopify Admin
1. Log into your Shopify store admin panel
2. Go to your store's admin URL: `https://your-store.myshopify.com/admin`

### Step 2: Navigate to Apps and Sales Channels
1. In the left sidebar, click on **"Apps and sales channels"**
2. Click on **"Develop apps"** at the bottom of the page
3. If you don't see this option, you may need to enable private app development

### Step 3: Enable Private App Development (if needed)
1. If private apps are disabled, click **"Allow custom app development"**
2. Click **"Allow custom app development"** in the dialog that appears

### Step 4: Create a New Private App
1. Click **"Create an app"**
2. Enter an app name: `Analytics Dashboard` (or any name you prefer)
3. Enter your email address as the app developer
4. Click **"Create app"**

### Step 5: Configure API Scopes
1. Click on **"Configuration"** tab
2. In the **"Admin API access scopes"** section, select the following permissions:
   - `read_analytics` - For analytics data
   - `read_orders` - For order information
   - `read_products` - For product data
   - `read_customers` - For customer analytics (optional)
   - `read_reports` - For sales reports

### Step 6: Generate Access Token
1. Click **"Save"** to save your configuration
2. Go to the **"API credentials"** tab
3. In the **"Access tokens"** section, click **"Install app"**
4. Review the permissions and click **"Install app"**
5. Your **Admin API access token** will be generated and displayed
6. **Important**: Copy this token immediately - you won't be able to see it again!

### Step 7: Copy Your Token
The token will look like this: `shpat_[your_actual_token_here]`

**⚠️ Important Security Notes:**
- Keep this token private and secure
- Never share it publicly or commit it to version control
- The token provides access to your store data
- You can revoke the token anytime from your Shopify admin

## Token Format

Your access token will always start with `shpat_` followed by a long string of letters and numbers:
```
shpat_[your_actual_token_here]
```

## Troubleshooting

### "Private apps are disabled"
- Contact your store owner or admin to enable private app development
- Only store owners can enable this feature

### "Permission denied"
- Ensure you have the correct API scopes selected
- Make sure you're using the Admin API access token, not the Storefront API token

### "Invalid token"
- Double-check you copied the entire token including the `shpat_` prefix
- Ensure there are no extra spaces or characters
- Verify the token hasn't been revoked in your Shopify admin

### "App not found"
- Make sure you've installed the app after creating it
- Check that the app is still active in your Shopify admin

## Security Best Practices

1. **Store Securely**: Keep your token in a secure location
2. **Regular Rotation**: Consider regenerating tokens periodically
3. **Monitor Usage**: Check your app's usage in Shopify admin
4. **Revoke if Compromised**: Immediately revoke and regenerate if token is exposed
5. **Minimal Permissions**: Only grant the API scopes you actually need

## Need Help?

If you encounter issues:
1. Check your Shopify admin permissions
2. Verify your store plan supports private apps
3. Ensure you're following the steps exactly as described
4. Contact Shopify support if you continue having problems

---

**Remember**: This token gives access to your store data. Treat it like a password and keep it secure!
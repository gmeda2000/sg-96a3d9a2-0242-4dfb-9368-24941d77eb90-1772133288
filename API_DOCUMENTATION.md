
# Production Data API Documentation

## Overview
Secure API endpoints for receiving and storing production data from external systems with two-factor authentication (API Key + Password).

## Authentication
All endpoints require **TWO authentication credentials**:
1. **API Key**: Unique identifier for the plant
2. **API Password**: Secret password for additional security

Both must be provided in HTTP headers:
```
X-API-Key: your-api-key
X-API-Password: your-api-password
```

### Security Features
- ✅ Two-factor authentication (Key + Password)
- ✅ One API key per plant maximum
- ✅ Passwords are hashed and never stored in plain text
- ✅ Credentials shown only once during creation
- ✅ API key expiration support
- ✅ Usage tracking and monitoring

---

## Endpoint: Single Production Data

### POST `/api/production-data`

Submit a single production log entry for the plant associated with your API key.

### Request Headers
```
Content-Type: application/json
X-API-Key: sk_your_api_key_here
X-API-Password: your_secure_password
```

### Request Body
```json
{
  "power_output_mw": 12.5,               // Required: Power output in megawatts
  "water_flow_m3s": 2.3,                 // Optional: Water flow in m³/s
  "efficiency": 85.5,                    // Optional: Efficiency percentage
  "temperature_c": 18.2,                 // Optional: Temperature in Celsius
  "timestamp": "2025-11-21T10:30:00Z"    // Optional: ISO 8601 timestamp (defaults to now)
}
```

**Note:** No need to specify `plant_id` or `plant_name` - the API key automatically identifies the correct plant!

### Response (Success - 200)
```json
{
  "success": true,
  "message": "Production data saved successfully",
  "data": {
    "log_id": "uuid-of-created-log",
    "plant_id": "uuid-of-plant",
    "timestamp": "2025-11-21T10:30:00Z"
  }
}
```

### Response (Error)
```json
{
  "success": false,
  "error": "Error message description"
}
```

### Status Codes
- `200`: Success - Data saved successfully
- `400`: Bad request - Missing required fields or invalid data
- `401`: Unauthorized - Invalid API key, password, expired key, or revoked key
- `405`: Method not allowed - Use POST only
- `500`: Internal server error

---

## Examples

### cURL Example
```bash
curl -X POST https://your-domain.com/api/production-data \
  -H "Content-Type: application/json" \
  -H "X-API-Key: sk_1234567890abcdef..." \
  -H "X-API-Password: YourSecurePassword123!" \
  -d '{
    "power_output_mw": 12.5,
    "water_flow_m3s": 2.3,
    "efficiency": 85.5,
    "temperature_c": 18.2
  }'
```

### Python Example
```python
import requests
from datetime import datetime

url = "https://your-domain.com/api/production-data"
headers = {
    "Content-Type": "application/json",
    "X-API-Key": "sk_1234567890abcdef...",
    "X-API-Password": "YourSecurePassword123!"
}

data = {
    "power_output_mw": 12.5,
    "water_flow_m3s": 2.3,
    "efficiency": 85.5,
    "temperature_c": 18.2,
    "timestamp": datetime.utcnow().isoformat() + "Z"
}

response = requests.post(url, headers=headers, json=data)
print(response.json())
```

### JavaScript/Node.js Example
```javascript
const axios = require('axios');

const submitProductionData = async () => {
  try {
    const response = await axios.post(
      'https://your-domain.com/api/production-data',
      {
        power_output_mw: 12.5,
        water_flow_m3s: 2.3,
        efficiency: 85.5,
        temperature_c: 18.2,
        timestamp: new Date().toISOString()
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'sk_1234567890abcdef...',
          'X-API-Password': 'YourSecurePassword123!'
        }
      }
    );
    
    console.log('Success:', response.data);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
};

submitProductionData();
```

---

## Field Specifications

### power_output_mw (number, required)
- Format: Decimal number
- Unit: Megawatts (MW)
- Example: `12.5`
- Description: Current power output of the plant

### water_flow_m3s (number, optional)
- Format: Decimal number
- Unit: Cubic meters per second (m³/s)
- Example: `2.3`
- Description: Water flow rate through the plant

### efficiency (number, optional)
- Format: Decimal number
- Unit: Percentage (%)
- Range: 0-100
- Example: `85.5`
- Description: Plant operational efficiency

### temperature_c (number, optional)
- Format: Decimal number
- Unit: Celsius (°C)
- Example: `18.2`
- Description: Operating temperature

### timestamp (string, optional)
- Format: ISO 8601 datetime
- Timezone: UTC recommended
- Default: Current server time
- Example: `2025-11-21T10:30:00Z`
- Description: When the measurement was taken

---

## API Key Management

### Generating API Keys

1. **Login to Admin Panel**: Access the admin dashboard
2. **Navigate to API Keys Tab**: Click on "API Keys" in the admin panel
3. **Generate New Key**: Click "Generate API Key" button
4. **Select Plant**: Choose which plant this key will be for
5. **Copy Credentials**: Both Key and Password are shown ONLY ONCE
6. **Store Securely**: Save both credentials in a secure location

### Important Notes
- ⚠️ **One Key Per Plant**: Each plant can have only one active API key
- 🔒 **Credentials Shown Once**: API Key and Password are displayed only during creation
- 💾 **Store Securely**: Save credentials immediately - they cannot be retrieved later
- 🔄 **Revoke & Regenerate**: To get new credentials, revoke the old key and create a new one

---

## Error Handling

### Common Error Responses

#### Invalid Credentials (401)
```json
{
  "success": false,
  "error": "Invalid API credentials"
}
```
**Causes:**
- Wrong API key
- Wrong API password
- Mismatched key/password combination

#### Missing Required Field (400)
```json
{
  "success": false,
  "error": "power_output_mw is required"
}
```

#### Revoked API Key (401)
```json
{
  "success": false,
  "error": "API key has been revoked"
}
```

#### Expired API Key (401)
```json
{
  "success": false,
  "error": "API key has expired"
}
```

#### Missing Authentication Headers (401)
```json
{
  "success": false,
  "error": "API Key and Password required in X-API-Key and X-API-Password headers"
}
```

---

## Security Best Practices

### 🔒 Credential Management
1. **Never commit credentials** to version control (Git, SVN, etc.)
2. **Use environment variables** for storing API credentials
3. **Rotate credentials regularly** (recommended: every 90 days)
4. **Revoke compromised keys immediately** through the admin panel

### 🌐 Network Security
1. **Use HTTPS only** in production environments
2. **Implement rate limiting** to prevent abuse
3. **Monitor API usage** for suspicious patterns
4. **Set expiration dates** for temporary integrations

### 📝 Logging & Monitoring
1. **Log all API requests** for auditing
2. **Monitor usage patterns** in the admin panel
3. **Set up alerts** for unusual activity
4. **Review usage counts** regularly

### 🛡️ Access Control
1. **Limit API key distribution** to necessary personnel only
2. **Use separate keys** for different environments (dev/staging/prod)
3. **Document key usage** and purpose
4. **Implement IP whitelisting** if possible (future enhancement)

---

## Rate Limiting

Currently no rate limiting is implemented. For production use, consider:
- Setting request limits per minute/hour
- Implementing throttling for excessive use
- Adding usage quotas per plant
- Monitoring and alerting on unusual patterns

---

## Database Schema

### api_keys Table
```sql
CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plant_id UUID NOT NULL REFERENCES power_plants(id),
  key_name TEXT NOT NULL,
  api_key TEXT NOT NULL UNIQUE,
  api_password TEXT NOT NULL,  -- Hashed (SHA-256)
  description TEXT,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT TRUE,
  usage_count INTEGER DEFAULT 0,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_active_key_per_plant UNIQUE (plant_id, is_active)
);
```

### production_logs Table
```sql
CREATE TABLE production_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plant_id UUID NOT NULL REFERENCES power_plants(id),
  power_output_mw DECIMAL NOT NULL,
  water_flow_m3s DECIMAL,
  efficiency DECIMAL,
  temperature_c DECIMAL,
  timestamp TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Testing Your Integration

### Using the Built-in Tester

1. Navigate to **Admin Panel** → **API Keys** → **Test API** tab
2. Enter your API Key and Password
3. Fill in test production data
4. Click "Test API Call"
5. Review the response

### Manual Testing with cURL
```bash
# Test with valid credentials
curl -X POST https://your-domain.com/api/production-data \
  -H "Content-Type: application/json" \
  -H "X-API-Key: sk_your_key" \
  -H "X-API-Password: your_password" \
  -d '{"power_output_mw": 12.5}'

# Expected: 200 OK with success message

# Test with invalid password
curl -X POST https://your-domain.com/api/production-data \
  -H "Content-Type: application/json" \
  -H "X-API-Key: sk_your_key" \
  -H "X-API-Password: wrong_password" \
  -d '{"power_output_mw": 12.5}'

# Expected: 401 Unauthorized
```

---

## Support & Troubleshooting

### Troubleshooting Checklist

✅ **Verify Credentials**
- Check that both API Key and Password are correct
- Ensure no extra spaces or characters
- Verify key is still active in admin panel

✅ **Check Headers**
- Confirm headers are named exactly: `X-API-Key` and `X-API-Password`
- Verify Content-Type is `application/json`

✅ **Validate Payload**
- Ensure `power_output_mw` is included
- Check that numeric fields are numbers, not strings
- Verify timestamp format if provided

✅ **Network Issues**
- Confirm HTTPS is being used
- Check for firewall or proxy issues
- Verify the API endpoint URL is correct

### Getting Help

For issues or questions:
1. Check this documentation thoroughly
2. Review error messages carefully
3. Test with the built-in API tester
4. Check API key status in admin panel
5. Contact support team with:
   - Error message
   - Request payload (without credentials!)
   - Timestamp of the issue
   - API key ID (not the key itself)

---

## Changelog

### v2.0.0 (2025-11-21)
- **🔒 Added two-factor authentication** (API Key + Password)
- **✨ Enhanced security** with password hashing
- **🎯 One key per plant** constraint
- **📝 Updated documentation** with password requirements
- **🧪 Updated test interface** with password field

### v1.0.0 (2025-11-21)
- Initial API release
- Single entry endpoint
- API key authentication
- Plant association
- Usage tracking

---

## License & Terms

This API is provided for authorized use only. Unauthorized access or abuse of the API may result in:
- Immediate credential revocation
- Account suspension
- Legal action if applicable

By using this API, you agree to:
- Keep credentials secure
- Use the API only for its intended purpose
- Report any security vulnerabilities promptly
- Comply with rate limits and fair use policies

---

**Last Updated:** November 21, 2025  
**API Version:** 2.0.0  
**Documentation Version:** 2.0.0

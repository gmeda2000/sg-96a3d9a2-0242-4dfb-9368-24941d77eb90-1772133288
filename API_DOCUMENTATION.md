# Production Data API Documentation

## Overview
API endpoints for receiving and storing production data from external systems.

## Authentication
All endpoints require an API key for authentication. Provide the key in one of two ways:
1. **HTTP Header** (recommended): `X-API-Key: your-api-key`
2. **Request Body**: Include `api_key` field in JSON body

### Setting Up API Key
Add to your `.env.local` file:
```bash
PRODUCTION_API_KEY=your-secure-api-key-here
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

---

## Endpoint 1: Single Production Data

### POST `/api/production-data`

Submit a single production log entry.

### Request Headers
```
Content-Type: application/json
X-API-Key: your-api-key
```

### Request Body
```json
{
  "plant_id": "uuid-of-plant",           // Optional: UUID of the plant
  "plant_name": "Plant Name",            // Optional: Name of the plant (used if plant_id not provided)
  "power_output_mw": 12.5,               // Required: Power output in megawatts
  "water_flow_m3s": 2.3,                 // Optional: Water flow in m³/s
  "efficiency": 85.5,                    // Optional: Efficiency percentage
  "temperature_c": 18.2,                 // Optional: Temperature in Celsius
  "timestamp": "2025-11-21T10:30:00Z"    // Optional: ISO 8601 timestamp (defaults to now)
}
```

### Response (Success)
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
  "error": "Error message"
}
```

### Status Codes
- `200`: Success
- `400`: Bad request (missing required fields)
- `401`: Unauthorized (invalid API key)
- `404`: Plant not found
- `405`: Method not allowed
- `500`: Internal server error

---

## Endpoint 2: Batch Production Data

### POST `/api/production-data-batch`

Submit multiple production log entries in a single request (max 100 records).

### Request Headers
```
Content-Type: application/json
X-API-Key: your-api-key
```

### Request Body
```json
{
  "data": [
    {
      "plant_id": "uuid-of-plant",
      "power_output_mw": 12.5,
      "water_flow_m3s": 2.3,
      "efficiency": 85.5,
      "temperature_c": 18.2,
      "timestamp": "2025-11-21T10:00:00Z"
    },
    {
      "plant_name": "Hydroelectric Plant 1",
      "power_output_mw": 15.8,
      "water_flow_m3s": 3.1,
      "timestamp": "2025-11-21T10:15:00Z"
    }
  ]
}
```

### Response (Success)
```json
{
  "success": true,
  "message": "Processed 2 records",
  "data": {
    "inserted": 2,
    "failed": 0
  }
}
```

### Response (Partial Success)
```json
{
  "success": true,
  "message": "Processed 10 records",
  "data": {
    "inserted": 8,
    "failed": 2,
    "errors": [
      {
        "index": 3,
        "error": "power_output_mw is required"
      },
      {
        "index": 7,
        "error": "Plant not found: Unknown Plant"
      }
    ]
  }
}
```

---

## Examples

### cURL - Single Entry
```bash
curl -X POST https://your-domain.com/api/production-data \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "plant_name": "Hydroelectric Plant 1",
    "power_output_mw": 12.5,
    "water_flow_m3s": 2.3,
    "efficiency": 85.5,
    "temperature_c": 18.2
  }'
```

### cURL - Batch Entry
```bash
curl -X POST https://your-domain.com/api/production-data-batch \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "data": [
      {
        "plant_name": "Plant 1",
        "power_output_mw": 12.5,
        "timestamp": "2025-11-21T10:00:00Z"
      },
      {
        "plant_name": "Plant 2",
        "power_output_mw": 15.8,
        "timestamp": "2025-11-21T10:15:00Z"
      }
    ]
  }'
```

### Python Example
```python
import requests
import json
from datetime import datetime

url = "https://your-domain.com/api/production-data"
headers = {
    "Content-Type": "application/json",
    "X-API-Key": "your-api-key"
}

data = {
    "plant_name": "Hydroelectric Plant 1",
    "power_output_mw": 12.5,
    "water_flow_m3s": 2.3,
    "efficiency": 85.5,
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
        plant_name: 'Hydroelectric Plant 1',
        power_output_mw: 12.5,
        water_flow_m3s: 2.3,
        efficiency: 85.5,
        timestamp: new Date().toISOString()
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'your-api-key'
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

### plant_id (string, optional)
- Format: UUID
- Description: Direct reference to plant by ID
- Priority: Used first if provided

### plant_name (string, optional)
- Description: Plant name for lookup
- Priority: Used if plant_id not provided
- Falls back to first operational plant if neither provided

### power_output_mw (number, required)
- Format: Decimal number
- Unit: Megawatts (MW)
- Example: `12.5`

### water_flow_m3s (number, optional)
- Format: Decimal number
- Unit: Cubic meters per second (m³/s)
- Example: `2.3`

### efficiency (number, optional)
- Format: Decimal number
- Unit: Percentage (%)
- Range: 0-100
- Example: `85.5`

### temperature_c (number, optional)
- Format: Decimal number
- Unit: Celsius (°C)
- Example: `18.2`

### timestamp (string, optional)
- Format: ISO 8601 datetime
- Timezone: UTC recommended
- Default: Current server time
- Example: `2025-11-21T10:30:00Z`

---

## Error Handling

### Common Error Responses

#### Invalid API Key (401)
```json
{
  "success": false,
  "error": "Invalid API key"
}
```

#### Missing Required Field (400)
```json
{
  "success": false,
  "error": "power_output_mw is required"
}
```

#### Plant Not Found (404)
```json
{
  "success": false,
  "error": "Plant not found: Unknown Plant Name"
}
```

#### Batch Size Exceeded (400)
```json
{
  "success": false,
  "error": "Maximum batch size is 100 records"
}
```

---

## Rate Limiting
Currently no rate limiting is implemented. Consider implementing rate limiting in production based on your needs.

---

## Security Best Practices

1. **Store API key securely** in environment variables
2. **Use HTTPS only** in production
3. **Rotate API keys** periodically
4. **Monitor API usage** for suspicious activity
5. **Implement rate limiting** for production use
6. **Validate all input data** before processing
7. **Log all API requests** for auditing

---

## Database Schema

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

## Support

For issues or questions about the API:
1. Check this documentation
2. Review error messages carefully
3. Check API key configuration
4. Verify plant exists in database
5. Contact support team

---

## Changelog

### v1.0.0 (2025-11-21)
- Initial API release
- Single entry endpoint
- Batch entry endpoint
- API key authentication
- Plant name lookup support
